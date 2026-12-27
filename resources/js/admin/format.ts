export function pad(n: number): string {
    return String(n).padStart(2, '0');
}

export function formatMinutes(minutes: number): string {
    if (!minutes || minutes <= 0) return '0m';
    const h = Math.floor(minutes / 60);
    const m = Math.round(minutes % 60);
    if (h === 0) return `${m}m`;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export function formatShortDate(iso: string): string {
    return new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/** Calendar date in Ethiopia, whatever the browser's own time zone is. */
export function addisDate(daysAgo = 0): string {
    return new Date(Date.now() - daysAgo * 86_400_000).toLocaleDateString('en-CA', { timeZone: 'Africa/Addis_Ababa' });
}
