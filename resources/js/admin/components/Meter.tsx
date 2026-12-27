/** Bar + number, so uneven shares stand out at a glance. */
export default function Meter({ value, max }: { value: number | null; max: number }) {
    const width = value === null || max <= 0 ? 0 : (value / max) * 100;
    return (
        <div className="meter">
            <span className="meter-track" aria-hidden="true">
                <svg className="meter-fill" width={`${width}%`} />
            </span>
            <span className="meter-value">{value === null ? '—' : value.toFixed(1)}</span>
        </div>
    );
}
