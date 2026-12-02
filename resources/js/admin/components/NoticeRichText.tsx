import { useEffect, useRef } from 'react';
import { editorValue, escapeHtml, hasNoticeHtml, sanitizeNoticeHtml } from '@agent/noticeHtml';

function toEditorHtml(value: string): string {
    if (!value) return '';
    if (hasNoticeHtml(value)) return sanitizeNoticeHtml(value);
    return escapeHtml(value).replace(/\n/g, '<br>');
}

export default function NoticeRichText({
    value,
    onChange,
}: {
    value: string;
    onChange: (next: string) => void;
}) {
    const ref = useRef<HTMLDivElement>(null);
    const last = useRef<string | null>(null);

    useEffect(() => {
        const area = ref.current;
        if (!area || last.current === value) return;
        area.innerHTML = toEditorHtml(value);
        last.current = value;
    }, [value]);

    function emit() {
        const next = editorValue(ref.current?.innerHTML ?? '');
        last.current = next;
        onChange(next);
    }

    function command(name: string, arg?: string) {
        ref.current?.focus();
        document.execCommand(name, false, arg);
        emit();
    }

    function addLink() {
        const url = window.prompt('Link URL (https://...)');
        if (!url) return;
        try {
            const parsed = new URL(url.trim());
            if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return;
            command('createLink', parsed.href);
        } catch {
            // Ignore addresses that are not http(s).
        }
    }

    return (
        <div className="rte">
            <div className="rte-bar" role="toolbar" aria-label="Formatting">
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => command('undo')}>Undo</button>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => command('redo')}>Redo</button>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => command('bold')}><b>B</b></button>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => command('italic')}><i>I</i></button>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => command('underline')}><u>U</u></button>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => command('strikeThrough')}><s>S</s></button>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => command('insertUnorderedList')}>List</button>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => command('insertOrderedList')}>1.</button>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={addLink}>Link</button>
            </div>
            <div
                ref={ref}
                className="rte-area"
                contentEditable
                role="textbox"
                aria-multiline="true"
                aria-label="Message"
                data-placeholder="What should agents know?"
                onInput={emit}
                onBlur={emit}
            />
        </div>
    );
}
