<?php

namespace App\Services;

use Closure;
use Illuminate\Support\Facades\Cache;

/**
 * The shared 60-second cache behind GET /api/public/agents.
 *
 * This value is read on every player page load, so its size is what the cache
 * bill follows. It holds plain arrays only and is stored compressed.
 */
class PublicAgentsCache
{
    // v2: compressed string. The old key held another format, so servers still
    // running the old code during a deploy never read this one.
    public const KEY = 'public_agents:v2';

    public const TTL_SECONDS = 60;

    public static function remember(Closure $build): array
    {
        $cached = Cache::get(self::KEY);
        $payload = is_string($cached) ? self::unpack($cached) : null;

        if ($payload === null) {
            $payload = $build();
            Cache::put(self::KEY, self::pack($payload), self::TTL_SECONDS);
        }

        return $payload;
    }

    public static function forget(): void
    {
        Cache::forget(self::KEY);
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
