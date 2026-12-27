import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { pad } from '@/format';

const INK = '#c9d5ea';
const GRID = '#35507f';
const FILL = '#45e096';

function Tip({ active, payload, label, unit }: {
    active?: boolean;
    payload?: Array<{ value: number }>;
    label?: string;
    unit: string;
}) {
    if (!active || !payload?.length) return null;
    return (
        <div className="chart-tip">
            <strong>{payload[0].value.toLocaleString()} {unit}</strong>
            {label}
        </div>
    );
}

export function Columns({ data, unit, height = 220 }: {
    data: Array<{ label: string; value: number }>;
    unit: string;
    height?: number;
}) {
    return (
        <ResponsiveContainer width="100%" height={height}>
            <BarChart data={data} margin={{ top: 8, right: 0, bottom: 0, left: 0 }} barCategoryGap={2}>
                <CartesianGrid stroke={GRID} vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 13, fill: INK }} axisLine={{ stroke: GRID }} tickLine={false} minTickGap={16} />
                <YAxis tick={{ fontSize: 13, fill: INK }} axisLine={false} tickLine={false} width={44} allowDecimals={false} />
                <Tooltip content={<Tip unit={unit} />} cursor={{ fill: 'rgba(255,255,255,0.06)' }} />
                <Bar dataKey="value" fill={FILL} radius={[4, 4, 0, 0]} maxBarSize={36} isAnimationActive={false} />
            </BarChart>
        </ResponsiveContainer>
    );
}

export function BarList({ rows, empty }: { rows: Array<{ name: string; count: number }>; empty: string }) {
    const max = Math.max(...rows.map((r) => r.count), 0);
    if (max === 0) return <div className="empty-state"><h3>{empty}</h3></div>;
    return (
        <div className="bar-list">
            {rows.map((r) => (
                <div className="bar-row" key={r.name}>
                    <div>{r.name}</div>
                    <div className="bar-track"><svg className="bar-fill" width={`${(r.count / max) * 100}%`} /></div>
                    <div className="bar-value">{r.count.toLocaleString()}</div>
                </div>
            ))}
        </div>
    );
}

// Postgres day-of-week: 0 = Sunday. The week is shown Monday first.
const DAYS: Array<[number, string]> = [[1, 'Mon'], [2, 'Tue'], [3, 'Wed'], [4, 'Thu'], [5, 'Fri'], [6, 'Sat'], [0, 'Sun']];

/** Week by hour grid. One colour: brighter means more. */
export function WeekGrid({ cells, unit }: { cells: Array<{ day: number; hour: number; value: number }>; unit: string }) {
    const values = new Map(cells.map((c) => [`${c.day}-${c.hour}`, c.value]));
    const max = Math.max(...cells.map((c) => c.value), 0);
    const hours = Array.from({ length: 24 }, (_, h) => h);

    return (
        <div className="heatmap-wrap">
            <div className="heatmap">
                <div />
                {hours.map((h) => <div key={h} className="hour-label">{h % 3 === 0 ? h : ''}</div>)}
                {DAYS.flatMap(([day, name]) => [
                    <div key={name} className="day-label">{name}</div>,
                    ...hours.map((h) => {
                        const value = values.get(`${day}-${h}`) ?? 0;
                        return (
                            <svg
                                key={`${name}-${h}`}
                                className="heat-cell"
                                opacity={max > 0 ? 0.07 + (value / max) * 0.93 : 0.07}
                                role="img"
                                aria-label={`${name} ${pad(h)}:00, ${value} ${unit}`}
                            >
                                <title>{`${name} ${pad(h)}:00: ${Number(value.toFixed(1))} ${unit}`}</title>
                                <rect width="100%" height="100%" fill="transparent" />
                            </svg>
                        );
                    }),
                ])}
            </div>
        </div>
    );
}
