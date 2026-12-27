export function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={value}
            aria-label={label}
            title={label}
            className="switch"
            onClick={() => onChange(!value)}
        />
    );
}

export function ToggleRow({ title, desc, value, onChange }: {
    title: string;
    desc?: string;
    value: boolean;
    onChange: (v: boolean) => void;
}) {
    return (
        <div className="toggle-row">
            <div>
                <div className="toggle-title">{title}</div>
                {desc && <div className="toggle-desc">{desc}</div>}
            </div>
            <Toggle label={title} value={value} onChange={onChange} />
        </div>
    );
}
