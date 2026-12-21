<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\CreateNoticeRequest;
use App\Http\Requests\Admin\UpdateNoticeRequest;
use App\Models\Agent;
use App\Models\Notice;
use App\Models\NotificationLog;
use App\Services\NotificationDispatcher;
use App\Support\NoticeHtml;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class NoticeController extends Controller
{
    public function __construct(
        private readonly NotificationDispatcher $dispatcher,
    ) {}

    public function index(Request $request): JsonResponse
    {
        $perPage = min((int) $request->input('per_page', 25), 100);

        $paginator = Notice::orderByDesc('created_at')->paginate($perPage);

        return response()->json([
            'data' => $paginator->items(),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
            ],
        ]);
    }

    public function store(CreateNoticeRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $body = $this->cleanBody($validated['body']);

        $notice = Notice::create([
            'title' => $validated['title'] ?? null,
            'body' => $body,
            'priority' => $validated['priority'] ?? Notice::PRIORITY_INFO,
            'audience' => $validated['audience'] ?? Notice::AUDIENCE_AGENT,
            'agent_display_mode' => $validated['agent_display_mode'] ?? Notice::AGENT_DISPLAY_BOARD,
            'video_url' => $validated['video_url'] ?? null,
            'button_label' => $validated['button_label'] ?? null,
            'button_url' => $validated['button_url'] ?? null,
            'popup_min_width' => $validated['popup_min_width'] ?? 480,
            'popup_min_height' => $validated['popup_min_height'] ?? 600,
            'popup_border_radius' => $validated['popup_border_radius'] ?? 0,
            'popup_overlay' => $validated['popup_overlay'] ?? true,
            'popup_dont_show_again' => $validated['popup_dont_show_again'] ?? false,
            'is_active' => $validated['is_active'] ?? true,
            'starts_at' => $validated['starts_at'] ?? null,
            'ends_at' => $validated['ends_at'] ?? null,
            'send_push' => $validated['send_push'] ?? false,
            'created_by' => $request->user()->id,
        ]);

        $this->forgetPublicCache();

        if ($notice->send_push && $notice->isCurrentlyVisible()) {
            $this->pushToSubscribedAgents($notice);
        }

        return response()->json(['data' => $notice], 201);
    }

    public function update(UpdateNoticeRequest $request, Notice $notice): JsonResponse
    {
        $data = $request->validated();
        if (array_key_exists('body', $data)) {
            $data['body'] = $this->cleanBody($data['body']);
        }

        $notice->update($data);
        $this->forgetPublicCache();

        return response()->json(['data' => $notice->fresh()]);
    }

    public function toggle(Notice $notice): JsonResponse
    {
        $notice->update(['is_active' => ! $notice->is_active]);
        $this->forgetPublicCache();

        return response()->json(['data' => $notice->fresh()]);
    }

    public function destroy(Notice $notice): JsonResponse
    {
        $notice->delete();
        $this->forgetPublicCache();

        return response()->json(null, 204);
    }

    private function cleanBody(string $body): string
    {
        $clean = NoticeHtml::sanitize($body) ?? '';
        if (NoticeHtml::isEmpty($clean)) {
            throw ValidationException::withMessages([
                'body' => 'Message is required.',
            ]);
        }

        return $clean;
    }

    private function forgetPublicCache(): void
    {
        Cache::forget('public_agents');
    }

    /**
     * Web-push the notice to every active agent that has an active
     * push subscription. Delivery + notification_log handled by the
     * dispatcher (same pattern as agents:wakeup).
     */
    private function pushToSubscribedAgents(Notice $notice): void
    {
        $agents = Agent::where('status', Agent::STATUS_ACTIVE)
            ->whereHas('pushSubscriptions', fn ($query) => $query->active())
            ->get();

        foreach ($agents as $agent) {
            $token = $agent->activeToken?->token ?? 'unknown';

            $this->dispatcher->dispatchAndLog(
                $agent,
                NotificationLog::TYPE_ADMIN_NOTICE,
                [
                    'title' => 'Notice from Kemerbet',
                    'body' => Str::limit($notice->body, 120),
                    'url' => "/a/{$token}",
                ],
                $notice->created_at,
            );
        }
    }
}
