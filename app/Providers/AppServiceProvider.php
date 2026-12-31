<?php

namespace App\Providers;

use App\Services\NotificationDispatcher;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        // Without an explicit binding the container would autowire the
        // dispatcher's optional WebPush parameter, building the VAPID
        // client on every resolve. Let the dispatcher create it lazily.
        $this->app->bind(NotificationDispatcher::class, fn () => new NotificationDispatcher);
    }

    public function boot(): void
    {
        RateLimiter::for('admin-login', function (Request $request) {
            return Limit::perMinutes(15, 5)->by($request->ip());
        });

        RateLimiter::for('agent-actions', function (Request $request) {
            return Limit::perMinute(60)->by($request->ip());
        });

        RateLimiter::for('public-api', function (Request $request) {
            // Many players share one phone-network address, so each viewer has
            // their own limit, under a generous ceiling per address. The page
            // asks twice a minute, plus once each time it is reopened.
            $viewer = $request->query('viewer_id', '');
            $viewer = is_string($viewer) ? substr($viewer, 0, 64) : '';

            return [
                Limit::perMinute(60)->by('agents-viewer|'.$request->ip().'|'.$viewer),
                Limit::perMinute(240)->by('agents-ip|'.$request->ip()),
            ];
        });

        RateLimiter::for('public-clicks', function (Request $request) {
            return Limit::perMinute(30)->by($request->ip());
        });

        RateLimiter::for('public-visits', function (Request $request) {
            return Limit::perMinute(60)->by($request->ip());
        });

        // The random list: opened by the player, then checked twice a minute.
        RateLimiter::for('public-draw', function (Request $request) {
            $device = $request->input('device_id');
            $device = is_string($device) ? substr($device, 0, 64) : '';

            return [
                Limit::perMinute(30)->by('draw-dev|'.$request->ip().'|'.$device),
                Limit::perMinute(240)->by('draw-ip|'.$request->ip()),
            ];
        });

        // Pair endpoints: per device (so players sharing a carrier IP don't
        // block each other) plus a generous per-IP ceiling.
        RateLimiter::for('public-pair', function (Request $request) {
            $device = substr((string) $request->input('device_id', ''), 0, 64);

            return [
                Limit::perMinute(20)->by('pair-dev|'.$request->ip().'|'.$device),
                Limit::perMinute(240)->by('pair-ip|'.$request->ip()),
            ];
        });
    }
}
