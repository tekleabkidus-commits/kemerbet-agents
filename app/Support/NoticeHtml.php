<?php

namespace App\Support;

use DOMDocument;
use DOMElement;
use DOMNode;
use DOMText;

/**
 * Allowlist sanitizer for notice bodies. Plain text (no tags) is returned
 * unchanged so existing rows keep rendering as written.
 */
class NoticeHtml
{
    /** @var array<string, string> */
    private const ALLOWED = [
        'p' => 'p',
        'div' => 'p',
        'br' => 'br',
        'b' => 'strong',
        'strong' => 'strong',
        'i' => 'em',
        'em' => 'em',
        'u' => 'u',
        's' => 's',
        'strike' => 's',
        'del' => 's',
        'ul' => 'ul',
        'ol' => 'ol',
        'li' => 'li',
        'a' => 'a',
    ];

    /** @var list<string> */
    private const DROP_WITH_CHILDREN = [
        'script',
        'style',
        'iframe',
        'object',
        'embed',
        'link',
        'meta',
    ];

    public static function sanitize(?string $html): ?string
    {
        if ($html === null) {
            return null;
        }

        if (! self::looksLikeHtml($html)) {
            return $html;
        }

        $dom = new DOMDocument;
        $previous = libxml_use_internal_errors(true);
        $dom->loadHTML(
            '<!DOCTYPE html><html><head><meta charset="UTF-8"></head><body>'.$html.'</body></html>',
            LIBXML_HTML_NODEFDTD
        );
        libxml_clear_errors();
        libxml_use_internal_errors($previous);

        $body = $dom->getElementsByTagName('body')->item(0);
        if (! $body instanceof DOMElement) {
            return '';
        }

        $out = new DOMDocument('1.0', 'UTF-8');
        $container = $out->createElement('div');
        $out->appendChild($container);

        foreach ($body->childNodes as $child) {
            self::clean($child, $out, $container);
        }

        $result = '';
        foreach ($container->childNodes as $child) {
            $result .= $out->saveHTML($child);
        }

        return $result;
    }

    public static function isEmpty(?string $html): bool
    {
        if ($html === null) {
            return true;
        }

        $text = html_entity_decode(strip_tags($html), ENT_QUOTES | ENT_HTML5, 'UTF-8');

        return trim($text) === '';
    }

    private static function looksLikeHtml(string $html): bool
    {
        return preg_match('/<\/?[a-z][a-z0-9]*\b/i', $html) === 1;
    }

    private static function clean(DOMNode $node, DOMDocument $out, DOMNode $parent): void
    {
        if ($node instanceof DOMText) {
            $parent->appendChild($out->createTextNode($node->textContent ?? ''));

            return;
        }

        if (! $node instanceof DOMElement) {
            return;
        }

        $tag = strtolower($node->tagName);
        if (in_array($tag, self::DROP_WITH_CHILDREN, true)) {
            return;
        }

        if (! isset(self::ALLOWED[$tag])) {
            foreach ($node->childNodes as $child) {
                self::clean($child, $out, $parent);
            }

            return;
        }

        $mapped = self::ALLOWED[$tag];
        if ($mapped === 'br') {
            $parent->appendChild($out->createElement('br'));

            return;
        }

        if ($mapped === 'a') {
            $href = trim($node->getAttribute('href'));
            if (preg_match('#^https?://#i', $href) !== 1) {
                foreach ($node->childNodes as $child) {
                    self::clean($child, $out, $parent);
                }

                return;
            }

            $link = $out->createElement('a');
            $link->setAttribute('href', $href);
            $link->setAttribute('target', '_blank');
            $link->setAttribute('rel', 'noopener noreferrer');
            foreach ($node->childNodes as $child) {
                self::clean($child, $out, $link);
            }
            $parent->appendChild($link);

            return;
        }

        $element = $out->createElement($mapped);
        foreach ($node->childNodes as $child) {
            self::clean($child, $out, $element);
        }
        $parent->appendChild($element);
    }
}
