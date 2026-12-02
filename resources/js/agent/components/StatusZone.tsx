import type { AgentState } from '../types';
import Activity from './Activity';
import SessionControls from './SessionControls';
import StatsTiles from './StatsTiles';
import StatusHero from './StatusHero';

interface Props {
  state: AgentState;
  onSelectDuration: (minutes: number) => void;
  onGoOffline: () => void;
  onTimerExpired: () => void;
  isProcessing: boolean;
}

export default function StatusZone({
  state,
  onSelectDuration,
  onGoOffline,
  onTimerExpired,
  isProcessing,
}: Props) {
  return (
    <>
      <StatusHero state={state} onTimerExpired={onTimerExpired} />
      <SessionControls
        isLive={state.status.is_live}
        available={state.available_durations}
        recommended={state.recommended_duration}
        onSelectDuration={onSelectDuration}
        onGoOffline={onGoOffline}
        isProcessing={isProcessing}
      />
      <StatsTiles metrics={state.metrics} />
      <Activity events={state.recent_activity ?? []} />
    </>
  );
}
