<?php

use App\Models\Admin;
use App\Models\Agent;
use App\Models\AgentToken;
use App\Models\Notice;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->admin = Admin::create([
        'email' => 'kidus@kemerbet.com',
        'password' => 'secret-password',
        'name' => 'Kidus',
    ]);

    $this->agent = Agent::create([
        'display_number' => 7,
        'telegram_username' => 'NOTICES7',
        'status' => 'active',
    ]);

    $this->tokenValue = bin2hex(random_bytes(32));
    AgentToken::create([
        'agent_id' => $this->agent->id,
        'token' => $this->tokenValue,
        'created_at' => now(),
    ]);
});

// 1. Agent state includes visible notices in the expected shape
test('agent state includes currently visible notices', function () {
    $notice = Notice::create([
        'title' => 'Heads up',
        'body' => 'New payout schedule this weekend.',
        'priority' => 'urgent',
        'created_by' => $this->admin->id,
    ]);

    $response = $this->getJson("/api/agent/{$this->tokenValue}/state");

    $response->assertOk();
    $notices = $response->json('notices');
    expect($notices)->toHaveCount(1);
    expect($notices[0]['id'])->toBe($notice->id)
        ->and($notices[0]['title'])->toBe('Heads up')
        ->and($notices[0]['body'])->toBe('New payout schedule this weekend.')
        ->and($notices[0]['priority'])->toBe('urgent')
        ->and($notices[0]['agent_display_mode'])->toBe('popup');
    expect($notices[0])->toHaveKey('created_at');
    expect($notices[0]['button_label'])->toBeNull()
        ->and($notices[0]['button_url'])->toBeNull()
        ->and($notices[0]['popup_min_width'])->toBe(480)
        ->and($notices[0]['popup_min_height'])->toBe(600)
        ->and($notices[0]['popup_border_radius'])->toBe(0)
        ->and($notices[0]['popup_overlay'])->toBeTrue()
        ->and($notices[0]['popup_dont_show_again'])->toBeFalse();
    expect($notices[0])->toHaveKey('updated_at');
});

test('agent state exposes the chosen display mode without including player-only notices', function () {
    $board = Notice::create([
        'body' => 'Shared inline announcement',
        'audience' => 'both',
        'agent_display_mode' => 'board',
        'created_by' => $this->admin->id,
    ]);
    $popup = Notice::create([
        'body' => 'Agent popup announcement',
        'agent_display_mode' => 'popup',
        'created_by' => $this->admin->id,
    ]);
    Notice::create([
        'body' => 'Player announcement',
        'audience' => 'player',
        'agent_display_mode' => 'popup',
        'created_by' => $this->admin->id,
    ]);

    $response = $this->getJson("/api/agent/{$this->tokenValue}/state")->assertOk();
    $notices = collect($response->json('notices'))->keyBy('id');

    expect($notices)->toHaveCount(2)
        ->and($notices[$board->id]['agent_display_mode'])->toBe('board')
        ->and($notices[$popup->id]['agent_display_mode'])->toBe('popup');
});

test('agent state includes notice button label and url when both are set', function () {
    Notice::create([
        'title' => 'Join',
        'body' => 'Please join the group.',
        'button_label' => 'Join Telegram group',
        'button_url' => 'https://t.me/kemerbet_agents',
        'created_by' => $this->admin->id,
    ]);
    Notice::create([
        'body' => 'No action needed.',
        'created_by' => $this->admin->id,
    ]);

    $response = $this->getJson("/api/agent/{$this->tokenValue}/state");

    $response->assertOk();
    $notices = collect($response->json('notices'));

    $withButton = $notices->firstWhere('title', 'Join');
    $plain = $notices->firstWhere('body', 'No action needed.');

    expect($withButton['button_label'])->toBe('Join Telegram group')
        ->and($withButton['button_url'])->toBe('https://t.me/kemerbet_agents');
    expect($plain['button_label'])->toBeNull()
        ->and($plain['button_url'])->toBeNull();
});

// 2. Hidden notices (scheduled, expired, off) are not included
test('agent state excludes scheduled, expired, and inactive notices', function () {
    $visible = Notice::create([
        'body' => 'Visible now',
        'created_by' => $this->admin->id,
    ]);
    Notice::create([
        'body' => 'Future notice',
        'starts_at' => now()->addDay(),
        'created_by' => $this->admin->id,
    ]);
    Notice::create([
        'body' => 'Expired notice',
        'ends_at' => now()->subHour(),
        'created_by' => $this->admin->id,
    ]);
    Notice::create([
        'body' => 'Switched off',
        'is_active' => false,
        'created_by' => $this->admin->id,
    ]);

    $response = $this->getJson("/api/agent/{$this->tokenValue}/state");

    $response->assertOk();
    $notices = $response->json('notices');
    expect($notices)->toHaveCount(1);
    expect($notices[0]['id'])->toBe($visible->id);
});

// 3. Empty list when no notices exist
test('agent state returns empty notices array when none exist', function () {
    $response = $this->getJson("/api/agent/{$this->tokenValue}/state");

    $response->assertOk();
    expect($response->json('notices'))->toBe([]);
});
