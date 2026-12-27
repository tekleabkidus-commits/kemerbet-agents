(function(){"use strict";const $e=`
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
.say{margin-top:10px;font-size:34px;font-weight:700;line-height:1.4;text-wrap:balance}
.slim{padding:10px 16px 14px;border-radius:0 0 30px 30px}
.slim+.tail{margin-left:26px;width:32px;height:20px}
.slim .round{width:42px;height:42px}
.ttl{flex:1;min-width:0;font-size:21px;line-height:1.2}
.chosen{display:flex;align-items:center;gap:10px;margin-top:8px;font-size:15px}
.chosen>span:nth-child(2){flex:1;min-width:0;overflow-wrap:anywhere}
.chosen button{min-height:44px;font-size:16px;font-weight:700;color:var(--g);text-decoration:underline;flex:none}
.amt{background:var(--n);color:var(--y);border-radius:11px;padding:1px 10px;font-size:21px;font-weight:700;white-space:nowrap}
.count{display:flex;align-items:center;gap:10px;font-weight:700;margin-top:20px;font-size:17px;color:var(--g)}
.count::before{content:'';width:12px;height:12px;border-radius:50%;background:currentColor;flex:none;animation:pulse 1.8s infinite}
.count.none-on{color:var(--n)}
.count.none-on::before{animation:none;opacity:.5}
@keyframes pulse{50%{box-shadow:0 0 0 7px rgba(4,115,63,.18)}}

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
`,H={am:{birr:"ብር",amount_hint:"መጠኑን ይጻፉ ወይም ከታች ይምረጡ",video_watch:"ቪዲዮውን ይመልከቱ",payout_bank_label:"ባንክ",recently_online:"በቅርብ ጊዜ ኦንላይን የነበሩ",agents_online:"ኤጀንቶች ኦንላይን ናቸው",no_agents_online:"ምንም ኤጀንት ኦንላይን የለም",truly_online:"ትክክለኛ ኦንላይን",last_seen:"መጨረሻ የታየው",just_now:"አሁን",min_ago_suffix:"ደቂቃ በፊት",hour_unit:"ሰዓት",day_unit:"ቀን",ago:"በፊት",deposit:"ዲፖዚት",agent:"ኤጀንት",no_agents_title:"ምንም ኤጀንት አሁን ኦንላይን የለም",no_agents_desc:"ከታች በቅርብ ጊዜ ኦንላይን የነበሩ ኤጀንቶችን ይመልከቱ።",loading:"በመጫን ላይ…",warn_title:"ይህ ኤጀንት ኦፍላይን ሊሆን ይችላል",warn_desc:"ኤጀንቱ ለተወሰነ ጊዜ ኦንላይን አልነበረም እና በፍጥነት ላይመልስልዎ ይችላል። መቀጠል ይፈልጋሉ?",cancel:"ይቅር",continue:"ቀጥል",intent_question:"ምን ማድረግ ይፈልጋሉ?",intent_deposit:"ዲፖዚት",intent_deposit_desc:"ኦንላይን ያሉ ኤጀንቶችን አይተው ገንዘብ ያስገቡ",intent_withdraw:"ማውጣት",intent_withdraw_desc:"መጠን ያስገቡ፣ የሚከፍሉ ኤጀንቶች ይታያሉ",withdraw_amount_label:"ምን ያህል ማውጣት ይፈልጋሉ?",withdraw_min_prefix:"ዝቅተኛ",withdraw_see_agents:"የሚከፍሉ ኤጀንቶችን ይመልከቱ",withdraw_own_agent:"የራሴ ኤጀንት",withdraw_own_agent_desc:"በቀጥታ በሳይቱ ላይ ያውጡ",results_title:"ለመጠንዎ ኤጀንቶች",results_change:"ቀይር",results_cap_prefix:"እስከ",results_ready:"ኦንላይን · ለመክፈል ዝግጁ",results_withdraw_here:"እዚህ ያውጡ",results_withdraw_partial:"በከፊል ያውጡ",results_none_title:"አሁን ይህን ሙሉ መጠን የሚከፍል ኤጀንት የለም",results_none_desc:"እነዚህ በጣም ቅርብ ናቸው። መጠኑን መከፋፈል፣ ትንሽ መጠን መምረጥ ወይም ቆይተው መመለስ ይችላሉ።",recents_title:"የቅርብ ጊዜ ኤጀንቶችዎ",recents_only_you:"እርስዎ ብቻ ያዩታል",recents_contact:"አግኝ",recents_online:"ኦንላይን",recents_offline:"ኦፍላይን",back:"ተመለስ",payout_title:"ገንዘቡ የሚላክበት መረጃ",payout_name_ph:"ሙሉ ስም",payout_bank_ph:"ባንክ ይምረጡ",payout_account_ph:"የሂሳብ ቁጥር",depask_title:"ምን ያህል ማስገባት ይፈልጋሉ?",depask_see_agents:"ዝግጁ ኤጀንቶችን ይመልከቱ",player_id_ph:"የተጫዋች መለያ",pid_auto_label:"የተጫዋች መለያ · በራስ-ሰር ተሞልቷል",pid_login_hint:"የተጫዋች መለያዎ በራስ-ሰር እንዲሞላ ወደ ሳይቱ ይግቡ",howto_dep_title:"እንዴት ገንዘብ ማስገባት እንደሚቻል",howto_wd_title:"እንዴት ገንዘብ ማውጣት እንደሚቻል",results_id_label:"የመውጫ መለያ",results_id_copied:"መለያው ተቀድቷል:",notice_board:"ማስታወቂያ",notice_read_more:"ተጨማሪ ያንብቡ",notice_show_less:"አሳጥር",agents_online_plain:"ኤጀንቶች ኦንላይን ናቸው",pair_loading:"ኤጀንቶችዎን በመፈለግ ላይ…",pair_error:"ኤጀንቶችን መጫን አልተቻለም። ግንኙነትዎን አረጋግጠው እንደገና ይሞክሩ።",pair_none_desc:"እባክዎ ከጥቂት ደቂቃዎች በኋላ እንደገና ይሞክሩ።",pid_locked_label:"የተጫዋች መለያዎ (ከአካውንትዎ የተወሰደ)",pid_missing_title:"የተጫዋች መለያ (Player ID) አልተገኘም",pid_missing_desc:"ለመቀጠል ወደ አካውንትዎ ይግቡ፣ ከዚያ «እንደገና ሞክር» ይጫኑ።",pid_retry:"እንደገና ሞክር"},en:{birr:"ETB",amount_hint:"Type an amount or choose below",video_watch:"Watch the video",payout_bank_label:"Bank",recently_online:"Recently online",agents_online:"agents online",no_agents_online:"No agents online",truly_online:"Truly online",last_seen:"Last seen",just_now:"just now",min_ago_suffix:"min ago",hour_unit:"h",day_unit:"d",ago:"ago",deposit:"Deposit",agent:"Agent",no_agents_title:"No agents online right now",no_agents_desc:"Check below for recently online agents.",loading:"Loading agents…",warn_title:"This agent may be offline",warn_desc:"The agent has not been online for a while and may not respond quickly. Do you want to continue?",cancel:"Cancel",continue:"Continue",intent_question:"What do you want to do?",intent_deposit:"Deposit",intent_deposit_desc:"See online agents and send money",intent_withdraw:"Withdraw",intent_withdraw_desc:"Enter an amount, see agents who can pay it",withdraw_amount_label:"How much do you want to withdraw?",withdraw_min_prefix:"Min",withdraw_see_agents:"See agents who can pay this",withdraw_own_agent:"My own agent",withdraw_own_agent_desc:"withdraw directly on the site",results_title:"Agents for your amount",results_change:"Change",results_cap_prefix:"Up to",results_ready:"Online · ready to pay",results_withdraw_here:"Withdraw here",results_withdraw_partial:"Withdraw partial",results_none_title:"No agent can pay this full amount right now",results_none_desc:"These agents are closest. Split your withdrawal, choose a smaller amount, or check back soon.",recents_title:"Your recent agents",recents_only_you:"only you see this",recents_contact:"Contact",recents_online:"Online",recents_offline:"Offline",back:"Back",payout_title:"Where should the agent send the money?",payout_name_ph:"Full name",payout_bank_ph:"Select bank",payout_account_ph:"Account number",depask_title:"How much will you deposit?",depask_see_agents:"See available agents",player_id_ph:"Player ID",pid_auto_label:"Player ID · filled automatically",pid_login_hint:"Log in to fill your Player ID automatically",howto_dep_title:"How to deposit",howto_wd_title:"How to withdraw",results_id_label:"Withdrawal ID",results_id_copied:"ID copied:",notice_board:"Notice board",notice_read_more:"Read more",notice_show_less:"Show less",agents_online_plain:"Agents online",pair_loading:"Finding your agents…",pair_error:"Couldn’t load your agents. Check your connection and try again.",pair_none_desc:"Please check back in a few minutes.",pid_locked_label:"Your Player ID (from your account)",pid_missing_title:"Player ID not detected",pid_missing_desc:"Log in to your account to continue, then tap Try again.",pid_retry:"Try again"}},Ht="kemerbet_lang";function M(){try{const t=localStorage.getItem(Ht);if(t==="am"||t==="en")return t}catch{}return"am"}function ke(t){try{localStorage.setItem(Ht,t)}catch{}}const Ie={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function f(t){return String(t).replace(/[&<>"']/g,e=>Ie[e])}const Ee={p:"p",div:"p",br:"br",b:"strong",strong:"strong",i:"em",em:"em",u:"u",s:"s",strike:"s",del:"s",ul:"ul",ol:"ol",li:"li",a:"a"},Le=new Set(["script","style","iframe","object","embed","link","meta"]);function At(t){return/<\/?[a-z][a-z0-9]*\b/i.test(t)}function Se(t){return t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function He(t){if(!At(t))return t;const e=new DOMParser().parseFromString(t,"text/html"),n=document.createElement("div");return e.body.childNodes.forEach(i=>Y(i,n)),n.innerHTML}function Y(t,e){var r;if(t.nodeType===Node.TEXT_NODE){e.appendChild(document.createTextNode(t.textContent??""));return}if(!(t instanceof HTMLElement))return;const n=t.tagName.toLowerCase();if(Le.has(n))return;const i=Ee[n];if(!i){t.childNodes.forEach(o=>Y(o,e));return}if(i==="br"){e.appendChild(document.createElement("br"));return}if(i==="a"){const o=((r=t.getAttribute("href"))==null?void 0:r.trim())??"";if(!Ae(o)){t.childNodes.forEach(d=>Y(d,e));return}const s=document.createElement("a");s.setAttribute("href",o),s.setAttribute("target","_blank"),s.setAttribute("rel","noopener noreferrer"),t.childNodes.forEach(d=>Y(d,s)),e.appendChild(s);return}const a=document.createElement(i);t.childNodes.forEach(o=>Y(o,a)),e.appendChild(a)}function Ae(t){try{const e=new URL(t);return e.protocol==="http:"||e.protocol==="https:"}catch{return!1}}function Me(t){return At(t)?`<div class="nb-rich">${He(t)}</div>`:`<p>${Se(t)}</p>`}const Mt="kemerbet_recent_agents",Te=20;function Tt(){try{const t=localStorage.getItem(Mt);if(!t)return[];const e=JSON.parse(t);return Array.isArray(e)?e.filter(n=>n&&typeof n.agent_id=="number"&&typeof n.ts=="number"):[]}catch{return[]}}function De(t){try{localStorage.setItem(Mt,JSON.stringify(t.slice(0,Te)))}catch{}}function lt(t,e){const n=Tt().filter(i=>i.agent_id!==t);n.unshift({agent_id:t,intent:e,ts:Date.now()}),De(n)}function Ce(t,e){const n=new Map(t.map(a=>[a.id,a])),i=[];for(const a of Tt().sort((r,o)=>o.ts-r.ts)){const r=n.get(a.agent_id);if(r&&(i.push({entry:a,agent:r}),i.length>=e))break}return i}function dt(t){const e=window.location.origin;let n=t||"/sport/popup/withdrawal";if(/^https?:\/\//i.test(n))try{const i=new URL(n);n=i.pathname+i.search+i.hash}catch{n="/sport/popup/withdrawal"}return n.startsWith("/")||(n="/"+n),e+n}function Dt(t,e){var o,s,d;const n=e.withdrawal_id??"",i=((o=e.payout)==null?void 0:o.account)??"",a=(e.player_id??"").trim();return t.replace(/\{amount\}/g,e.amount!=null?e.amount.toLocaleString("en-US"):"").replace(/\{withdrawal_id\}/g,n?"`"+n+"`":"").replace(/\{name\}/g,((s=e.payout)==null?void 0:s.name)??"").replace(/\{bank\}/g,((d=e.payout)==null?void 0:d.bank)??"").replace(/\{account\}/g,i?"`"+i+"`":"").replace(/\{player_id\}/g,a?"`"+a+"`":"").split(`
`).filter(l=>!/^[^:\n]{0,40}:\s*$/.test(l.trim())||l.trim()==="").join(`
`).replace(/\n{3,}/g,`

`).trim()}function ct(t,e){return`https://telegram.me/${encodeURIComponent(t)}?text=${encodeURIComponent(e)}`}function Be(t){const e=Dt(t.messageTemplate,{amount:t.amount,withdrawal_id:t.agent.withdrawal_id??"",payout:t.payout??null,player_id:t.playerId??null}),n=ct(t.agent.telegram_username,e),i=dt(t.redirectPath);window.open(n,"_blank","noopener"),window.location.href=i}function Ct(t){window.location.href=dt(t)}const Bt="kemerbet_payout_accounts",Pe=4;function et(){try{const t=localStorage.getItem(Bt);if(!t)return[];const e=JSON.parse(t);return Array.isArray(e)?e.filter(n=>n&&typeof n.name=="string"&&typeof n.bank=="string"&&typeof n.account=="string"):[]}catch{return[]}}function Pt(t){try{localStorage.setItem(Bt,JSON.stringify(t.slice(0,Pe)))}catch{}}function Ve(t){const e=t.name.trim(),n=t.bank.trim(),i=t.account.trim(),a=(t.playerId??"").trim();if(!e||!n||!i)return;const r=et().filter(o=>!(o.bank===n&&o.account===i));r.unshift({name:e,bank:n,account:i,playerId:a,ts:Date.now()}),Pt(r)}function ze(t,e){const n=t.trim(),i=e.trim();Pt(et().filter(a=>!(a.bank===n&&a.account===i)))}function Re(t){const e=t.trim();if(!e)return null;const n=et().filter(i=>i.bank===e).sort((i,a)=>a.ts-i.ts)[0];return n?{name:n.name,bank:n.bank,account:n.account,playerId:n.playerId}:null}function Vt(t){return et().sort((e,n)=>n.ts-e.ts).slice(0,t).map(e=>({name:e.name,bank:e.bank,account:e.account,playerId:e.playerId}))}const zt="kemerbet_player_ids",pt=4,qe=12;function ut(){try{const t=localStorage.getItem(zt);if(!t)return[];const e=JSON.parse(t);return Array.isArray(e)?e.filter(n=>n&&typeof n.id=="string"&&n.id!==""):[]}catch{return[]}}function Rt(t){try{const e=[...t].sort((n,i)=>Math.max(i.depTs??0,i.wdTs??0)-Math.max(n.depTs??0,n.wdTs??0));localStorage.setItem(zt,JSON.stringify(e.slice(0,qe)))}catch{}}function Ne(t,e){const n=t.trim();if(!n)return;const i=ut(),a=i.find(o=>o.id===n),r=a??{id:n};r.depTs=Date.now(),a||i.unshift(r),Rt(i)}function Oe(t){Rt(ut().filter(e=>e.id!==t))}function qt(t){const e=ut(),n=o=>o.depTs??0,i=o=>o.wdTs??0,r=e.filter(o=>n(o)>0).sort((o,s)=>n(s)-n(o)).slice(0,pt).map(o=>o.id);if(r.length<pt){const o=e.filter(s=>n(s)===0&&i(s)>0).sort((s,d)=>i(d)-i(s));for(const s of o){if(r.length>=pt)break;r.includes(s.id)||r.push(s.id)}}return r}function nt(t){if(typeof t!="string"&&typeof t!="number")return null;const e=String(t).trim();return/^[A-Za-z0-9_-]{3,32}$/.test(e)?e:null}function je(t){if(typeof t!="string"&&typeof t!="number")return null;const e=String(t).trim().match(/[A-Za-z0-9_-]{3,32}/);return e?e[0]:null}function We(t){const e=t.indexOf("."),n=e===-1?t:t.slice(0,e),i=e===-1?[]:t.slice(e+1).split(".");for(const a of[sessionStorage,localStorage]){let r=null;try{r=a.getItem(n)}catch{continue}if(r!=null)if(i.length>0)try{let o=JSON.parse(r);for(const d of i)if(o&&typeof o=="object")o=o[d];else{o=void 0;break}const s=nt(o);if(s)return s}catch{}else{const o=nt(r);if(o)return o;try{const s=JSON.parse(r);for(const d of["id","playerId","player_id","userId","user_id"]){const l=nt(s==null?void 0:s[d]);if(l)return l}}catch{}}}return null}function Ue(t){try{const n=nt(window.KEMERBET_PLAYER_ID);if(n)return n}catch{}if(t.storageKey){const e=We(t.storageKey.trim());if(e)return e}if(t.domSelector)try{const e=document.querySelector(t.domSelector),n=je((e==null?void 0:e.textContent)??(e==null?void 0:e.value)??null);if(n)return n}catch{}return null}const Ge=(t,e)=>`<svg class="ico" aria-hidden="true" width="${e}" height="${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${t}</svg>`,Je={back:'<path d="M19 12H5M11 6l-6 6 6 6"/>',copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',down:'<path d="M12 4v13M6 11l6 6 6-6M5 21h14"/>',go:'<path d="M5 12h14M13 6l6 6-6 6"/>',lock:'<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',more:'<path d="M6 9l6 6 6-6"/>',news:'<path d="M4 10v4h3l8 5V5l-8 5zM19 9.500a4 4 0 0 1 0 5"/>',pen:'<path d="M4 20l1-5L16.500 3.500a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L9 19z"/><path d="M14 6l4 4"/>',person:'<circle cx="12" cy="8" r="4"/><path d="M4.500 20c.8-3.800 3.800-6 7.500-6s6.700 2.200 7.500 6"/>',play:'<path d="M8 5v14l11-7z" fill="currentColor"/>',send:'<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>',up:'<path d="M12 18V5M6 11l6-6 6 6M5 21h14"/>',warn:'<path d="M12 7v6M12 17v.01"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>'};function I(t,e=22){return Ge(Je[t],e)}const Nt='<span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>',Ye='<svg class="logo" role="img" aria-label="KEMER" viewBox="0 0 418 63"><path fill="currentColor" d="M3 63V51H10V12H3V0H34V12H28V28L45 12H41V0H71V12H65L44 32V26L67 51H73V63H41V51H46L28 32V51H34V63ZM88 63V51H94V12H88V0H146V22H135V12H113V25H121V20H130V43H121V37H113V51H137V40H148V63ZM166 63V51H172V12H166V0H196L209 33H206L219 0H250V12H244V51H250V63H222V51H227V19L214 54H201L188 19V51H193V63ZM269 63V51H275V12H269V0H327V22H315V12H293V25H301V20H311V43H301V37H293V51H317V40H329V63ZM347 63V51H353V12H347V0H384Q396 0 402 5Q409 9 409 19Q409 29 402 34Q396 39 384 39H382L397 33L408 51H415V63H394L379 39H376V27H380Q385 27 387 25Q390 23 390 19Q390 16 388 14Q386 12 380 12H371V51H377V63Z"/></svg>',Ke='<svg class="tail" aria-hidden="true" width="44" height="30" viewBox="0 0 44 30"><path d="M0 0h44C40 14 24 27 4 30 12 20 10 10 0 0z" fill="#ffe45b"/></svg>';function W(t){return t.toLocaleString("en-US")}function K(t){const e=M(),n=H[e],i=(a,r)=>`<button type="button" class="lang-btn${e===a?" active":""}" data-lang="${a}" aria-pressed="${e===a}">${r}</button>`;return`
    <div class="top ${t.title?"slim":"home"}">
      <div class="row">
        ${t.back?`<button type="button" class="round" data-nav="${t.back}" aria-label="${n.back}">${I("back")}</button>`:Ye}
        ${t.title?`<b class="ttl">${f(t.title)}</b>`:""}
        <div class="lang" role="group" aria-label="Language">${i("am","አማ")}${i("en","EN")}</div>
      </div>
      ${t.video??""}
      ${t.body}
    </div>${Ke}`}function Ot(t,e,n){const i=H[M()];return`<div class="chosen"><span class="amt">${W(t)} ${i.birr}</span><span>${f(e)}</span><button type="button" data-nav="${n}">${i.results_change}</button></div>`}function jt(t,e,n,i=""){const a=n>0?W(n):"";return`<div class="sum"><label class="edit${a?"":" nil"}"><span class="fit"><span class="ghost" aria-hidden="true">${a||"0"}</span><input class="typ" id="${t}" type="text" inputmode="numeric" autocomplete="off" placeholder="0" aria-label="${f(e)}" value="${a}" /></span><i class="caret" aria-hidden="true"></i>${I("pen")}</label><span class="unit">${H[M()].birr}${i}</span></div>`}function ft(t,e){var a;const n=e>0?W(e):"";t.value!==n&&(t.value=n);const i=t.previousElementSibling;i&&(i.textContent=n||"0"),(a=t.closest(".edit"))==null||a.classList.toggle("nil",n==="")}function Wt(t){const e=t.selectionStart??t.value.length,n=t.value.slice(0,e).replace(/\D/g,"").length,i=e>=t.value.length,a=parseInt(t.value.replace(/\D/g,"").slice(0,12)||"0",10),r=t.value;if(ft(t,a),!i&&t.value!==r){let o=0;for(let s=0;o<t.value.length&&s<n;o++)/\d/.test(t.value[o])&&s++;t.setSelectionRange(o,o)}return a}function Ut(t,e,n=""){return t.length===0?"":`<div class="quick ${n}">${t.map(i=>`<button type="button" class="q" data-${e}="${i}" aria-pressed="false">${W(i)}</button>`).join("")}</div>`}function Gt(t,e){t.querySelectorAll(".q").forEach(n=>n.setAttribute("aria-pressed",String(Number(n.dataset.depQuick??n.dataset.wq)===e)))}const Jt=/(?:iframe|player)\.mediadelivery\.net\//i,Yt=/\.(mp4|webm|mov)(\?|#|$)/i;function Kt(t){const e=[/youtube\.com\/watch\?v=([\w\-_]+)/i,/youtube\.com\/embed\/([\w\-_]+)/i,/youtu\.be\/([\w\-_]+)/i];for(const n of e){const i=t.match(n);if(i)return i[1]}return null}function it(t){return!!t&&(Kt(t)!==null||Yt.test(t)||Jt.test(t))}function Ft(t,e,n){return`<div class="videobox ${t}" data-video="${f(n)}" data-title="${f(e)}">`}function F(t,e){return it(e)?`${Ft("strip",t,e)}<button type="button" class="v-open"><i>${I("play",20)}</i><span>${f(t)}</span></button></div>`:""}const Q=(t,e,n)=>`<circle cx="${t}" cy="${e}" r="${n}" fill="#ffe45b"/><circle cx="${t}" cy="${e}" r="${(n*.68).toFixed(1)}" fill="none" stroke="#c79a10" stroke-width="2.5"/>`,Fe=`<svg aria-hidden="true" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice"><circle cx="160" cy="90" r="150" fill="#068242"/><circle cx="160" cy="90" r="98" fill="#01994a"/><g transform="rotate(-9 62 96)"><rect x="24" y="22" width="78" height="146" rx="14" fill="#fff"/><rect x="31" y="33" width="64" height="122" rx="6" fill="#1a2b4a"/><rect x="38" y="44" width="42" height="18" rx="8" fill="#ffe45b"/><rect x="50" y="69" width="38" height="14" rx="7" fill="#33558f"/><rect x="38" y="90" width="30" height="14" rx="7" fill="#ffe45b"/><rect x="38" y="128" width="50" height="18" rx="9" fill="#01994a"/></g><g transform="rotate(8 256 104)"><rect x="214" y="70" width="88" height="54" rx="8" fill="#223861"/><rect x="208" y="82" width="88" height="54" rx="8" fill="#fff"/><circle cx="252" cy="109" r="15" fill="#04733f"/><path d="M252 117v-15M246 107l6-6 6 6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>${Q(236,40,17)}${Q(286,46,12)}${Q(122,24,10)}${Q(118,158,13)}${Q(214,160,9)}</svg>`;function Qe(t,e){return it(e)?`${Ft("card",t,e)}<button type="button" class="v-open"><span class="pic">${Fe}<span class="play">${I("play",46)}</span></span><span class="v-title">${f(t)}<small>${H[M()].video_watch}</small></span></button></div>`:""}const Qt=new WeakSet;function U(t){t.querySelectorAll(".videobox").forEach(e=>{Qt.has(e)||(Qt.add(e),e.addEventListener("click",()=>{const n=e.dataset.video||"",i=e.dataset.title||"";if(!it(n)||e.querySelector("iframe, video"))return;let a;Jt.test(n)?a=`${n}${n.includes("?")?"&":"?"}autoplay=true`:Yt.test(n)?a="":a=`https://www.youtube-nocookie.com/embed/${Kt(n)}?autoplay=1&rel=0`;const r=a?`<iframe src="${f(a)}" title="${f(i)}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`:`<video controls autoplay playsinline src="${f(n)}"></video>`;e.classList.add("playing"),e.innerHTML=`<div class="frame">${r}</div><div class="v-title">${f(i)}</div>`}))})}const Zt=new WeakMap;function gt(t,e){return Zt.get(t)===e?!1:(t.innerHTML=e,Zt.set(t,e),!0)}const ht=`<span class="face">${I("person",25)}</span>`;function Xt(t){return(t??[]).map(e=>`<span class="bank">${f(e.display_name)}</span>`).join(" · ")}function mt(t,e){return`<div class="none"><h3>${t}</h3><p>${e}</p></div>`}function Ze(t,e){const n=H[e],i=Math.max(0,Math.floor((Date.now()-new Date(t).getTime())/1e3));if(i<60)return`${n.last_seen} ${n.just_now}`;const a=Math.floor(i/60);if(a<60)return`${n.last_seen} ${a} ${n.min_ago_suffix}`;const r=Math.floor(a/60),o=a%60;if(r<24)return e==="am"?o>0?`${n.last_seen} ${r} ${n.hour_unit} ${o} ደቂቃ ${n.ago}`:`${n.last_seen} ${r} ${n.hour_unit} ${n.ago}`:o>0?`${n.last_seen} ${r}${n.hour_unit} ${o}m ${n.ago}`:`${n.last_seen} ${r}${n.hour_unit} ${n.ago}`;const s=Math.floor(r/24);return e==="am"?`${n.last_seen} ${s} ${n.day_unit} ${n.ago}`:`${n.last_seen} ${s}${n.day_unit} ${n.ago}`}function yt(t,e,n){const i=H[n],a=t.status==="live",r=f(t.telegram_username),o=`https://telegram.me/${r}?text=${encodeURIComponent(e)}`,s=f(JSON.stringify((t.payment_methods||[]).map(p=>p.slug))),d=`data-agent-id="${t.id}" data-tg-user="${r}" data-payment-methods="${s}"`,l=a?`<small class="true">${Nt}${i.truly_online}</small>`:`<small>${t.last_seen_at?Ze(t.last_seen_at,n):i.recents_offline}</small>`,g=a?`<a href="${o}" class="send" target="_blank" rel="noopener" ${d}>${i.deposit}${I("send",18)}</a>`:`<button type="button" class="send line" ${d} data-deposit-url="${f(o)}" data-offline="true">${i.deposit}</button>`;return`
    <div class="agent-card ${a?"live":"offline"}">
      ${ht}
      <div><b>${i.agent}</b>${l}<small>${Xt(t.payment_methods)}</small></div>
      ${g}
    </div>
  `}const te="kemerbet_device_id",ee="kemerbet_pair_synced",Xe=/^[A-Za-z0-9-]{16,64}$/;let wt=null,bt=null;function ne(){try{if(typeof crypto<"u"&&typeof crypto.randomUUID=="function")return crypto.randomUUID()}catch{}const t=new Uint8Array(16);try{crypto.getRandomValues(t)}catch{for(let n=0;n<t.length;n++)t[n]=Math.floor(Math.random()*256)}const e=Array.from(t,n=>n.toString(16).padStart(2,"0")).join("");return`${e.slice(0,8)}-${e.slice(8,12)}-${e.slice(12,16)}-${e.slice(16,20)}-${e.slice(20)}`}function at(){try{const t=localStorage.getItem(te);if(t&&Xe.test(t))return t;const e=ne();return localStorage.setItem(te,e),e}catch{return wt||(wt=ne()),wt}}async function ie(t,e){const n=await fetch(`${t}/api/public/pair`,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({device_id:at(),player_id:e.playerId,intent:e.intent,amount:e.amount??null,bank:e.bank?e.bank:null})});if(!n.ok)throw new Error(`HTTP ${n.status}`);const i=await n.json();return{enabled:(i==null?void 0:i.enabled)===!0,agents:Array.isArray(i==null?void 0:i.agents)?i.agents:[],partial:(i==null?void 0:i.partial)===!0}}function _t(t,e){const n=`${at()}|${e.trim().toLowerCase()}`;try{if(localStorage.getItem(ee)===n)return}catch{}bt!==n&&(bt=n,fetch(`${t}/api/public/pair/sync`,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({device_id:at(),player_id:e.trim()})}).then(i=>i.ok?i.json():null).then(i=>{if(i&&i.ok===!0)try{localStorage.setItem(ee,n)}catch{}}).catch(()=>{}).finally(()=>{bt=null}))}function ae(t,e){if(!e||e.length===0){const i=[...t];for(let a=i.length-1;a>0;a--){const r=Math.floor(Math.random()*(a+1));[i[a],i[r]]=[i[r],i[a]]}return i}const n=i=>{const a=e.indexOf(i);return a===-1?Number.MAX_SAFE_INTEGER:a};return[...t].sort((i,a)=>n(i.id)-n(a.id))}let q=0,T={name:"",bank:"",account:""},P="",L={amount:0,playerId:""};function Z(t){return Ue({storageKey:t.settings.player_id_storage_key||void 0,domSelector:t.settings.player_id_dom_selector||void 0})}function tn(t){return Z(t)}function G(t){return t.settings.pair_mode_enabled===!0}let J=[],xt=[],vt=0,$t=0;function oe(t,e,n){return e?`<div class="field wide">${t.pid_locked_label}<div class="pf pf-locked">${f(e)}${I("lock",18)}</div></div>`:`
    <div class="pid-missing wide">
      <b>${t.pid_missing_title}</b>
      <span>${t.pid_missing_desc}</span>
      <button type="button" class="retry" id="${n}">${t.pid_retry}</button>
    </div>`}function ot(t,e,n,i="",a="text"){return`<label class="field ${i}">${e}<input class="pf" id="${t}" type="text" inputmode="${a}" autocomplete="off" value="${f(n)}" /></label>`}function en(t,e,n,i,a){const r=i?t.pid_auto_label:`${t.player_id_ph}<small>${t.pid_login_hint}</small>`;return ot(e,r,n,"wide")+a}let re=!1,se=!1;function nn(){try{if(window.location.hash.toLowerCase()==="#withdraw")return!0;const t=new URLSearchParams(window.location.search);return t.get("withdraw")==="1"||t.get("intent")==="withdraw"}catch{return!1}}function D(t,e){["Home","DepAsk","Deposit","Amount","Results"].forEach(a=>{const r=t.getElementById("screen"+a);r&&r.classList.toggle("active",a.toLowerCase()===e)});const n=e==="depask"?"screenDepAsk":"screen"+e.charAt(0).toUpperCase()+e.slice(1),i=t.getElementById(n);i&&i.getBoundingClientRect().top<0&&i.scrollIntoView({block:"start"})}function an(t,e){const n=t==null?void 0:t.trim(),i=e==null?void 0:e.trim();if(!n||!i)return"";try{const a=new URL(i);if(a.protocol!=="http:"&&a.protocol!=="https:")return""}catch{return""}return`<a class="nb-action" href="${f(i)}" target="_blank" rel="noopener noreferrer">${f(n)}${I("go",20)}</a>`}function rt(t,e){const n=H[M()],i=o=>(e.notices??[]).map(s=>{var x,$;const d=Me(s.body),l=((x=new DOMParser().parseFromString(d.replace(/<\/(?:p|li)>|<br\s*\/?>/gi," "),"text/html").body.textContent)==null?void 0:x.replace(/\s+/g," ").trim())??"",g=Array.from(l),p=g.length>180,h=g.slice(0,180).join("")+(p?"…":""),c=F(n.video_watch,s.video_url),m=an(s.button_label,s.button_url),v=($=s.title)==null?void 0:$.trim();if(o)return`<article class="notice line player-notice-board" data-notice-id="${s.id}" aria-label="${f(n.notice_board)}">
        <details class="nb-details">
          <summary>${I("news",20)}<span class="nb-snippet">${f(v?`${v}: ${h}`:h)}</span><b class="nb-close-label">${f(v||n.notice_board)}</b>${I("more",18)}</summary>
          ${d}${c}${m}
        </details>
      </article>`;const _=p||c?`<details class="nb-details">
          <summary><span class="nb-snippet">${f(h)}</span><span class="nb-more nb-open-label">${n.notice_read_more}</span><span class="nb-more nb-close-label">${n.notice_show_less}</span></summary>
          ${d}${c}${m}
        </details>`:d+m;return`<article class="notice player-notice-board" data-notice-id="${s.id}" aria-label="${f(n.notice_board)}">
      ${I("news",24)}
      <div>
        <div class="nb-tag">${f(v||n.notice_board)}</div>
        ${_}
      </div>
    </article>`}).join(""),a=i(!1),r=i(!0);t.querySelectorAll("[data-player-notices]").forEach(o=>{const s=o.dataset.playerNotices==="line"?r:a,d=new Set(Array.from(o.querySelectorAll("details[open]")).map(l=>{var g;return(g=l.closest("[data-notice-id]"))==null?void 0:g.getAttribute("data-notice-id")}));gt(o,s)&&o.querySelectorAll("details").forEach(l=>{var g;l.open=d.has((g=l.closest("[data-notice-id]"))==null?void 0:g.getAttribute("data-notice-id"))})}),U(t)}function st(t,e){let n=t.getElementById("wToast");n||(n=document.createElement("div"),n.id="wToast",n.className="wtoast",t.appendChild(n)),n.innerHTML=e,n.classList.add("show"),window.setTimeout(()=>n&&n.classList.remove("show"),4500)}function le(t){const{shadow:e,getData:n}=t,i=n();if(!i)return;const a=M(),r=H[a],o=i.settings.withdrawals_enabled!==!1;if(!o){const l=e.querySelector(".screen.active");(!l||l.id==="screenHome")&&(N(t),D(e,"depask"))}o&&!re&&nn()&&(re=!0,V(t),D(e,"amount")),se||(se=!0,window.addEventListener("hashchange",()=>{const l=t.getData();l&&l.settings.withdrawals_enabled!==!1&&window.location.hash.toLowerCase()==="#withdraw"&&(V(t),D(t.shadow,"amount"))})),rt(e,i),de(t);const s=e.getElementById("howtoWrap");s&&(gt(s,o?Qe(r.howto_wd_title,i.settings.withdrawal_howto_video_url):""),U(e));const d=e.getElementById("recentsWrap");if(d)if(i.settings.recents_enabled&&!G(i)){const l=Ce(i.directory??[],i.settings.recents_count??5);if(l.length===0)d.style.display="none";else{d.style.display="";const g=l.map(h=>{const c=h.agent,m=c.online,v=m?r.recents_online:r.recents_offline,x=h.entry.intent==="withdrawal"?r.intent_withdraw:r.deposit,$=m?"":" line";return`
              <div class="agent-card ${m?"live":"offline"}">
                ${ht}
                <div><b>${r.agent}</b><small>${v}</small></div>
                <div class="pair-btns">
                  <button type="button" class="send${$}" data-recent-main data-agent-id="${c.id}" data-intent="${h.entry.intent}">${x}</button>
                  <button type="button" class="send line" data-recent-contact data-agent-id="${c.id}">${r.recents_contact}</button>
                </div>
              </div>`}).join(""),p=e.getElementById("recentsGrid");p&&(p.innerHTML=g)}}else d.style.display="none"}function de(t){const{shadow:e,getData:n}=t,i=n(),a=e.getElementById("depTop");if(!i||!a)return;const r=H[M()],o=on(),s=i.settings.deposit_howto_video_url,d=it(s)?s:o?i.settings.onboarding_video_url:"";gt(a,K({title:r.intent_deposit,back:"depask",video:F(r.howto_dep_title,d),body:Ot(L.amount,`ID ${L.playerId.trim()}`,"depask")})),U(e)}const ce="kemerbet_first_seen_at";function on(){try{const t=parseInt(localStorage.getItem(ce)??"",10);return isNaN(t)?(localStorage.setItem(ce,String(Date.now())),!0):Date.now()-t<1440*60*1e3}catch{return!0}}function kt(t){if(!L.playerId.trim()||L.amount<=0)return null;const e=t.settings.deposit_message||"Hi Kemerbet agent, I want to deposit {amount} ETB. My Player ID: {player_id}";return Dt(e,{amount:L.amount,player_id:L.playerId})}function pe(t,e){return t.length===0?"":`<div class="pid-row wide" data-pid-input="${e}">${t.map(n=>`<span class="pid-chip"><button type="button" class="pid-use" data-pid="${f(n)}">${f(n)}</button><button type="button" class="del pid-x" data-pid-del="${f(n)}" aria-label="Delete ${f(n)}">${I("x",16)}</button></span>`).join("")}</div>`}function ue(t,e,n){t.querySelectorAll(".pid-row .pid-use").forEach(i=>i.addEventListener("click",()=>n(i.dataset.pid||""))),t.querySelectorAll(".pid-row .pid-x").forEach(i=>i.addEventListener("click",()=>{Oe(i.dataset.pidDel||""),e()}))}function N(t,e={}){var _;const{shadow:n,getData:i}=t,a=i();if(!a)return;const r=M(),o=H[r],s=n.getElementById("screenDepAsk");if(!s)return;const d=G(a);e.keepAmount||(L.amount=0);const l=Z(a);d?(L.playerId=l??"",l&&_t(t.apiBase,l)):l&&(L.playerId=l);const g=l||d?[]:qt();if(!l&&!d)for(const x of Vt(8)){if(g.length>=4)break;const $=(x.playerId??"").trim();$&&!g.includes($)&&g.push($)}const p=a.settings.withdrawals_enabled!==!1;s.innerHTML=`
    ${K({title:o.intent_deposit,back:p?"home":null,video:F(o.howto_dep_title,a.settings.deposit_howto_video_url),body:jt("depAmtInput",o.depask_title,L.amount)+`<p class="hint">${o.amount_hint}</p>`+Ut(a.settings.deposit_quick_amounts??[],"dep-quick","four")})}
    <div class="in fit-page">
      <div class="form">
        ${d?oe(o,l,"depPidRetry"):en(o,"depPidInput",L.playerId,!!l,pe(g.slice(0,4),"depPidInput"))}
      </div>
      <button type="button" class="go" id="depGo" disabled>${o.depask_see_agents}${I("go")}</button>
      <div data-player-notices="line"></div>
    </div>
  `,rt(n,a);const h=n.getElementById("depAmtInput"),c=n.getElementById("depPidInput"),m=n.getElementById("depGo"),v=()=>{!h||!m||(L.amount=Wt(h),Gt(s,L.amount),d||(L.playerId=(c==null?void 0:c.value)??""),m.disabled=!(L.amount>0&&L.playerId.trim()!==""))};h==null||h.addEventListener("input",v),c==null||c.addEventListener("input",v),n.querySelectorAll("#screenDepAsk [data-dep-quick]").forEach(x=>x.addEventListener("click",()=>{h&&ft(h,parseInt(x.dataset.depQuick,10)),v()})),ue(s,()=>N(t,{keepAmount:!0}),x=>{c&&(c.value=x),v()}),(_=n.getElementById("depPidRetry"))==null||_.addEventListener("click",()=>N(t,{keepAmount:!0})),U(n),v(),m==null||m.addEventListener("click",()=>{if(L.amount>0&&L.playerId.trim()!==""){if(de(t),d){D(n,"deposit"),Et(t,!0);return}Ne(L.playerId),D(n,"deposit")}})}function It(t){return`<h2 role="status">${t}</h2>${'<div class="wait"></div>'.repeat(4)}`}function fe(t,e){return`<div class="none"><h3>${t.pair_error}</h3><button type="button" class="retry" id="${e}">${t.pid_retry}</button></div>`}function Et(t,e){const{shadow:n,getData:i,apiBase:a}=t,r=i();if(!r||!G(r))return;const o=H[M()],s=n.getElementById("liveGrid");if(!s)return;const d=Z(r),l=L.playerId.trim();if(!e&&!d)return;if(!l||!d||d!==l){N(t),D(n,"depask");return}e&&(J=[],xt=[],s.innerHTML=It(o.pair_loading));const g=++vt;ie(a,{playerId:l,intent:"deposit"}).then(p=>{if(g===vt){if(!p.enabled){t.onPairDisabled();return}J=ae(p.agents,e?null:xt),xt=J.map(h=>h.id),ge(t)}}).catch(()=>{var p;g===vt&&(!e&&J.length>0||(s.innerHTML=fe(o,"depPairRetry"),(p=n.getElementById("depPairRetry"))==null||p.addEventListener("click",()=>Et(t,!0))))})}function ge(t){const e=t.getData();if(!e)return;const n=M(),i=H[n],a=t.shadow.getElementById("liveGrid");if(!a)return;if(J.length===0){a.innerHTML=mt(i.no_agents_title,i.pair_none_desc);return}const r=kt(e)||e.settings.chat_prefilled_message||"";a.innerHTML=J.map(o=>yt(o,r,n)).join("")}function he(t,e){const n=t.getData();if(!n||!G(n))return;const i=t.shadow.querySelector(".screen.active");(i==null?void 0:i.id)==="screenDeposit"&&(e?Et(t,!1):ge(t))}function V(t,e={}){var xe,ve;const{shadow:n,getData:i}=t,a=i();if(!a)return;const r=M(),o=H[r],s=a.settings.withdrawal_min??200,d=n.getElementById("screenAmount");if(!d)return;const l=a.settings.withdrawal_require_payout_details!==!1,g=a.settings.withdrawal_bank_options??[],p=['<option value="">'+o.payout_bank_ph+"</option>"].concat(g.map(w=>`<option value="${f(w)}">${f(w)}</option>`)).join("");e.keepAmount||(q=0);const h=G(a),c=Z(a);h?(P=c??"",c&&_t(t.apiBase,c)):c&&(P=c);const m=l?Vt(4):[],v=m.map(w=>(w.playerId??"").trim()).filter(Boolean),_=h||c||m.length>=4?[]:qt().filter(w=>!v.includes(w)).slice(0,4-m.length),x=m.length?`<div class="saved" id="payoutSaved">${m.map((w,tt)=>`<div class="psug" data-sug="${tt}"><button type="button" class="psug-use" aria-label="${f(`${w.name}, ${w.bank}, ${w.account}`)}"><b>${f(w.bank)}</b><small>${f(w.account)}</small></button><button type="button" class="del" data-del="${tt}" aria-label="Delete ${f(w.bank)} ${f(w.account)}">${I("x",16)}</button></div>`).join("")}</div>`:"",$=h?oe(o,c,"wdPidRetry"):ot("pfPlayerId",o.player_id_ph,P,l?"":"wide"),E=pe(_,"pfPlayerId"),z=`
    <h2>${l?o.payout_title:o.player_id_ph}</h2>
    ${x}
    <div class="form">
      ${$}
      ${l?`<label class="field${h?" wide":""}">${o.payout_bank_label}<select class="pf" id="pfBank">${p}</select></label>
      ${E}
      ${ot("pfName",o.payout_name_ph,T.name)}
      ${ot("pfAccount",o.payout_account_ph,T.account,"","numeric")}`:E}
    </div>`;d.innerHTML=`
    ${K({title:o.intent_withdraw,back:"home",video:F(o.howto_wd_title,a.settings.withdrawal_howto_video_url),body:jt("amtInput",o.withdraw_amount_label,q,`<small class="min" id="amtHint">${o.withdraw_min_prefix} ${W(s)}</small>`)+Ut(a.settings.withdrawal_quick_amounts??[],"wq")})}
    <div class="in fit-page">
      ${z}
      <button type="button" class="go" id="amtGo" disabled>${o.withdraw_see_agents}${I("go")}</button>
      ${me(o,"ownAgentBtn")}
      <div data-player-notices="line"></div>
    </div>
  `,rt(n,a);const C=n.getElementById("amtInput"),y=n.getElementById("amtHint"),b=n.getElementById("amtGo"),u=n.getElementById("pfPlayerId"),k=n.getElementById("pfName"),A=n.getElementById("pfBank"),S=n.getElementById("pfAccount");A&&T.bank&&(A.value=T.bank);const O=()=>P.trim()===""?!1:l?T.name.trim()!==""&&T.bank.trim()!==""&&T.account.trim()!=="":!0,B=()=>{u&&(P=u.value),T={name:(k==null?void 0:k.value)??"",bank:(A==null?void 0:A.value)??"",account:(S==null?void 0:S.value)??""}},R=()=>{if(!C||!y||!b)return;q=Wt(C),Gt(d,q);const w=q>=s;y.classList.toggle("err",q>0&&!w),b.disabled=!(w&&O())};C==null||C.addEventListener("input",R),n.querySelectorAll("#screenAmount [data-wq]").forEach(w=>w.addEventListener("click",()=>{C&&ft(C,parseInt(w.dataset.wq,10)),R()})),u==null||u.addEventListener("input",()=>{B(),R()}),k==null||k.addEventListener("input",()=>{B(),R()}),S==null||S.addEventListener("input",()=>{B(),R()}),A==null||A.addEventListener("change",()=>{B();const w=Re(T.bank);w&&(k&&!k.value.trim()&&(k.value=w.name),S&&!S.value.trim()&&(S.value=w.account),B()),R()}),ue(d,()=>V(t,{keepAmount:!0}),w=>{u&&(u.value=w),B(),R()}),(xe=n.getElementById("wdPidRetry"))==null||xe.addEventListener("click",()=>V(t,{keepAmount:!0})),n.querySelectorAll("#screenAmount .psug").forEach(w=>{w.addEventListener("click",tt=>{const gn=parseInt(w.dataset.sug,10),j=m[gn];if(!j)return;if(tt.target.closest("[data-del]")){tt.stopPropagation(),ze(j.bank,j.account),V(t,{keepAmount:!0});return}k&&(k.value=j.name),A&&(A.value=j.bank),S&&(S.value=j.account),u&&j.playerId&&!c&&(u.value=j.playerId),B(),R()})}),b==null||b.addEventListener("click",()=>{q>=s&&O()&&(l&&Ve({...T,playerId:P}),we(t,q),D(n,"results"))}),(ve=n.getElementById("ownAgentBtn"))==null||ve.addEventListener("click",()=>{const w=a.settings.withdrawal_redirect_path;st(n,Lt(w)),Ct(w)}),U(n),R()}function me(t,e){return`<button type="button" class="own" id="${e}"><span>${t.withdraw_own_agent}<small>${t.withdraw_own_agent_desc}</small></span>${I("go")}</button>`}function ye(t){try{if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(t);return}}catch{}try{const e=document.createElement("textarea");e.value=t,e.style.position="fixed",e.style.opacity="0",document.body.appendChild(e),e.select(),document.execCommand("copy"),document.body.removeChild(e)}catch{}}function Lt(t){const e=dt(t);return`Opening the cashier withdrawals — pick <b>AgentEpos</b> and withdraw directly. <br><small>${f(e)}</small>`}function rn(t){const e=[...t];for(let n=e.length-1;n>0;n--){const i=Math.floor(Math.random()*(n+1));[e[n],e[i]]=[e[i],e[n]]}return e}function we(t,e){const{getData:n}=t,i=n();if(!i)return;if(G(i)){const p=Z(i);if(!p||p!==P.trim()){V(t),D(t.shadow,"amount");return}const h=++$t;X(t,e,[],!1,"loading"),ie(t.apiBase,{playerId:P.trim(),intent:"withdrawal",amount:e,bank:T.bank||void 0}).then(c=>{if(h!==$t)return;if(!c.enabled){t.onPairDisabled();return}const m=ae(c.agents,null);X(t,e,m,c.partial||m.length===0)}).catch(()=>{h===$t&&X(t,e,[],!1,"error")});return}const a=p=>p.toLowerCase().replace(/[\s_-]+/g,""),r=a(T.bank),o=p=>r?(p.withdrawal_methods??[]).some(h=>a(h.display_name)===r||a(h.slug)===r):!0,s=i.agents.filter(p=>p.status==="live"&&p.accepts_withdrawals&&p.withdrawal_id&&o(p)),d=rn(s.filter(p=>(p.withdrawal_max??0)>=e));let l,g=!1;d.length>0?l=d:i.settings.withdrawal_no_match_behavior==="closest"?(g=!0,l=[...s].sort((p,h)=>(h.withdrawal_max??0)-(p.withdrawal_max??0)).slice(0,3)):(g=!0,l=[]),X(t,e,l,g)}let St=null;function X(t,e,n,i,a="ready"){var m,v;const{shadow:r,getData:o}=t,s=o();if(!s)return;const d=M(),l=H[d],g=r.getElementById("screenResults");if(!g)return;St=[e,n,i,a];const p=n.map(_=>{const $=(_.withdrawal_max??0)>=e?l.results_withdraw_here:l.results_withdraw_partial;return`
        <div class="agent-card live pay">
          ${ht}
          <div><b>${l.agent}</b><small class="true">${Nt}${l.results_ready}</small><small>${Xt(_.withdrawal_methods)}</small></div>
          <span class="cap"><small>${l.results_cap_prefix}</small>${W(_.withdrawal_max??0)}</span>
          <button type="button" class="idchip" data-copy-id="${f(_.withdrawal_id??"")}"><span>${l.results_id_label}: <b>${f(_.withdrawal_id??"")}</b></span>${I("copy",20)}</button>
          <button type="button" class="send" data-withdraw-here data-agent-id="${_.id}">${$}${I("send",18)}</button>
        </div>`}).join(""),h=a!=="ready"?"":i?mt(l.results_none_title,n.length>0?l.results_none_desc:l.pair_none_desc):`<h2>${l.results_title}</h2>`,c=a==="loading"?It(l.pair_loading):a==="error"?fe(l,"resPairRetry"):p;g.innerHTML=`
    ${K({title:l.intent_withdraw,back:"amount",video:F(l.howto_wd_title,s.settings.withdrawal_howto_video_url),body:Ot(e,T.bank,"amount")})}
    <div class="in">
      <div data-player-notices></div>
      ${h}
      <div class="agent-grid" id="resList">${c}</div>
      ${me(l,"ownAgentBtn2")}
    </div>
  `,rt(r,s),(m=r.getElementById("resPairRetry"))==null||m.addEventListener("click",()=>we(t,e)),(v=r.getElementById("ownAgentBtn2"))==null||v.addEventListener("click",()=>{const _=s.settings.withdrawal_redirect_path;st(r,Lt(_)),Ct(_)}),r.querySelectorAll("#screenResults .idchip").forEach(_=>{_.addEventListener("click",()=>{const x=_.dataset.copyId??"";x&&(ye(x),st(r,`${l.results_id_copied} <b>${f(x)}</b>`))})}),U(r),r.querySelectorAll("#screenResults [data-withdraw-here]").forEach(_=>{_.addEventListener("click",()=>{const x=parseInt(_.dataset.agentId,10),$=n.find(z=>z.id===x);if(!$)return;const E=($.withdrawal_max??0)>=e;t.trackClick(x,"withdrawal",{amount:e,source:E?"list":"partial"}),$.withdrawal_id&&ye($.withdrawal_id),st(r,`${l.results_id_copied} <b>${f($.withdrawal_id??"")}</b> · `+Lt(s.settings.withdrawal_redirect_path)),Be({agent:$,amount:e,messageTemplate:s.settings.withdrawal_message_with_amount,redirectPath:s.settings.withdrawal_redirect_path,payout:T,playerId:P})})})}function sn(t,e,n){const{shadow:i,getData:a}=t,r=a();if(!(!r||!(r.directory??[]).find(s=>s.id===e))){if(n==="withdrawal"){V(t),D(i,"amount");return}N(t),D(i,"depask")}}function ln(t,e){const n=t.getData();if(!n)return;const i=(n.directory??[]).find(a=>a.id===e);i&&(t.trackClick(e,"contact",{source:"recent"}),window.open(`https://telegram.me/${encodeURIComponent(i.telegram_username)}`,"_blank","noopener"))}function dn(t){const{shadow:e}=t;e.querySelector("#screenDepAsk .top")&&N(t,{keepAmount:!0}),e.querySelector("#screenAmount .top")&&V(t,{keepAmount:!0}),St&&e.querySelector("#screenResults .top")&&X(t,...St)}function cn(t){const e=[...t];for(let n=e.length-1;n>0;n--){const i=Math.floor(Math.random()*(n+1));[e[n],e[i]]=[e[i],e[n]]}return e}function be(t,e){var $;const n=M(),i=H[n],a=t.agents.filter(E=>E.status==="live"),r=t.agents.filter(E=>E.status==="recently_offline").sort((E,z)=>{const C=E.last_seen_at?new Date(E.last_seen_at).getTime():0;return(z.last_seen_at?new Date(z.last_seen_at).getTime():0)-C}),o=a.filter(E=>E.is_pinned),s=a.filter(E=>!E.is_pinned),d=[...o,...t.settings.shuffle_live_agents&&!t.settings.server_ranked_agents?cn(s):s],g=kt(t)||(($=t.settings)==null?void 0:$.chat_prefilled_message)||"Hi Kemerbet agent, I want to deposit",p=t.settings.pair_mode_enabled?!!t.agents_available:a.length>0,h=p?t.settings.pair_mode_enabled?i.agents_online_plain:`${a.length} ${i.agents_online}`:i.no_agents_online,c=e.getElementById("liveCountText");c&&(c.textContent=h,c.classList.toggle("none-on",!p));const m=e.getElementById("liveHeading");m&&(m.textContent=p?h:"");const v=e.getElementById("offlineWrap");if(t.settings.pair_mode_enabled){v&&(v.style.display="none");return}const _=e.getElementById("liveGrid");_&&(_.innerHTML=a.length===0?mt(i.no_agents_title,r.length>0?i.no_agents_desc:i.pair_none_desc):d.map(E=>yt(E,g,n)).join(""));const x=e.getElementById("offlineGrid");v&&x&&(v.style.display=r.length>0?"":"none",x.innerHTML=r.map(E=>yt(E,g,n)).join(""))}function pn(t){const e=t.dataset.api;if(e)return e;const n=document.querySelectorAll('script[src*="embed.js"]'),i=n[n.length-1];if(i!=null&&i.src)try{return new URL(i.src).origin}catch{}return window.location.origin}function _e(){var E,z,C;const t=document.getElementById("kemerbet-agents");if(!t)return;const e=pn(t),n=t.attachShadow({mode:"open"}),i=document.createElement("style");i.textContent=$e,n.appendChild(i);const a=M();t.setAttribute("lang",a);const r=document.createElement("div");r.innerHTML=fn(a),n.appendChild(r),sessionStorage.getItem("kemerbet_visited")||(sessionStorage.setItem("kemerbet_visited","1"),fetch(`${e}/api/public/visit`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({referrer:document.referrer||null})}).catch(()=>{}));let o=null,s=null,d=null,l=null,g=null,p=null;function h(y,b){fetch(`${e}/api/public/agents/${y}/click`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({referrer:window.location.href,payment_methods:b&&b.length>0?b:null}),keepalive:!0}).catch(()=>{})}const c={shadow:n,apiBase:e,getData:()=>o,trackClick:(y,b,u)=>{lt(y,b),fetch(`${e}/api/public/agents/${y}/click`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({referrer:window.location.href,intent:b,amount:(u==null?void 0:u.amount)??null,source:(u==null?void 0:u.source)??null,payment_methods:u!=null&&u.paymentMethods&&u.paymentMethods.length>0?u.paymentMethods:null}),keepalive:!0}).catch(()=>{})},openOfflineModal:(y,b,u)=>{s=y,d=String(b),l=u,_()},onPairDisabled:()=>{m()}};async function m(){var y;try{const b=await fetch(`${e}/api/public/agents?viewer_id=${encodeURIComponent(at())}`);if(!b.ok)throw new Error(`HTTP ${b.status}`);const u=await b.json();if(o=u,be(u,n),le(c),p){const k=p;p=null,(y=n.getElementById("screenHome"))!=null&&y.classList.contains("active")&&$(k)}if(u.settings.pair_mode_enabled){const k=tn(u);k&&_t(e,k),he(c,!0)}}catch{console.warn("[kemerbet-agents] fetch failed, retrying in 60s")}}function v(){g=window.setTimeout(async()=>{document.hidden||await m(),document.hidden?g=null:v()},6e4)}document.addEventListener("visibilitychange",()=>{document.hidden?g!==null&&(clearTimeout(g),g=null):g===null&&(m(),v())});function _(){var y;(y=n.getElementById("offlineWarnModal"))==null||y.classList.add("show")}function x(){var y;(y=n.getElementById("offlineWarnModal"))==null||y.classList.remove("show"),s=null,d=null,l=null}(E=n.getElementById("confirmDepositBtn"))==null||E.addEventListener("click",()=>{d&&(h(d,l??void 0),lt(parseInt(d,10),"deposit")),s&&window.open(s,"_blank","noopener"),x()}),(z=n.getElementById("cancelWarnBtn"))==null||z.addEventListener("click",()=>{x()}),(C=n.getElementById("offlineWarnModal"))==null||C.addEventListener("click",y=>{y.target.id==="offlineWarnModal"&&x()}),document.addEventListener("keydown",y=>{if(y.key==="Escape"){const b=n.getElementById("offlineWarnModal");b!=null&&b.classList.contains("show")&&x()}}),n.addEventListener("click",y=>{const u=y.target.closest("#liveGrid [data-agent-id], #offlineGrid [data-agent-id]");if(!u)return;const k=u.dataset.agentId,A=JSON.parse(u.dataset.paymentMethods||"[]"),S=u.dataset.tgUser||"",O=o,B=O?kt(O):null;u.dataset.offline==="true"?(y.preventDefault(),s=B&&S?ct(S,B):u.dataset.depositUrl||null,d=k,l=A,_()):(B&&S&&(u.href=ct(S,B)),h(k,A),lt(parseInt(k,10),"deposit"))});function $(y){if(!o){p=y;return}y==="withdraw"?(V(c),D(n,"amount")):(N(c),D(n,"depask"))}n.addEventListener("click",y=>{const b=y.target,u=b.closest("[data-intent-choice]");if(u){$(u.dataset.intentChoice);return}const k=b.closest("[data-nav]");if(k){const O=k.dataset.nav;O==="depask"&&N(c,{keepAmount:!0}),D(n,O);return}const A=b.closest("[data-recent-main]");if(A){sn(c,parseInt(A.dataset.agentId,10),A.dataset.intent);return}const S=b.closest("[data-recent-contact]");if(S){ln(c,parseInt(S.dataset.agentId,10));return}}),n.addEventListener("click",y=>{const b=y.target.closest(".lang-btn");if(!b)return;const u=b.dataset.lang;ke(u),un(u,n,t),o&&(be(o,n),le(c),he(c,!1),dn(c))}),m(),v()}function un(t,e,n){const i=H[t];n.setAttribute("lang",t),e.querySelectorAll("[data-i18n]").forEach(a=>{const r=a.dataset.i18n;i[r]!==void 0&&(a.textContent=i[r])}),e.querySelectorAll(".lang-btn").forEach(a=>{const r=a;r.classList.toggle("active",r.dataset.lang===t),r.setAttribute("aria-pressed",String(r.dataset.lang===t))})}function fn(t){const e=H[t];return`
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
        ${K({body:`<div class="count none-on" id="liveCountText">${e.loading}</div>
            <p class="say" data-i18n="intent_question">${e.intent_question}</p>`})}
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
          <div class="agent-grid" id="liveGrid">${It(e.loading)}</div>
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
  `}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",_e):_e()})();
