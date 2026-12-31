<?php

namespace App\Services;

use Closure;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * The shared cache behind GET /api/public/agents.
 *
 * This value is read on every player page load, so its size is what the cache
 * bill follows. It holds plain arrays only and is stored compressed.
 *
 * It lives 60 seconds at most, and is dropped at once when an agent changes
 * (see Agent::booted()), so players see a change on their next refresh.
 */
class PublicAgentsCache
{
    // Bump when the format changes: servers still running the old code during
    // a deploy then never read a value they don't understand.
    public const KEY = 'public_agents:v3';

    /** Changes on every forget(), so a list built just before is not kept. */
    public const VERSION_KEY = 'public_agents:version';

    public const TTL_SECONDS = 60;

    private const VERSION_TTL_SECONDS = 300;

    /**
     * The payload may hold 'next_expiry' (unix time): the moment the first
     * online agent's time runs out. The list is rebuilt then.
     */
    public static function remember(Closure $build): array
    {
        $cached = Cache::get(self::KEY);
        $payload = is_string($cached) ? self::unpack($cached) : null;

        if ($payload === null) {
            $version = Cache::get(self::VERSION_KEY);
            $payload = $build();

            // An agent changed while this list was being built: show it this
            // once, but let the next request build a fresh one.
            if (Cache::get(self::VERSION_KEY) === $version) {
                Cache::put(self::KEY, self::pack($payload), self::ttl($payload));
            }
        }

        return $payload;
    }

    public static function forget(): void
    {
        Cache::put(self::VERSION_KEY, Str::random(12), self::VERSION_TTL_SECONDS);
        Cache::forget(self::KEY);
    }

    /** Waits for an open transaction, so nobody rebuilds from the old rows. */
    public static function forgetAfterCommit(): void
    {
        DB::afterCommit(fn () => self::forget());
    }

    private static function ttl(array $payload): int
    {
        $next = $payload['next_expiry'] ?? null;

        return $next === null
            ? self::TTL_SECONDS
            : max(1, min(self::TTL_SECONDS, (int) $next - now()->getTimestamp()));
    }

    private static function pack(array $payload): string
    {
        return gzcompress(serialize($payload), 6);
    }

    /** Null when the value can't be read, so the caller rebuilds it. */
    private static function unpack(string $value): ?array
    {
        $raw = @gzuncompress($value);
        $payload = $raw === false ? null : @unserialize($raw, ['allowed_classes' => false]);

        return is_array($payload) ? $payload : null;
    }
}
