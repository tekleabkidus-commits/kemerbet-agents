<?php

namespace App\Services;

use Random\Randomizer;

/**
 * The short random list a player gets when "Show each player only some of the
 * agents" is on.
 *
 * 1. Only agents who fit the request are in the draw. Deposit: online, with a
 *    deposit bank. Withdrawal: online, can pay out, pays to the player's bank,
 *    and their limit covers the amount.
 * 2. Everyone who fits has the same chance, and the list is in random order.
 *    Ranks don't count here, and neither do pins (see PINNED_PLACES).
 * 3. No repeats: agents this player hasn't been shown yet are drawn first. Once
 *    everyone who fits has had a turn, or after a day, a new round starts, and
 *    the agents of the list just shown wait until the others are used up.
 *
 * What a player was shown is kept on their own phone, not in the database: the
 * phone stores the 'memory' returned here and sends it back next time.
 */
class RandomAgentDraw
{
    public const INTENT_DEPOSIT = 'deposit';

    public const INTENT_WITHDRAWAL = 'withdrawal';

    /** Places at the top kept for pinned agents. 0 = pins get no advantage. */
    public const PINNED_PLACES = 0;

    /**
     * A round ends after this long, even if some agents weren't shown yet.
     * Without an end, agents who are rarely online are new to every regular
     * player and get far more showings per hour than agents who always work.
     */
    public const ROUND_SECONDS = 24 * 3600;

    /** How many agents to offer when nobody covers the whole withdrawal. */
    private const CLOSEST = 3;

    public function __construct(
        private readonly Randomizer $random = new Randomizer,
        private readonly int $pinnedPlaces = self::PINNED_PLACES,
    ) {}

    /**
     * @param  list<array>  $online  cards of every online agent
     * @param  array{seen?: list<int>, last?: list<int>, since?: int}  $memory  what this player was shown before
     * @param  list<int>  $keep  agents on the player's screen now: they keep their places while they fit
     * @return array{agents: list<array>, partial: bool, memory: array{seen: list<int>, last: list<int>, since: int}}
     */
    public function draw(
        array $online,
        int $size,
        string $intent,
        ?float $amount = null,
        ?string $bank = null,
        array $memory = [],
        array $keep = [],
        bool $offerClosest = true,
    ): array {
        $seen = $memory['seen'] ?? [];
        $last = $memory['last'] ?? [];
        $now = now()->getTimestamp();
        $since = $memory['since'] ?? 0;
        if ($since > $now || $now - $since >= self::ROUND_SECONDS) {
            $seen = [];
            $since = $now;
        }

        $able = array_filter($online, fn (array $a) => $this->canServe($a, $intent, $bank));
        $fit = $intent === self::INTENT_WITHDRAWAL
            ? array_filter($able, fn (array $a) => (float) $a['withdrawal_max'] >= (float) $amount)
            : $able;
        $cards = array_column($fit, null, 'id');

        if ($cards === [] && $able !== [] && $intent === self::INTENT_WITHDRAWAL) {
            // Not a real turn, so it isn't remembered.
            return [
                'agents' => $offerClosest ? $this->closest($able) : [],
                'partial' => true,
                'memory' => ['seen' => $seen, 'last' => $last, 'since' => $since],
            ];
        }

        $kept = array_values(array_filter($keep, fn (int $id) => isset($cards[$id])));
        $kept = array_slice($kept, 0, $size);
        $open = array_values(array_diff(array_keys($cards), $kept));

        $pinned = [];
        if ($this->pinnedPlaces > 0 && $keep === []) {
            $pinned = $this->pick(
                array_filter($open, fn (int $id) => $cards[$id]['is_pinned'] ?? false),
                min($this->pinnedPlaces, $size),
            );
            $open = array_values(array_diff($open, $pinned));
        }

        $places = $size - count($kept) - count($pinned);
        $unseen = array_diff($open, $seen);
        // Straight after a round ends, the agents just shown wait their turn.
        $new = $this->pick(array_diff($unseen, $last), $places);
        $again = [];
        if (count($new) < $places) {
            $rest = array_diff($open, $new);
            $again = $this->pick(array_diff($rest, $last), $places - count($new));
            // Fewer agents than places for two different lists.
            $again = [...$again, ...$this->pick(array_diff($rest, $again), $places - count($new) - count($again))];
        }

        if (array_intersect($again, $seen) !== []) {
            // New round. Agents who are offline now also start fresh.
            $onlineButUnfit = array_diff(array_column($online, 'id'), array_keys($cards));
            $seen = [...array_intersect($seen, $onlineButUnfit), ...$again];
            $since = $now;
        } else {
            $seen = [...$seen, ...$new, ...$again];
        }

        $drawn = $this->random->shuffleArray([...$new, ...$again]);
        $ids = [...$kept, ...$pinned, ...$drawn];

        return [
            'agents' => array_map(fn (int $id) => $cards[$id], $ids),
            'partial' => false,
            'memory' => [
                'seen' => array_values(array_unique($seen)),
                'last' => $ids,
                'since' => $since,
            ],
        ];
    }

    private function canServe(array $agent, string $intent, ?string $bank): bool
    {
        if ($intent === self::INTENT_DEPOSIT) {
            return $agent['payment_methods'] !== [];
        }

        if (! $agent['accepts_withdrawals'] || ! $agent['withdrawal_id']) {
            return false;
        }

        $want = self::normalizeBank($bank ?? '');
        if ($want === '') {
            return true;
        }

        foreach ($agent['withdrawal_methods'] as $method) {
            if (self::normalizeBank($method['display_name']) === $want || self::normalizeBank($method['slug']) === $want) {
                return true;
            }
        }

        return false;
    }

    /** Same matching as the widget and the pair rule: case, spaces, _ and - don't matter. */
    private static function normalizeBank(string $s): string
    {
        return (string) preg_replace('/[\s_-]+/', '', mb_strtolower($s));
    }

    /** The agents who can pay the most, equal limits in random order. */
    private function closest(array $able): array
    {
        $able = $this->random->shuffleArray(array_values($able));
        usort($able, fn (array $a, array $b) => (float) $b['withdrawal_max'] <=> (float) $a['withdrawal_max']);

        return array_slice($able, 0, self::CLOSEST);
    }

    /**
     * @param  array<int>  $ids
     * @return list<int>
     */
    private function pick(array $ids, int $n): array
    {
        return array_slice($this->random->shuffleArray(array_values($ids)), 0, max(0, $n));
    }
}
