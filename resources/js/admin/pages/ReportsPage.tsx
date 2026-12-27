import { Tabs, useTab } from '@/components/Tabs';
import ActivityTab from '@/pages/reports/ActivityTab';
import AgentsTab from '@/pages/reports/AgentsTab';
import DateRange from '@/pages/reports/DateRange';
import PlayersTab from '@/pages/reports/PlayersTab';
import WithdrawalsTab from '@/pages/reports/WithdrawalsTab';

const TABS = [
    { id: 'agents', label: 'Agents' },
    { id: 'players', label: 'Players' },
    { id: 'withdrawals', label: 'Withdrawals' },
    { id: 'activity', label: 'Activity' },
] as const;

export default function ReportsPage() {
    const tab = useTab(TABS);

    return (
        <>
            <div className="page-head">
                <h1>Reports</h1>
                {tab !== 'activity' && <DateRange />}
            </div>
            <Tabs items={TABS} active={tab} keep={['range', 'from', 'to']} />
            {tab === 'agents' && <AgentsTab />}
            {tab === 'players' && <PlayersTab />}
            {tab === 'withdrawals' && <WithdrawalsTab />}
            {tab === 'activity' && <ActivityTab />}
        </>
    );
}
