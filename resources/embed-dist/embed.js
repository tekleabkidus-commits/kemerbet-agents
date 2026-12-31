(function(){"use strict";const ke=`
:host{
  --y:#ffe45b;--y2:#f2d235;--g:#04733f;--g2:#068242;
  --n:#1a2b4a;--n2:#223861;--n3:#33558f;--soft:#c6d2ea;--live:#3fd98a;--red:#a3161a;
  display:block;background:var(--n);color:#fff;
}
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
.agents-wrapper,.modal-backdrop,.wtoast{font:500 16px/1.45 Ubuntu,'Noto Sans Ethiopic',system-ui,-apple-system,sans-serif;letter-spacing:normal;text-align:left;text-transform:none;-webkit-font-smoothing:antialiased}
.agents-wrapper{max-width:420px;margin:0 auto;min-height:100vh;color:#fff}
button,input,select{font:inherit;color:inherit;letter-spacing:inherit}
button{border:0;background:none;cursor:pointer}
a{color:inherit;text-decoration:none}
.ico{flex:none}
:focus-visible{outline:3px solid #fff;outline-offset:2px}
.top :focus-visible,.videobox :focus-visible,.modal-warn :focus-visible,.notice :focus-visible{outline-color:#1b5fd0}

.screen{display:none;scroll-margin-top:80px}
.screen.active{display:block}

/* ---- the yellow top ---- */
.top{background:var(--y);color:var(--n);border-radius:0 0 40px 40px;padding:18px 22px 24px}
.tail{display:block;margin:-1px 0 0 34px}
.row{display:flex;align-items:center;justify-content:space-between;gap:12px}
.logo{height:19px;width:auto;display:block}
.round{width:44px;height:44px;border-radius:50%;background:var(--y2);display:grid;place-items:center;flex:none}
.lang{display:flex;background:var(--y2);border-radius:22px;padding:2px}
.lang-btn{min-width:48px;height:40px;border-radius:20px;font-weight:700;font-size:15px}
.lang-btn.active{background:var(--n);color:var(--y)}
.say{margin-top:22px;font-size:34px;font-weight:700;line-height:1.4;text-wrap:balance}
.slim{padding:10px 16px 14px;border-radius:0 0 30px 30px}
.slim+.tail{margin-left:26px;width:32px;height:20px}
.slim .round{width:42px;height:42px}
.ttl{flex:1;min-width:0;font-size:21px;line-height:1.2}
.chosen{display:flex;align-items:center;gap:10px;margin-top:8px;font-size:15px}
.chosen>span:nth-child(2){flex:1;min-width:0;overflow-wrap:anywhere}
.chosen button{min-height:44px;font-size:16px;font-weight:700;color:var(--g);text-decoration:underline;flex:none}
.amt{background:var(--n);color:var(--y);border-radius:11px;padding:1px 10px;font-size:21px;font-weight:700;white-space:nowrap}

/* ---- the box an amount is typed in ---- */
.sum{display:flex;align-items:center;gap:10px;margin-top:10px;font-size:30px;font-weight:700;line-height:1.3}
.unit{line-height:1.15;flex:none}
.edit{flex:1;min-width:0;display:flex;align-items:center;background:#fff;border:3px solid var(--n);border-radius:15px;padding:2px 14px;cursor:text}
.edit:focus-within{box-shadow:0 0 0 5px rgba(26,43,74,.22)}
.fit{display:grid;min-width:0;overflow:hidden;white-space:pre}
.fit>*{grid-area:1/1}
.ghost{visibility:hidden;padding-right:.04em}
.typ{border:0;background:none;width:0;min-width:100%;height:1.3em;font:inherit;color:var(--n);caret-color:var(--g);outline:0;border-radius:0}
.typ::placeholder{color:#5f6d88;opacity:1}
.caret{width:4px;height:.95em;border-radius:2px;background:var(--g);animation:caret 1.1s steps(1) infinite;flex:none}
.edit.nil .caret{order:-1;margin-right:.08em}
.edit:focus-within .caret{visibility:hidden}
.edit .ico{margin-left:auto;color:var(--g)}
@keyframes caret{50%{opacity:0}}
.hint{margin:4px 2px 0;font-size:14px}
.min{display:block;font-size:13px;font-weight:500}
.min.err{color:var(--red);font-weight:700}
.quick{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.q{flex:1 1 calc(20% - 6px);min-width:max-content;height:36px;padding:0 4px;border-radius:12px;background:var(--y2);font-weight:700;font-size:14px}
.quick.four .q{flex-basis:calc(25% - 6px)}
.q[aria-pressed=true]{background:var(--n);color:var(--y)}

/* ---- how-to videos ---- */
.videobox{background:#fff;color:var(--n);overflow:hidden;cursor:pointer}
.v-open{display:block;width:100%;text-align:left}
.videobox.strip{border-radius:14px}
.top .videobox{margin-top:8px}
.strip .v-open{display:flex;align-items:center;gap:10px;min-height:42px;padding:4px 12px 4px 4px;font-size:15px;font-weight:700;line-height:1.25}
.strip i{width:34px;height:34px;border-radius:11px;background:var(--g);color:#fff;display:grid;place-items:center;flex:none}
.videobox.card,.videobox.playing{border-radius:28px}
.videobox.playing{cursor:default}
.pic,.frame{display:block;position:relative;aspect-ratio:16/9;background:var(--g)}
.frame{background:#000}
.pic>svg{display:block;width:100%;height:100%}
.frame iframe,.frame video{position:absolute;inset:0;width:100%;height:100%;border:0}
.play{position:absolute;inset:0;margin:auto;width:92px;height:92px;border-radius:50%;background:var(--y);display:grid;place-items:center;box-shadow:0 0 0 10px rgba(255,228,91,.35);animation:call 2s infinite}
.play svg{margin-left:5px}
@keyframes call{50%{box-shadow:0 0 0 18px rgba(255,228,91,.12)}}
.v-title{display:block;padding:14px 18px 16px;font-size:20px;font-weight:700;line-height:1.35}
.v-title small{display:block;font-size:15px;font-weight:500;color:var(--g)}

/* ---- the page under the yellow top ---- */
.in{padding:16px 16px 32px;display:flex;flex-direction:column;gap:14px}
.in>:empty{display:none}
.in h2{margin:6px 4px 0;font-size:19px;font-weight:700;line-height:1.4}
.in h2 small{display:block;font-size:14px;font-weight:500;color:var(--soft)}
.stack,.agent-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:10px}
.stack{gap:14px}
.go{min-height:66px;border-radius:24px;background:var(--y);color:var(--n);font-weight:700;font-size:19px;line-height:1.25;display:flex;align-items:center;justify-content:center;gap:10px;padding:10px 16px;width:100%;margin-top:4px}
.go:disabled{background:var(--n2);color:var(--soft);cursor:default}
.act{border-radius:30px;padding:22px 20px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 14px;align-items:center;text-align:left;width:100%}
.act b{font-size:29px;line-height:1.25}
.act span{grid-column:1}
.act .ico{grid-row:1/3;grid-column:2}
.act.dep{background:var(--y);color:var(--n);padding-block:32px}
.act.dep b{font-size:38px}
.act.wd{background:var(--n2)}
.act.wd span{color:var(--soft)}

/* ---- agents ---- */
.agent-card{background:var(--n2);border-radius:24px;padding:12px;display:grid;grid-template-columns:50px minmax(0,1fr) auto;gap:0 12px;align-items:center}
.face{position:relative;width:50px;height:50px;border-radius:50%;background:#2d4a80;display:grid;place-items:center}
.live .face::after{content:'';position:absolute;right:0;bottom:0;width:15px;height:15px;border-radius:50%;background:var(--live);border:3px solid var(--n2)}
.agent-card b{display:block;font-size:18px;line-height:1.3}
.agent-card small{display:block;font-size:14px;line-height:1.4;color:var(--soft)}
.agent-card .true{display:flex;align-items:center;gap:7px;color:#7fe6b0}
.bank{display:inline-block;max-width:100%}
.dots{display:inline-flex;gap:3px;flex:none}
.dots i{width:5px;height:5px;border-radius:50%;background:currentColor;animation:blink 1.2s infinite}
.dots i:nth-child(2){animation-delay:.2s}
.dots i:nth-child(3){animation-delay:.4s}
@keyframes blink{50%{opacity:.25}}
.send{min-height:50px;padding:0 14px;border-radius:18px;background:var(--y);color:var(--n);font-weight:700;display:flex;align-items:center;justify-content:center;gap:7px}
.send.line{background:none;color:var(--y);box-shadow:inset 0 0 0 2px var(--y)}
.pair-btns{display:flex;gap:7px}
.pair-btns .send{padding:0 11px;font-size:15px}
@media(max-width:375px){.pair-btns{grid-column:1/-1;margin-top:10px}.pair-btns .send{flex:1}}
.pay{row-gap:12px;padding:14px}
.pay .send{grid-column:1/-1;font-size:17px;min-height:54px}
.idchip{grid-column:1/-1;min-height:46px;border-radius:14px;background:var(--n);display:flex;align-items:center;justify-content:space-between;gap:10px;padding:6px 14px;font-size:15px;text-align:left}
.idchip span{min-width:0;overflow-wrap:anywhere}
.agent-card .idchip b{font-size:17px;display:inline}
.cap{background:var(--n);border-radius:14px;padding:6px 12px;font-weight:700;line-height:1.25;text-align:center}
.agent-card .cap small{font-weight:500}
.wait{height:76px;border-radius:24px;background:var(--n2);animation:blink 1.4s infinite}
.own{border-radius:20px;box-shadow:inset 0 0 0 2px var(--n3);min-height:64px;padding:8px 16px;display:flex;align-items:center;justify-content:space-between;gap:12px;text-align:left;font-weight:700;width:100%}
.own small{display:block;font-weight:500;font-size:14px;color:var(--soft)}
.none{background:#fff;color:var(--n);border-radius:26px;padding:22px 20px}
.none h3{font-size:21px;line-height:1.4}
.none p{margin-top:6px}
.retry{min-height:46px;padding:0 18px;margin-top:12px;border-radius:16px;background:var(--y);color:var(--n);font-weight:700}

/* ---- forms ---- */
.form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 10px}
.field{display:flex;flex-direction:column;gap:6px;font-size:15px;color:var(--soft)}
.field small{font-size:14px;margin-top:-4px}
.wide{grid-column:1/-1}
.pf{height:52px;width:100%;border:0;border-radius:16px;background-color:var(--n2);color:#fff;font-size:17px;padding:0 14px;appearance:none;-webkit-appearance:none}
.pf::placeholder{color:var(--soft);opacity:1}
select.pf{cursor:pointer;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%23fff' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 6l5 5 5-5'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 14px center;padding-right:36px;text-overflow:ellipsis}
select.pf option{background:#fff;color:var(--n)}
.pf-locked{display:flex;align-items:center;justify-content:space-between;gap:8px;user-select:all;-webkit-user-select:all}
.pid-missing{background:#fff;color:var(--n);border-radius:20px;padding:16px 18px}
.pid-missing b,.pid-missing span{display:block}
.pid-row{display:flex;flex-wrap:wrap;gap:8px}
.pid-chip{display:inline-flex;max-width:100%;border-radius:16px;box-shadow:inset 0 0 0 2px var(--n3)}
.pid-use{min-height:44px;min-width:0;padding:0 4px 0 14px;font-weight:700;overflow-wrap:anywhere}
.del{width:44px;min-height:44px;display:grid;place-items:center;color:var(--soft);flex:none}
.saved{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.psug{display:flex;align-items:center;min-width:0;border-radius:14px;box-shadow:inset 0 0 0 2px var(--n3)}
.psug:only-child{grid-column:1/-1}
.psug-use{flex:1;min-width:0;min-height:48px;padding:4px 0 4px 12px;text-align:left;line-height:1.3}
.psug-use b,.psug-use small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px}
.psug-use small{color:var(--soft)}
.psug-use small{font-size:13px}
.psug .del{width:32px}

/* The two form pages: tight enough for the button to show without scrolling. */
.fit-page{padding:0 16px 24px;gap:9px}
.fit-page h2{margin:0 4px;font-size:17px}
.fit-page .form{gap:8px 10px}
.fit-page .field{font-size:14px;gap:3px}
.fit-page .pf{height:46px;font-size:16px;border-radius:14px;padding-left:11px}
.fit-page input.pf{padding-right:8px}
.fit-page .go{min-height:56px;margin-top:0;border-radius:19px;font-size:18px}
.fit-page .own{min-height:46px;border-radius:15px;padding:4px 14px;font-size:15px}
.fit-page .own small{display:inline;margin-left:8px;font-size:13px}

/* ---- notices ---- */
.notice{background:#fff;color:var(--n);border-radius:22px;padding:14px 16px;display:grid;grid-template-columns:24px minmax(0,1fr);gap:12px;align-items:start;overflow-wrap:anywhere}
.notice+.notice{margin-top:10px}
.nb-tag{font-weight:700}
.nb-rich p+p,.nb-rich ul,.nb-rich ol{margin-top:8px}
.nb-rich ul,.nb-rich ol{padding-left:20px}
.nb-rich a{color:var(--g);font-weight:700;text-decoration:underline}
.nb-details>summary{list-style:none;cursor:pointer}
.nb-details>summary::-webkit-details-marker{display:none}
.nb-snippet{display:block}
.nb-more{display:inline-block;padding:10px 0;font-weight:700;color:var(--g);text-decoration:underline}
.nb-close-label,.nb-details[open] .nb-open-label,.nb-details[open] .nb-snippet{display:none}
.nb-details[open] .nb-close-label{display:inline-block}
.nb-details>p,.nb-details>.nb-rich{white-space:pre-line}
.notice .videobox{margin-top:10px;background:#e9eef7}
.nb-action{display:flex;align-items:center;justify-content:center;gap:8px;min-height:50px;margin-top:12px;padding:8px 14px;border-radius:18px;background:var(--y);color:var(--n);font-weight:700;text-align:center}

.notice.line{display:block;border-radius:14px;padding:0 12px;font-size:14px}
.line summary{display:flex;align-items:center;gap:10px;min-height:40px}
.line .nb-snippet{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.line .nb-details[open] .nb-close-label{flex:1;min-width:0}
.line .nb-details[open]{padding-bottom:12px}
.line .nb-details[open]>summary>.ico:last-child{transform:rotate(180deg)}

/* ---- warning before an offline agent, and short messages ---- */
.modal-backdrop{position:fixed;inset:0;background:rgba(10,18,34,.72);display:none;align-items:flex-end;justify-content:center;z-index:100;padding:12px}
.modal-backdrop.show{display:flex}
.modal-warn{background:#fff;color:var(--n);border-radius:32px;padding:24px 20px 12px;width:100%;max-width:396px;max-height:100%;overflow:auto;animation:rise .22s ease}
@keyframes rise{from{transform:translateY(24px);opacity:0}}
.warn{width:58px;height:58px;border-radius:50%;background:var(--y);display:grid;place-items:center}
.modal-warn h3{margin:14px 0 8px;font-size:25px;font-weight:700;line-height:1.35}
.modal-warn .go{min-height:60px;margin:20px 0 6px}
.modal-warn .no{width:100%;min-height:50px;font-weight:700;color:var(--g)}
.wtoast{position:fixed;left:14px;right:14px;bottom:18px;max-width:392px;margin:auto;background:#fff;color:var(--n);border-radius:22px;padding:16px 18px;z-index:9999;display:none;overflow-wrap:anywhere;box-shadow:0 12px 40px rgba(0,0,0,.45)}
.wtoast.show{display:block}

@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important}}
`,H={am:{birr:"ብር",amount_hint:"መጠኑን ይጻፉ ወይም ከታች ይምረጡ",video_watch:"ቪዲዮውን ይመልከቱ",payout_bank_label:"ባንክ",recently_online:"በቅርብ ጊዜ ኦንላይን የነበሩ",agents_online:"ኤጀንቶች ኦንላይን ናቸው",truly_online:"ትክክለኛ ኦንላይን",last_seen:"መጨረሻ የታየው",just_now:"አሁን",min_ago_suffix:"ደቂቃ በፊት",hour_unit:"ሰዓት",day_unit:"ቀን",ago:"በፊት",deposit:"ዲፖዚት",agent:"ኤጀንት",no_agents_title:"ምንም ኤጀንት አሁን ኦንላይን የለም",no_agents_desc:"ከታች በቅርብ ጊዜ ኦንላይን የነበሩ ኤጀንቶችን ይመልከቱ።",loading:"በመጫን ላይ…",warn_title:"ይህ ኤጀንት ኦፍላይን ሊሆን ይችላል",warn_desc:"ኤጀንቱ ለተወሰነ ጊዜ ኦንላይን አልነበረም እና በፍጥነት ላይመልስልዎ ይችላል። መቀጠል ይፈልጋሉ?",cancel:"ይቅር",continue:"ቀጥል",intent_question:"ምን ማድረግ ይፈልጋሉ?",intent_deposit:"ዲፖዚት",intent_deposit_desc:"ኦንላይን ያሉ ኤጀንቶችን አይተው ገንዘብ ያስገቡ",intent_withdraw:"ማውጣት",intent_withdraw_desc:"መጠን ያስገቡ፣ የሚከፍሉ ኤጀንቶች ይታያሉ",withdraw_amount_label:"ምን ያህል ማውጣት ይፈልጋሉ?",withdraw_min_prefix:"ዝቅተኛ",withdraw_see_agents:"የሚከፍሉ ኤጀንቶችን ይመልከቱ",withdraw_own_agent:"የራሴ ኤጀንት",withdraw_own_agent_desc:"በቀጥታ በሳይቱ ላይ ያውጡ",results_title:"ለመጠንዎ ኤጀንቶች",results_change:"ቀይር",results_cap_prefix:"እስከ",results_ready:"ኦንላይን · ለመክፈል ዝግጁ",results_withdraw_here:"እዚህ ያውጡ",results_withdraw_partial:"በከፊል ያውጡ",results_none_title:"አሁን ይህን ሙሉ መጠን የሚከፍል ኤጀንት የለም",results_none_desc:"እነዚህ በጣም ቅርብ ናቸው። መጠኑን መከፋፈል፣ ትንሽ መጠን መምረጥ ወይም ቆይተው መመለስ ይችላሉ።",recents_title:"የቅርብ ጊዜ ኤጀንቶችዎ",recents_only_you:"እርስዎ ብቻ ያዩታል",recents_contact:"አግኝ",recents_online:"ኦንላይን",recents_offline:"ኦፍላይን",back:"ተመለስ",payout_title:"ገንዘቡ የሚላክበት መረጃ",payout_name_ph:"ሙሉ ስም",payout_bank_ph:"ባንክ ይምረጡ",payout_account_ph:"የሂሳብ ቁጥር",depask_title:"ምን ያህል ማስገባት ይፈልጋሉ?",depask_see_agents:"ዝግጁ ኤጀንቶችን ይመልከቱ",player_id_ph:"የተጫዋች መለያ",pid_auto_label:"የተጫዋች መለያ · በራስ-ሰር ተሞልቷል",pid_login_hint:"የተጫዋች መለያዎ በራስ-ሰር እንዲሞላ ወደ ሳይቱ ይግቡ",howto_dep_title:"እንዴት ገንዘብ ማስገባት እንደሚቻል",howto_wd_title:"እንዴት ገንዘብ ማውጣት እንደሚቻል",results_id_label:"የመውጫ መለያ",results_id_copied:"መለያው ተቀድቷል:",notice_board:"ማስታወቂያ",notice_read_more:"ተጨማሪ ያንብቡ",notice_show_less:"አሳጥር",agents_online_plain:"ኤጀንቶች ኦንላይን ናቸው",pair_loading:"ኤጀንቶችዎን በመፈለግ ላይ…",pair_error:"ኤጀንቶችን መጫን አልተቻለም። ግንኙነትዎን አረጋግጠው እንደገና ይሞክሩ።",pair_none_desc:"እባክዎ ከጥቂት ደቂቃዎች በኋላ እንደገና ይሞክሩ።",pid_locked_label:"የተጫዋች መለያዎ (ከአካውንትዎ የተወሰደ)",pid_missing_title:"የተጫዋች መለያ (Player ID) አልተገኘም",pid_missing_desc:"ለመቀጠል ወደ አካውንትዎ ይግቡ፣ ከዚያ «እንደገና ሞክር» ይጫኑ።",pid_retry:"እንደገና ሞክር"},en:{birr:"ETB",amount_hint:"Type an amount or choose below",video_watch:"Watch the video",payout_bank_label:"Bank",recently_online:"Recently online",agents_online:"agents online",truly_online:"Truly online",last_seen:"Last seen",just_now:"just now",min_ago_suffix:"min ago",hour_unit:"h",day_unit:"d",ago:"ago",deposit:"Deposit",agent:"Agent",no_agents_title:"No agents online right now",no_agents_desc:"Check below for recently online agents.",loading:"Loading agents…",warn_title:"This agent may be offline",warn_desc:"The agent has not been online for a while and may not respond quickly. Do you want to continue?",cancel:"Cancel",continue:"Continue",intent_question:"What do you want to do?",intent_deposit:"Deposit",intent_deposit_desc:"See online agents and send money",intent_withdraw:"Withdraw",intent_withdraw_desc:"Enter an amount, see agents who can pay it",withdraw_amount_label:"How much do you want to withdraw?",withdraw_min_prefix:"Min",withdraw_see_agents:"See agents who can pay this",withdraw_own_agent:"My own agent",withdraw_own_agent_desc:"withdraw directly on the site",results_title:"Agents for your amount",results_change:"Change",results_cap_prefix:"Up to",results_ready:"Online · ready to pay",results_withdraw_here:"Withdraw here",results_withdraw_partial:"Withdraw partial",results_none_title:"No agent can pay this full amount right now",results_none_desc:"These agents are closest. Split your withdrawal, choose a smaller amount, or check back soon.",recents_title:"Your recent agents",recents_only_you:"only you see this",recents_contact:"Contact",recents_online:"Online",recents_offline:"Offline",back:"Back",payout_title:"Where should the agent send the money?",payout_name_ph:"Full name",payout_bank_ph:"Select bank",payout_account_ph:"Account number",depask_title:"How much will you deposit?",depask_see_agents:"See available agents",player_id_ph:"Player ID",pid_auto_label:"Player ID · filled automatically",pid_login_hint:"Log in to fill your Player ID automatically",howto_dep_title:"How to deposit",howto_wd_title:"How to withdraw",results_id_label:"Withdrawal ID",results_id_copied:"ID copied:",notice_board:"Notice board",notice_read_more:"Read more",notice_show_less:"Show less",agents_online_plain:"Agents online",pair_loading:"Finding your agents…",pair_error:"Couldn’t load your agents. Check your connection and try again.",pair_none_desc:"Please check back in a few minutes.",pid_locked_label:"Your Player ID (from your account)",pid_missing_title:"Player ID not detected",pid_missing_desc:"Log in to your account to continue, then tap Try again.",pid_retry:"Try again"}},At="kemerbet_lang";function A(){try{const t=localStorage.getItem(At);if(t==="am"||t==="en")return t}catch{}return"am"}function Ie(t){try{localStorage.setItem(At,t)}catch{}}const Ee={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function u(t){return String(t).replace(/[&<>"']/g,e=>Ee[e])}const Le={p:"p",div:"p",br:"br",b:"strong",strong:"strong",i:"em",em:"em",u:"u",s:"s",strike:"s",del:"s",ul:"ul",ol:"ol",li:"li",a:"a"},Se=new Set(["script","style","iframe","object","embed","link","meta"]);function Mt(t){return/<\/?[a-z][a-z0-9]*\b/i.test(t)}function He(t){return t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Ae(t){if(!Mt(t))return t;const e=new DOMParser().parseFromString(t,"text/html"),n=document.createElement("div");return e.body.childNodes.forEach(i=>Y(i,n)),n.innerHTML}function Y(t,e){var r;if(t.nodeType===Node.TEXT_NODE){e.appendChild(document.createTextNode(t.textContent??""));return}if(!(t instanceof HTMLElement))return;const n=t.tagName.toLowerCase();if(Se.has(n))return;const i=Le[n];if(!i){t.childNodes.forEach(o=>Y(o,e));return}if(i==="br"){e.appendChild(document.createElement("br"));return}if(i==="a"){const o=((r=t.getAttribute("href"))==null?void 0:r.trim())??"";if(!Me(o)){t.childNodes.forEach(d=>Y(d,e));return}const s=document.createElement("a");s.setAttribute("href",o),s.setAttribute("target","_blank"),s.setAttribute("rel","noopener noreferrer"),t.childNodes.forEach(d=>Y(d,s)),e.appendChild(s);return}const a=document.createElement(i);t.childNodes.forEach(o=>Y(o,a)),e.appendChild(a)}function Me(t){try{const e=new URL(t);return e.protocol==="http:"||e.protocol==="https:"}catch{return!1}}function Te(t){return Mt(t)?`<div class="nb-rich">${Ae(t)}</div>`:`<p>${He(t)}</p>`}const Tt="kemerbet_recent_agents",De=5,Dt=20;function lt(){try{const t=localStorage.getItem(Tt);if(!t)return[];const e=JSON.parse(t);return Array.isArray(e)?e.filter(n=>n&&typeof n.agent_id=="number"&&typeof n.ts=="number"):[]}catch{return[]}}function Be(t){try{localStorage.setItem(Tt,JSON.stringify(t.slice(0,Dt)))}catch{}}function dt(t,e){const n=lt().filter(i=>i.agent_id!==t);n.unshift({agent_id:t,intent:e,ts:Date.now()}),Be(n)}function Ce(){return lt().sort((t,e)=>e.ts-t.ts).map(t=>t.agent_id).filter(t=>Number.isInteger(t)&&t>0).slice(0,Dt)}function Pe(t,e){const n=new Map(t.map(r=>[r.id,r])),i=[],a=Math.min(e,De);for(const r of lt().sort((o,s)=>s.ts-o.ts)){const o=n.get(r.agent_id);if(o&&(i.push({entry:r,agent:o}),i.length>=a))break}return i}function ct(t){const e=window.location.origin;let n=t||"/sport/popup/withdrawal";if(/^https?:\/\//i.test(n))try{const i=new URL(n);n=i.pathname+i.search+i.hash}catch{n="/sport/popup/withdrawal"}return n.startsWith("/")||(n="/"+n),e+n}function Bt(t,e){var o,s,d;const n=e.withdrawal_id??"",i=((o=e.payout)==null?void 0:o.account)??"",a=(e.player_id??"").trim();return t.replace(/\{amount\}/g,e.amount!=null?e.amount.toLocaleString("en-US"):"").replace(/\{withdrawal_id\}/g,n?"`"+n+"`":"").replace(/\{name\}/g,((s=e.payout)==null?void 0:s.name)??"").replace(/\{bank\}/g,((d=e.payout)==null?void 0:d.bank)??"").replace(/\{account\}/g,i?"`"+i+"`":"").replace(/\{player_id\}/g,a?"`"+a+"`":"").split(`
`).filter(l=>!/^[^:\n]{0,40}:\s*$/.test(l.trim())||l.trim()==="").join(`
`).replace(/\n{3,}/g,`

`).trim()}function pt(t,e){return`https://telegram.me/${encodeURIComponent(t)}?text=${encodeURIComponent(e)}`}function Ve(t){const e=Bt(t.messageTemplate,{amount:t.amount,withdrawal_id:t.agent.withdrawal_id??"",payout:t.payout??null,player_id:t.playerId??null}),n=pt(t.agent.telegram_username,e),i=ct(t.redirectPath);window.open(n,"_blank","noopener"),window.location.href=i}function Ct(t){window.location.href=ct(t)}const Pt="kemerbet_payout_accounts",ze=4;function et(){try{const t=localStorage.getItem(Pt);if(!t)return[];const e=JSON.parse(t);return Array.isArray(e)?e.filter(n=>n&&typeof n.name=="string"&&typeof n.bank=="string"&&typeof n.account=="string"):[]}catch{return[]}}function Vt(t){try{localStorage.setItem(Pt,JSON.stringify(t.slice(0,ze)))}catch{}}function Re(t){const e=t.name.trim(),n=t.bank.trim(),i=t.account.trim(),a=(t.playerId??"").trim();if(!e||!n||!i)return;const r=et().filter(o=>!(o.bank===n&&o.account===i));r.unshift({name:e,bank:n,account:i,playerId:a,ts:Date.now()}),Vt(r)}function Ne(t,e){const n=t.trim(),i=e.trim();Vt(et().filter(a=>!(a.bank===n&&a.account===i)))}function qe(t){const e=t.trim();if(!e)return null;const n=et().filter(i=>i.bank===e).sort((i,a)=>a.ts-i.ts)[0];return n?{name:n.name,bank:n.bank,account:n.account,playerId:n.playerId}:null}function zt(t){return et().sort((e,n)=>n.ts-e.ts).slice(0,t).map(e=>({name:e.name,bank:e.bank,account:e.account,playerId:e.playerId}))}const Rt="kemerbet_player_ids",ut=4,Oe=12;function ft(){try{const t=localStorage.getItem(Rt);if(!t)return[];const e=JSON.parse(t);return Array.isArray(e)?e.filter(n=>n&&typeof n.id=="string"&&n.id!==""):[]}catch{return[]}}function Nt(t){try{const e=[...t].sort((n,i)=>Math.max(i.depTs??0,i.wdTs??0)-Math.max(n.depTs??0,n.wdTs??0));localStorage.setItem(Rt,JSON.stringify(e.slice(0,Oe)))}catch{}}function je(t,e){const n=t.trim();if(!n)return;const i=ft(),a=i.find(o=>o.id===n),r=a??{id:n};r.depTs=Date.now(),a||i.unshift(r),Nt(i)}function We(t){Nt(ft().filter(e=>e.id!==t))}function qt(t){const e=ft(),n=o=>o.depTs??0,i=o=>o.wdTs??0,r=e.filter(o=>n(o)>0).sort((o,s)=>n(s)-n(o)).slice(0,ut).map(o=>o.id);if(r.length<ut){const o=e.filter(s=>n(s)===0&&i(s)>0).sort((s,d)=>i(d)-i(s));for(const s of o){if(r.length>=ut)break;r.includes(s.id)||r.push(s.id)}}return r}function nt(t){if(typeof t!="string"&&typeof t!="number")return null;const e=String(t).trim();return/^[A-Za-z0-9_-]{3,32}$/.test(e)?e:null}function Ue(t){if(typeof t!="string"&&typeof t!="number")return null;const e=String(t).trim().match(/[A-Za-z0-9_-]{3,32}/);return e?e[0]:null}function Ge(t){const e=t.indexOf("."),n=e===-1?t:t.slice(0,e),i=e===-1?[]:t.slice(e+1).split(".");for(const a of[sessionStorage,localStorage]){let r=null;try{r=a.getItem(n)}catch{continue}if(r!=null)if(i.length>0)try{let o=JSON.parse(r);for(const d of i)if(o&&typeof o=="object")o=o[d];else{o=void 0;break}const s=nt(o);if(s)return s}catch{}else{const o=nt(r);if(o)return o;try{const s=JSON.parse(r);for(const d of["id","playerId","player_id","userId","user_id"]){const l=nt(s==null?void 0:s[d]);if(l)return l}}catch{}}}return null}function Je(t){try{const n=nt(window.KEMERBET_PLAYER_ID);if(n)return n}catch{}if(t.storageKey){const e=Ge(t.storageKey.trim());if(e)return e}if(t.domSelector)try{const e=document.querySelector(t.domSelector),n=Ue((e==null?void 0:e.textContent)??(e==null?void 0:e.value)??null);if(n)return n}catch{}return null}const Ye=(t,e)=>`<svg class="ico" aria-hidden="true" width="${e}" height="${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${t}</svg>`,Ke={back:'<path d="M19 12H5M11 6l-6 6 6 6"/>',copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',down:'<path d="M12 4v13M6 11l6 6 6-6M5 21h14"/>',go:'<path d="M5 12h14M13 6l6 6-6 6"/>',lock:'<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',more:'<path d="M6 9l6 6 6-6"/>',news:'<path d="M4 10v4h3l8 5V5l-8 5zM19 9.500a4 4 0 0 1 0 5"/>',pen:'<path d="M4 20l1-5L16.500 3.500a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L9 19z"/><path d="M14 6l4 4"/>',person:'<circle cx="12" cy="8" r="4"/><path d="M4.500 20c.8-3.800 3.800-6 7.500-6s6.700 2.200 7.500 6"/>',play:'<path d="M8 5v14l11-7z" fill="currentColor"/>',send:'<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>',up:'<path d="M12 18V5M6 11l6-6 6 6M5 21h14"/>',warn:'<path d="M12 7v6M12 17v.01"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>'};function I(t,e=22){return Ye(Ke[t],e)}const Ot='<span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>',Fe='<svg class="logo" role="img" aria-label="KEMER" viewBox="0 0 418 63"><path fill="currentColor" d="M3 63V51H10V12H3V0H34V12H28V28L45 12H41V0H71V12H65L44 32V26L67 51H73V63H41V51H46L28 32V51H34V63ZM88 63V51H94V12H88V0H146V22H135V12H113V25H121V20H130V43H121V37H113V51H137V40H148V63ZM166 63V51H172V12H166V0H196L209 33H206L219 0H250V12H244V51H250V63H222V51H227V19L214 54H201L188 19V51H193V63ZM269 63V51H275V12H269V0H327V22H315V12H293V25H301V20H311V43H301V37H293V51H317V40H329V63ZM347 63V51H353V12H347V0H384Q396 0 402 5Q409 9 409 19Q409 29 402 34Q396 39 384 39H382L397 33L408 51H415V63H394L379 39H376V27H380Q385 27 387 25Q390 23 390 19Q390 16 388 14Q386 12 380 12H371V51H377V63Z"/></svg>',Qe='<svg class="tail" aria-hidden="true" width="44" height="30" viewBox="0 0 44 30"><path d="M0 0h44C40 14 24 27 4 30 12 20 10 10 0 0z" fill="#ffe45b"/></svg>';function W(t){return t.toLocaleString("en-US")}function K(t){const e=A(),n=H[e],i=(a,r)=>`<button type="button" class="lang-btn${e===a?" active":""}" data-lang="${a}" aria-pressed="${e===a}">${r}</button>`;return`
    <div class="top ${t.title?"slim":"home"}">
      <div class="row">
        ${t.back?`<button type="button" class="round" data-nav="${t.back}" aria-label="${n.back}">${I("back")}</button>`:Fe}
        ${t.title?`<b class="ttl">${u(t.title)}</b>`:""}
        <div class="lang" role="group" aria-label="Language">${i("am","አማ")}${i("en","EN")}</div>
      </div>
      ${t.video??""}
      ${t.body}
    </div>${Qe}`}function jt(t,e,n){const i=H[A()];return`<div class="chosen"><span class="amt">${W(t)} ${i.birr}</span><span>${u(e)}</span><button type="button" data-nav="${n}">${i.results_change}</button></div>`}function Wt(t,e,n,i=""){const a=n>0?W(n):"";return`<div class="sum"><label class="edit${a?"":" nil"}"><span class="fit"><span class="ghost" aria-hidden="true">${a||"0"}</span><input class="typ" id="${t}" type="text" inputmode="numeric" autocomplete="off" placeholder="0" aria-label="${u(e)}" value="${a}" /></span><i class="caret" aria-hidden="true"></i>${I("pen")}</label><span class="unit">${H[A()].birr}${i}</span></div>`}function gt(t,e){var a;const n=e>0?W(e):"";t.value!==n&&(t.value=n);const i=t.previousElementSibling;i&&(i.textContent=n||"0"),(a=t.closest(".edit"))==null||a.classList.toggle("nil",n==="")}function Ut(t){const e=t.selectionStart??t.value.length,n=t.value.slice(0,e).replace(/\D/g,"").length,i=e>=t.value.length,a=parseInt(t.value.replace(/\D/g,"").slice(0,12)||"0",10),r=t.value;if(gt(t,a),!i&&t.value!==r){let o=0;for(let s=0;o<t.value.length&&s<n;o++)/\d/.test(t.value[o])&&s++;t.setSelectionRange(o,o)}return a}function Gt(t,e,n=""){return t.length===0?"":`<div class="quick ${n}">${t.map(i=>`<button type="button" class="q" data-${e}="${i}" aria-pressed="false">${W(i)}</button>`).join("")}</div>`}function Jt(t,e){t.querySelectorAll(".q").forEach(n=>n.setAttribute("aria-pressed",String(Number(n.dataset.depQuick??n.dataset.wq)===e)))}const Yt=/(?:iframe|player)\.mediadelivery\.net\//i,Kt=/\.(mp4|webm|mov)(\?|#|$)/i;function Ft(t){const e=[/youtube\.com\/watch\?v=([\w\-_]+)/i,/youtube\.com\/embed\/([\w\-_]+)/i,/youtu\.be\/([\w\-_]+)/i];for(const n of e){const i=t.match(n);if(i)return i[1]}return null}function it(t){return!!t&&(Ft(t)!==null||Kt.test(t)||Yt.test(t))}function Qt(t,e,n){return`<div class="videobox ${t}" data-video="${u(n)}" data-title="${u(e)}">`}function F(t,e){return it(e)?`${Qt("strip",t,e)}<button type="button" class="v-open"><i>${I("play",20)}</i><span>${u(t)}</span></button></div>`:""}const Q=(t,e,n)=>`<circle cx="${t}" cy="${e}" r="${n}" fill="#ffe45b"/><circle cx="${t}" cy="${e}" r="${(n*.68).toFixed(1)}" fill="none" stroke="#c79a10" stroke-width="2.5"/>`,Ze=`<svg aria-hidden="true" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice"><circle cx="160" cy="90" r="150" fill="#068242"/><circle cx="160" cy="90" r="98" fill="#01994a"/><g transform="rotate(-9 62 96)"><rect x="24" y="22" width="78" height="146" rx="14" fill="#fff"/><rect x="31" y="33" width="64" height="122" rx="6" fill="#1a2b4a"/><rect x="38" y="44" width="42" height="18" rx="8" fill="#ffe45b"/><rect x="50" y="69" width="38" height="14" rx="7" fill="#33558f"/><rect x="38" y="90" width="30" height="14" rx="7" fill="#ffe45b"/><rect x="38" y="128" width="50" height="18" rx="9" fill="#01994a"/></g><g transform="rotate(8 256 104)"><rect x="214" y="70" width="88" height="54" rx="8" fill="#223861"/><rect x="208" y="82" width="88" height="54" rx="8" fill="#fff"/><circle cx="252" cy="109" r="15" fill="#04733f"/><path d="M252 117v-15M246 107l6-6 6 6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>${Q(236,40,17)}${Q(286,46,12)}${Q(122,24,10)}${Q(118,158,13)}${Q(214,160,9)}</svg>`;function Xe(t,e){return it(e)?`${Qt("card",t,e)}<button type="button" class="v-open"><span class="pic">${Ze}<span class="play">${I("play",46)}</span></span><span class="v-title">${u(t)}<small>${H[A()].video_watch}</small></span></button></div>`:""}const Zt=new WeakSet;function U(t){t.querySelectorAll(".videobox").forEach(e=>{Zt.has(e)||(Zt.add(e),e.addEventListener("click",()=>{const n=e.dataset.video||"",i=e.dataset.title||"";if(!it(n)||e.querySelector("iframe, video"))return;let a;Yt.test(n)?a=`${n}${n.includes("?")?"&":"?"}autoplay=true`:Kt.test(n)?a="":a=`https://www.youtube-nocookie.com/embed/${Ft(n)}?autoplay=1&rel=0`;const r=a?`<iframe src="${u(a)}" title="${u(i)}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`:`<video controls autoplay playsinline src="${u(n)}"></video>`;e.classList.add("playing"),e.innerHTML=`<div class="frame">${r}</div><div class="v-title">${u(i)}</div>`}))})}const Xt=new WeakMap;function ht(t,e){return Xt.get(t)===e?!1:(t.innerHTML=e,Xt.set(t,e),!0)}const mt=`<span class="face">${I("person",25)}</span>`;function te(t){return(t??[]).map(e=>`<span class="bank">${u(e.display_name)}</span>`).join(" · ")}function wt(t,e){return`<div class="none"><h3>${t}</h3><p>${e}</p></div>`}function tn(t,e){const n=H[e],i=Math.max(0,Math.floor((Date.now()-new Date(t).getTime())/1e3));if(i<60)return`${n.last_seen} ${n.just_now}`;const a=Math.floor(i/60);if(a<60)return`${n.last_seen} ${a} ${n.min_ago_suffix}`;const r=Math.floor(a/60),o=a%60;if(r<24)return e==="am"?o>0?`${n.last_seen} ${r} ${n.hour_unit} ${o} ደቂቃ ${n.ago}`:`${n.last_seen} ${r} ${n.hour_unit} ${n.ago}`:o>0?`${n.last_seen} ${r}${n.hour_unit} ${o}m ${n.ago}`:`${n.last_seen} ${r}${n.hour_unit} ${n.ago}`;const s=Math.floor(r/24);return e==="am"?`${n.last_seen} ${s} ${n.day_unit} ${n.ago}`:`${n.last_seen} ${s}${n.day_unit} ${n.ago}`}function yt(t,e,n){const i=H[n],a=t.status==="live",r=u(t.telegram_username),o=`https://telegram.me/${r}?text=${encodeURIComponent(e)}`,s=u(JSON.stringify((t.payment_methods||[]).map(p=>p.slug))),d=`data-agent-id="${t.id}" data-tg-user="${r}" data-payment-methods="${s}"`,l=a?`<small class="true">${Ot}${i.truly_online}</small>`:`<small>${t.last_seen_at?tn(t.last_seen_at,n):i.recents_offline}</small>`,h=a?`<a href="${o}" class="send" target="_blank" rel="noopener" ${d}>${i.deposit}${I("send",18)}</a>`:`<button type="button" class="send line" ${d} data-deposit-url="${u(o)}" data-offline="true">${i.deposit}</button>`;return`
    <div class="agent-card ${a?"live":"offline"}">
      ${mt}
      <div><b>${i.agent}</b>${l}<small>${te(t.payment_methods)}</small></div>
      ${h}
    </div>
  `}const ee="kemerbet_device_id",ne="kemerbet_pair_synced",en=/^[A-Za-z0-9-]{16,64}$/;let bt=null,_t=null;function ie(){try{if(typeof crypto<"u"&&typeof crypto.randomUUID=="function")return crypto.randomUUID()}catch{}const t=new Uint8Array(16);try{crypto.getRandomValues(t)}catch{for(let n=0;n<t.length;n++)t[n]=Math.floor(Math.random()*256)}const e=Array.from(t,n=>n.toString(16).padStart(2,"0")).join("");return`${e.slice(0,8)}-${e.slice(8,12)}-${e.slice(12,16)}-${e.slice(16,20)}-${e.slice(20)}`}function at(){try{const t=localStorage.getItem(ee);if(t&&en.test(t))return t;const e=ie();return localStorage.setItem(ee,e),e}catch{return bt||(bt=ie()),bt}}async function ae(t,e){const n=await fetch(`${t}/api/public/pair`,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({device_id:at(),player_id:e.playerId,intent:e.intent,amount:e.amount??null,bank:e.bank?e.bank:null})});if(!n.ok)throw new Error(`HTTP ${n.status}`);const i=await n.json();return{enabled:(i==null?void 0:i.enabled)===!0,agents:Array.isArray(i==null?void 0:i.agents)?i.agents:[],partial:(i==null?void 0:i.partial)===!0}}function xt(t,e){const n=`${at()}|${e.trim().toLowerCase()}`;try{if(localStorage.getItem(ne)===n)return}catch{}_t!==n&&(_t=n,fetch(`${t}/api/public/pair/sync`,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({device_id:at(),player_id:e.trim()})}).then(i=>i.ok?i.json():null).then(i=>{if(i&&i.ok===!0)try{localStorage.setItem(ne,n)}catch{}}).catch(()=>{}).finally(()=>{_t=null}))}function oe(t,e){if(!e||e.length===0){const i=[...t];for(let a=i.length-1;a>0;a--){const r=Math.floor(Math.random()*(a+1));[i[a],i[r]]=[i[r],i[a]]}return i}const n=i=>{const a=e.indexOf(i);return a===-1?Number.MAX_SAFE_INTEGER:a};return[...t].sort((i,a)=>n(i.id)-n(a.id))}let R=0,M={name:"",bank:"",account:""},C="",L={amount:0,playerId:""};function Z(t){return Je({storageKey:t.settings.player_id_storage_key||void 0,domSelector:t.settings.player_id_dom_selector||void 0})}function nn(t){return Z(t)}function G(t){return t.settings.pair_mode_enabled===!0}let J=[],vt=[],$t=0,kt=0;function re(t,e,n){return e?`<div class="field wide">${t.pid_locked_label}<div class="pf pf-locked">${u(e)}${I("lock",18)}</div></div>`:`
    <div class="pid-missing wide">
      <b>${t.pid_missing_title}</b>
      <span>${t.pid_missing_desc}</span>
      <button type="button" class="retry" id="${n}">${t.pid_retry}</button>
    </div>`}function ot(t,e,n,i="",a="text"){return`<label class="field ${i}">${e}<input class="pf" id="${t}" type="text" inputmode="${a}" autocomplete="off" value="${u(n)}" /></label>`}function an(t,e,n,i,a){const r=i?t.pid_auto_label:`${t.player_id_ph}<small>${t.pid_login_hint}</small>`;return ot(e,r,n,"wide")+a}let se=!1,le=!1;function on(){try{if(window.location.hash.toLowerCase()==="#withdraw")return!0;const t=new URLSearchParams(window.location.search);return t.get("withdraw")==="1"||t.get("intent")==="withdraw"}catch{return!1}}function T(t,e){["Home","DepAsk","Deposit","Amount","Results"].forEach(a=>{const r=t.getElementById("screen"+a);r&&r.classList.toggle("active",a.toLowerCase()===e)});const n=e==="depask"?"screenDepAsk":"screen"+e.charAt(0).toUpperCase()+e.slice(1),i=t.getElementById(n);i&&i.getBoundingClientRect().top<0&&i.scrollIntoView({block:"start"})}function rn(t,e){const n=t==null?void 0:t.trim(),i=e==null?void 0:e.trim();if(!n||!i)return"";try{const a=new URL(i);if(a.protocol!=="http:"&&a.protocol!=="https:")return""}catch{return""}return`<a class="nb-action" href="${u(i)}" target="_blank" rel="noopener noreferrer">${u(n)}${I("go",20)}</a>`}function rt(t,e){const n=H[A()],i=o=>(e.notices??[]).map(s=>{var f,v;const d=Te(s.body),l=((f=new DOMParser().parseFromString(d.replace(/<\/(?:p|li)>|<br\s*\/?>/gi," "),"text/html").body.textContent)==null?void 0:f.replace(/\s+/g," ").trim())??"",h=Array.from(l),p=h.length>180,m=h.slice(0,180).join("")+(p?"…":""),c=F(n.video_watch,s.video_url),w=rn(s.button_label,s.button_url),$=(v=s.title)==null?void 0:v.trim();if(o)return`<article class="notice line player-notice-board" data-notice-id="${s.id}" aria-label="${u(n.notice_board)}">
        <details class="nb-details">
          <summary>${I("news",20)}<span class="nb-snippet">${u($?`${$}: ${m}`:m)}</span><b class="nb-close-label">${u($||n.notice_board)}</b>${I("more",18)}</summary>
          ${d}${c}${w}
        </details>
      </article>`;const x=p||c?`<details class="nb-details">
          <summary><span class="nb-snippet">${u(m)}</span><span class="nb-more nb-open-label">${n.notice_read_more}</span><span class="nb-more nb-close-label">${n.notice_show_less}</span></summary>
          ${d}${c}${w}
        </details>`:d+w;return`<article class="notice player-notice-board" data-notice-id="${s.id}" aria-label="${u(n.notice_board)}">
      ${I("news",24)}
      <div>
        <div class="nb-tag">${u($||n.notice_board)}</div>
        ${x}
      </div>
    </article>`}).join(""),a=i(!1),r=i(!0);t.querySelectorAll("[data-player-notices]").forEach(o=>{const s=o.dataset.playerNotices==="line"?r:a,d=new Set(Array.from(o.querySelectorAll("details[open]")).map(l=>{var h;return(h=l.closest("[data-notice-id]"))==null?void 0:h.getAttribute("data-notice-id")}));ht(o,s)&&o.querySelectorAll("details").forEach(l=>{var h;l.open=d.has((h=l.closest("[data-notice-id]"))==null?void 0:h.getAttribute("data-notice-id"))})}),U(t)}function st(t,e){let n=t.getElementById("wToast");n||(n=document.createElement("div"),n.id="wToast",n.className="wtoast",t.appendChild(n)),n.innerHTML=e,n.classList.add("show"),window.setTimeout(()=>n&&n.classList.remove("show"),4500)}function de(t){const{shadow:e,getData:n}=t,i=n();if(!i)return;const a=A(),r=H[a],o=i.settings.withdrawals_enabled!==!1;if(!o){const l=e.querySelector(".screen.active");(!l||l.id==="screenHome")&&(N(t),T(e,"depask"))}o&&!se&&on()&&(se=!0,P(t),T(e,"amount")),le||(le=!0,window.addEventListener("hashchange",()=>{const l=t.getData();l&&l.settings.withdrawals_enabled!==!1&&window.location.hash.toLowerCase()==="#withdraw"&&(P(t),T(t.shadow,"amount"))})),rt(e,i),ce(t);const s=e.getElementById("howtoWrap");s&&(ht(s,o?Xe(r.howto_wd_title,i.settings.withdrawal_howto_video_url):""),U(e));const d=e.getElementById("recentsWrap");if(d)if(i.settings.recents_enabled&&!G(i)){const l=Pe(i.directory??[],i.settings.recents_count??5);if(l.length===0)d.style.display="none";else{d.style.display="";const h=l.map(m=>{const c=m.agent,w=c.online,$=w?r.recents_online:r.recents_offline,f=m.entry.intent==="withdrawal"?r.intent_withdraw:r.deposit,v=w?"":" line";return`
              <div class="agent-card ${w?"live":"offline"}">
                ${mt}
                <div><b>${r.agent}</b><small>${$}</small></div>
                <div class="pair-btns">
                  <button type="button" class="send${v}" data-recent-main data-agent-id="${c.id}" data-intent="${m.entry.intent}">${f}</button>
                  <button type="button" class="send line" data-recent-contact data-agent-id="${c.id}">${r.recents_contact}</button>
                </div>
              </div>`}).join(""),p=e.getElementById("recentsGrid");p&&(p.innerHTML=h)}}else d.style.display="none"}function ce(t){const{shadow:e,getData:n}=t,i=n(),a=e.getElementById("depTop");if(!i||!a)return;const r=H[A()],o=sn(),s=i.settings.deposit_howto_video_url,d=it(s)?s:o?i.settings.onboarding_video_url:"";ht(a,K({title:r.intent_deposit,back:"depask",video:F(r.howto_dep_title,d),body:jt(L.amount,`ID ${L.playerId.trim()}`,"depask")})),U(e)}const pe="kemerbet_first_seen_at";function sn(){try{const t=parseInt(localStorage.getItem(pe)??"",10);return isNaN(t)?(localStorage.setItem(pe,String(Date.now())),!0):Date.now()-t<1440*60*1e3}catch{return!0}}function It(t){if(!L.playerId.trim()||L.amount<=0)return null;const e=t.settings.deposit_message||"Hi Kemerbet agent, I want to deposit {amount} ETB. My Player ID: {player_id}";return Bt(e,{amount:L.amount,player_id:L.playerId})}function ue(t,e){return t.length===0?"":`<div class="pid-row wide" data-pid-input="${e}">${t.map(n=>`<span class="pid-chip"><button type="button" class="pid-use" data-pid="${u(n)}">${u(n)}</button><button type="button" class="del pid-x" data-pid-del="${u(n)}" aria-label="Delete ${u(n)}">${I("x",16)}</button></span>`).join("")}</div>`}function fe(t,e,n){t.querySelectorAll(".pid-row .pid-use").forEach(i=>i.addEventListener("click",()=>n(i.dataset.pid||""))),t.querySelectorAll(".pid-row .pid-x").forEach(i=>i.addEventListener("click",()=>{We(i.dataset.pidDel||""),e()}))}function N(t,e={}){var x;const{shadow:n,getData:i}=t,a=i();if(!a)return;const r=A(),o=H[r],s=n.getElementById("screenDepAsk");if(!s)return;const d=G(a);e.keepAmount||(L.amount=0);const l=Z(a);d?(L.playerId=l??"",l&&xt(t.apiBase,l)):l&&(L.playerId=l);const h=l||d?[]:qt();if(!l&&!d)for(const f of zt(8)){if(h.length>=4)break;const v=(f.playerId??"").trim();v&&!h.includes(v)&&h.push(v)}const p=a.settings.withdrawals_enabled!==!1;s.innerHTML=`
    ${K({title:o.intent_deposit,back:p?"home":null,video:F(o.howto_dep_title,a.settings.deposit_howto_video_url),body:Wt("depAmtInput",o.depask_title,L.amount)+`<p class="hint">${o.amount_hint}</p>`+Gt(a.settings.deposit_quick_amounts??[],"dep-quick","four")})}
    <div class="in fit-page">
      <div class="form">
        ${d?re(o,l,"depPidRetry"):an(o,"depPidInput",L.playerId,!!l,ue(h.slice(0,4),"depPidInput"))}
      </div>
      <button type="button" class="go" id="depGo" disabled>${o.depask_see_agents}${I("go")}</button>
      <div data-player-notices="line"></div>
    </div>
  `,rt(n,a);const m=n.getElementById("depAmtInput"),c=n.getElementById("depPidInput"),w=n.getElementById("depGo"),$=()=>{!m||!w||(L.amount=Ut(m),Jt(s,L.amount),d||(L.playerId=(c==null?void 0:c.value)??""),w.disabled=!(L.amount>0&&L.playerId.trim()!==""))};m==null||m.addEventListener("input",$),c==null||c.addEventListener("input",$),n.querySelectorAll("#screenDepAsk [data-dep-quick]").forEach(f=>f.addEventListener("click",()=>{m&&gt(m,parseInt(f.dataset.depQuick,10)),$()})),fe(s,()=>N(t,{keepAmount:!0}),f=>{c&&(c.value=f),$()}),(x=n.getElementById("depPidRetry"))==null||x.addEventListener("click",()=>N(t,{keepAmount:!0})),U(n),$(),w==null||w.addEventListener("click",()=>{if(L.amount>0&&L.playerId.trim()!==""){if(ce(t),d){T(n,"deposit"),Lt(t,!0);return}je(L.playerId),T(n,"deposit")}})}function Et(t){return`<h2 role="status">${t}</h2>${'<div class="wait"></div>'.repeat(4)}`}function ge(t,e){return`<div class="none"><h3>${t.pair_error}</h3><button type="button" class="retry" id="${e}">${t.pid_retry}</button></div>`}function Lt(t,e){const{shadow:n,getData:i,apiBase:a}=t,r=i();if(!r||!G(r))return;const o=H[A()],s=n.getElementById("liveGrid");if(!s)return;const d=Z(r),l=L.playerId.trim();if(!e&&!d)return;if(!l||!d||d!==l){N(t),T(n,"depask");return}e&&(J=[],vt=[],s.innerHTML=Et(o.pair_loading));const h=++$t;ae(a,{playerId:l,intent:"deposit"}).then(p=>{if(h===$t){if(!p.enabled){t.onPairDisabled();return}J=oe(p.agents,e?null:vt),vt=J.map(m=>m.id),he(t)}}).catch(()=>{var p;h===$t&&(!e&&J.length>0||(s.innerHTML=ge(o,"depPairRetry"),(p=n.getElementById("depPairRetry"))==null||p.addEventListener("click",()=>Lt(t,!0))))})}function he(t){const e=t.getData();if(!e)return;const n=A(),i=H[n],a=t.shadow.getElementById("liveGrid");if(!a)return;if(J.length===0){a.innerHTML=wt(i.no_agents_title,i.pair_none_desc);return}const r=It(e)||e.settings.chat_prefilled_message||"";a.innerHTML=J.map(o=>yt(o,r,n)).join("")}function me(t,e){const n=t.getData();if(!n||!G(n))return;const i=t.shadow.querySelector(".screen.active");(i==null?void 0:i.id)==="screenDeposit"&&(e?Lt(t,!1):he(t))}function P(t,e={}){var ve,$e;const{shadow:n,getData:i}=t,a=i();if(!a)return;const r=A(),o=H[r],s=a.settings.withdrawal_min??200,d=n.getElementById("screenAmount");if(!d)return;const l=a.settings.withdrawal_require_payout_details!==!1,h=a.settings.withdrawal_bank_options??[],p=['<option value="">'+o.payout_bank_ph+"</option>"].concat(h.map(b=>`<option value="${u(b)}">${u(b)}</option>`)).join("");e.keepAmount||(R=0);const m=G(a),c=Z(a);m?(C=c??"",c&&xt(t.apiBase,c)):c&&(C=c);const w=l?zt(4):[],$=w.map(b=>(b.playerId??"").trim()).filter(Boolean),x=m||c||w.length>=4?[]:qt().filter(b=>!$.includes(b)).slice(0,4-w.length),f=w.length?`<div class="saved" id="payoutSaved">${w.map((b,tt)=>`<div class="psug" data-sug="${tt}"><button type="button" class="psug-use" aria-label="${u(`${b.name}, ${b.bank}, ${b.account}`)}"><b>${u(b.bank)}</b><small>${u(b.account)}</small></button><button type="button" class="del" data-del="${tt}" aria-label="Delete ${u(b.bank)} ${u(b.account)}">${I("x",16)}</button></div>`).join("")}</div>`:"",v=m?re(o,c,"wdPidRetry"):ot("pfPlayerId",o.player_id_ph,C,l?"":"wide"),V=ue(x,"pfPlayerId"),j=`
    <h2>${l?o.payout_title:o.player_id_ph}</h2>
    ${f}
    <div class="form">
      ${v}
      ${l?`<label class="field${m?" wide":""}">${o.payout_bank_label}<select class="pf" id="pfBank">${p}</select></label>
      ${V}
      ${ot("pfName",o.payout_name_ph,M.name)}
      ${ot("pfAccount",o.payout_account_ph,M.account,"","numeric")}`:V}
    </div>`;d.innerHTML=`
    ${K({title:o.intent_withdraw,back:"home",video:F(o.howto_wd_title,a.settings.withdrawal_howto_video_url),body:Wt("amtInput",o.withdraw_amount_label,R,`<small class="min" id="amtHint">${o.withdraw_min_prefix} ${W(s)}</small>`)+Gt(a.settings.withdrawal_quick_amounts??[],"wq")})}
    <div class="in fit-page">
      ${j}
      <button type="button" class="go" id="amtGo" disabled>${o.withdraw_see_agents}${I("go")}</button>
      ${we(o,"ownAgentBtn")}
      <div data-player-notices="line"></div>
    </div>
  `,rt(n,a);const B=n.getElementById("amtInput"),y=n.getElementById("amtHint"),_=n.getElementById("amtGo"),g=n.getElementById("pfPlayerId"),k=n.getElementById("pfName"),E=n.getElementById("pfBank"),S=n.getElementById("pfAccount");E&&M.bank&&(E.value=M.bank);const q=()=>C.trim()===""?!1:l?M.name.trim()!==""&&M.bank.trim()!==""&&M.account.trim()!=="":!0,D=()=>{g&&(C=g.value),M={name:(k==null?void 0:k.value)??"",bank:(E==null?void 0:E.value)??"",account:(S==null?void 0:S.value)??""}},z=()=>{if(!B||!y||!_)return;R=Ut(B),Jt(d,R);const b=R>=s;y.classList.toggle("err",R>0&&!b),_.disabled=!(b&&q())};B==null||B.addEventListener("input",z),n.querySelectorAll("#screenAmount [data-wq]").forEach(b=>b.addEventListener("click",()=>{B&&gt(B,parseInt(b.dataset.wq,10)),z()})),g==null||g.addEventListener("input",()=>{D(),z()}),k==null||k.addEventListener("input",()=>{D(),z()}),S==null||S.addEventListener("input",()=>{D(),z()}),E==null||E.addEventListener("change",()=>{D();const b=qe(M.bank);b&&(k&&!k.value.trim()&&(k.value=b.name),S&&!S.value.trim()&&(S.value=b.account),D()),z()}),fe(d,()=>P(t,{keepAmount:!0}),b=>{g&&(g.value=b),D(),z()}),(ve=n.getElementById("wdPidRetry"))==null||ve.addEventListener("click",()=>P(t,{keepAmount:!0})),n.querySelectorAll("#screenAmount .psug").forEach(b=>{b.addEventListener("click",tt=>{const wn=parseInt(b.dataset.sug,10),O=w[wn];if(!O)return;if(tt.target.closest("[data-del]")){tt.stopPropagation(),Ne(O.bank,O.account),P(t,{keepAmount:!0});return}k&&(k.value=O.name),E&&(E.value=O.bank),S&&(S.value=O.account),g&&O.playerId&&!c&&(g.value=O.playerId),D(),z()})}),_==null||_.addEventListener("click",()=>{R>=s&&q()&&(l&&Re({...M,playerId:C}),be(t,R),T(n,"results"))}),($e=n.getElementById("ownAgentBtn"))==null||$e.addEventListener("click",()=>{const b=a.settings.withdrawal_redirect_path;st(n,St(b)),Ct(b)}),U(n),z()}function we(t,e){return`<button type="button" class="own" id="${e}"><span>${t.withdraw_own_agent}<small>${t.withdraw_own_agent_desc}</small></span>${I("go")}</button>`}function ye(t){try{if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(t);return}}catch{}try{const e=document.createElement("textarea");e.value=t,e.style.position="fixed",e.style.opacity="0",document.body.appendChild(e),e.select(),document.execCommand("copy"),document.body.removeChild(e)}catch{}}function St(t){const e=ct(t);return`Opening the cashier withdrawals — pick <b>AgentEpos</b> and withdraw directly. <br><small>${u(e)}</small>`}function ln(t){const e=[...t];for(let n=e.length-1;n>0;n--){const i=Math.floor(Math.random()*(n+1));[e[n],e[i]]=[e[i],e[n]]}return e}function be(t,e){const{getData:n}=t,i=n();if(!i)return;if(G(i)){const p=Z(i);if(!p||p!==C.trim()){P(t),T(t.shadow,"amount");return}const m=++kt;X(t,e,[],!1,"loading"),ae(t.apiBase,{playerId:C.trim(),intent:"withdrawal",amount:e,bank:M.bank||void 0}).then(c=>{if(m!==kt)return;if(!c.enabled){t.onPairDisabled();return}const w=oe(c.agents,null);X(t,e,w,c.partial||w.length===0)}).catch(()=>{m===kt&&X(t,e,[],!1,"error")});return}const a=p=>p.toLowerCase().replace(/[\s_-]+/g,""),r=a(M.bank),o=p=>r?(p.withdrawal_methods??[]).some(m=>a(m.display_name)===r||a(m.slug)===r):!0,s=i.agents.filter(p=>p.status==="live"&&p.accepts_withdrawals&&p.withdrawal_id&&o(p)),d=ln(s.filter(p=>(p.withdrawal_max??0)>=e));let l,h=!1;d.length>0?l=d:i.settings.withdrawal_no_match_behavior==="closest"?(h=!0,l=[...s].sort((p,m)=>(m.withdrawal_max??0)-(p.withdrawal_max??0)).slice(0,3)):(h=!0,l=[]),X(t,e,l,h)}let Ht=null;function X(t,e,n,i,a="ready"){var w,$;const{shadow:r,getData:o}=t,s=o();if(!s)return;const d=A(),l=H[d],h=r.getElementById("screenResults");if(!h)return;Ht=[e,n,i,a];const p=n.map(x=>{const v=(x.withdrawal_max??0)>=e?l.results_withdraw_here:l.results_withdraw_partial;return`
        <div class="agent-card live pay">
          ${mt}
          <div><b>${l.agent}</b><small class="true">${Ot}${l.results_ready}</small><small>${te(x.withdrawal_methods)}</small></div>
          <span class="cap"><small>${l.results_cap_prefix}</small>${W(x.withdrawal_max??0)}</span>
          <button type="button" class="idchip" data-copy-id="${u(x.withdrawal_id??"")}"><span>${l.results_id_label}: <b>${u(x.withdrawal_id??"")}</b></span>${I("copy",20)}</button>
          <button type="button" class="send" data-withdraw-here data-agent-id="${x.id}">${v}${I("send",18)}</button>
        </div>`}).join(""),m=a!=="ready"?"":i?wt(l.results_none_title,n.length>0?l.results_none_desc:l.pair_none_desc):`<h2>${l.results_title}</h2>`,c=a==="loading"?Et(l.pair_loading):a==="error"?ge(l,"resPairRetry"):p;h.innerHTML=`
    ${K({title:l.intent_withdraw,back:"amount",video:F(l.howto_wd_title,s.settings.withdrawal_howto_video_url),body:jt(e,M.bank,"amount")})}
    <div class="in">
      <div data-player-notices></div>
      ${m}
      <div class="agent-grid" id="resList">${c}</div>
      ${we(l,"ownAgentBtn2")}
    </div>
  `,rt(r,s),(w=r.getElementById("resPairRetry"))==null||w.addEventListener("click",()=>be(t,e)),($=r.getElementById("ownAgentBtn2"))==null||$.addEventListener("click",()=>{const x=s.settings.withdrawal_redirect_path;st(r,St(x)),Ct(x)}),r.querySelectorAll("#screenResults .idchip").forEach(x=>{x.addEventListener("click",()=>{const f=x.dataset.copyId??"";f&&(ye(f),st(r,`${l.results_id_copied} <b>${u(f)}</b>`))})}),U(r),r.querySelectorAll("#screenResults [data-withdraw-here]").forEach(x=>{x.addEventListener("click",()=>{const f=parseInt(x.dataset.agentId,10),v=n.find(j=>j.id===f);if(!v)return;const V=(v.withdrawal_max??0)>=e;t.trackClick(f,"withdrawal",{amount:e,source:V?"list":"partial"}),v.withdrawal_id&&ye(v.withdrawal_id),st(r,`${l.results_id_copied} <b>${u(v.withdrawal_id??"")}</b> · `+St(s.settings.withdrawal_redirect_path)),Ve({agent:v,amount:e,messageTemplate:s.settings.withdrawal_message_with_amount,redirectPath:s.settings.withdrawal_redirect_path,payout:M,playerId:C})})})}function dn(t,e,n){const{shadow:i,getData:a}=t,r=a();if(!(!r||!(r.directory??[]).find(s=>s.id===e))){if(n==="withdrawal"){P(t),T(i,"amount");return}N(t),T(i,"depask")}}function cn(t,e){const n=t.getData();if(!n)return;const i=(n.directory??[]).find(a=>a.id===e);i&&(t.trackClick(e,"contact",{source:"recent"}),window.open(`https://telegram.me/${encodeURIComponent(i.telegram_username)}`,"_blank","noopener"))}function pn(t){const{shadow:e}=t;e.querySelector("#screenDepAsk .top")&&N(t,{keepAmount:!0}),e.querySelector("#screenAmount .top")&&P(t,{keepAmount:!0}),Ht&&e.querySelector("#screenResults .top")&&X(t,...Ht)}function un(t){const e=[...t];for(let n=e.length-1;n>0;n--){const i=Math.floor(Math.random()*(n+1));[e[n],e[i]]=[e[i],e[n]]}return e}function _e(t,e){var x;const n=A(),i=H[n],a=t.agents.filter(f=>f.status==="live"),r=t.agents.filter(f=>f.status==="recently_offline").sort((f,v)=>{const V=f.last_seen_at?new Date(f.last_seen_at).getTime():0;return(v.last_seen_at?new Date(v.last_seen_at).getTime():0)-V}),o=a.filter(f=>f.is_pinned),s=a.filter(f=>!f.is_pinned),d=[...o,...t.settings.shuffle_live_agents&&!t.settings.server_ranked_agents?un(s):s],h=It(t)||((x=t.settings)==null?void 0:x.chat_prefilled_message)||"Hi Kemerbet agent, I want to deposit",p=t.settings.pair_mode_enabled?!!t.agents_available:a.length>0,m=e.getElementById("liveHeading");m&&(m.textContent=p?t.settings.pair_mode_enabled?i.agents_online_plain:`${a.length} ${i.agents_online}`:"");const c=e.getElementById("offlineWrap");if(t.settings.pair_mode_enabled){c&&(c.style.display="none");return}const w=e.getElementById("liveGrid");w&&(w.innerHTML=a.length===0?wt(i.no_agents_title,r.length>0?i.no_agents_desc:i.pair_none_desc):d.map(f=>yt(f,h,n)).join(""));const $=e.getElementById("offlineGrid");c&&$&&(c.style.display=r.length>0?"":"none",$.innerHTML=r.map(f=>yt(f,h,n)).join(""))}const fn=3e4;function gn(t){const e=t.dataset.api;if(e)return e;const n=document.querySelectorAll('script[src*="embed.js"]'),i=n[n.length-1];if(i!=null&&i.src)try{return new URL(i.src).origin}catch{}return window.location.origin}function xe(){var V,j,B;const t=document.getElementById("kemerbet-agents");if(!t)return;const e=gn(t),n=t.attachShadow({mode:"open"}),i=document.createElement("style");i.textContent=ke,n.appendChild(i);const a=A();t.setAttribute("lang",a);const r=document.createElement("div");r.innerHTML=mn(a),n.appendChild(r),sessionStorage.getItem("kemerbet_visited")||(sessionStorage.setItem("kemerbet_visited","1"),fetch(`${e}/api/public/visit`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({referrer:document.referrer||null})}).catch(()=>{}));let o=null,s=null,d=null,l=null,h=null,p=null;function m(y,_){fetch(`${e}/api/public/agents/${y}/click`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({referrer:window.location.href,payment_methods:_&&_.length>0?_:null}),keepalive:!0}).catch(()=>{})}const c={shadow:n,apiBase:e,getData:()=>o,trackClick:(y,_,g)=>{_!=="contact"&&dt(y,_),fetch(`${e}/api/public/agents/${y}/click`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({referrer:window.location.href,intent:_,amount:(g==null?void 0:g.amount)??null,source:(g==null?void 0:g.source)??null,payment_methods:g!=null&&g.paymentMethods&&g.paymentMethods.length>0?g.paymentMethods:null}),keepalive:!0}).catch(()=>{})},openOfflineModal:(y,_,g)=>{s=y,d=String(_),l=g,x()},onPairDisabled:()=>{w()}};async function w(){var y;try{const _=Ce().join(","),g=await fetch(`${e}/api/public/agents?viewer_id=${encodeURIComponent(at())}${_?`&recent=${_}`:""}`);if(!g.ok)throw new Error(`HTTP ${g.status}`);const k=await g.json();if(o=k,_e(k,n),de(c),p){const E=p;p=null,(y=n.getElementById("screenHome"))!=null&&y.classList.contains("active")&&v(E)}if(k.settings.pair_mode_enabled){const E=nn(k);E&&xt(e,E),me(c,!0)}}catch{console.warn("[kemerbet-agents] fetch failed, retrying in 30s")}}function $(){h=window.setTimeout(async()=>{document.hidden||await w(),document.hidden?h=null:$()},fn)}document.addEventListener("visibilitychange",()=>{document.hidden?h!==null&&(clearTimeout(h),h=null):h===null&&(w(),$())});function x(){var y;(y=n.getElementById("offlineWarnModal"))==null||y.classList.add("show")}function f(){var y;(y=n.getElementById("offlineWarnModal"))==null||y.classList.remove("show"),s=null,d=null,l=null}(V=n.getElementById("confirmDepositBtn"))==null||V.addEventListener("click",()=>{d&&(m(d,l??void 0),dt(parseInt(d,10),"deposit")),s&&window.open(s,"_blank","noopener"),f()}),(j=n.getElementById("cancelWarnBtn"))==null||j.addEventListener("click",()=>{f()}),(B=n.getElementById("offlineWarnModal"))==null||B.addEventListener("click",y=>{y.target.id==="offlineWarnModal"&&f()}),document.addEventListener("keydown",y=>{if(y.key==="Escape"){const _=n.getElementById("offlineWarnModal");_!=null&&_.classList.contains("show")&&f()}}),n.addEventListener("click",y=>{const g=y.target.closest("#liveGrid [data-agent-id], #offlineGrid [data-agent-id]");if(!g)return;const k=g.dataset.agentId,E=JSON.parse(g.dataset.paymentMethods||"[]"),S=g.dataset.tgUser||"",q=o,D=q?It(q):null;g.dataset.offline==="true"?(y.preventDefault(),s=D&&S?pt(S,D):g.dataset.depositUrl||null,d=k,l=E,x()):(D&&S&&(g.href=pt(S,D)),m(k,E),dt(parseInt(k,10),"deposit"))});function v(y){if(!o){p=y;return}y==="withdraw"?(P(c),T(n,"amount")):(N(c),T(n,"depask"))}n.addEventListener("click",y=>{const _=y.target,g=_.closest("[data-intent-choice]");if(g){v(g.dataset.intentChoice);return}const k=_.closest("[data-nav]");if(k){const q=k.dataset.nav;q==="depask"&&N(c,{keepAmount:!0}),T(n,q);return}const E=_.closest("[data-recent-main]");if(E){dn(c,parseInt(E.dataset.agentId,10),E.dataset.intent);return}const S=_.closest("[data-recent-contact]");if(S){cn(c,parseInt(S.dataset.agentId,10));return}}),n.addEventListener("click",y=>{const _=y.target.closest(".lang-btn");if(!_)return;const g=_.dataset.lang;Ie(g),hn(g,n,t),o&&(_e(o,n),de(c),me(c,!1),pn(c))}),w(),$()}function hn(t,e,n){const i=H[t];n.setAttribute("lang",t),e.querySelectorAll("[data-i18n]").forEach(a=>{const r=a.dataset.i18n;i[r]!==void 0&&(a.textContent=i[r])}),e.querySelectorAll(".lang-btn").forEach(a=>{const r=a;r.classList.toggle("active",r.dataset.lang===t),r.setAttribute("aria-pressed",String(r.dataset.lang===t))})}function mn(t){const e=H[t];return`
    <div class="modal-backdrop" id="offlineWarnModal">
      <div class="modal-warn" role="dialog" aria-modal="true" aria-labelledby="warnTitle">
        <span class="warn">${I("warn",34)}</span>
        <h3 id="warnTitle" data-i18n="warn_title">${e.warn_title}</h3>
        <p data-i18n="warn_desc">${e.warn_desc}</p>
        <button type="button" class="go" id="confirmDepositBtn"><span data-i18n="continue">${e.continue}</span>${I("send",20)}</button>
        <button type="button" class="no" id="cancelWarnBtn" data-i18n="cancel">${e.cancel}</button>
      </div>
    </div>

    <div class="agents-wrapper">
      <!-- ============ HOME ============ -->
      <div class="screen active" id="screenHome">
        ${K({body:`<p class="say" data-i18n="intent_question">${e.intent_question}</p>`})}
        <div class="in">
          <button type="button" class="act dep" data-intent-choice="deposit">
            <b data-i18n="intent_deposit">${e.intent_deposit}</b>
            <span data-i18n="intent_deposit_desc">${e.intent_deposit_desc}</span>
            ${I("down",44)}
          </button>
          <button type="button" class="act wd" data-intent-choice="withdraw">
            <b data-i18n="intent_withdraw">${e.intent_withdraw}</b>
            <span data-i18n="intent_withdraw_desc">${e.intent_withdraw_desc}</span>
            ${I("up",34)}
          </button>
          <div id="howtoWrap"></div>
          <!-- player notice board (admin-managed) -->
          <div id="noticeWrap" data-player-notices></div>
          <div class="stack" id="recentsWrap" style="display:none">
            <h2><span data-i18n="recents_title">${e.recents_title}</span><small data-i18n="recents_only_you">${e.recents_only_you}</small></h2>
            <div class="agent-grid" id="recentsGrid"></div>
          </div>
        </div>
      </div>

      <!-- ============ DEPOSIT: amount, then the agent list ============ -->
      <div class="screen" id="screenDepAsk"></div>

      <div class="screen" id="screenDeposit">
        <div id="depTop"></div>
        <div class="in">
          <div id="noticeWrapDep" data-player-notices></div>
          <h2 id="liveHeading"></h2>
          <div class="agent-grid" id="liveGrid">${Et(e.loading)}</div>
          <div class="stack" id="offlineWrap" style="display:none">
            <h2 data-i18n="recently_online">${e.recently_online}</h2>
            <div class="agent-grid" id="offlineGrid"></div>
          </div>
        </div>
      </div>

      <!-- ============ WITHDRAWAL: amount, then who can pay it ============ -->
      <div class="screen" id="screenAmount"></div>
      <div class="screen" id="screenResults"></div>
    </div>
  `}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",xe):xe()})();
