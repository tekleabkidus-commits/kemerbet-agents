/** Matches the JSON shape returned by GET /api/agent/{token}/state */

export interface AgentInfo {
  display_number: number;
  telegram_username: string;
  is_disabled: boolean;
}

export interface AgentStatus {
  is_live: boolean;
  live_until: string | null; // ISO 8601
  total_duration_minutes: number | null;
}

export interface AgentMetrics {
  clicks_today: number | null;
  clicks_yesterday: number | null;
  live_time_today_minutes: number | null;
  sessions_today: number | null;
}

export interface ActivityEvent {
  event_type: 'went_online' | 'went_offline' | 'extended' | 'session_expired';
  description: string;
  created_at: string; // ISO 8601
}

export interface NoticeItem {
  id: number;
  title: string | null;
  body: string;
  priority: 'urgent' | 'info';
  agent_display_mode?: 'board' | 'popup';
  button_label?: string | null;
  button_url?: string | null;
  popup_min_width?: number;
  popup_min_height?: number;
  popup_border_radius?: number;
  popup_overlay?: boolean;
  popup_dont_show_again?: boolean;
  created_at: string; // ISO 8601
  updated_at?: string; // ISO 8601, changes when the notice is edited
}

export interface AgentWithdrawalSettings {
  accepts_withdrawals: boolean;
  withdrawal_max: number | null;
  withdrawal_id: string | null; // admin-managed, read-only for the agent
  global_min: number;
  global_max_default: number;
}

export interface AgentState {
  agent: AgentInfo;
  status: AgentStatus;
  metrics: AgentMetrics;
  recent_activity: ActivityEvent[];
  available_durations: number[];
  recommended_duration: number | null;
  token_suffix: string;
  withdrawal: AgentWithdrawalSettings;
  notices: NoticeItem[];
}

/** Reduced payload returned when agent is disabled */
export interface DisabledAgentState {
  agent: AgentInfo & { is_disabled: true };
}

export type PageState = 'loading' | 'invalid' | 'disabled' | 'offline' | 'live';

export interface ToastState {
  message: string;
  type: 'success' | 'warning';
  icon: string;
}
