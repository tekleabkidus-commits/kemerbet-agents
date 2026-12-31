<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Agent;
use App\Models\ClickEvent;
use App\Models\Notice;
use App\Models\Setting;
use App\Models\StatusEvent;
use App\Models\VisitEvent;
use App\Services\AgentPairingService;
use App\Services\AgentRankSampler;
use App\Services\PublicAgentsCache;
use App\Services\RandomAgentDraw;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Random\Engine\Mt19937;
use Random\Randomizer;

class PublicAgentsController extends Controller
{
    /** Kidus's rule: a player sees at most the last 5 agents they contacted. */
    public const MAX_RECENTS = 5;

    public function index(Request $request): JsonResponse
    {
        $data = PublicAgentsCache::remember(fn () => $this->buildPayload());
        unset($data['next_expiry']);

        // Pair rule: the full list is never sent. But widgets from BEFORE the
        // pair rule (still saved in some phones' browser cache) only know how
        // to show this list — with an empty list they'd show "no agents" and
        // the player couldn't deposit. So they get a small sample of online
        // agents instead: the same agents for the same visitor for the whole
        // hour. Current widgets ignore this list in pair mode.
        $pool = $data['pair_pool'] ?? null;
        unset($data['pair_pool']);
        $normalPool = $data['normal_limit_pool'] ?? null;
        unset($data['normal_limit_pool']);
        if (is_array($pool)) {
            $data['agents'] = $this->legacySample($pool, $request, (int) ($data['settings']['pair_size'] ?? AgentPairingService::DEFAULT_SIZE));
            $data['live_count'] = count($data['agents']);
        }

        // Personalize only AFTER the shared, 60-second public cache. Never
        // cache a single visitor's shortlist for every other player.
        if (is_array($normalPool)) {
            $limited = (bool) ($data['settings']['normal_list_limit_enabled'] ?? false);
            $limit = $limited
                ? max(1, min(30, (int) ($data['settings']['normal_list_limit'] ?? 10)))
                : count($normalPool);
            $candidateId = $request->query('viewer_id', '');
            $rawId = is_string($candidateId) ? $candidateId : '';
            // Current embed supplies an opaque device token. Old cached embeds
            // have no token, so use a best-effort short-term legacy fallback.
            $viewer = preg_match('/^[A-Za-z0-9-]{16,64}$/', $rawId)
                ? $rawId
                : hash('sha256', $request->ip().'|'.$request->userAgent().'|'.now()->format('Ymd'));
            $sampler = app(AgentRankSampler::class);
            // The cache holds only what ranking needs (see rankingRow()), and
            // the finished cards are already in $data['agents'].
            $cards = collect($data['agents'])->where('status', 'live')->keyBy('id');
            $pool = collect($normalPool)
                ->map(fn (array $row) => (new Agent)->setRawAttributes($row, true))
                ->filter(fn (Agent $a) => $a->status === Agent::STATUS_ACTIVE
                && $a->live_until !== null && $a->live_until->isFuture());
            $pinned = $pool->filter(fn (Agent $a) => $a->pinned_at !== null)->values();
            $regular = $pool->filter(fn (Agent $a) => $a->pinned_at === null)->values();
            $reserved = $limited
                ? $sampler->sample($pinned, min(2, $limit), $viewer.'|pinned')
                : $pinned->sortBy('pinned_at')->values();
            $remaining = $sampler->sample($regular, $limit - $reserved->count(), $viewer.'|regular');
            // When there are fewer regular agents than open slots, additional
            // pins can fill unused slots; never exceed the total limit.
            $extra = $sampler->sample(
                $pinned->reject(fn (Agent $a) => $reserved->contains('id', $a->id)),
                $limit - $reserved->count() - $remaining->count(),
                $viewer.'|extra'
            );
            $selected = $reserved->concat($remaining)->concat($extra)->values();
            if (! ($data['settings']['shuffle_live_agents'] ?? true)) {
                $selected = $reserved->sortBy('pinned_at')
                    ->concat($remaining->concat($extra)->sort(fn (Agent $a, Agent $b) => ($b->effectiveRank() <=> $a->effectiveRank())
                        ?: ($a->display_number <=> $b->display_number)))
                    ->values();
            }
            $orderedLive = $selected->map(fn (Agent $a) => $cards->get($a->id))->all();
            $data['agents'] = $limited
                ? $orderedLive
                : array_merge($orderedLive, array_values(array_filter($data['agents'], fn (array $a) => $a['status'] === 'recently_offline')));
            // Server already weighted/ranked the cards; do not independently
            // reshuffle them in the embed's renderer.
            $data['settings']['server_ranked_agents'] = true;
            $data['live_count'] = $selected->count();
            $data['agents_available'] = $selected->isNotEmpty();
            if ($limited) {
                // Do not expose every other agent through the directory when
                // the listing is deliberately limited: only this player's list
                // and the agents their own phone remembers contacting.
                $ids = array_merge(
                    $selected->pluck('id')->all(),
                    $this->previousAgentIds($request, $data),
                );
                $data['directory'] = collect($data['directory'] ?? [])
                    ->filter(fn (array $row) => in_array($row['id'], $ids, true))
                    ->values()->all();
            }
        }

        return response()->json($data);
    }

    /**
     * The player's own previous agents, as remembered by their phone and sent
     * as ?recent=12,7 (newest first). Never more than the page can show, so
     * this can't be used to read the whole roster in one go.
     *
     * @return list<int>
     */
    private function previousAgentIds(Request $request, array $data): array
    {
        $recent = $request->query('recent', '');

        if (! ($data['settings']['recents_enabled'] ?? false)
            || ! is_string($recent)
            || ! preg_match('/^\d{1,9}(,\d{1,9}){0,19}$/', $recent)) {
            return [];
        }

        // Skip agents that no longer exist before counting, like the page does.
        $known = array_column($data['directory'] ?? [], 'id');
        $ids = array_values(array_unique(array_intersect(array_map('intval', explode(',', $recent)), $known)));

        return array_slice($ids, 0, $data['settings']['recents_count']);
    }

    /**
     * Pick `$size` agents from the pool, stable per visitor (IP + browser) per
     * hour so the old widget's cards don't reshuffle on every refresh.
     */
    private function legacySample(array $pool, Request $request, int $size): array
    {
        if ($pool === []) {
            return [];
        }

        $seed = crc32($request->ip().'|'.$request->userAgent().'|'.now()->format('YmdH'));
        $randomizer = new Randomizer(new Mt19937($seed));

        return array_slice($randomizer->shuffleArray($pool), 0, max(1, $size));
    }

    private function buildPayload(): array
    {
        $now = now();
        $recentThreshold = $now->copy()->subMinutes(30);

        $settings = Setting::whereIn('key', [
            'prefill_message',
            'deposit_prefill_message',
            'deposit_quick_amounts',
            'deposit_message',
            'player_id_storage_key',
            'player_id_dom_selector',
            'show_offline_agents',
            'shuffle_live_agents',
            'onboarding_video_url',
            'withdrawals_enabled',
            'withdrawal_min',
            'withdrawal_quick_amounts',
            'withdrawal_redirect_path',
            'withdrawal_howto_video_url',
            'deposit_howto_video_url',
            'withdrawal_no_match_behavior',
            'withdrawal_bank_options',
            'withdrawal_require_payout_details',
            'withdrawal_message_with_amount',
            'withdrawal_message_no_amount',
            'recents_enabled',
            'recents_count',
            'pair_mode_enabled',
            'pair_size',
            'normal_list_limit_enabled',
            'normal_list_limit',
        ])->pluck('value', 'key');

        // deposit_prefill_message supersedes the legacy prefill_message key.
        $prefillMessage = $settings['deposit_prefill_message']
            ?? $settings['prefill_message']
            ?? 'Hi Kemerbet agent, I want to deposit';
        $showOffline = filter_var($settings['show_offline_agents'] ?? true, FILTER_VALIDATE_BOOLEAN);
        $shuffleLive = filter_var($settings['shuffle_live_agents'] ?? true, FILTER_VALIDATE_BOOLEAN);
        $withdrawalsEnabled = filter_var($settings['withdrawals_enabled'] ?? true, FILTER_VALIDATE_BOOLEAN);
        // Pair rule: each player only gets their own agents from POST
        // /api/public/pair, so the full list is never sent to the browser.
        $pairMode = filter_var($settings['pair_mode_enabled'] ?? false, FILTER_VALIDATE_BOOLEAN);
        $pairSize = max(1, min(AgentPairingService::MAX_SIZE, (int) ($settings['pair_size'] ?? AgentPairingService::DEFAULT_SIZE)));
        $normalLimit = ! $pairMode && filter_var($settings['normal_list_limit_enabled'] ?? false, FILTER_VALIDATE_BOOLEAN);
        if ($pairMode) {
            // No offline agents in pair mode.
            $showOffline = false;
        }

        $agents = Agent::where('status', Agent::STATUS_ACTIVE)
            ->with(['paymentMethods' => fn ($q) => $q->select('payment_methods.id', 'slug', 'display_name')->orderBy('display_order')])
            ->with(['withdrawalMethods' => fn ($q) => $q->select('payment_methods.id', 'slug', 'display_name')->orderBy('display_order')])
            ->addSelect(['agents.*',
                'last_offline_at' => StatusEvent::select('created_at')
                    ->whereColumn('agent_id', 'agents.id')
                    ->whereIn('event_type', [StatusEvent::EVENT_WENT_OFFLINE, StatusEvent::EVENT_SESSION_EXPIRED])
                    ->latest('created_at')
                    ->limit(1),
            ])
            ->get();

        // Pinned agents render at the top of the live section, oldest pin
        // first; unpinned agents keep display_number order.
        [$pinnedLive, $unpinnedLive] = $agents
            ->filter(fn (Agent $a) => $a->live_until && $a->live_until->gt($now))
            ->partition(fn (Agent $a) => $a->pinned_at !== null);

        $live = $pinnedLive->sortBy('pinned_at')
            ->concat($unpinnedLive->sortBy('display_number'))
            ->values();

        $recentlyOffline = collect();
        if ($showOffline) {
            $recentlyOffline = $agents
                ->filter(function (Agent $a) use ($now, $recentThreshold) {
                    if ($a->live_until && $a->live_until->gt($now)) {
                        return false;
                    }

                    return $a->last_offline_at && $a->last_offline_at >= $recentThreshold;
                })
                ->sortByDesc('last_offline_at')
                ->values();
        }

        $result = [];

        foreach ($live as $agent) {
            $result[] = $this->transformAgent($agent, 'live');
        }

        foreach ($recentlyOffline as $agent) {
            $result[] = $this->transformAgent($agent, 'recently_offline');
        }

        // Compact directory of every active agent, so the widget can resolve a
        // player's stored "recent agents" even when the agent isn't in the
        // current live/offline list. Cheap: a few dozen small rows.
        $directory = $agents->map(function (Agent $a) use ($now) {
            return [
                'id' => $a->id,
                'display_number' => $a->display_number,
                'telegram_username' => $a->telegram_username,
                'online' => $a->live_until && $a->live_until->gt($now),
                'accepts_withdrawals' => $a->canWithdraw(),
                'withdrawal_max' => $a->canWithdraw() ? (float) $a->withdrawal_max : null,
                'has_withdrawal_id' => $a->withdrawal_id !== null && $a->withdrawal_id !== '',
            ];
        })->values()->all();

        $quickAmounts = $settings['withdrawal_quick_amounts']
            ?? [200, 500, 1000, 3000, 5000, 10000, 25000, 50000, 100000];

        return [
            'cached_at' => $now->toIso8601String(),
            // Server-side only (removed in index() before sending): when the
            // first online agent's time runs out, this list is out of date.
            'next_expiry' => $live->min(fn (Agent $a) => $a->live_until->getTimestamp()),
            // Pair mode hides the roster: no list, no directory, no count —
            // only whether anyone is online at all.
            'live_count' => $pairMode ? 0 : $live->count(),
            'agents_available' => $live->isNotEmpty(),
            'agents' => $pairMode ? [] : $result,
            'directory' => $pairMode ? [] : $directory,
            // Server-side only (removed in index() before sending): online
            // agents that pre-pair-rule widgets may be sampled from.
            // Ranking is independent of the normal-list cap. When a rank
            // override is active, order the full classic list too; otherwise
            // retain the preexisting full-list behavior unchanged.
            'normal_limit_pool' => ! $pairMode && ($normalLimit || $live->contains(fn (Agent $a) => $a->activeRankOverride()))
                ? $live->map(fn (Agent $a) => $this->rankingRow($a))->all() : null,
            'pair_pool' => $pairMode
                ? $live->map(fn (Agent $a) => $this->legacyAgent($a))->values()->all()
                : null,
            'notices' => Notice::currentlyVisible(Notice::AUDIENCE_PLAYER)
                ->get()
                ->map(fn (Notice $n) => [
                    'id' => $n->id,
                    'title' => $n->title,
                    'body' => $n->body,
                    'priority' => $n->priority,
                    'video_url' => $n->video_url,
                    'button_label' => $n->button_label,
                    'button_url' => $n->button_url,
                ])->values()->all(),
            'settings' => [
                'chat_prefilled_message' => $prefillMessage,
                'show_offline_agents' => $showOffline,
                'shuffle_live_agents' => $shuffleLive,
                'onboarding_video_url' => $settings['onboarding_video_url'] ?? '',
                'withdrawals_enabled' => $withdrawalsEnabled,
                'withdrawal_min' => (int) ($settings['withdrawal_min'] ?? 200),
                'withdrawal_quick_amounts' => array_values(array_map('intval', $quickAmounts)),
                'withdrawal_redirect_path' => $settings['withdrawal_redirect_path'] ?? '/sport/popup/withdrawal',
                'deposit_howto_video_url' => (string) ($settings['deposit_howto_video_url'] ?? ''),
                'withdrawal_howto_video_url' => $settings['withdrawal_howto_video_url'] ?? '',
                'withdrawal_no_match_behavior' => $settings['withdrawal_no_match_behavior'] ?? 'closest',
                'withdrawal_bank_options' => array_values(array_filter(array_map(
                    'strval',
                    is_array($settings['withdrawal_bank_options'] ?? null) ? $settings['withdrawal_bank_options'] : []
                ))),
                'withdrawal_require_payout_details' => filter_var(
                    $settings['withdrawal_require_payout_details'] ?? true,
                    FILTER_VALIDATE_BOOLEAN
                ),
                'withdrawal_message_with_amount' => $settings['withdrawal_message_with_amount']
                    ?? 'Hi dear agent, to your Withdrawal ID {withdrawal_id} I want to withdraw {amount} ETB. I will share my withdrawal code shortly.',
                'deposit_quick_amounts' => array_values(array_map('intval',
                    is_array($settings['deposit_quick_amounts'] ?? null) ? $settings['deposit_quick_amounts'] : [200, 300, 500, 1000, 2000, 5000, 10000]
                )),
                'player_id_storage_key' => (string) ($settings['player_id_storage_key'] ?? ''),
                'player_id_dom_selector' => (string) ($settings['player_id_dom_selector'] ?? ''),
                'deposit_message' => $settings['deposit_message']
                    ?? "Hi Kemerbet agent, I want to deposit {amount} ETB.\nMy Player ID: {player_id}",
                'withdrawal_message_no_amount' => $settings['withdrawal_message_no_amount']
                    ?? 'Hi dear agent, to your Withdrawal ID {withdrawal_id} I want to withdraw — I will share the amount and my withdrawal code shortly.',
                // No "recent agents" section in pair mode.
                'recents_enabled' => ! $pairMode && filter_var($settings['recents_enabled'] ?? true, FILTER_VALIDATE_BOOLEAN),
                'recents_count' => max(1, min(self::MAX_RECENTS, (int) ($settings['recents_count'] ?? self::MAX_RECENTS))),
                'pair_mode_enabled' => $pairMode,
                'pair_size' => $pairSize,
                'normal_list_limit_enabled' => $normalLimit,
                'normal_list_limit' => max(1, min(30, (int) ($settings['normal_list_limit'] ?? 10))),
            ],
        ];
    }

    /**
     * Limited list: a random draw from every online agent who fits this deposit
     * or withdrawal. See RandomAgentDraw for the rules. index() still sends its
     * own short list, for widgets saved on a phone before this existed and as
     * a fallback when this request fails.
     */
    public function draw(Request $request, RandomAgentDraw $draw): JsonResponse
    {
        $input = $request->validate([
            'device_id' => ['required', 'string', 'regex:/^[A-Za-z0-9-]{16,64}$/'],
            'intent' => ['required', 'string', 'in:deposit,withdrawal'],
            'amount' => ['nullable', 'numeric', 'min:0', 'max:100000000', 'required_if:intent,withdrawal'],
            'bank' => ['nullable', 'string', 'max:100'],
            'seen' => ['sometimes', 'array', 'max:2000'],
            'seen.*' => ['integer'],
            'last' => ['sometimes', 'array', 'max:30'],
            'last.*' => ['integer'],
            'since' => ['nullable', 'integer'],
            'keep' => ['sometimes', 'array', 'max:30'],
            'keep.*' => ['integer'],
        ]);

        $data = PublicAgentsCache::remember(fn () => $this->buildPayload());

        // Off when the admin shows everyone, and in pair mode.
        if (! $data['settings']['normal_list_limit_enabled']) {
            return response()->json(['enabled' => false, 'agents' => [], 'partial' => false]);
        }

        $ids = fn (string $key) => array_values(array_unique(array_map('intval', $input[$key] ?? [])));
        $result = $draw->draw(
            array_values(array_filter($data['agents'], fn (array $a) => $a['status'] === 'live')),
            $data['settings']['normal_list_limit'],
            $input['intent'],
            isset($input['amount']) ? (float) $input['amount'] : null,
            $input['bank'] ?? null,
            ['seen' => $ids('seen'), 'last' => $ids('last'), 'since' => (int) ($input['since'] ?? 0)],
            $ids('keep'),
            $data['settings']['withdrawal_no_match_behavior'] === 'closest',
        );

        return response()->json([
            'enabled' => true,
            // Players never see agent numbers, ranks or pins.
            'agents' => array_map(fn (array $a) => Arr::except($a, ['display_number', 'is_pinned']), $result['agents']),
            'partial' => $result['partial'],
            'memory' => $result['memory'],
        ]);
    }

    /**
     * Pair rule: the agents this player may use right now (deposit or
     * withdrawal). See AgentPairingService for the selection rules.
     */
    public function pair(Request $request, AgentPairingService $pairing): JsonResponse
    {
        $data = $request->validate([
            'device_id' => ['required', 'string', 'regex:/^[A-Za-z0-9-]{16,64}$/'],
            'player_id' => ['required', 'string', 'regex:/^[A-Za-z0-9_-]{3,32}$/'],
            'intent' => ['required', 'string', 'in:deposit,withdrawal'],
            'amount' => ['nullable', 'numeric', 'min:0', 'max:100000000', 'required_if:intent,withdrawal'],
            'bank' => ['nullable', 'string', 'max:100'],
        ]);

        if (! $pairing->isEnabled()) {
            return response()->json(['enabled' => false, 'agents' => [], 'partial' => false]);
        }

        $result = $pairing->choose(
            $data['device_id'],
            $data['player_id'],
            $data['intent'],
            isset($data['amount']) ? (float) $data['amount'] : null,
            $data['bank'] ?? null,
        );

        return response()->json([
            'enabled' => true,
            'agents' => $result['agents']
                ->map(fn (Agent $a) => $this->transformAgent($a, 'live', forPair: true))
                ->values()
                ->all(),
            'partial' => $result['partial'],
        ]);
    }

    /**
     * Pair rule: link this device to the logged-in player ID (merges both
     * agent memories). Called by the widget when it detects a login.
     */
    public function pairSync(Request $request, AgentPairingService $pairing): JsonResponse
    {
        $data = $request->validate([
            'device_id' => ['required', 'string', 'regex:/^[A-Za-z0-9-]{16,64}$/'],
            'player_id' => ['required', 'string', 'regex:/^[A-Za-z0-9_-]{3,32}$/'],
        ]);

        if (! $pairing->isEnabled()) {
            return response()->json(['enabled' => false]);
        }

        $pairing->sync($data['device_id'], $data['player_id']);

        return response()->json(['enabled' => true, 'ok' => true]);
    }

    public function click(Request $request, int $agent): JsonResponse
    {
        $agentModel = Agent::find($agent);

        if (! $agentModel) {
            abort(404);
        }

        if ($agentModel->status === Agent::STATUS_DISABLED) {
            return response()->json(['message' => 'Agent not available'], 422);
        }

        $request->validate([
            'referrer' => 'nullable|string|max:2000',
            'payment_methods' => 'nullable|array|max:10',
            'payment_methods.*' => 'string|max:50',
            'intent' => 'nullable|string|in:deposit,withdrawal,contact',
            'amount' => 'nullable|numeric|min:0|max:100000000',
            'source' => 'nullable|string|in:list,recent,intent,partial',
        ]);

        $intent = $request->input('intent', 'deposit');

        ClickEvent::create([
            'agent_id' => $agentModel->id,
            // click_type retained for backward compatibility with existing
            // analytics; intent is the richer field going forward.
            'click_type' => $intent === 'contact' ? 'contact' : 'deposit',
            'intent' => $intent,
            // Amount only meaningful for withdrawals.
            'amount' => $intent === 'withdrawal' ? $request->input('amount') : null,
            'source' => $request->input('source'),
            'visitor_id' => hash('xxh3', config('app.key').$request->ip().$request->userAgent()),
            'ip_address' => $request->ip(),
            'referrer' => $request->input('referrer'),
            'payment_methods' => $request->input('payment_methods'),
            'created_at' => now(),
        ]);

        return response()->json(['ok' => true]);
    }

    public function visit(Request $request): JsonResponse
    {
        $request->validate([
            'referrer' => 'nullable|string|max:2000',
        ]);

        VisitEvent::create([
            'visitor_id' => hash('xxh3', config('app.key').$request->ip().$request->userAgent()),
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
            'referrer' => $request->input('referrer'),
            'created_at' => now(),
        ]);

        return response()->json(['ok' => true]);
    }

    /**
     * The few columns ranking needs, as plain values. Never put Agent models in
     * the cache: each one drags along every payment method as a full model, and
     * the whole list is read on every player page load.
     */
    private function rankingRow(Agent $agent): array
    {
        return Arr::only($agent->getAttributes(), [
            'id',
            'display_number',
            'status',
            'live_until',
            'pinned_at',
            'rank_override_level',
            'rank_override_expires_at',
        ]);
    }

    /**
     * An online agent in the shape pre-pair-rule widgets expect. The number
     * is blanked (two spaces: the old widget then shows an empty avatar and
     * just "Agent"), and pins mean nothing in pair mode.
     */
    private function legacyAgent(Agent $agent): array
    {
        return array_merge($this->transformAgent($agent, 'live', forPair: true), [
            'display_number' => '  ',
            'is_pinned' => false,
        ]);
    }

    private function transformAgent(Agent $agent, string $status, bool $forPair = false): array
    {
        $canWithdraw = $agent->canWithdraw();

        $data = [
            'id' => $agent->id,
            'telegram_username' => $agent->telegram_username,
            'status' => $status,
            'accepts_withdrawals' => $canWithdraw,
            'withdrawal_max' => $canWithdraw ? (float) $agent->withdrawal_max : null,
            // withdrawal_id is needed client-side only to build the auto-message;
            // exposed only for withdrawal-capable agents.
            'withdrawal_id' => $canWithdraw ? $agent->withdrawal_id : null,
            'payment_methods' => $agent->paymentMethods->map(fn ($pm) => [
                'slug' => $pm->slug,
                'display_name' => $pm->display_name,
            ])->values()->all(),
            // Banks this agent pays OUT to (withdrawals) — only meaningful when
            // withdrawal-capable; used to match the player's chosen bank.
            'withdrawal_methods' => $canWithdraw
                ? $agent->withdrawalMethods->map(fn ($pm) => [
                    'slug' => $pm->slug,
                    'display_name' => $pm->display_name,
                ])->values()->all()
                : [],
        ];

        // Pair responses carry no agent number and no pin flag (pins are
        // ignored in pair mode and numbers are never shown to players).
        if (! $forPair) {
            $data['display_number'] = $agent->display_number;
            $data['is_pinned'] = $agent->pinned_at !== null;
        }

        if ($status === 'recently_offline') {
            $data['last_seen_at'] = $agent->last_offline_at instanceof \DateTimeInterface
                ? $agent->last_offline_at->toIso8601String()
                : (string) $agent->last_offline_at;
        }

        return $data;
    }
}
