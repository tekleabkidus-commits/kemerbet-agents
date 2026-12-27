import { useEffect, useId, useState, type ReactNode } from 'react';
import { isVideoUrl, type Settings } from './values';

export interface TabProps {
    form: Settings;
    update: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
}

export function Panel({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="panel">
            <div className="panel-head"><h2 className="panel-title">{title}</h2></div>
            <div className="panel-body"><div className="form-grid">{children}</div></div>
        </section>
    );
}

interface FieldProps {
    label: string;
    help?: ReactNode;
}

export function TextField({ label, help, value, onChange, placeholder, bad, maxLength, rows }: FieldProps & {
    value: string;
    onChange: (v: string) => void;
    placeholder?: string;
    bad?: boolean;
    maxLength?: number;
    rows?: number;
}) {
    const id = useId();
    const shared = { id, value, placeholder, maxLength, 'aria-invalid': bad || undefined };
    return (
        <div className="form-row">
            <label className="form-label" htmlFor={id}>{label}</label>
            {rows
                ? <textarea {...shared} rows={rows} className="form-textarea" onChange={(e) => onChange(e.target.value)} />
                : <input {...shared} type="text" className={`form-input${bad ? ' error' : ''}`} onChange={(e) => onChange(e.target.value)} />}
            {help && <div className="form-help">{help}</div>}
        </div>
    );
}

export function VideoField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
    const bad = !isVideoUrl(value);
    return (
        <TextField
            label={label}
            value={value}
            onChange={onChange}
            placeholder="https://youtu.be/..."
            bad={bad}
            help={bad ? 'This link will not work. Use YouTube, an .mp4 link, or Bunny Stream.' : 'Leave empty for no video.'}
        />
    );
}

export function NumberField({ label, help, value, onChange, min, max }: FieldProps & {
    value: number;
    onChange: (v: number) => void;
    min: number;
    max?: number;
}) {
    const id = useId();
    return (
        <div className="form-row">
            <label className="form-label" htmlFor={id}>{label}</label>
            <input
                id={id}
                type="number"
                className="form-input w-short"
                min={min}
                max={max}
                value={value || ''}
                onChange={(e) => onChange(parseInt(e.target.value, 10) || 0)}
            />
            {help && <div className="form-help">{help}</div>}
        </div>
    );
}

/**
 * Text box for a list. What is typed stays as typed until the box is left, so
 * the comma or new line before the next item is not swallowed.
 */
function ListField<T>({ label, help, value, onChange, parse, separator, placeholder, rows }: FieldProps & {
    value: T[];
    onChange: (v: T[]) => void;
    parse: (text: string) => T[];
    separator: string;
    placeholder: string;
    rows?: number;
}) {
    const [text, setText] = useState(value.join(separator));
    const saved = value.join(separator);

    useEffect(() => {
        // Only when the value changed from outside (saved, discarded).
        setText((current) => (parse(current).join(separator) === saved ? current : saved));
    }, [saved, parse, separator]);

    const id = useId();
    const shared = {
        id,
        value: text,
        placeholder,
        onBlur: () => setText(saved),
        onChange: (e: { target: { value: string } }) => {
            setText(e.target.value);
            onChange(parse(e.target.value));
        },
    };
    return (
        <div className="form-row">
            <label className="form-label" htmlFor={id}>{label}</label>
            {rows
                ? <textarea {...shared} rows={rows} className="form-textarea" />
                : <input {...shared} type="text" className="form-input" />}
            {help && <div className="form-help">{help}</div>}
        </div>
    );
}

const parseAmounts = (text: string) => text.split(',').map((x) => parseInt(x.trim(), 10)).filter((n) => n > 0);
const parseLines = (text: string) => text.split('\n').map((x) => x.trim()).filter(Boolean);

export function AmountsField(props: FieldProps & { value: number[]; onChange: (v: number[]) => void }) {
    return <ListField {...props} parse={parseAmounts} separator=", " placeholder="200, 500, 1000" />;
}

export function LinesField(props: FieldProps & { value: string[]; onChange: (v: string[]) => void }) {
    return <ListField {...props} parse={parseLines} separator={'\n'} placeholder={'TeleBirr\nAwash Bank'} rows={6} />;
}
