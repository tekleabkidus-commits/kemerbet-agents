import Stat from '@/components/Stat';
import { pad } from '@/format';
import { BarList, Columns } from './charts';
import { useRangeQuery } from './DateRange';
import { useReport } from './useReport';

interface Demand {
    total_requests: number;
    total_amount: number;
    avg_amount: number;
    unmet: number;
    by_amount: Array<{ label: string; count: number }>;
    by_hour: Array<{ hour: number; count: number }>;
}

const etb = (n: number) => `${Math.round(n).toLocaleString()} ETB`;

export default function WithdrawalsTab() {
    const { data, placeholder } = useReport<[Demand]>([`/api/admin/stats/withdrawal-demand?${useRangeQuery()}`]);
    if (!data) return <>{placeholder}</>;
    const [d] = data;

    return (
        <>
            <div className="stats">
                <Stat label="Requests" value={d.total_requests.toLocaleString()} />
                <Stat label="Total asked" value={etb(d.total_amount)} />
                <Stat label="Average request" value={etb(d.avg_amount)} />
                <Stat label="Too big for the agent" value={d.unmet.toLocaleString()} note="above the agent's limit" />
            </div>
            <div className="half">
                <section className="panel">
                    <div className="panel-head"><h2 className="panel-title">How much players ask for</h2><span className="muted">requests, by ETB</span></div>
                    <div className="panel-body"><BarList empty="No requests in these dates" rows={d.by_amount.map((b) => ({ name: b.label, count: b.count }))} /></div>
                </section>
                <section className="panel">
                    <div className="panel-head"><h2 className="panel-title">Time of day</h2><span className="muted">requests, Ethiopian time zone</span></div>
                    <div className="panel-body"><Columns unit="requests" data={d.by_hour.map((h) => ({ label: `${pad(h.hour)}:00`, value: h.count }))} /></div>
                </section>
            </div>
        </>
    );
}
