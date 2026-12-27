export interface Settings {
    prefill_message: string;
    deposit_quick_amounts: number[];
    deposit_message: string;
    player_id_storage_key: string;
    player_id_dom_selector: string;
    onboarding_video_url: string;
    show_offline_agents: boolean;
    shuffle_live_agents: boolean;
    normal_list_limit_enabled: boolean;
    normal_list_limit: number;
    // --- Withdrawal system ---
    withdrawals_enabled: boolean;
    withdrawal_min: number;
    withdrawal_max_default: number;
    withdrawal_quick_amounts: number[];
    withdrawal_redirect_path: string;
    withdrawal_howto_video_url: string;
    deposit_howto_video_url: string;
    withdrawal_no_match_behavior: string;
    withdrawal_bank_options: string[];
    withdrawal_require_payout_details: boolean;
    withdrawal_message_with_amount: string;
    withdrawal_message_no_amount: string;
    recents_enabled: boolean;
    recents_count: number;
    // --- Pair rule ---
    pair_mode_enabled: boolean;
    pair_size: number;
    pair_reset_enabled: boolean;
    pair_reset_hours: number;
}

export const DEFAULT_SETTINGS: Settings = {
    prefill_message: 'Hi Kemerbet agent, I want to deposit',
    deposit_quick_amounts: [200, 300, 500, 1000, 2000, 5000, 10000],
    deposit_message: 'Hi Kemerbet agent, I want to deposit {amount} ETB.\nMy Player ID: {player_id}',
    player_id_storage_key: '',
    player_id_dom_selector: '',
    onboarding_video_url: '',
    show_offline_agents: true,
    shuffle_live_agents: true,
    normal_list_limit_enabled: false,
    normal_list_limit: 10,
    withdrawals_enabled: true,
    withdrawal_min: 200,
    withdrawal_max_default: 10000,
    withdrawal_quick_amounts: [200, 500, 1000, 3000, 5000, 10000, 25000, 50000, 100000],
    withdrawal_redirect_path: '/sport/popup/withdrawal',
    withdrawal_howto_video_url: '',
    deposit_howto_video_url: '',
    withdrawal_no_match_behavior: 'closest',
    withdrawal_bank_options: [],
    withdrawal_require_payout_details: true,
    withdrawal_message_with_amount: '',
    withdrawal_message_no_amount: '',
    recents_enabled: true,
    recents_count: 5,
    pair_mode_enabled: false,
    pair_size: 2,
    pair_reset_enabled: false,
    pair_reset_hours: 72,
};

const VIDEO_URL = /^$|^https?:\/\/(www\.)?(youtube\.com\/(watch\?v=|embed\/)|youtu\.be\/)[\w\-_]+|^https?:\/\/\S+\.(mp4|webm|mov)(\?\S*)?$|^https?:\/\/(iframe|player)\.mediadelivery\.net\/\S+$/i;

/** Same rule the server applies: YouTube, a video file, or Bunny Stream. */
export function isVideoUrl(url: string): boolean {
    return VIDEO_URL.test(url);
}
