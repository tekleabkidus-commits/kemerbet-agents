<?php

use App\Models\Admin;
use App\Models\Agent;
use App\Models\Notice;
use App\Models\NotificationLog;
use App\Models\PushSubscription;
use App\Services\NotificationDispatcher;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Laravel\Sanctum\Http\Middleware\EnsureFrontendRequestsAreStateful;
use Minishlink\WebPush\MessageSentReport;
use Minishlink\WebPush\WebPush;
use Psr\Http\Message\RequestInterface;
use Psr\Http\Message\UriInterface;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->admin = Admin::create([
        'email' => 'kidus@kemerbet.com',
        'password' => 'secret-password',
        'name' => 'Kidus',
    ]);

    $this->withHeaders(['Origin' => 'http://localhost:8001']);
});

function noticeAttributes(array $overrides = []): array
{
    return array_merge([
        'body' => 'Payout schedule changed for the weekend.',
    ], $overrides);
}

// 1. Create with defaults
test('admin can create a notice with defaults', function () {
    $response = $this->actingAs($this->admin)
        ->postJson('/api/admin/notices', noticeAttributes());

    $response->assertStatus(201);
    expect($response->json('data.body'))->toBe('Payout schedule changed for the weekend.');
    expect($response->json('data.priority'))->toBe('info');
    expect($response->json('data.agent_display_mode'))->toBe('board');
    expect($response->json('data.is_active'))->toBeTrue();
    expect($response->json('data.status'))->toBe('active');

    $this->assertDatabaseHas('notices', [
        'body' => 'Payout schedule changed for the weekend.',
        'created_by' => $this->admin->id,
    ]);
});

test('admin can choose either agent notice presentation', function (string $mode) {
    $response = $this->actingAs($this->admin)
        ->postJson('/api/admin/notices', noticeAttributes([
            'audience' => 'both',
            'agent_display_mode' => $mode,
        ]));

    $response->assertCreated()
        ->assertJsonPath('data.audience', 'both')
        ->assertJsonPath('data.agent_display_mode', $mode);

    $this->assertDatabaseHas('notices', [
        'id' => $response->json('data.id'),
        'agent_display_mode' => $mode,
    ]);
})->with(['board', 'popup']);

test('invalid agent display modes cannot be created or replace a saved mode', function () {
    $notice = Notice::create(noticeAttributes([
        'created_by' => $this->admin->id,
        'agent_display_mode' => 'board',
    ]));

    foreach (['modal', '', null] as $invalid) {
        $this->actingAs($this->admin)
            ->postJson('/api/admin/notices', noticeAttributes(['agent_display_mode' => $invalid]))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['agent_display_mode']);

        $this->actingAs($this->admin)
            ->putJson("/api/admin/notices/{$notice->id}", ['agent_display_mode' => $invalid])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['agent_display_mode']);
    }

    expect(Notice::count())->toBe(1)
        ->and($notice->fresh()->agent_display_mode)->toBe('board');
});

test('partial notice edits preserve presentation and changing it preserves popup settings', function () {
    $notice = Notice::create(noticeAttributes([
        'created_by' => $this->admin->id,
        'agent_display_mode' => 'board',
        'popup_min_width' => 420,
        'popup_overlay' => false,
    ]));

    $this->actingAs($this->admin)
        ->putJson("/api/admin/notices/{$notice->id}", ['body' => 'Updated message'])
        ->assertOk()
        ->assertJsonPath('data.agent_display_mode', 'board');

    $this->actingAs($this->admin)
        ->putJson("/api/admin/notices/{$notice->id}", ['agent_display_mode' => 'popup'])
        ->assertOk()
        ->assertJsonPath('data.agent_display_mode', 'popup')
        ->assertJsonPath('data.popup_min_width', 420)
        ->assertJsonPath('data.popup_overlay', false);

    $this->actingAs($this->admin)
        ->putJson("/api/admin/notices/{$notice->id}", ['priority' => 'urgent'])
        ->assertOk()
        ->assertJsonPath('data.agent_display_mode', 'popup');

    expect($notice->fresh()->body)->toBe('Updated message');
});

test('the display-mode migration preserves legacy notices and their popup configuration', function () {
    $migration = require database_path('migrations/2026_12_21_000010_add_agent_display_mode_to_notices_table.php');
    $migration->down();

    $id = DB::table('notices')->insertGetId([
        'body' => 'Existing announcement',
        'created_by' => $this->admin->id,
        'popup_min_width' => 420,
        'created_at' => now(),
        'updated_at' => now(),
    ]);

    $migration->up();

    $notice = Notice::findOrFail($id);
    expect($notice->agent_display_mode)->toBe('popup')
        ->and($notice->body)->toBe('Existing announcement')
        ->and($notice->popup_min_width)->toBe(420);
});

// 2. Create with full fields
test('admin can create an urgent scheduled notice', function () {
    $response = $this->actingAs($this->admin)
        ->postJson('/api/admin/notices', noticeAttributes([
            'title' => 'Maintenance',
            'priority' => 'urgent',
            'starts_at' => now()->addDay()->toDateTimeString(),
            'ends_at' => now()->addDays(2)->toDateTimeString(),
        ]));

    $response->assertStatus(201);
    expect($response->json('data.priority'))->toBe('urgent');
    expect($response->json('data.status'))->toBe('scheduled');
});

// 3. Validation: body required, max length, priority whitelist
test('create validation rejects missing body, long body, and bad priority', function () {
    $this->actingAs($this->admin)
        ->postJson('/api/admin/notices', [])
        ->assertStatus(422)
        ->assertJsonValidationErrors(['body']);

    $this->actingAs($this->admin)
        ->postJson('/api/admin/notices', noticeAttributes(['body' => str_repeat('a', 5001)]))
        ->assertStatus(422)
        ->assertJsonValidationErrors(['body']);

    $this->actingAs($this->admin)
        ->postJson('/api/admin/notices', noticeAttributes(['priority' => 'loud']))
        ->assertStatus(422)
        ->assertJsonValidationErrors(['priority']);
});

test('notice button fields are saved together and rejected when incomplete or not http(s)', function () {
    $this->actingAs($this->admin)
        ->postJson('/api/admin/notices', noticeAttributes([
            'button_label' => 'Join Telegram group',
            'button_url' => 'https://t.me/kemerbet_agents',
        ]))
        ->assertStatus(201)
        ->assertJsonPath('data.button_label', 'Join Telegram group')
        ->assertJsonPath('data.button_url', 'https://t.me/kemerbet_agents');

    $this->assertDatabaseHas('notices', [
        'button_label' => 'Join Telegram group',
        'button_url' => 'https://t.me/kemerbet_agents',
    ]);

    $this->actingAs($this->admin)
        ->postJson('/api/admin/notices', noticeAttributes([
            'button_label' => '   ',
            'button_url' => '',
        ]))
        ->assertStatus(201)
        ->assertJsonPath('data.button_label', null)
        ->assertJsonPath('data.button_url', null);

    $this->actingAs($this->admin)
        ->postJson('/api/admin/notices', noticeAttributes([
            'button_label' => str_repeat('a', 40),
            'button_url' => 'http://example.com/ok',
        ]))
        ->assertStatus(201);

    $this->actingAs($this->admin)
        ->postJson('/api/admin/notices', noticeAttributes([
            'button_label' => 'Join',
        ]))
        ->assertStatus(422)
        ->assertJsonValidationErrors(['button_url']);

    $this->actingAs($this->admin)
        ->postJson('/api/admin/notices', noticeAttributes([
            'button_url' => 'https://t.me/kemerbet_agents',
        ]))
        ->assertStatus(422)
        ->assertJsonValidationErrors(['button_label']);

    $this->actingAs($this->admin)
        ->postJson('/api/admin/notices', noticeAttributes([
            'button_label' => 'Files',
            'button_url' => 'ftp://files.example.com/a',
        ]))
        ->assertStatus(422)
        ->assertJsonValidationErrors(['button_url']);

    $this->actingAs($this->admin)
        ->postJson('/api/admin/notices', noticeAttributes([
            'button_label' => 'Bad',
            'button_url' => 'javascript:alert(1)',
        ]))
        ->assertStatus(422)
        ->assertJsonValidationErrors(['button_url']);

    $this->actingAs($this->admin)
        ->postJson('/api/admin/notices', noticeAttributes([
            'button_label' => str_repeat('a', 41),
            'button_url' => 'https://t.me/kemerbet_agents',
        ]))
        ->assertStatus(422)
        ->assertJsonValidationErrors(['button_label']);
});

test('updating a notice can set and clear its button without dropping it on other edits', function () {
    $notice = Notice::create(noticeAttributes([
        'created_by' => $this->admin->id,
        'button_label' => 'Join',
        'button_url' => 'https://t.me/kemerbet_agents',
    ]));

    $this->actingAs($this->admin)
        ->putJson("/api/admin/notices/{$notice->id}", [
            'body' => 'Updated body',
        ])
        ->assertOk();

    expect($notice->fresh()->button_label)->toBe('Join')
        ->and($notice->fresh()->button_url)->toBe('https://t.me/kemerbet_agents');

    $this->actingAs($this->admin)
        ->putJson("/api/admin/notices/{$notice->id}", [
            'button_label' => 'Watch video',
            'button_url' => 'https://example.com/watch',
        ])
        ->assertOk()
        ->assertJsonPath('data.button_label', 'Watch video');

    $this->actingAs($this->admin)
        ->putJson("/api/admin/notices/{$notice->id}", [
            'button_label' => 'Only label',
        ])
        ->assertStatus(422)
        ->assertJsonValidationErrors(['button_url']);

    expect($notice->fresh()->button_label)->toBe('Watch video')
        ->and($notice->fresh()->button_url)->toBe('https://example.com/watch');

    $this->actingAs($this->admin)
        ->putJson("/api/admin/notices/{$notice->id}", [
            'button_label' => '',
            'button_url' => '   ',
        ])
        ->assertOk()
        ->assertJsonPath('data.button_label', null)
        ->assertJsonPath('data.button_url', null);

    expect($notice->fresh()->button_label)->toBeNull()
        ->and($notice->fresh()->button_url)->toBeNull();
});

test('same-origin admin requests on 127.0.0.1 are stateful', function () {
    $request = Request::create('http://127.0.0.1:8001/api/admin/notices', 'GET');
    $request->headers->set('Referer', 'http://127.0.0.1:8001/admin/notices');

    expect(EnsureFrontendRequestsAreStateful::fromFrontend($request))->toBeTrue();

    $foreign = Request::create('http://127.0.0.1:8001/api/admin/notices', 'GET');
    $foreign->headers->set('Origin', 'https://evil.example');

    expect(EnsureFrontendRequestsAreStateful::fromFrontend($foreign))->toBeFalse();
});

test('notice body is sanitized and popup settings are stored', function () {
    $this->actingAs($this->admin)
        ->postJson('/api/admin/notices', noticeAttributes([
            'body' => '<p>Hello <strong>team</strong></p><script>alert(1)</script>',
            'popup_min_width' => 420,
            'popup_min_height' => 520,
            'popup_border_radius' => 12,
            'popup_overlay' => false,
            'popup_dont_show_again' => true,
        ]))
        ->assertStatus(201)
        ->assertJsonPath('data.popup_min_width', 420)
        ->assertJsonPath('data.popup_min_height', 520)
        ->assertJsonPath('data.popup_border_radius', 12)
        ->assertJsonPath('data.popup_overlay', false)
        ->assertJsonPath('data.popup_dont_show_again', true);

    $body = Notice::query()->latest('id')->value('body');
    expect($body)->toContain('<strong>team</strong>')
        ->and($body)->not->toContain('script');

    $this->actingAs($this->admin)
        ->postJson('/api/admin/notices', noticeAttributes([
            'body' => '<script>alert(1)</script>',
        ]))
        ->assertStatus(422)
        ->assertJsonValidationErrors(['body']);

    $this->actingAs($this->admin)
        ->postJson('/api/admin/notices', noticeAttributes([
            'popup_min_width' => 10,
            'popup_border_radius' => 80,
        ]))
        ->assertStatus(422)
        ->assertJsonValidationErrors(['popup_min_width', 'popup_border_radius']);
});

// 4. Validation: ends_at must be after starts_at when both present
test('create validation rejects ends_at before starts_at', function () {
    $this->actingAs($this->admin)
        ->postJson('/api/admin/notices', noticeAttributes([
            'starts_at' => now()->addDays(2)->toDateTimeString(),
            'ends_at' => now()->addDay()->toDateTimeString(),
        ]))
        ->assertStatus(422)
        ->assertJsonValidationErrors(['ends_at']);
});

// 5. Index lists all notices with computed status
test('index lists all notices including inactive and expired with status field', function () {
    $active = Notice::create(noticeAttributes(['body' => 'Active one', 'created_by' => $this->admin->id]));
    $scheduled = Notice::create(noticeAttributes([
        'body' => 'Scheduled one',
        'starts_at' => now()->addDay(),
        'created_by' => $this->admin->id,
    ]));
    $expired = Notice::create(noticeAttributes([
        'body' => 'Expired one',
        'ends_at' => now()->subHour(),
        'created_by' => $this->admin->id,
    ]));
    $off = Notice::create(noticeAttributes([
        'body' => 'Off one',
        'is_active' => false,
        'created_by' => $this->admin->id,
    ]));

    $response = $this->actingAs($this->admin)->getJson('/api/admin/notices');

    $response->assertOk();
    expect($response->json('meta.total'))->toBe(4);

    $statuses = collect($response->json('data'))->pluck('status', 'id');
    expect($statuses[$active->id])->toBe('active')
        ->and($statuses[$scheduled->id])->toBe('scheduled')
        ->and($statuses[$expired->id])->toBe('expired')
        ->and($statuses[$off->id])->toBe('off');
});

// 6. Update
test('admin can update a notice', function () {
    $notice = Notice::create(noticeAttributes(['created_by' => $this->admin->id]));

    $response = $this->actingAs($this->admin)
        ->putJson("/api/admin/notices/{$notice->id}", [
            'body' => 'Updated body',
            'priority' => 'urgent',
        ]);

    $response->assertOk();
    expect($response->json('data.body'))->toBe('Updated body');
    expect($response->json('data.priority'))->toBe('urgent');

    $this->assertDatabaseHas('notices', ['id' => $notice->id, 'body' => 'Updated body']);
});

// 7. Toggle flips is_active both ways
test('toggle flips is_active', function () {
    $notice = Notice::create(noticeAttributes(['created_by' => $this->admin->id]));

    $off = $this->actingAs($this->admin)->postJson("/api/admin/notices/{$notice->id}/toggle");
    $off->assertOk();
    expect($off->json('data.is_active'))->toBeFalse();
    expect($off->json('data.status'))->toBe('off');

    $on = $this->actingAs($this->admin)->postJson("/api/admin/notices/{$notice->id}/toggle");
    $on->assertOk();
    expect($on->json('data.is_active'))->toBeTrue();
});

// 8. Soft delete
test('admin can soft delete a notice', function () {
    $notice = Notice::create(noticeAttributes(['created_by' => $this->admin->id]));

    $this->actingAs($this->admin)
        ->deleteJson("/api/admin/notices/{$notice->id}")
        ->assertStatus(204);

    $this->assertSoftDeleted('notices', ['id' => $notice->id]);
});

// 9. Unauthenticated access rejected
test('unauthenticated user cannot access notice endpoints', function () {
    $notice = Notice::create(noticeAttributes(['created_by' => $this->admin->id]));

    $this->getJson('/api/admin/notices')->assertUnauthorized();
    $this->postJson('/api/admin/notices', noticeAttributes())->assertUnauthorized();
    $this->putJson("/api/admin/notices/{$notice->id}", noticeAttributes())->assertUnauthorized();
    $this->postJson("/api/admin/notices/{$notice->id}/toggle")->assertUnauthorized();
    $this->deleteJson("/api/admin/notices/{$notice->id}")->assertUnauthorized();
});

// =====================================================================
// Push dispatch on create
// =====================================================================

// 10. Push dispatched to subscribed active agents when send_push and visible
test('push is dispatched on create when send_push and notice is visible', function () {
    $subscribed = Agent::create(['display_number' => 1, 'telegram_username' => 'SUBBED', 'status' => 'active']);
    PushSubscription::factory()->for($subscribed)->create();

    $unsubscribed = Agent::create(['display_number' => 2, 'telegram_username' => 'NOSUB', 'status' => 'active']);

    $body = str_repeat('Long notice body. ', 20);

    $mock = $this->mock(NotificationDispatcher::class);
    $mock->expects('dispatchAndLog')
        ->once()
        ->withArgs(function ($agent, $type, $payload) use ($subscribed, $body) {
            return $agent->id === $subscribed->id
                && $type === NotificationLog::TYPE_ADMIN_NOTICE
                && $payload['title'] === 'Notice from Kemerbet'
                && $payload['body'] === Str::limit($body, 120);
        });

    $this->actingAs($this->admin)
        ->postJson('/api/admin/notices', noticeAttributes([
            'body' => $body,
            'send_push' => true,
        ]))
        ->assertStatus(201);
});

// 11. No push when send_push is false
test('no push is dispatched when send_push is false', function () {
    $agent = Agent::create(['display_number' => 1, 'telegram_username' => 'SUBBED', 'status' => 'active']);
    PushSubscription::factory()->for($agent)->create();

    $mock = $this->mock(NotificationDispatcher::class);
    $mock->shouldNotReceive('dispatchAndLog');

    $this->actingAs($this->admin)
        ->postJson('/api/admin/notices', noticeAttributes())
        ->assertStatus(201);
});

// 12. No push when notice is not currently visible (scheduled in the future)
test('no push is dispatched when notice is scheduled for the future', function () {
    $agent = Agent::create(['display_number' => 1, 'telegram_username' => 'SUBBED', 'status' => 'active']);
    PushSubscription::factory()->for($agent)->create();

    $mock = $this->mock(NotificationDispatcher::class);
    $mock->shouldNotReceive('dispatchAndLog');

    $this->actingAs($this->admin)
        ->postJson('/api/admin/notices', noticeAttributes([
            'send_push' => true,
            'starts_at' => now()->addDay()->toDateTimeString(),
        ]))
        ->assertStatus(201);
});

// 13. Integration: real dispatcher writes notification_log with TYPE_ADMIN_NOTICE
test('push logs admin_notice in notification_log on successful delivery', function () {
    $agent = Agent::create(['display_number' => 1, 'telegram_username' => 'SUBBED', 'status' => 'active']);
    $sub = PushSubscription::factory()->for($agent)->create();

    $uri = Mockery::mock(UriInterface::class);
    $uri->allows('__toString')->andReturn($sub->endpoint);
    $request = Mockery::mock(RequestInterface::class);
    $request->allows('getUri')->andReturn($uri);
    $report = new MessageSentReport($request, null, true, 'OK');

    $webPush = Mockery::mock(WebPush::class);
    $webPush->expects('queueNotification')->once();
    $webPush->expects('flush')->andReturn((function () use ($report) {
        yield $report;
    })());

    $this->app->bind(NotificationDispatcher::class, fn () => new NotificationDispatcher($webPush));

    $this->actingAs($this->admin)
        ->postJson('/api/admin/notices', noticeAttributes(['send_push' => true]))
        ->assertStatus(201);

    $log = NotificationLog::where('agent_id', $agent->id)->sole();
    expect($log->notification_type)->toBe(NotificationLog::TYPE_ADMIN_NOTICE)
        ->and($log->payload['title'])->toBe('Notice from Kemerbet');
});
