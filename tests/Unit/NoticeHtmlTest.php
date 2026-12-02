<?php

use App\Support\NoticeHtml;

test('plain text notice bodies are stored unchanged', function () {
    $body = "Line one\n2 < 3 and a < b";

    expect(NoticeHtml::sanitize($body))->toBe($body);
    expect(NoticeHtml::isEmpty($body))->toBeFalse();
});

test('notice html keeps the allowlist and drops scripts and unsafe links', function () {
    $clean = NoticeHtml::sanitize(
        '<p onclick="alert(1)">Hello <strong>there</strong></p>'
        .'<script>alert(1)</script>'
        .'<a href="javascript:alert(1)">bad</a>'
        .'<a href="https://t.me/kemerbet_agents">Join</a>'
    );

    expect($clean)->toContain('<strong>there</strong>')
        ->and($clean)->toContain('https://t.me/kemerbet_agents')
        ->and($clean)->toContain('>Join</a>')
        ->and($clean)->not->toContain('script')
        ->and($clean)->not->toContain('onclick')
        ->and($clean)->not->toContain('javascript:');
});

test('a notice body that is only a script is empty', function () {
    expect(NoticeHtml::isEmpty(NoticeHtml::sanitize('<script>alert(1)</script>')))->toBeTrue();
});
