<?php

use App\Models\Admin;
use App\Models\Agent;
use App\Models\ClickEvent;
use App\Services\DailyStatsService;
use App\Services\StatsService;
use Carbon\Carbon;
use Database\Seeders\AdminSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;

uses(RefreshDatabase::class);

beforeEach(function () {
    Cache::flush();
    $this->seed(AdminSeeder::class);
    $this->agent = Agent::create(['display_number' => 1, 'telegram_username' => 'CLICKS1', 'status' => 'active']);
});

afterEach(fn () => Carbon::setTestNow());

function storedClick(Agent $agent, ?string $intent, string $at, ?float $amount = null): void
{
    ClickEvent::create([
        'agent_id' => $agent->id, 'click_type' => 'deposit', 'intent' => $intent,
        'amount' => $amount, 'visitor_id' => 'v1', 'ip_address' => '127.0.0.1',
        'payment_methods' => ['telebirr'], 'created_at' => Carbon::parse($at),
    ]);
}

it('does not count withdrawal clicks as deposits', function () {
    Carbon::setTestNow(Carbon::parse('2026-05-10 12:00:00'));
    storedClick($this->agent, null, '2026-05-10 09:00:00');
    storedClick($this->agent, 'deposit', '2026-05-10 10:00:00');
    storedClick($this->agent, 'withdrawal', '2026-05-10 11:00:00', 500);

    $start = Carbon::parse('2026-05-10');
    $rollup = app(DailyStatsService::class);
    $stats = app(StatsService::class);

    expect($rollup->computeAgentDay($this->agent->id, $start, $start->copy()->addDay())['deposit_clicks'])->toBe(2)
        ->and($rollup->computeSiteDay($start, $start->copy()->addDay())['deposit_clicks'])->toBe(2)
        ->and($stats->agentPerformance($start, $start, null, null, null)['agents'][0]['deposit_clicks'])->toBe(2)
        ->and($stats->funnel($start, $start, null, null, null)['current']['deposit_clicks'])->toBe(2);

    $this->actingAs(Admin::firstOrFail())
        ->getJson('/api/admin/agents')
        ->assertJsonPath('data.0.clicks_today', 2);
});

it('counts withdrawal requests by the Ethiopian day', function () {
    Carbon::setTestNow(Carbon::parse('2026-05-10 23:59:00'));
    storedClick($this->agent, 'withdrawal', '2026-05-09 22:30:00', 100);
    storedClick($this->agent, 'withdrawal', '2026-05-10 00:30:00', 200);
    storedClick($this->agent, 'withdrawal', '2026-05-10 22:30:00', 300);

    $day = Carbon::parse('2026-05-10');
    $demand = app(StatsService::class)->withdrawalDemand($day, $day);

    expect($demand['total_requests'])->toBe(2)
        ->and($demand['total_amount'])->toBe(500.0);
});

it('records a withdrawal click on an agent whose limit is too low as unmet', function () {
    $this->postJson("/api/public/agents/{$this->agent->id}/click", [
        'intent' => 'withdrawal', 'amount' => 50000, 'source' => 'partial',
    ])->assertOk();

    $demand = app(StatsService::class)->withdrawalDemand(now()->startOfDay(), now()->startOfDay());

    expect($demand['unmet'])->toBe(1);
});
