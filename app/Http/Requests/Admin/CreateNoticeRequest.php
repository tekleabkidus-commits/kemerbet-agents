<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class CreateNoticeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->normalizeNoticeButton();
    }

    public function rules(): array
    {
        return [
            'title' => ['nullable', 'string', 'max:150'],
            'body' => ['required', 'string', 'max:5000'],
            'priority' => ['nullable', 'string', 'in:urgent,info'],
            'audience' => ['nullable', 'string', 'in:agent,player,both'],
            'agent_display_mode' => ['sometimes', 'required', 'string', 'in:board,popup'],
            'video_url' => ['nullable', 'string', 'max:500', 'regex:/^$|^https?:\/\/(www\.)?(youtube\.com\/(watch\?v=|embed\/)|youtu\.be\/)[\w\-_]+|^https?:\/\/\S+\.(mp4|webm|mov)(\?\S*)?$|^https?:\/\/(iframe|player)\.mediadelivery\.net\/\S+$/i'],
            'button_label' => ['nullable', 'string', 'max:40', 'required_with:button_url'],
            'button_url' => ['nullable', 'string', 'max:500', 'url:http,https', 'required_with:button_label'],
            'popup_min_width' => ['nullable', 'integer', 'min:240', 'max:800'],
            'popup_min_height' => ['nullable', 'integer', 'min:200', 'max:900'],
            'popup_border_radius' => ['nullable', 'integer', 'min:0', 'max:48'],
            'popup_overlay' => ['nullable', 'boolean'],
            'popup_dont_show_again' => ['nullable', 'boolean'],
            'is_active' => ['nullable', 'boolean'],
            'starts_at' => ['nullable', 'date'],
            'ends_at' => $this->filled('starts_at')
                ? ['nullable', 'date', 'after:starts_at']
                : ['nullable', 'date'],
            'send_push' => ['nullable', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'button_label.required_with' => 'Button text is required when a button link is set.',
            'button_label.max' => 'Button text must be 40 characters or fewer.',
            'button_url.required_with' => 'A button link is required when button text is set.',
            'button_url.url' => 'The button link must be an http or https URL.',
        ];
    }

    /**
     * Blank button fields become null so "both empty" passes, and a label
     * or link made only of spaces is not stored.
     */
    private function normalizeNoticeButton(): void
    {
        $merge = [];

        foreach (['button_label', 'button_url'] as $field) {
            if (! $this->exists($field)) {
                continue;
            }

            $value = $this->input($field);
            if (! is_string($value)) {
                continue;
            }

            $trimmed = trim($value);
            $merge[$field] = $trimmed === '' ? null : $trimmed;
        }

        if ($merge !== []) {
            $this->merge($merge);
        }
    }
}
