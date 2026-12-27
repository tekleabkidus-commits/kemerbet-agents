import type { Lang } from './types';

export interface Translations {
  recently_online: string;
  agents_online: string;
  no_agents_online: string;
  truly_online: string;
  last_seen: string;
  just_now: string;
  min_ago_suffix: string;
  hour_unit: string;
  day_unit: string;
  ago: string;
  deposit: string;
  agent: string;
  no_agents_title: string;
  no_agents_desc: string;
  loading: string;
  warn_title: string;
  warn_desc: string;
  cancel: string;
  continue: string;
  // --- Phase 2: intent + withdrawal flow ---
  intent_question: string;
  intent_deposit: string;
  intent_deposit_desc: string;
  intent_withdraw: string;
  intent_withdraw_desc: string;
  withdraw_amount_label: string;
  withdraw_min_prefix: string;
  withdraw_min_error: string;
  withdraw_see_agents: string;
  withdraw_own_agent: string;
  withdraw_own_agent_desc: string;
  results_title: string;
  results_change: string;
  results_cap_prefix: string;
  results_ready: string;
  results_withdraw_here: string;
  results_withdraw_partial: string;
  results_none_title: string;
  results_none_desc: string;
  recents_title: string;
  recents_only_you: string;
  recents_contact: string;
  recents_online: string;
  recents_offline: string;
  back: string;
  payout_title: string;
  payout_name_ph: string;
  payout_bank_ph: string;
  payout_account_ph: string;
  depask_title: string;
  depask_see_agents: string;
  player_id_ph: string;
  pid_auto_label: string;
  pid_login_hint: string;
  howto_dep_title: string;
  howto_wd_title: string;
  results_id_label: string;
  results_id_copied: string;
  notice_board: string;
  notice_read_more: string;
  notice_show_less: string;
  say_deposit: string;
  say_withdraw: string;
  amount_hint: string;
  video_watch: string;
  payout_bank_label: string;
  // --- Pair rule ---
  agents_online_plain: string;
  pair_loading: string;
  pair_error: string;
  pair_none_desc: string;
  pid_locked_label: string;
  pid_missing_title: string;
  pid_missing_desc: string;
  pid_retry: string;
}

export const I18N: Record<Lang, Translations> = {
  am: {
    say_deposit: '{amount} ብር ማስገባት እፈልጋለሁ',
    say_withdraw: '{amount} ብር ማውጣት እፈልጋለሁ',
    amount_hint: 'መጠኑን ይጻፉ ወይም ከታች ይምረጡ',
    video_watch: 'ቪዲዮውን ይመልከቱ',
    payout_bank_label: 'ባንክ',
    recently_online: 'በቅርብ ጊዜ ኦንላይን የነበሩ',
    agents_online: 'ኤጀንቶች ኦንላይን ናቸው',
    no_agents_online: 'ምንም ኤጀንት ኦንላይን የለም',
    truly_online: 'ትክክለኛ ኦንላይን',
    last_seen: 'መጨረሻ የታየው',
    just_now: 'አሁን',
    min_ago_suffix: 'ደቂቃ በፊት',
    hour_unit: 'ሰዓት',
    day_unit: 'ቀን',
    ago: 'በፊት',
    deposit: 'ዲፖዚት',
    agent: 'ኤጀንት',
    no_agents_title: 'ምንም ኤጀንት አሁን ኦንላይን የለም',
    no_agents_desc: 'ከታች በቅርብ ጊዜ ኦንላይን የነበሩ ኤጀንቶችን ይመልከቱ።',
    loading: 'በመጫን ላይ…',
    warn_title: 'ይህ ኤጀንት ኦፍላይን ሊሆን ይችላል',
    warn_desc: 'ኤጀንቱ ለተወሰነ ጊዜ ኦንላይን አልነበረም እና በፍጥነት ላይመልስልዎ ይችላል። መቀጠል ይፈልጋሉ?',
    cancel: 'ይቅር',
    continue: 'ቀጥል',
    intent_question: 'ምን ማድረግ ይፈልጋሉ?',
    intent_deposit: 'ዲፖዚት',
    intent_deposit_desc: 'ኦንላይን ያሉ ኤጀንቶችን አይተው ገንዘብ ያስገቡ',
    intent_withdraw: 'ማውጣት',
    intent_withdraw_desc: 'መጠን ያስገቡ፣ የሚከፍሉ ኤጀንቶች ይታያሉ',
    withdraw_amount_label: 'ምን ያህል ማውጣት ይፈልጋሉ?',
    withdraw_min_prefix: 'ዝቅተኛ',
    withdraw_min_error: 'ዝቅተኛው መጠን',
    withdraw_see_agents: 'የሚከፍሉ ኤጀንቶችን ይመልከቱ',
    withdraw_own_agent: 'የራሴ ኤጀንት',
    withdraw_own_agent_desc: 'በቀጥታ በሳይቱ ላይ ያውጡ',
    results_title: 'ለመጠንዎ ኤጀንቶች',
    results_change: 'ቀይር',
    results_cap_prefix: 'እስከ',
    results_ready: 'ኦንላይን · ለመክፈል ዝግጁ',
    results_withdraw_here: 'እዚህ ያውጡ',
    results_withdraw_partial: 'በከፊል ያውጡ',
    results_none_title: 'አሁን ይህን ሙሉ መጠን የሚከፍል ኤጀንት የለም',
    results_none_desc: 'እነዚህ በጣም ቅርብ ናቸው። መጠኑን መከፋፈል፣ ትንሽ መጠን መምረጥ ወይም ቆይተው መመለስ ይችላሉ።',
    recents_title: 'የቅርብ ጊዜ ኤጀንቶችዎ',
    recents_only_you: 'እርስዎ ብቻ ያዩታል',
    recents_contact: 'አግኝ',
    recents_online: 'ኦንላይን',
    recents_offline: 'ኦፍላይን',
    back: 'ተመለስ',
    payout_title: 'ገንዘቡ የሚላክበት መረጃ',
    payout_name_ph: 'ሙሉ ስም',
    payout_bank_ph: 'ባንክ ይምረጡ',
    payout_account_ph: 'የሂሳብ ቁጥር',
    depask_title: 'ምን ያህል ማስገባት ይፈልጋሉ?',
    depask_see_agents: 'ዝግጁ ኤጀንቶችን ይመልከቱ',
    player_id_ph: 'የተጫዋች መለያ',
    pid_auto_label: 'የተጫዋች መለያ · በራስ-ሰር ተሞልቷል',
    pid_login_hint: 'የተጫዋች መለያዎ በራስ-ሰር እንዲሞላ ወደ ሳይቱ ይግቡ',
    howto_dep_title: 'እንዴት ገንዘብ ማስገባት እንደሚቻል',
    howto_wd_title: 'እንዴት ገንዘብ ማውጣት እንደሚቻል',
    results_id_label: 'የመውጫ መለያ',
    results_id_copied: 'መለያው ተቀድቷል:',
    notice_board: 'ማስታወቂያ',
    notice_read_more: 'ተጨማሪ ያንብቡ',
    notice_show_less: 'አሳጥር',
    agents_online_plain: 'ኤጀንቶች ኦንላይን ናቸው',
    pair_loading: 'ኤጀንቶችዎን በመፈለግ ላይ…',
    pair_error: 'ኤጀንቶችን መጫን አልተቻለም። ግንኙነትዎን አረጋግጠው እንደገና ይሞክሩ።',
    pair_none_desc: 'እባክዎ ከጥቂት ደቂቃዎች በኋላ እንደገና ይሞክሩ።',
    pid_locked_label: 'የተጫዋች መለያዎ (ከአካውንትዎ የተወሰደ)',
    pid_missing_title: 'የተጫዋች መለያ (Player ID) አልተገኘም',
    pid_missing_desc: 'ለመቀጠል ወደ አካውንትዎ ይግቡ፣ ከዚያ «እንደገና ሞክር» ይጫኑ።',
    pid_retry: 'እንደገና ሞክር',
  },
  en: {
    say_deposit: 'I want to deposit {amount} ETB',
    say_withdraw: 'I want to withdraw {amount} ETB',
    amount_hint: 'Type an amount or choose below',
    video_watch: 'Watch the video',
    payout_bank_label: 'Bank',
    recently_online: 'Recently online',
    agents_online: 'agents online',
    no_agents_online: 'No agents online',
    truly_online: 'Truly online',
    last_seen: 'Last seen',
    just_now: 'just now',
    min_ago_suffix: 'min ago',
    hour_unit: 'h',
    day_unit: 'd',
    ago: 'ago',
    deposit: 'Deposit',
    agent: 'Agent',
    no_agents_title: 'No agents online right now',
    no_agents_desc: 'Check below for recently online agents.',
    loading: 'Loading agents…',
    warn_title: 'This agent may be offline',
    warn_desc: 'The agent has not been online for a while and may not respond quickly. Do you want to continue?',
    cancel: 'Cancel',
    continue: 'Continue',
    intent_question: 'What do you want to do?',
    intent_deposit: 'Deposit',
    intent_deposit_desc: 'See online agents and send money',
    intent_withdraw: 'Withdraw',
    intent_withdraw_desc: 'Enter an amount, see agents who can pay it',
    withdraw_amount_label: 'How much do you want to withdraw?',
    withdraw_min_prefix: 'Minimum',
    withdraw_min_error: 'Minimum is',
    withdraw_see_agents: 'See agents who can pay this',
    withdraw_own_agent: 'My own agent',
    withdraw_own_agent_desc: 'withdraw directly on the site',
    results_title: 'Agents for your amount',
    results_change: 'Change',
    results_cap_prefix: 'Up to',
    results_ready: 'Online · ready to pay',
    results_withdraw_here: 'Withdraw here',
    results_withdraw_partial: 'Withdraw partial',
    results_none_title: 'No agent can pay this full amount right now',
    results_none_desc: 'These agents are closest. Split your withdrawal, choose a smaller amount, or check back soon.',
    recents_title: 'Your recent agents',
    recents_only_you: 'only you see this',
    recents_contact: 'Contact',
    recents_online: 'Online',
    recents_offline: 'Offline',
    back: 'Back',
    payout_title: 'Where should the agent send the money?',
    payout_name_ph: 'Full name',
    payout_bank_ph: 'Select bank',
    payout_account_ph: 'Account number',
    depask_title: 'How much will you deposit?',
    depask_see_agents: 'See available agents',
    player_id_ph: 'Player ID',
    pid_auto_label: 'Player ID · filled automatically',
    pid_login_hint: 'Log in to fill your Player ID automatically',
    howto_dep_title: 'How to deposit',
    howto_wd_title: 'How to withdraw',
    results_id_label: 'Withdrawal ID',
    results_id_copied: 'ID copied:',
    notice_board: 'Notice board',
    notice_read_more: 'Read more',
    notice_show_less: 'Show less',
    agents_online_plain: 'Agents online',
    pair_loading: 'Finding your agents…',
    pair_error: 'Couldn’t load your agents. Check your connection and try again.',
    pair_none_desc: 'Please check back in a few minutes.',
    pid_locked_label: 'Your Player ID (from your account)',
    pid_missing_title: 'Player ID not detected',
    pid_missing_desc: 'Log in to your account to continue, then tap Try again.',
    pid_retry: 'Try again',
  },
};

export const LANG_KEY = 'kemerbet_lang';

export function getLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'am' || saved === 'en') return saved;
  } catch {
    // localStorage may be unavailable
  }
  return 'am';
}

export function setLang(lang: Lang): void {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    // localStorage may be unavailable
  }
}
