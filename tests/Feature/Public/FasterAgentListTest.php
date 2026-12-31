<?php

use App\Models\Admin;
use App\Models\Agent;
use App\Models\AgentToken;
use App\Models\PaymentMethod;
use App\Models\Setting;
use App\Services\NotificationRuleEngine;
use App\Services\PublicAgentsCache;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

uses(RefreshDatabase::class);

beforeEach(function () {
    Cache::flush();
    Setting::updateOrCreate(['key' => 'pair_mode_enabled'], ['value' => false, 'updated_at' => now()]);
    Setting::updateOrCreate(['key' => 'normal_list_limit_enabled'], ['value' => false, 'updated_at' => now()]);

    $this->makeAgent = function (array $attrs = []): array {
        static $n = 0;
        $n++;
        $agent = Agent::create(array_merge([
            'display_number' => $n,
            'telegram_username' => 'fast_agent_'.$n,
            'status' => Agent::STATUS_ACTIVE,
        ], $attrs));
        $token = AgentToken::create(['agent_id' => $agent->id, 'token' => bin2hex(random_bytes(32)), 'created_at' => now()])->token;

        return [$agent, $token];
    };
    // What a player sees: agent id => status.
    $this->seen = fn () => collect($this->getJson('/api/public/agents')->assertOk()->json('agents'))->pluck('status', 'id')->all();
});

test('players see an agent go online, extend and go offline on their next refresh', function () {
    [$agent, $token] = ($this->makeAgent)();
    expect(($this->seen)())->toBe([]);

    $this->postJson("/api/agent/{$token}/go-online", ['duration_minutes' => 60])->assertOk();
    expect(($this->seen)())->toBe([$agent->id => 'live']);

    // Extend just before the time runs out: the saved list must not drop them.
    $this->travel(59)->minutes();
    expect(($this->seen)())->toBe([$agent->id => 'live']);
    $this->postJson("/api/agent/{$token}/extend", ['duration_minutes' => 60])->assertOk();
    $this->travel(2)->minutes();
    expect(($this->seen)())->toBe([$agent->id => 'live']);

    $this->postJson("/api/agent/{$token}/go-offline")->assertOk();
    expect(($this->seen)())->toBe([$agent->id => 'recently_offline']);
});

test('an agent whose time runs out leaves the online list right then', function () {
    [$a] = ($this->makeAgent)(['live_until' => now()->addSeconds(20)]);
    [$b] = ($this->makeAgent)(['live_until' => now()->addHour()]);
    expect(($this->seen)())->toEqual([$a->id => 'live', $b->id => 'live']);

    $this->travel(21)->seconds();
    expect(($this->seen)())->toBe([$b->id => 'live']);
});

test('an expired agent moves to recently offline as soon as it is recorded', function () {
    [$agent, $token] = ($this->makeAgent)();
    $this->postJson("/api/agent/{$token}/go-online", ['duration_minutes' => 60])->assertOk();
    $this->travel(61)->minutes();
    expect(($this->seen)())->toBe([]);

    app(NotificationRuleEngine::class)->detectExpiredSessions(now());
    expect(($this->seen)())->toBe([$agent->id => 'recently_offline']);
});

test('back office changes show at once', function () {
    $this->actingAs(Admin::create(['email' => 'fast-list@example.test', 'password' => 'not-a-real-one', 'name' => 'Tester']));
    [$agent] = ($this->makeAgent)(['live_until' => now()->addHour()]);
    $bank = PaymentMethod::create(['slug' => 'fast-bank', 'display_name' => 'Fast Bank', 'display_order' => 1]);
    ($this->seen)();

    // Only the banks change here, not the agent's own row.
    $this->putJson("/api/admin/agents/{$agent->id}", [
        'display_number' => $agent->display_number,
        'telegram_username' => $agent->telegram_username,
        'payment_method_ids' => [$bank->id],
    ])->assertOk();
    expect($this->getJson('/api/public/agents')->json('agents.0.payment_methods.0.slug'))->toBe('fast-bank');

    $this->postJson("/api/admin/agents/{$agent->id}/disable")->assertOk();
    expect(($this->seen)())->toBe([]);

    $this->postJson("/api/admin/agents/{$agent->id}/enable")->assertOk();
    $agent->refresh()->update(['live_until' => now()->addHour()]);
    expect(($this->seen)())->toBe([$agent->id => 'live']);

    $this->deleteJson("/api/admin/agents/{$agent->id}")->assertOk();
    expect(($this->seen)())->toBe([]);
});

test('the saved list is dropped only after the change is committed', function () {
    [$agent] = ($this->makeAgent)();
    ($this->seen)();

    DB::transaction(function () use ($agent) {
        $agent->update(['live_until' => now()->addHour()]);
        expect(Cache::has(PublicAgentsCache::KEY))->toBeTrue();
    });

    expect(Cache::has(PublicAgentsCache::KEY))->toBeFalse();
});

test('a list built while an agent was changing is not kept', function () {
    $payload = PublicAgentsCache::remember(function () {
        PublicAgentsCache::forget();

        return ['agents' => ['old']];
    });

    expect($payload)->toBe(['agents' => ['old']]);
    expect(PublicAgentsCache::remember(fn () => ['agents' => ['new']]))->toBe(['agents' => ['new']]);
    expect(PublicAgentsCache::remember(fn () => ['agents' => ['newer']]))->toBe(['agents' => ['new']]);
});

test('the rebuild time is never sent to players', function () {
    ($this->makeAgent)(['live_until' => now()->addHour()]);

    expect($this->getJson('/api/public/agents')->json())->not->toHaveKey('next_expiry');
    expect($this->getJson('/api/public/agents')->json())->not->toHaveKey('next_expiry');
});

test('players behind one phone-network address do not use up each other\'s limit', function () {
    $ask = fn (string $viewer) => $this->getJson('/api/public/agents?viewer_id='.$viewer)->status();

    // 20 players asking 3 times each: the old limit of 30 per address refused half.
    foreach (range(1, 20) as $i) {
        foreach (range(1, 3) as $_) {
            expect($ask(sprintf('viewer-%016d', $i)))->toBe(200);
        }
    }

    // One phone is still limited on its own, without blocking the others.
    foreach (range(1, 60) as $_) {
        $ask('viewer-greedy-000000000');
    }
    expect($ask('viewer-greedy-000000000'))->toBe(429);
    expect($ask('viewer-other-0000000000'))->toBe(200);
    $this->getJson('/api/public/agents?viewer_id[]=x')->assertOk();
});

test('one address still has a ceiling, whatever viewer it claims to be', function () {
    foreach (range(1, 240) as $i) {
        $this->getJson('/api/public/agents?viewer_id='.sprintf('viewer-%016d', $i))->assertOk();
    }
    $this->getJson('/api/public/agents?viewer_id=viewer-0000000000000999')->assertStatus(429);
});
