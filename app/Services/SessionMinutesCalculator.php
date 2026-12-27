<?php

namespace App\Services;

use App\Models\StatusEvent;
use Carbon\Carbon;
use Carbon\CarbonInterface;

/**
 * Computes the minutes an agent was really online within an arbitrary
 * [rangeStart, rangeEnd) time window.
 *
 * Used by AgentMetricsService (today's metrics on agent page)
 * and DailyStatsService (nightly rollup into daily_stats).
 *
 * The agent's events are replayed in order as ONE timeline, so a minute can
 * never be counted twice, however often the agent taps "go online". Time that
 * has not happened yet is never counted.
 */
class SessionMinutesCalculator
{
    /** Events that (re)start the timer. */
    private const ONLINE_EVENTS = [
        StatusEvent::EVENT_WENT_ONLINE,
        StatusEvent::EVENT_EXTENDED,
    ];

    /** Events that take the agent offline, including by an admin. */
    private const OFFLINE_EVENTS = [
        StatusEvent::EVENT_WENT_OFFLINE,
        StatusEvent::EVENT_SESSION_EXPIRED,
        StatusEvent::EVENT_DISABLED_BY_ADMIN,
        StatusEvent::EVENT_TOKEN_REGENERATED,
        StatusEvent::EVENT_DELETED_BY_ADMIN,
    ];

    private const FALLBACK_DURATION_MINUTES = 60;

    /**
     * Compute total minutes agent was live within [rangeStart, rangeEnd).
     */
    public function calculate(int $agentId, Carbon $rangeStart, Carbon $rangeEnd): int
    {
        // Timestamps are stored as app-timezone strings, so the query bounds
        // must be in the app timezone too.
        $timezone = config('app.timezone');
        $start = $rangeStart->copy()->setTimezone($timezone);
        $end = $rangeEnd->copy()->min(now())->setTimezone($timezone);

        if ($end->lte($start)) {
            return 0;
        }

        $lifecycle = StatusEvent::where('agent_id', $agentId)
            ->whereIn('event_type', [...self::ONLINE_EVENTS, ...self::OFFLINE_EVENTS]);

        // The last event before the range tells us whether the agent was
        // already online when the range began (overnight sessions).
        $before = (clone $lifecycle)
            ->where('created_at', '<', $start)
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->first();

        $events = $lifecycle
            ->where('created_at', '>=', $start)
            ->where('created_at', '<', $end)
            ->orderBy('created_at')
            ->orderBy('id')
            ->get();

        if ($before) {
            $events->prepend($before);
        }

        $totalMinutes = 0.0;

        // Each online event keeps the agent live until its timer runs out or
        // the next event happens, whichever comes first.
        foreach ($events as $i => $event) {
            if (! in_array($event->event_type, self::ONLINE_EVENTS, true)) {
                continue;
            }

            $liveUntil = $event->created_at->copy()
                ->addMinutes($event->duration_minutes ?? self::FALLBACK_DURATION_MINUTES)
                ->min($events[$i + 1]->created_at ?? $end);

            $totalMinutes += $this->overlapMinutes($event->created_at, $liveUntil, $start, $end);
        }

        // Rounded first so 59.9999 from float sums is not cut down to 59.
        return (int) floor(round($totalMinutes, 4));
    }

    private function overlapMinutes(
        CarbonInterface $from,
        CarbonInterface $to,
        CarbonInterface $rangeStart,
        CarbonInterface $rangeEnd,
    ): float {
        return max(0.0, $from->max($rangeStart)->diffInMinutes($to->min($rangeEnd)));
    }
}
