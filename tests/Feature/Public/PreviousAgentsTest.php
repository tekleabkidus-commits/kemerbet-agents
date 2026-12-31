<?php

use App\Models\Admin;
use App\Models\Agent;
use App\Models\Setting;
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
    ($this->set)('normal_list_limit', 3);
    ($this->set)('recents_enabled', true);
    ($this->set)('recents_count', 5);

    foreach (range(1, 40) as $i) {
        Agent::create([
            'display_number' => $i,
            'telegram_username' => 'prev_agent_'.$i,
            'status' => Agent::STATUS_ACTIVE,
            // Every fourth agent is offline.
            'live_until' => $i % 4 === 0 ? null : now()->addHours(3),
        ]);
    }

    $this->ask = fn (string $query = '') => $this->getJson('/api/public/agents?viewer_id=viewer-aaaaaaaaaaaaaaaa'.$query)->assertOk()->json();
    $this->picked = collect(($this->ask)()['agents'])->pluck('id')->all();
    // Agents this player was not given, so only their phone can bring them back.
    $this->others = Agent::whereNotIn('id', $this->picked)->orderBy('id')->get();
    $this->extra = fn (array $data) => array_values(array_diff(array_column($data['directory'], 'id'), $this->picked));
});

test('a limited list still includes the previous agents of that player, online or offline', function () {
    $online = $this->others->first(fn (Agent $a) => $a->isLive());
    $offline = $this->others->first(fn (Agent $a) => ! $a->isLive());

    $data = ($this->ask)("&recent={$offline->id},{$online->id}");

    expect(($this->extra)($data))->toEqualCanonicalizing([$online->id, $offline->id]);
    $rows = collect($data['directory'])->keyBy('id');
    expect($rows[$online->id]['online'])->toBeTrue();
    expect($rows[$offline->id]['online'])->toBeFalse();
    expect($rows[$offline->id]['telegram_username'])->toBe($offline->telegram_username);
});

test('previous agents do not change which agents a player is given', function () {
    $plain = ($this->ask)();
    $with = ($this->ask)('&recent='.$this->others->take(5)->pluck('id')->implode(','));

    expect($with['agents'])->toBe($plain['agents']);
    expect($with['live_count'])->toBe($plain['live_count']);
});

test('older widgets that send no ids get what they got before', function () {
    expect(($this->extra)(($this->ask)()))->toBe([]);
});

test('never more than the page can show, newest first', function () {
    $ids = $this->others->take(20)->pluck('id')->reverse()->values();

    expect(($this->extra)(($this->ask)('&recent='.$ids->implode(','))))
        ->toEqualCanonicalizing($ids->take(5)->all());
});

test('never more than the last 5, even when a higher number is saved', function () {
    ($this->set)('recents_count', 10);
    $ids = $this->others->take(12)->pluck('id')->reverse()->values();

    $data = ($this->ask)('&recent='.$ids->implode(','));

    expect($data['settings']['recents_count'])->toBe(5);
    expect(($this->extra)($data))->toEqualCanonicalizing($ids->take(5)->all());
});

test('disabled and deleted agents stay hidden and do not use up a place', function () {
    [$disabled, $deleted, $ok] = $this->others->take(3)->all();
    $disabled->update(['status' => Agent::STATUS_DISABLED]);
    $deleted->delete();
    ($this->set)('recents_count', 1);

    expect(($this->extra)(($this->ask)("&recent={$disabled->id},{$deleted->id},{$ok->id}")))->toBe([$ok->id]);
});

test('anything malformed is ignored', function (string $query) {
    expect(($this->extra)(($this->ask)($query)))->toBe([]);
})->with([
    'words' => '&recent=all',
    'array' => '&recent[]=1',
    'empty' => '&recent=',
    'trailing comma' => '&recent=1,',
    'negative' => '&recent=-1',
    'huge number' => '&recent=99999999999999999999',
    'too many' => '&recent='.implode(',', range(1, 21)),
]);

test('switched off with the previous agents setting', function () {
    ($this->set)('recents_enabled', false);

    expect(($this->extra)(($this->ask)('&recent='.$this->others->first()->id)))->toBe([]);
});

test('the back office accepts 5 previous agents at most', function () {
    $this->actingAs(Admin::create(['email' => 'previous@example.test', 'password' => 'not-a-real-one', 'name' => 'Tester']));

    $this->patchJson('/api/admin/settings', ['recents_count' => 6])->assertStatus(422);
    $this->patchJson('/api/admin/settings', ['recents_count' => 5])->assertOk();
});

test('pair mode still hides the roster', function () {
    ($this->set)('pair_mode_enabled', true);

    expect(($this->ask)('&recent='.$this->others->first()->id)['directory'])->toBe([]);
});

test('without a limit the directory is complete as before', function () {
    ($this->set)('normal_list_limit_enabled', false);

    expect(($this->ask)('&recent=1')['directory'])->toHaveCount(40);
});
