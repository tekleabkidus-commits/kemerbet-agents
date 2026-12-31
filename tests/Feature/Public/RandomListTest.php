<?php

use App\Models\Agent;
use App\Models\PaymentMethod;
use App\Models\Setting;
use App\Services\RandomAgentDraw;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;

uses(RefreshDatabase::class);

beforeEach(function () {
    Cache::flush();
    $this->set = function (string $key, mixed $value): void {
        Setting::updateOrCreate(['key' => $key], ['value' => $value, 'updated_at' => now()]);
        Cache::flush();
    };
    ($this->set)('pair_mode_enabled', false);
    ($this->set)('normal_list_limit_enabled', true);
    ($this->set)('normal_list_limit', 10);

    $this->bank = fn (string $slug, string $name) => PaymentMethod::firstOrCreate(
        ['slug' => $slug], ['display_name' => $name, 'display_order' => 1, 'is_active' => true]
    )->id;
    // Online agents with a deposit bank; $max makes them withdrawal agents too.
    $this->agents = function (int $n, ?int $max = null, ?int $bank = null, array $attrs = []): array {
        static $number = 0;
        $bank ??= ($this->bank)('telebirr', 'TeleBirr');

        return collect(range(1, $n))->map(function () use (&$number, $max, $bank, $attrs) {
            $number++;
            $agent = Agent::create([
                'display_number' => $number,
                'telegram_username' => 'random_agent_'.$number,
                'status' => Agent::STATUS_ACTIVE,
                'live_until' => now()->addHours(3),
                'accepts_withdrawals' => $max !== null,
                'withdrawal_max' => $max,
                'withdrawal_id' => $max !== null ? 'W'.$number : null,
                ...$attrs,
            ]);
            $agent->paymentMethods()->attach($bank);
            if ($max !== null) {
                $agent->withdrawalMethods()->attach($bank);
            }

            return $agent->id;
        })->all();
    };
    $this->draw = fn (array $body = []) => $this->postJson('/api/public/draw', [
        'device_id' => 'device-aaaaaaaaaaaaaaaa', 'intent' => 'deposit', ...$body,
    ]);
    $this->ids = fn ($res) => array_column($res->json('agents'), 'id');
});

test('a player gets ten different online agents, in a new mix at every opening', function () {
    ($this->agents)(60);
    ($this->agents)(5, attrs: ['live_until' => now()->subMinute()]);
    ($this->agents)(5, attrs: ['status' => Agent::STATUS_DISABLED]);
    $online = Agent::where('status', 'active')->where('live_until', '>', now())->pluck('id');

    $lists = [];
    foreach (range(1, 4) as $i) {
        $res = ($this->draw)()->assertOk()->assertJsonPath('enabled', true)->assertJsonPath('partial', false);
        $ids = ($this->ids)($res);
        expect($ids)->toHaveCount(10);
        expect(array_unique($ids))->toHaveCount(10);
        expect(array_diff($ids, $online->all()))->toBe([]);
        $lists[] = implode(',', $ids);
    }
    expect(array_unique($lists))->toHaveCount(4);
});

test('players never receive agent numbers, ranks or pins', function () {
    ($this->agents)(3, 5000);
    foreach (($this->draw)()->json('agents') as $agent) {
        expect(array_keys($agent))->toEqualCanonicalizing([
            'id', 'telegram_username', 'status', 'accepts_withdrawals', 'withdrawal_max',
            'withdrawal_id', 'payment_methods', 'withdrawal_methods',
        ]);
    }
});

test('no agent comes back before everyone else had a turn', function () {
    $all = ($this->agents)(35);
    $memory = [];
    $shown = [];
    foreach (range(1, 3) as $i) {
        $res = ($this->draw)($memory);
        $memory = $res->json('memory');
        $shown = [...$shown, ...($this->ids)($res)];
    }
    expect(array_unique($shown))->toHaveCount(30);

    // The five who are left come next, topped up with agents not on the last list.
    $lastList = array_slice($shown, -10);
    $res = ($this->draw)($memory);
    $ids = ($this->ids)($res);
    expect($ids)->toHaveCount(10);
    expect(array_diff(array_diff($all, $shown), $ids))->toBe([]);
    expect(array_intersect($ids, $lastList))->toBe([]);

    // A new round began: the next list has nobody from this one.
    expect(array_intersect(($this->ids)(($this->draw)($res->json('memory'))), $ids))->toBe([]);
});

test('a round ends after a day, and even then the next list has nobody from the last one', function () {
    ($this->agents)(100);
    $res = null;
    foreach (range(1, 5) as $i) {
        $res = ($this->draw)($res?->json('memory') ?? []);
    }
    expect($res->json('memory.seen'))->toHaveCount(50);

    $this->travel(23)->hours();
    Agent::query()->update(['live_until' => now()->addDay()]);
    Cache::flush();
    $before = ($this->draw)($res->json('memory'));
    expect($before->json('memory.seen'))->toHaveCount(60);

    $this->travel(2)->hours();
    $after = ($this->draw)($before->json('memory'));
    expect($after->json('memory.seen'))->toEqualCanonicalizing(($this->ids)($after));
    expect($after->json('memory.since'))->toBe(now()->getTimestamp());
    expect(array_intersect(($this->ids)($after), ($this->ids)($before)))->toBe([]);
});

test('an agent who comes online is new to the player, so they join the next draw', function () {
    ($this->agents)(20);
    $memory = [];
    foreach (range(1, 2) as $i) {
        $memory = ($this->draw)($memory)->json('memory');
    }
    [$new] = ($this->agents)(1);
    expect(($this->ids)(($this->draw)($memory)))->toContain($new);
});

test('when fewer than ten fit, all of them are shown', function () {
    $all = ($this->agents)(7);
    $memory = [];
    foreach (range(1, 3) as $i) {
        $res = ($this->draw)($memory);
        $memory = $res->json('memory');
        expect(($this->ids)($res))->toEqualCanonicalizing($all);
    }
    Agent::query()->update(['live_until' => null]);
    Cache::flush();
    ($this->draw)($memory)->assertOk()->assertJsonPath('agents', [])->assertJsonPath('partial', false);
});

test('the list on screen keeps its places; only agents who left are replaced', function () {
    ($this->agents)(30);
    $first = ($this->draw)();
    $ids = ($this->ids)($first);

    $same = ($this->draw)([...$first->json('memory'), 'keep' => $ids]);
    expect(($this->ids)($same))->toBe($ids);
    expect($same->json('memory'))->toBe($first->json('memory'));

    Agent::find($ids[3])->update(['live_until' => null]);
    $after = ($this->draw)([...$same->json('memory'), 'keep' => $ids]);
    $now = ($this->ids)($after);
    expect(array_slice($now, 0, 9))->toBe(array_values(array_diff($ids, [$ids[3]])));
    expect($now)->toHaveCount(10);
    expect($ids)->not->toContain($now[9]);
    expect($after->json('memory.seen'))->toContain($now[9]);
});

test('a withdrawal draws only from agents with the bank and a limit that covers the amount', function () {
    $dashen = ($this->bank)('dashen-bank', 'Dashen Bank');
    ($this->agents)(20);                    // deposit only
    ($this->agents)(20, 20000);             // other bank
    ($this->agents)(20, 4999, $dashen);     // limit too low
    ($this->agents)(5, 20000, $dashen, ['withdrawal_id' => null]);
    $fit = [...($this->agents)(8, 5000, $dashen), ...($this->agents)(6, 90000, $dashen)];

    $shown = [];
    $memory = [];
    foreach (range(1, 6) as $i) {
        // Same loose bank matching as the page.
        $res = ($this->draw)(['intent' => 'withdrawal', 'amount' => 5000, 'bank' => 'dashen_BANK', ...$memory])
            ->assertOk()->assertJsonPath('partial', false);
        $memory = $res->json('memory');
        expect($res->json('agents'))->toHaveCount(10);
        $shown = [...$shown, ...($this->ids)($res)];
    }
    expect(array_values(array_unique($shown)))->toEqualCanonicalizing($fit);
});

test('when nobody covers the amount, the closest agents are offered or nobody, as set', function () {
    ($this->agents)(12, 1000);
    [$a, $b, $c] = [($this->agents)(1, 9000)[0], ($this->agents)(1, 8000)[0], ($this->agents)(1, 7000)[0]];
    $memory = ['seen' => [$a], 'last' => [$a], 'since' => now()->subHour()->getTimestamp()];
    $ask = ['intent' => 'withdrawal', 'amount' => 50000, 'bank' => 'TeleBirr', ...$memory];

    ($this->set)('withdrawal_no_match_behavior', 'closest');
    $res = ($this->draw)($ask)->assertOk()->assertJsonPath('partial', true);
    expect(($this->ids)($res))->toBe([$a, $b, $c]);
    expect($res->json('memory'))->toBe($memory);

    ($this->set)('withdrawal_no_match_behavior', 'empty');
    ($this->draw)($ask)->assertOk()->assertJsonPath('partial', true)->assertJsonPath('agents', []);
});

test('every agent has the same chance, whatever their rank or pin', function () {
    ($this->agents)(40);
    Agent::where('id', '<=', Agent::min('id') + 4)->update(['pinned_at' => now()->subDay()]);
    Agent::where('id', '>', Agent::max('id') - 5)->update(['rank_override_level' => 10, 'rank_override_expires_at' => now()->addDay()]);
    $cards = Agent::with('paymentMethods')->get()->map(fn (Agent $a) => [
        'id' => $a->id, 'payment_methods' => [['slug' => 'telebirr', 'display_name' => 'TeleBirr']],
        'is_pinned' => $a->pinned_at !== null,
    ])->all();

    $draw = app(RandomAgentDraw::class);
    $times = array_fill_keys(array_column($cards, 'id'), 0);
    $first = $times;
    foreach (range(1, 4000) as $player) {
        $ids = array_column($draw->draw($cards, 10, 'deposit')['agents'], 'id');
        foreach ($ids as $id) {
            $times[$id]++;
        }
        $first[$ids[0]]++;
    }
    // Expected 1,000 showings and 100 first places each; 6 standard deviations.
    expect(min($times))->toBeGreaterThan(835);
    expect(max($times))->toBeLessThan(1165);
    expect(min($first))->toBeGreaterThan(40);
    expect(max($first))->toBeLessThan(160);
});

test('pinned agents can be given places at the top again', function () {
    $cards = array_map(fn (int $id) => [
        'id' => $id, 'payment_methods' => [['slug' => 'telebirr', 'display_name' => 'TeleBirr']], 'is_pinned' => $id <= 3,
    ], range(1, 40));
    $draw = new RandomAgentDraw(pinnedPlaces: 2);
    $memory = [];
    foreach (range(1, 30) as $i) {
        $res = $draw->draw($cards, 10, 'deposit', memory: $memory);
        $memory = $res['memory'];
        $ids = array_column($res['agents'], 'id');
        expect($ids)->toHaveCount(10);
        expect(array_unique($ids))->toHaveCount(10);
        expect(max($ids[0], $ids[1]))->toBeLessThanOrEqual(3);
    }
});

test('off when the admin shows every agent, and in pair mode', function () {
    ($this->agents)(12);
    ($this->set)('normal_list_limit_enabled', false);
    ($this->draw)()->assertOk()->assertExactJson(['enabled' => false, 'agents' => [], 'partial' => false]);

    ($this->set)('normal_list_limit_enabled', true);
    ($this->set)('pair_mode_enabled', true);
    ($this->draw)()->assertOk()->assertExactJson(['enabled' => false, 'agents' => [], 'partial' => false]);
});

test('bad requests are refused and a player cannot ask for more than the limit', function () {
    ($this->agents)(25);
    ($this->draw)(['device_id' => 'x'])->assertUnprocessable();
    ($this->draw)(['intent' => 'contact'])->assertUnprocessable();
    ($this->draw)(['intent' => 'withdrawal'])->assertUnprocessable();
    ($this->draw)(['seen' => ['a']])->assertUnprocessable();
    ($this->draw)(['since' => 'yesterday'])->assertUnprocessable();
    ($this->draw)(['keep' => range(1, 31)])->assertUnprocessable();
    expect(($this->draw)(['keep' => Agent::pluck('id')->all()])->json('agents'))->toHaveCount(10);
    // Unknown ids and agents seen long ago do no harm.
    expect(($this->draw)(['seen' => [999999], 'last' => [888888], 'keep' => [777777]])->json('agents'))->toHaveCount(10);
});

test('one phone cannot ask without end, and does not block others on the same address', function () {
    ($this->agents)(3);
    foreach (range(1, 30) as $i) {
        ($this->draw)()->assertOk();
    }
    ($this->draw)()->assertTooManyRequests();
    ($this->draw)(['device_id' => 'device-bbbbbbbbbbbbbbbb'])->assertOk();
});
