(function(){"use strict";const Ie=`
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
.say{margin-top:22px;font-size:36px;font-weight:700;line-height:1.4;text-wrap:balance}
.big .say{font-size:44px;margin-top:28px}
.small .say{font-size:27px;margin-top:16px}
.home .say{font-size:34px;margin-top:10px}
.amt{display:inline-block;max-width:100%;overflow-wrap:anywhere;background:var(--n);color:var(--y);border-radius:.4em;padding:0 .35em;line-height:1.3}
.change{margin-top:6px}
.change span{min-width:0;overflow-wrap:anywhere}
.change button{min-height:44px;font-weight:700;color:var(--g);text-decoration:underline;flex:none}
.count{display:flex;align-items:center;gap:10px;font-weight:700;margin-top:20px;font-size:17px;color:var(--g)}
.count::before{content:'';width:12px;height:12px;border-radius:50%;background:currentColor;flex:none;animation:pulse 1.8s infinite}
.count.none-on{color:var(--n)}
.count.none-on::before{animation:none;opacity:.5}
@keyframes pulse{50%{box-shadow:0 0 0 7px rgba(4,115,63,.18)}}

/* ---- the box an amount is typed in ---- */
.edit{display:inline-flex;align-items:center;vertical-align:middle;max-width:100%;background:#fff;border:3px solid var(--n);border-radius:.38em;padding:0 .22em 0 .28em;line-height:1.3;cursor:text}
.edit:focus-within{box-shadow:0 0 0 5px rgba(26,43,74,.22)}
.fit{display:grid;min-width:0;overflow:hidden;white-space:pre}
.fit>*{grid-area:1/1}
.ghost{visibility:hidden;padding-right:.04em}
.typ{border:0;background:none;width:0;min-width:100%;height:1.3em;font:inherit;color:var(--n);caret-color:var(--g);outline:0;border-radius:0}
.typ::placeholder{color:#5f6d88;opacity:1}
.caret{width:4px;height:.95em;border-radius:2px;background:var(--g);animation:caret 1.1s steps(1) infinite;flex:none}
.edit.nil .caret{order:-1;margin-right:.08em}
.edit:focus-within .caret{visibility:hidden}
.edit .ico{margin-left:.3em;width:.62em;height:.62em;color:var(--g)}
@keyframes caret{50%{opacity:0}}
.hint{margin-top:10px;font-weight:700}
.min{margin-top:8px}
.min.err{color:var(--red);font-weight:700}
.quick{display:flex;flex-wrap:wrap;gap:9px;margin-top:10px}
.q{flex:1 1 calc(25% - 9px);min-width:max-content;height:46px;padding:0 6px;border-radius:18px;background:var(--y2);font-weight:700;font-size:17px}
.quick.three .q{flex-basis:calc(33.33% - 9px)}
.q[aria-pressed=true]{background:var(--n);color:var(--y)}

/* ---- how-to videos ---- */
.videobox{background:#fff;color:var(--n);overflow:hidden;cursor:pointer}
.v-open{display:block;width:100%;text-align:left}
.videobox.strip{border-radius:18px}
.top .videobox{margin-top:14px}
.strip .v-open{display:flex;align-items:center;gap:12px;min-height:52px;padding:6px 14px 6px 6px;font-weight:700;line-height:1.25}
.strip i{width:40px;height:40px;border-radius:13px;background:var(--g);color:#fff;display:grid;place-items:center;flex:none}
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
.psug{display:flex;align-items:center;border-radius:20px;box-shadow:inset 0 0 0 2px var(--n3)}
.psug-use{flex:1;min-width:0;min-height:60px;padding:8px 4px 8px 16px;text-align:left}
.psug-use b,.psug-use small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.psug-use small{font-size:14px;color:var(--soft)}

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
`,H={am:{say_deposit:"{amount} ብር ማስገባት እፈልጋለሁ",say_withdraw:"{amount} ብር ማውጣት እፈልጋለሁ",amount_hint:"መጠኑን ይጻፉ ወይም ከታች ይምረጡ",video_watch:"ቪዲዮውን ይመልከቱ",payout_bank_label:"ባንክ",recently_online:"በቅርብ ጊዜ ኦንላይን የነበሩ",agents_online:"ኤጀንቶች ኦንላይን ናቸው",no_agents_online:"ምንም ኤጀንት ኦንላይን የለም",truly_online:"ትክክለኛ ኦንላይን",last_seen:"መጨረሻ የታየው",just_now:"አሁን",min_ago_suffix:"ደቂቃ በፊት",hour_unit:"ሰዓት",day_unit:"ቀን",ago:"በፊት",deposit:"ዲፖዚት",agent:"ኤጀንት",no_agents_title:"ምንም ኤጀንት አሁን ኦንላይን የለም",no_agents_desc:"ከታች በቅርብ ጊዜ ኦንላይን የነበሩ ኤጀንቶችን ይመልከቱ።",loading:"በመጫን ላይ…",warn_title:"ይህ ኤጀንት ኦፍላይን ሊሆን ይችላል",warn_desc:"ኤጀንቱ ለተወሰነ ጊዜ ኦንላይን አልነበረም እና በፍጥነት ላይመልስልዎ ይችላል። መቀጠል ይፈልጋሉ?",cancel:"ይቅር",continue:"ቀጥል",intent_question:"ምን ማድረግ ይፈልጋሉ?",intent_deposit:"ዲፖዚት",intent_deposit_desc:"ኦንላይን ያሉ ኤጀንቶችን አይተው ገንዘብ ያስገቡ",intent_withdraw:"ማውጣት",intent_withdraw_desc:"መጠን ያስገቡ፣ የሚከፍሉ ኤጀንቶች ይታያሉ",withdraw_amount_label:"ምን ያህል ማውጣት ይፈልጋሉ?",withdraw_min_prefix:"ዝቅተኛ",withdraw_min_error:"ዝቅተኛው መጠን",withdraw_see_agents:"የሚከፍሉ ኤጀንቶችን ይመልከቱ",withdraw_own_agent:"የራሴ ኤጀንት",withdraw_own_agent_desc:"በቀጥታ በሳይቱ ላይ ያውጡ",results_title:"ለመጠንዎ ኤጀንቶች",results_change:"ቀይር",results_cap_prefix:"እስከ",results_ready:"ኦንላይን · ለመክፈል ዝግጁ",results_withdraw_here:"እዚህ ያውጡ",results_withdraw_partial:"በከፊል ያውጡ",results_none_title:"አሁን ይህን ሙሉ መጠን የሚከፍል ኤጀንት የለም",results_none_desc:"እነዚህ በጣም ቅርብ ናቸው። መጠኑን መከፋፈል፣ ትንሽ መጠን መምረጥ ወይም ቆይተው መመለስ ይችላሉ።",recents_title:"የቅርብ ጊዜ ኤጀንቶችዎ",recents_only_you:"እርስዎ ብቻ ያዩታል",recents_contact:"አግኝ",recents_online:"ኦንላይን",recents_offline:"ኦፍላይን",back:"ተመለስ",payout_title:"ገንዘቡ የሚላክበት መረጃ",payout_name_ph:"ሙሉ ስም",payout_bank_ph:"ባንክ ይምረጡ",payout_account_ph:"የሂሳብ ቁጥር",depask_title:"ምን ያህል ማስገባት ይፈልጋሉ?",depask_see_agents:"ዝግጁ ኤጀንቶችን ይመልከቱ",player_id_ph:"የተጫዋች መለያ",pid_auto_label:"የተጫዋች መለያ · በራስ-ሰር ተሞልቷል",pid_login_hint:"የተጫዋች መለያዎ በራስ-ሰር እንዲሞላ ወደ ሳይቱ ይግቡ",howto_dep_title:"እንዴት ገንዘብ ማስገባት እንደሚቻል",howto_wd_title:"እንዴት ገንዘብ ማውጣት እንደሚቻል",results_id_label:"የመውጫ መለያ",results_id_copied:"መለያው ተቀድቷል:",notice_board:"ማስታወቂያ",notice_read_more:"ተጨማሪ ያንብቡ",notice_show_less:"አሳጥር",agents_online_plain:"ኤጀንቶች ኦንላይን ናቸው",pair_loading:"ኤጀንቶችዎን በመፈለግ ላይ…",pair_error:"ኤጀንቶችን መጫን አልተቻለም። ግንኙነትዎን አረጋግጠው እንደገና ይሞክሩ።",pair_none_desc:"እባክዎ ከጥቂት ደቂቃዎች በኋላ እንደገና ይሞክሩ።",pid_locked_label:"የተጫዋች መለያዎ (ከአካውንትዎ የተወሰደ)",pid_missing_title:"የተጫዋች መለያ (Player ID) አልተገኘም",pid_missing_desc:"ለመቀጠል ወደ አካውንትዎ ይግቡ፣ ከዚያ «እንደገና ሞክር» ይጫኑ።",pid_retry:"እንደገና ሞክር"},en:{say_deposit:"I want to deposit {amount} ETB",say_withdraw:"I want to withdraw {amount} ETB",amount_hint:"Type an amount or choose below",video_watch:"Watch the video",payout_bank_label:"Bank",recently_online:"Recently online",agents_online:"agents online",no_agents_online:"No agents online",truly_online:"Truly online",last_seen:"Last seen",just_now:"just now",min_ago_suffix:"min ago",hour_unit:"h",day_unit:"d",ago:"ago",deposit:"Deposit",agent:"Agent",no_agents_title:"No agents online right now",no_agents_desc:"Check below for recently online agents.",loading:"Loading agents…",warn_title:"This agent may be offline",warn_desc:"The agent has not been online for a while and may not respond quickly. Do you want to continue?",cancel:"Cancel",continue:"Continue",intent_question:"What do you want to do?",intent_deposit:"Deposit",intent_deposit_desc:"See online agents and send money",intent_withdraw:"Withdraw",intent_withdraw_desc:"Enter an amount, see agents who can pay it",withdraw_amount_label:"How much do you want to withdraw?",withdraw_min_prefix:"Minimum",withdraw_min_error:"Minimum is",withdraw_see_agents:"See agents who can pay this",withdraw_own_agent:"My own agent",withdraw_own_agent_desc:"withdraw directly on the site",results_title:"Agents for your amount",results_change:"Change",results_cap_prefix:"Up to",results_ready:"Online · ready to pay",results_withdraw_here:"Withdraw here",results_withdraw_partial:"Withdraw partial",results_none_title:"No agent can pay this full amount right now",results_none_desc:"These agents are closest. Split your withdrawal, choose a smaller amount, or check back soon.",recents_title:"Your recent agents",recents_only_you:"only you see this",recents_contact:"Contact",recents_online:"Online",recents_offline:"Offline",back:"Back",payout_title:"Where should the agent send the money?",payout_name_ph:"Full name",payout_bank_ph:"Select bank",payout_account_ph:"Account number",depask_title:"How much will you deposit?",depask_see_agents:"See available agents",player_id_ph:"Player ID",pid_auto_label:"Player ID · filled automatically",pid_login_hint:"Log in to fill your Player ID automatically",howto_dep_title:"How to deposit",howto_wd_title:"How to withdraw",results_id_label:"Withdrawal ID",results_id_copied:"ID copied:",notice_board:"Notice board",notice_read_more:"Read more",notice_show_less:"Show less",agents_online_plain:"Agents online",pair_loading:"Finding your agents…",pair_error:"Couldn’t load your agents. Check your connection and try again.",pair_none_desc:"Please check back in a few minutes.",pid_locked_label:"Your Player ID (from your account)",pid_missing_title:"Player ID not detected",pid_missing_desc:"Log in to your account to continue, then tap Try again.",pid_retry:"Try again"}},Ht="kemerbet_lang";function D(){try{const t=localStorage.getItem(Ht);if(t==="am"||t==="en")return t}catch{}return"am"}function Ee(t){try{localStorage.setItem(Ht,t)}catch{}}const Le={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function f(t){return String(t).replace(/[&<>"']/g,e=>Le[e])}const Se={p:"p",div:"p",br:"br",b:"strong",strong:"strong",i:"em",em:"em",u:"u",s:"s",strike:"s",del:"s",ul:"ul",ol:"ol",li:"li",a:"a"},He=new Set(["script","style","iframe","object","embed","link","meta"]);function At(t){return/<\/?[a-z][a-z0-9]*\b/i.test(t)}function Ae(t){return t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Me(t){if(!At(t))return t;const e=new DOMParser().parseFromString(t,"text/html"),n=document.createElement("div");return e.body.childNodes.forEach(i=>J(i,n)),n.innerHTML}function J(t,e){var o;if(t.nodeType===Node.TEXT_NODE){e.appendChild(document.createTextNode(t.textContent??""));return}if(!(t instanceof HTMLElement))return;const n=t.tagName.toLowerCase();if(He.has(n))return;const i=Se[n];if(!i){t.childNodes.forEach(r=>J(r,e));return}if(i==="br"){e.appendChild(document.createElement("br"));return}if(i==="a"){const r=((o=t.getAttribute("href"))==null?void 0:o.trim())??"";if(!Te(r)){t.childNodes.forEach(d=>J(d,e));return}const s=document.createElement("a");s.setAttribute("href",r),s.setAttribute("target","_blank"),s.setAttribute("rel","noopener noreferrer"),t.childNodes.forEach(d=>J(d,s)),e.appendChild(s);return}const a=document.createElement(i);t.childNodes.forEach(r=>J(r,a)),e.appendChild(a)}function Te(t){try{const e=new URL(t);return e.protocol==="http:"||e.protocol==="https:"}catch{return!1}}function De(t){return At(t)?`<div class="nb-rich">${Me(t)}</div>`:`<p>${Ae(t)}</p>`}const Mt="kemerbet_recent_agents",Be=20;function Tt(){try{const t=localStorage.getItem(Mt);if(!t)return[];const e=JSON.parse(t);return Array.isArray(e)?e.filter(n=>n&&typeof n.agent_id=="number"&&typeof n.ts=="number"):[]}catch{return[]}}function Ce(t){try{localStorage.setItem(Mt,JSON.stringify(t.slice(0,Be)))}catch{}}function st(t,e){const n=Tt().filter(i=>i.agent_id!==t);n.unshift({agent_id:t,intent:e,ts:Date.now()}),Ce(n)}function Pe(t,e){const n=new Map(t.map(a=>[a.id,a])),i=[];for(const a of Tt().sort((o,r)=>r.ts-o.ts)){const o=n.get(a.agent_id);if(o&&(i.push({entry:a,agent:o}),i.length>=e))break}return i}function lt(t){const e=window.location.origin;let n=t||"/sport/popup/withdrawal";if(/^https?:\/\//i.test(n))try{const i=new URL(n);n=i.pathname+i.search+i.hash}catch{n="/sport/popup/withdrawal"}return n.startsWith("/")||(n="/"+n),e+n}function Dt(t,e){var r,s,d;const n=e.withdrawal_id??"",i=((r=e.payout)==null?void 0:r.account)??"",a=(e.player_id??"").trim();return t.replace(/\{amount\}/g,e.amount!=null?e.amount.toLocaleString("en-US"):"").replace(/\{withdrawal_id\}/g,n?"`"+n+"`":"").replace(/\{name\}/g,((s=e.payout)==null?void 0:s.name)??"").replace(/\{bank\}/g,((d=e.payout)==null?void 0:d.bank)??"").replace(/\{account\}/g,i?"`"+i+"`":"").replace(/\{player_id\}/g,a?"`"+a+"`":"").split(`
`).filter(l=>!/^[^:\n]{0,40}:\s*$/.test(l.trim())||l.trim()==="").join(`
`).replace(/\n{3,}/g,`

`).trim()}function dt(t,e){return`https://telegram.me/${encodeURIComponent(t)}?text=${encodeURIComponent(e)}`}function Ve(t){const e=Dt(t.messageTemplate,{amount:t.amount,withdrawal_id:t.agent.withdrawal_id??"",payout:t.payout??null,player_id:t.playerId??null}),n=dt(t.agent.telegram_username,e),i=lt(t.redirectPath);window.open(n,"_blank","noopener"),window.location.href=i}function Bt(t){window.location.href=lt(t)}const Ct="kemerbet_payout_accounts",Re=4;function tt(){try{const t=localStorage.getItem(Ct);if(!t)return[];const e=JSON.parse(t);return Array.isArray(e)?e.filter(n=>n&&typeof n.name=="string"&&typeof n.bank=="string"&&typeof n.account=="string"):[]}catch{return[]}}function Pt(t){try{localStorage.setItem(Ct,JSON.stringify(t.slice(0,Re)))}catch{}}function qe(t){const e=t.name.trim(),n=t.bank.trim(),i=t.account.trim(),a=(t.playerId??"").trim();if(!e||!n||!i)return;const o=tt().filter(r=>!(r.bank===n&&r.account===i));o.unshift({name:e,bank:n,account:i,playerId:a,ts:Date.now()}),Pt(o)}function Ne(t,e){const n=t.trim(),i=e.trim();Pt(tt().filter(a=>!(a.bank===n&&a.account===i)))}function Oe(t){const e=t.trim();if(!e)return null;const n=tt().filter(i=>i.bank===e).sort((i,a)=>a.ts-i.ts)[0];return n?{name:n.name,bank:n.bank,account:n.account,playerId:n.playerId}:null}function Vt(t){return tt().sort((e,n)=>n.ts-e.ts).slice(0,t).map(e=>({name:e.name,bank:e.bank,account:e.account,playerId:e.playerId}))}const Rt="kemerbet_player_ids",ct=4,je=12;function pt(){try{const t=localStorage.getItem(Rt);if(!t)return[];const e=JSON.parse(t);return Array.isArray(e)?e.filter(n=>n&&typeof n.id=="string"&&n.id!==""):[]}catch{return[]}}function qt(t){try{const e=[...t].sort((n,i)=>Math.max(i.depTs??0,i.wdTs??0)-Math.max(n.depTs??0,n.wdTs??0));localStorage.setItem(Rt,JSON.stringify(e.slice(0,je)))}catch{}}function ze(t,e){const n=t.trim();if(!n)return;const i=pt(),a=i.find(r=>r.id===n),o=a??{id:n};o.depTs=Date.now(),a||i.unshift(o),qt(i)}function We(t){qt(pt().filter(e=>e.id!==t))}function Nt(t){const e=pt(),n=r=>r.depTs??0,i=r=>r.wdTs??0,o=e.filter(r=>n(r)>0).sort((r,s)=>n(s)-n(r)).slice(0,ct).map(r=>r.id);if(o.length<ct){const r=e.filter(s=>n(s)===0&&i(s)>0).sort((s,d)=>i(d)-i(s));for(const s of r){if(o.length>=ct)break;o.includes(s.id)||o.push(s.id)}}return o}function et(t){if(typeof t!="string"&&typeof t!="number")return null;const e=String(t).trim();return/^[A-Za-z0-9_-]{3,32}$/.test(e)?e:null}function Ue(t){if(typeof t!="string"&&typeof t!="number")return null;const e=String(t).trim().match(/[A-Za-z0-9_-]{3,32}/);return e?e[0]:null}function Ge(t){const e=t.indexOf("."),n=e===-1?t:t.slice(0,e),i=e===-1?[]:t.slice(e+1).split(".");for(const a of[sessionStorage,localStorage]){let o=null;try{o=a.getItem(n)}catch{continue}if(o!=null)if(i.length>0)try{let r=JSON.parse(o);for(const d of i)if(r&&typeof r=="object")r=r[d];else{r=void 0;break}const s=et(r);if(s)return s}catch{}else{const r=et(o);if(r)return r;try{const s=JSON.parse(o);for(const d of["id","playerId","player_id","userId","user_id"]){const l=et(s==null?void 0:s[d]);if(l)return l}}catch{}}}return null}function Je(t){try{const n=et(window.KEMERBET_PLAYER_ID);if(n)return n}catch{}if(t.storageKey){const e=Ge(t.storageKey.trim());if(e)return e}if(t.domSelector)try{const e=document.querySelector(t.domSelector),n=Ue((e==null?void 0:e.textContent)??(e==null?void 0:e.value)??null);if(n)return n}catch{}return null}const Ye=(t,e)=>`<svg class="ico" aria-hidden="true" width="${e}" height="${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${t}</svg>`,Ke={back:'<path d="M19 12H5M11 6l-6 6 6 6"/>',copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',down:'<path d="M12 4v13M6 11l6 6 6-6M5 21h14"/>',go:'<path d="M5 12h14M13 6l6 6-6 6"/>',lock:'<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',news:'<path d="M4 10v4h3l8 5V5l-8 5zM19 9.500a4 4 0 0 1 0 5"/>',pen:'<path d="M4 20l1-5L16.500 3.500a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L9 19z"/><path d="M14 6l4 4"/>',person:'<circle cx="12" cy="8" r="4"/><path d="M4.500 20c.8-3.800 3.800-6 7.500-6s6.700 2.200 7.500 6"/>',play:'<path d="M8 5v14l11-7z" fill="currentColor"/>',send:'<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>',up:'<path d="M12 18V5M6 11l6-6 6 6M5 21h14"/>',warn:'<path d="M12 7v6M12 17v.01"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>'};function E(t,e=22){return Ye(Ke[t],e)}const Ot='<span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>',Fe='<svg class="logo" role="img" aria-label="KEMER" viewBox="0 0 418 63"><path fill="currentColor" d="M3 63V51H10V12H3V0H34V12H28V28L45 12H41V0H71V12H65L44 32V26L67 51H73V63H41V51H46L28 32V51H34V63ZM88 63V51H94V12H88V0H146V22H135V12H113V25H121V20H130V43H121V37H113V51H137V40H148V63ZM166 63V51H172V12H166V0H196L209 33H206L219 0H250V12H244V51H250V63H222V51H227V19L214 54H201L188 19V51H193V63ZM269 63V51H275V12H269V0H327V22H315V12H293V25H301V20H311V43H301V37H293V51H317V40H329V63ZM347 63V51H353V12H347V0H384Q396 0 402 5Q409 9 409 19Q409 29 402 34Q396 39 384 39H382L397 33L408 51H415V63H394L379 39H376V27H380Q385 27 387 25Q390 23 390 19Q390 16 388 14Q386 12 380 12H371V51H377V63Z"/></svg>',Qe='<svg class="tail" aria-hidden="true" width="44" height="30" viewBox="0 0 44 30"><path d="M0 0h44C40 14 24 27 4 30 12 20 10 10 0 0z" fill="#ffe45b"/></svg>';function O(t){return t.toLocaleString("en-US")}function Y(t){const e=D(),n=H[e],i=(a,o)=>`<button type="button" class="lang-btn${e===a?" active":""}" data-lang="${a}" aria-pressed="${e===a}">${o}</button>`;return`
    <div class="top ${t.cls??""}">
      <div class="row">
        ${t.back?`<button type="button" class="round" data-nav="${t.back}" aria-label="${n.back}">${E("back")}</button>`:Fe}
        <div class="lang" role="group" aria-label="Language">${i("am","አማ")}${i("en","EN")}</div>
      </div>
      ${t.video??""}
      ${t.body}
    </div>${Qe}`}function nt(t,e){return`<p class="say">${f(t).replace("{amount}",e)}</p>`}function jt(t){return`<span class="amt">${O(t)}</span>`}function zt(t,e){return`<div class="row change"><span>${f(t)}</span><button type="button" data-nav="${e}">${H[D()].results_change}</button></div>`}function Wt(t,e,n){const i=n>0?O(n):"";return`<label class="edit${i?"":" nil"}"><span class="fit"><span class="ghost" aria-hidden="true">${i||"0"}</span><input class="typ" id="${t}" type="text" inputmode="numeric" autocomplete="off" placeholder="0" aria-label="${f(e)}" value="${i}" /></span><i class="caret" aria-hidden="true"></i>${E("pen")}</label>`}function ut(t,e){var a;const n=e>0?O(e):"";t.value!==n&&(t.value=n);const i=t.previousElementSibling;i&&(i.textContent=n||"0"),(a=t.closest(".edit"))==null||a.classList.toggle("nil",n==="")}function Ut(t){const e=t.selectionStart??t.value.length,n=t.value.slice(0,e).replace(/\D/g,"").length,i=e>=t.value.length,a=parseInt(t.value.replace(/\D/g,"").slice(0,12)||"0",10),o=t.value;if(ut(t,a),!i&&t.value!==o){let r=0;for(let s=0;r<t.value.length&&s<n;r++)/\d/.test(t.value[r])&&s++;t.setSelectionRange(r,r)}return a}function Gt(t,e,n=""){return t.length===0?"":`<div class="quick ${n}">${t.map(i=>`<button type="button" class="q" data-${e}="${i}" aria-pressed="false">${O(i)}</button>`).join("")}</div>`}function Jt(t,e){t.querySelectorAll(".q").forEach(n=>n.setAttribute("aria-pressed",String(Number(n.dataset.depQuick??n.dataset.wq)===e)))}const Yt=/(?:iframe|player)\.mediadelivery\.net\//i,Kt=/\.(mp4|webm|mov)(\?|#|$)/i;function Ft(t){const e=[/youtube\.com\/watch\?v=([\w\-_]+)/i,/youtube\.com\/embed\/([\w\-_]+)/i,/youtu\.be\/([\w\-_]+)/i];for(const n of e){const i=t.match(n);if(i)return i[1]}return null}function it(t){return!!t&&(Ft(t)!==null||Kt.test(t)||Yt.test(t))}function Qt(t,e,n){return`<div class="videobox ${t}" data-video="${f(n)}" data-title="${f(e)}">`}function K(t,e){return it(e)?`${Qt("strip",t,e)}<button type="button" class="v-open"><i>${E("play",20)}</i><span>${f(t)}</span></button></div>`:""}const F=(t,e,n)=>`<circle cx="${t}" cy="${e}" r="${n}" fill="#ffe45b"/><circle cx="${t}" cy="${e}" r="${(n*.68).toFixed(1)}" fill="none" stroke="#c79a10" stroke-width="2.5"/>`,Ze=`<svg aria-hidden="true" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice"><circle cx="160" cy="90" r="150" fill="#068242"/><circle cx="160" cy="90" r="98" fill="#01994a"/><g transform="rotate(-9 62 96)"><rect x="24" y="22" width="78" height="146" rx="14" fill="#fff"/><rect x="31" y="33" width="64" height="122" rx="6" fill="#1a2b4a"/><rect x="38" y="44" width="42" height="18" rx="8" fill="#ffe45b"/><rect x="50" y="69" width="38" height="14" rx="7" fill="#33558f"/><rect x="38" y="90" width="30" height="14" rx="7" fill="#ffe45b"/><rect x="38" y="128" width="50" height="18" rx="9" fill="#01994a"/></g><g transform="rotate(8 256 104)"><rect x="214" y="70" width="88" height="54" rx="8" fill="#223861"/><rect x="208" y="82" width="88" height="54" rx="8" fill="#fff"/><circle cx="252" cy="109" r="15" fill="#04733f"/><path d="M252 117v-15M246 107l6-6 6 6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>${F(236,40,17)}${F(286,46,12)}${F(122,24,10)}${F(118,158,13)}${F(214,160,9)}</svg>`;function Xe(t,e){return it(e)?`${Qt("card",t,e)}<button type="button" class="v-open"><span class="pic">${Ze}<span class="play">${E("play",46)}</span></span><span class="v-title">${f(t)}<small>${H[D()].video_watch}</small></span></button></div>`:""}const Zt=new WeakSet;function W(t){t.querySelectorAll(".videobox").forEach(e=>{Zt.has(e)||(Zt.add(e),e.addEventListener("click",()=>{const n=e.dataset.video||"",i=e.dataset.title||"";if(!it(n)||e.querySelector("iframe, video"))return;let a;Yt.test(n)?a=`${n}${n.includes("?")?"&":"?"}autoplay=true`:Kt.test(n)?a="":a=`https://www.youtube-nocookie.com/embed/${Ft(n)}?autoplay=1&rel=0`;const o=a?`<iframe src="${f(a)}" title="${f(i)}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`:`<video controls autoplay playsinline src="${f(n)}"></video>`;e.classList.add("playing"),e.innerHTML=`<div class="frame">${o}</div><div class="v-title">${f(i)}</div>`}))})}const Xt=new WeakMap;function ft(t,e){return Xt.get(t)===e?!1:(t.innerHTML=e,Xt.set(t,e),!0)}const gt=`<span class="face">${E("person",25)}</span>`;function te(t){return(t??[]).map(e=>`<span class="bank">${f(e.display_name)}</span>`).join(" · ")}function ht(t,e){return`<div class="none"><h3>${t}</h3><p>${e}</p></div>`}function tn(t,e){const n=H[e],i=Math.max(0,Math.floor((Date.now()-new Date(t).getTime())/1e3));if(i<60)return`${n.last_seen} ${n.just_now}`;const a=Math.floor(i/60);if(a<60)return`${n.last_seen} ${a} ${n.min_ago_suffix}`;const o=Math.floor(a/60),r=a%60;if(o<24)return e==="am"?r>0?`${n.last_seen} ${o} ${n.hour_unit} ${r} ደቂቃ ${n.ago}`:`${n.last_seen} ${o} ${n.hour_unit} ${n.ago}`:r>0?`${n.last_seen} ${o}${n.hour_unit} ${r}m ${n.ago}`:`${n.last_seen} ${o}${n.hour_unit} ${n.ago}`;const s=Math.floor(o/24);return e==="am"?`${n.last_seen} ${s} ${n.day_unit} ${n.ago}`:`${n.last_seen} ${s}${n.day_unit} ${n.ago}`}function mt(t,e,n){const i=H[n],a=t.status==="live",o=f(t.telegram_username),r=`https://telegram.me/${o}?text=${encodeURIComponent(e)}`,s=f(JSON.stringify((t.payment_methods||[]).map(p=>p.slug))),d=`data-agent-id="${t.id}" data-tg-user="${o}" data-payment-methods="${s}"`,l=a?`<small class="true">${Ot}${i.truly_online}</small>`:`<small>${t.last_seen_at?tn(t.last_seen_at,n):i.recents_offline}</small>`,y=a?`<a href="${r}" class="send" target="_blank" rel="noopener" ${d}>${i.deposit}${E("send",18)}</a>`:`<button type="button" class="send line" ${d} data-deposit-url="${f(r)}" data-offline="true">${i.deposit}</button>`;return`
    <div class="agent-card ${a?"live":"offline"}">
      ${gt}
      <div><b>${i.agent}</b>${l}<small>${te(t.payment_methods)}</small></div>
      ${y}
    </div>
  `}const ee="kemerbet_device_id",ne="kemerbet_pair_synced",en=/^[A-Za-z0-9-]{16,64}$/;let yt=null,wt=null;function ie(){try{if(typeof crypto<"u"&&typeof crypto.randomUUID=="function")return crypto.randomUUID()}catch{}const t=new Uint8Array(16);try{crypto.getRandomValues(t)}catch{for(let n=0;n<t.length;n++)t[n]=Math.floor(Math.random()*256)}const e=Array.from(t,n=>n.toString(16).padStart(2,"0")).join("");return`${e.slice(0,8)}-${e.slice(8,12)}-${e.slice(12,16)}-${e.slice(16,20)}-${e.slice(20)}`}function at(){try{const t=localStorage.getItem(ee);if(t&&en.test(t))return t;const e=ie();return localStorage.setItem(ee,e),e}catch{return yt||(yt=ie()),yt}}async function ae(t,e){const n=await fetch(`${t}/api/public/pair`,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({device_id:at(),player_id:e.playerId,intent:e.intent,amount:e.amount??null,bank:e.bank?e.bank:null})});if(!n.ok)throw new Error(`HTTP ${n.status}`);const i=await n.json();return{enabled:(i==null?void 0:i.enabled)===!0,agents:Array.isArray(i==null?void 0:i.agents)?i.agents:[],partial:(i==null?void 0:i.partial)===!0}}function bt(t,e){const n=`${at()}|${e.trim().toLowerCase()}`;try{if(localStorage.getItem(ne)===n)return}catch{}wt!==n&&(wt=n,fetch(`${t}/api/public/pair/sync`,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({device_id:at(),player_id:e.trim()})}).then(i=>i.ok?i.json():null).then(i=>{if(i&&i.ok===!0)try{localStorage.setItem(ne,n)}catch{}}).catch(()=>{}).finally(()=>{wt=null}))}function oe(t,e){if(!e||e.length===0){const i=[...t];for(let a=i.length-1;a>0;a--){const o=Math.floor(Math.random()*(a+1));[i[a],i[o]]=[i[o],i[a]]}return i}const n=i=>{const a=e.indexOf(i);return a===-1?Number.MAX_SAFE_INTEGER:a};return[...t].sort((i,a)=>n(i.id)-n(a.id))}let R=0,M={name:"",bank:"",account:""},q="",L={amount:0,playerId:""};function Q(t){return Je({storageKey:t.settings.player_id_storage_key||void 0,domSelector:t.settings.player_id_dom_selector||void 0})}function nn(t){return Q(t)}function U(t){return t.settings.pair_mode_enabled===!0}let G=[],_t=[],vt=0,xt=0;function re(t,e,n){return e?`<div class="field wide">${t.pid_locked_label}<div class="pf pf-locked">${f(e)}${E("lock",18)}</div></div>`:`
    <div class="pid-missing wide">
      <b>${t.pid_missing_title}</b>
      <span>${t.pid_missing_desc}</span>
      <button type="button" class="retry" id="${n}">${t.pid_retry}</button>
    </div>`}function kt(t,e,n,i="",a="text"){return`<label class="field ${i}">${e}<input class="pf" id="${t}" type="text" inputmode="${a}" autocomplete="off" value="${f(n)}" /></label>`}function se(t,e,n,i,a){const o=i?t.pid_auto_label:`${t.player_id_ph}<small>${t.pid_login_hint}</small>`;return kt(e,o,n,"wide")+a}let le=!1,de=!1;function an(){try{if(window.location.hash.toLowerCase()==="#withdraw")return!0;const t=new URLSearchParams(window.location.search);return t.get("withdraw")==="1"||t.get("intent")==="withdraw"}catch{return!1}}function B(t,e){["Home","DepAsk","Deposit","Amount","Results"].forEach(a=>{const o=t.getElementById("screen"+a);o&&o.classList.toggle("active",a.toLowerCase()===e)});const n=e==="depask"?"screenDepAsk":"screen"+e.charAt(0).toUpperCase()+e.slice(1),i=t.getElementById(n);i&&i.getBoundingClientRect().top<0&&i.scrollIntoView({block:"start"})}function on(t,e){const n=t==null?void 0:t.trim(),i=e==null?void 0:e.trim();if(!n||!i)return"";try{const a=new URL(i);if(a.protocol!=="http:"&&a.protocol!=="https:")return""}catch{return""}return`<a class="nb-action" href="${f(i)}" target="_blank" rel="noopener noreferrer">${f(n)}${E("go",20)}</a>`}function ot(t,e){const n=H[D()],i=(e.notices??[]).map(a=>{var c;const o=De(a.body),r=((c=new DOMParser().parseFromString(o.replace(/<\/(?:p|li)>|<br\s*\/?>/gi," "),"text/html").body.textContent)==null?void 0:c.replace(/\s+/g," ").trim())??"",s=Array.from(r),d=s.length>180,l=s.slice(0,180).join("")+(d?"…":""),y=K(n.video_watch,a.video_url),p=on(a.button_label,a.button_url),g=d||y?`<details class="nb-details">
          <summary><span class="nb-snippet">${f(l)}</span><span class="nb-more nb-open-label">${n.notice_read_more}</span><span class="nb-more nb-close-label">${n.notice_show_less}</span></summary>
          ${o}${y}${p}
        </details>`:o+p;return`<article class="notice player-notice-board" data-notice-id="${a.id}" aria-label="${f(n.notice_board)}">
      ${E("news",24)}
      <div>
        <div class="nb-tag">${f(a.title||n.notice_board)}</div>
        ${g}
      </div>
    </article>`}).join("");t.querySelectorAll("[data-player-notices]").forEach(a=>{const o=new Set(Array.from(a.querySelectorAll("details[open]")).map(r=>{var s;return(s=r.closest("[data-notice-id]"))==null?void 0:s.getAttribute("data-notice-id")}));ft(a,i)&&a.querySelectorAll("details").forEach(r=>{var s;r.open=o.has((s=r.closest("[data-notice-id]"))==null?void 0:s.getAttribute("data-notice-id"))})}),W(t)}function rt(t,e){let n=t.getElementById("wToast");n||(n=document.createElement("div"),n.id="wToast",n.className="wtoast",t.appendChild(n)),n.innerHTML=e,n.classList.add("show"),window.setTimeout(()=>n&&n.classList.remove("show"),4500)}function ce(t){const{shadow:e,getData:n}=t,i=n();if(!i)return;const a=D(),o=H[a],r=i.settings.withdrawals_enabled!==!1;if(!r){const l=e.querySelector(".screen.active");(!l||l.id==="screenHome")&&(j(t),B(e,"depask"))}r&&!le&&an()&&(le=!0,N(t),B(e,"amount")),de||(de=!0,window.addEventListener("hashchange",()=>{const l=t.getData();l&&l.settings.withdrawals_enabled!==!1&&window.location.hash.toLowerCase()==="#withdraw"&&(N(t),B(t.shadow,"amount"))})),ot(e,i),pe(t);const s=e.getElementById("howtoWrap");s&&(ft(s,r?Xe(o.howto_wd_title,i.settings.withdrawal_howto_video_url):""),W(e));const d=e.getElementById("recentsWrap");if(d)if(i.settings.recents_enabled&&!U(i)){const l=Pe(i.directory??[],i.settings.recents_count??5);if(l.length===0)d.style.display="none";else{d.style.display="";const y=l.map(g=>{const c=g.agent,w=c.online,$=w?o.recents_online:o.recents_offline,v=g.entry.intent==="withdrawal"?o.intent_withdraw:o.deposit,x=w?"":" line";return`
              <div class="agent-card ${w?"live":"offline"}">
                ${gt}
                <div><b>${o.agent}</b><small>${$}</small></div>
                <div class="pair-btns">
                  <button type="button" class="send${x}" data-recent-main data-agent-id="${c.id}" data-intent="${g.entry.intent}">${v}</button>
                  <button type="button" class="send line" data-recent-contact data-agent-id="${c.id}">${o.recents_contact}</button>
                </div>
              </div>`}).join(""),p=e.getElementById("recentsGrid");p&&(p.innerHTML=y)}}else d.style.display="none"}function pe(t){const{shadow:e,getData:n}=t,i=n(),a=e.getElementById("depTop");if(!i||!a)return;const o=H[D()],r=rn(),s=i.settings.deposit_howto_video_url,d=it(s)?s:r?i.settings.onboarding_video_url:"";ft(a,Y({cls:"small",back:"depask",video:K(o.howto_dep_title,d),body:nt(o.say_deposit,jt(L.amount))+zt(`${o.player_id_ph} ${L.playerId.trim()}`,"depask")})),W(e)}const ue="kemerbet_first_seen_at";function rn(){try{const t=parseInt(localStorage.getItem(ue)??"",10);return isNaN(t)?(localStorage.setItem(ue,String(Date.now())),!0):Date.now()-t<1440*60*1e3}catch{return!0}}function $t(t){if(!L.playerId.trim()||L.amount<=0)return null;const e=t.settings.deposit_message||"Hi Kemerbet agent, I want to deposit {amount} ETB. My Player ID: {player_id}";return Dt(e,{amount:L.amount,player_id:L.playerId})}function fe(t,e){return t.length===0?"":`<div class="pid-row wide" data-pid-input="${e}">${t.map(n=>`<span class="pid-chip"><button type="button" class="pid-use" data-pid="${f(n)}">${f(n)}</button><button type="button" class="del pid-x" data-pid-del="${f(n)}" aria-label="Delete ${f(n)}">${E("x",16)}</button></span>`).join("")}</div>`}function ge(t,e,n){t.querySelectorAll(".pid-row .pid-use").forEach(i=>i.addEventListener("click",()=>n(i.dataset.pid||""))),t.querySelectorAll(".pid-row .pid-x").forEach(i=>i.addEventListener("click",()=>{We(i.dataset.pidDel||""),e()}))}function j(t,e={}){var _;const{shadow:n,getData:i}=t,a=i();if(!a)return;const o=D(),r=H[o],s=n.getElementById("screenDepAsk");if(!s)return;const d=U(a);e.keepAmount||(L.amount=0);const l=Q(a);d?(L.playerId=l??"",l&&bt(t.apiBase,l)):l&&(L.playerId=l);const y=l||d?[]:Nt();if(!l&&!d)for(const v of Vt(8)){if(y.length>=4)break;const x=(v.playerId??"").trim();x&&!y.includes(x)&&y.push(x)}const p=a.settings.withdrawals_enabled!==!1;s.innerHTML=`
    ${Y({cls:"big",back:p?"home":null,video:K(r.howto_dep_title,a.settings.deposit_howto_video_url),body:nt(r.say_deposit,Wt("depAmtInput",r.depask_title,L.amount))+`<p class="hint">${r.amount_hint}</p>`+Gt(a.settings.deposit_quick_amounts??[],"dep-quick")})}
    <div class="in">
      <div data-player-notices></div>
      <div class="form">
        ${d?re(r,l,"depPidRetry"):se(r,"depPidInput",L.playerId,!!l,fe(y.slice(0,4),"depPidInput"))}
      </div>
      <button type="button" class="go" id="depGo" disabled>${r.depask_see_agents}${E("go")}</button>
    </div>
  `,ot(n,a);const g=n.getElementById("depAmtInput"),c=n.getElementById("depPidInput"),w=n.getElementById("depGo"),$=()=>{!g||!w||(L.amount=Ut(g),Jt(s,L.amount),d||(L.playerId=(c==null?void 0:c.value)??""),w.disabled=!(L.amount>0&&L.playerId.trim()!==""))};g==null||g.addEventListener("input",$),c==null||c.addEventListener("input",$),n.querySelectorAll("#screenDepAsk [data-dep-quick]").forEach(v=>v.addEventListener("click",()=>{g&&ut(g,parseInt(v.dataset.depQuick,10)),$()})),ge(s,()=>j(t,{keepAmount:!0}),v=>{c&&(c.value=v),$()}),(_=n.getElementById("depPidRetry"))==null||_.addEventListener("click",()=>j(t,{keepAmount:!0})),W(n),$(),w==null||w.addEventListener("click",()=>{if(L.amount>0&&L.playerId.trim()!==""){if(pe(t),d){B(n,"deposit"),Et(t,!0);return}ze(L.playerId),B(n,"deposit")}})}function It(t){return`<h2 role="status">${t}</h2>${'<div class="wait"></div>'.repeat(4)}`}function he(t,e){return`<div class="none"><h3>${t.pair_error}</h3><button type="button" class="retry" id="${e}">${t.pid_retry}</button></div>`}function Et(t,e){const{shadow:n,getData:i,apiBase:a}=t,o=i();if(!o||!U(o))return;const r=H[D()],s=n.getElementById("liveGrid");if(!s)return;const d=Q(o),l=L.playerId.trim();if(!e&&!d)return;if(!l||!d||d!==l){j(t),B(n,"depask");return}e&&(G=[],_t=[],s.innerHTML=It(r.pair_loading));const y=++vt;ae(a,{playerId:l,intent:"deposit"}).then(p=>{if(y===vt){if(!p.enabled){t.onPairDisabled();return}G=oe(p.agents,e?null:_t),_t=G.map(g=>g.id),me(t)}}).catch(()=>{var p;y===vt&&(!e&&G.length>0||(s.innerHTML=he(r,"depPairRetry"),(p=n.getElementById("depPairRetry"))==null||p.addEventListener("click",()=>Et(t,!0))))})}function me(t){const e=t.getData();if(!e)return;const n=D(),i=H[n],a=t.shadow.getElementById("liveGrid");if(!a)return;if(G.length===0){a.innerHTML=ht(i.no_agents_title,i.pair_none_desc);return}const o=$t(e)||e.settings.chat_prefilled_message||"";a.innerHTML=G.map(r=>mt(r,o,n)).join("")}function ye(t,e){const n=t.getData();if(!n||!U(n))return;const i=t.shadow.querySelector(".screen.active");(i==null?void 0:i.id)==="screenDeposit"&&(e?Et(t,!1):me(t))}function N(t,e={}){var ke,$e;const{shadow:n,getData:i}=t,a=i();if(!a)return;const o=D(),r=H[o],s=a.settings.withdrawal_min??200,d=n.getElementById("screenAmount");if(!d)return;const l=a.settings.withdrawal_require_payout_details!==!1,y=a.settings.withdrawal_bank_options??[],p=['<option value="">'+r.payout_bank_ph+"</option>"].concat(y.map(b=>`<option value="${f(b)}">${f(b)}</option>`)).join("");e.keepAmount||(R=0);const g=U(a),c=Q(a);g?(q=c??"",c&&bt(t.apiBase,c)):c&&(q=c);const w=l?Vt(4):[],$=w.map(b=>(b.playerId??"").trim()).filter(Boolean),_=g||c||w.length>=4?[]:Nt().filter(b=>!$.includes(b)).slice(0,4-w.length),v=w.length?`<div class="stack wide" id="payoutSaved">${w.map((b,X)=>`<div class="psug" data-sug="${X}"><button type="button" class="psug-use"><b>${f(b.name)}</b><small>${f(b.bank)} · ${f(b.account)}</small>${b.playerId&&!g?`<small>ID ${f(b.playerId)}</small>`:""}</button><button type="button" class="del" data-del="${X}" aria-label="Delete ${f(b.bank)}">${E("x",18)}</button></div>`).join("")}</div>`:"",x=g?re(r,c,"wdPidRetry"):se(r,"pfPlayerId",q,!!c,fe(_,"pfPlayerId")),I=`
    <h2>${l?r.payout_title:r.player_id_ph}</h2>
    <div class="form">
      ${x}
      ${l?`<label class="field wide">${r.payout_bank_label}<select class="pf" id="pfBank">${p}</select></label>
      ${kt("pfName",r.payout_name_ph,M.name,"wide")}
      ${kt("pfAccount",r.payout_account_ph,M.account,"wide","numeric")}
      ${v}`:""}
    </div>`;d.innerHTML=`
    ${Y({back:"home",video:K(r.howto_wd_title,a.settings.withdrawal_howto_video_url),body:nt(r.say_withdraw,Wt("amtInput",r.withdraw_amount_label,R))+`<p class="min" id="amtHint">${r.withdraw_min_prefix} ${O(s)} ETB</p><p class="hint">${r.amount_hint}</p>`+Gt(a.settings.withdrawal_quick_amounts??[],"wq","three")})}
    <div class="in">
      <div data-player-notices></div>
      ${I}
      ${we(r,"ownAgentBtn")}
      <button type="button" class="go" id="amtGo" disabled>${r.withdraw_see_agents}${E("go")}</button>
    </div>
  `,ot(n,a);const A=n.getElementById("amtInput"),P=n.getElementById("amtHint"),h=n.getElementById("amtGo"),m=n.getElementById("pfPlayerId"),u=n.getElementById("pfName"),k=n.getElementById("pfBank"),S=n.getElementById("pfAccount");k&&M.bank&&(k.value=M.bank);const V=()=>q.trim()===""?!1:l?M.name.trim()!==""&&M.bank.trim()!==""&&M.account.trim()!=="":!0,C=()=>{m&&(q=m.value),M={name:(u==null?void 0:u.value)??"",bank:(k==null?void 0:k.value)??"",account:(S==null?void 0:S.value)??""}},T=()=>{if(!A||!P||!h)return;R=Ut(A),Jt(d,R);const b=R>=s;R>0&&R<s?(P.textContent=`${r.withdraw_min_error} ${O(s)} ETB`,P.classList.add("err")):(P.textContent=`${r.withdraw_min_prefix} ${O(s)} ETB`,P.classList.remove("err")),h.disabled=!(b&&V())};A==null||A.addEventListener("input",T),n.querySelectorAll("#screenAmount [data-wq]").forEach(b=>b.addEventListener("click",()=>{A&&ut(A,parseInt(b.dataset.wq,10)),T()})),m==null||m.addEventListener("input",()=>{C(),T()}),u==null||u.addEventListener("input",()=>{C(),T()}),S==null||S.addEventListener("input",()=>{C(),T()}),k==null||k.addEventListener("change",()=>{C();const b=Oe(M.bank);b&&(u&&!u.value.trim()&&(u.value=b.name),S&&!S.value.trim()&&(S.value=b.account),C()),T()}),ge(d,()=>N(t,{keepAmount:!0}),b=>{m&&(m.value=b),C(),T()}),(ke=n.getElementById("wdPidRetry"))==null||ke.addEventListener("click",()=>N(t,{keepAmount:!0})),n.querySelectorAll("#screenAmount .psug").forEach(b=>{b.addEventListener("click",X=>{const hn=parseInt(b.dataset.sug,10),z=w[hn];if(!z)return;if(X.target.closest("[data-del]")){X.stopPropagation(),Ne(z.bank,z.account),N(t,{keepAmount:!0});return}u&&(u.value=z.name),k&&(k.value=z.bank),S&&(S.value=z.account),m&&z.playerId&&!c&&(m.value=z.playerId),C(),T()})}),h==null||h.addEventListener("click",()=>{R>=s&&V()&&(l&&qe({...M,playerId:q}),_e(t,R),B(n,"results"))}),($e=n.getElementById("ownAgentBtn"))==null||$e.addEventListener("click",()=>{const b=a.settings.withdrawal_redirect_path;rt(n,Lt(b)),Bt(b)}),W(n),T()}function we(t,e){return`<button type="button" class="own" id="${e}"><span>${t.withdraw_own_agent}<small>${t.withdraw_own_agent_desc}</small></span>${E("go")}</button>`}function be(t){try{if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(t);return}}catch{}try{const e=document.createElement("textarea");e.value=t,e.style.position="fixed",e.style.opacity="0",document.body.appendChild(e),e.select(),document.execCommand("copy"),document.body.removeChild(e)}catch{}}function Lt(t){const e=lt(t);return`Opening the cashier withdrawals — pick <b>AgentEpos</b> and withdraw directly. <br><small>${f(e)}</small>`}function sn(t){const e=[...t];for(let n=e.length-1;n>0;n--){const i=Math.floor(Math.random()*(n+1));[e[n],e[i]]=[e[i],e[n]]}return e}function _e(t,e){const{getData:n}=t,i=n();if(!i)return;if(U(i)){const p=Q(i);if(!p||p!==q.trim()){N(t),B(t.shadow,"amount");return}const g=++xt;Z(t,e,[],!1,"loading"),ae(t.apiBase,{playerId:q.trim(),intent:"withdrawal",amount:e,bank:M.bank||void 0}).then(c=>{if(g!==xt)return;if(!c.enabled){t.onPairDisabled();return}const w=oe(c.agents,null);Z(t,e,w,c.partial||w.length===0)}).catch(()=>{g===xt&&Z(t,e,[],!1,"error")});return}const a=p=>p.toLowerCase().replace(/[\s_-]+/g,""),o=a(M.bank),r=p=>o?(p.withdrawal_methods??[]).some(g=>a(g.display_name)===o||a(g.slug)===o):!0,s=i.agents.filter(p=>p.status==="live"&&p.accepts_withdrawals&&p.withdrawal_id&&r(p)),d=sn(s.filter(p=>(p.withdrawal_max??0)>=e));let l,y=!1;d.length>0?l=d:i.settings.withdrawal_no_match_behavior==="closest"?(y=!0,l=[...s].sort((p,g)=>(g.withdrawal_max??0)-(p.withdrawal_max??0)).slice(0,3)):(y=!0,l=[]),Z(t,e,l,y)}let St=null;function Z(t,e,n,i,a="ready"){var w,$;const{shadow:o,getData:r}=t,s=r();if(!s)return;const d=D(),l=H[d],y=o.getElementById("screenResults");if(!y)return;St=[e,n,i,a];const p=n.map(_=>{const x=(_.withdrawal_max??0)>=e?l.results_withdraw_here:l.results_withdraw_partial;return`
        <div class="agent-card live pay">
          ${gt}
          <div><b>${l.agent}</b><small class="true">${Ot}${l.results_ready}</small><small>${te(_.withdrawal_methods)}</small></div>
          <span class="cap"><small>${l.results_cap_prefix}</small>${O(_.withdrawal_max??0)}</span>
          <button type="button" class="idchip" data-copy-id="${f(_.withdrawal_id??"")}"><span>${l.results_id_label}: <b>${f(_.withdrawal_id??"")}</b></span>${E("copy",20)}</button>
          <button type="button" class="send" data-withdraw-here data-agent-id="${_.id}">${x}${E("send",18)}</button>
        </div>`}).join(""),g=a!=="ready"?"":i?ht(l.results_none_title,n.length>0?l.results_none_desc:l.pair_none_desc):`<h2>${l.results_title}</h2>`,c=a==="loading"?It(l.pair_loading):a==="error"?he(l,"resPairRetry"):p;y.innerHTML=`
    ${Y({cls:"small",back:"amount",video:K(l.howto_wd_title,s.settings.withdrawal_howto_video_url),body:nt(l.say_withdraw,jt(e))+zt(M.bank,"amount")})}
    <div class="in">
      <div data-player-notices></div>
      ${g}
      <div class="agent-grid" id="resList">${c}</div>
      ${we(l,"ownAgentBtn2")}
    </div>
  `,ot(o,s),(w=o.getElementById("resPairRetry"))==null||w.addEventListener("click",()=>_e(t,e)),($=o.getElementById("ownAgentBtn2"))==null||$.addEventListener("click",()=>{const _=s.settings.withdrawal_redirect_path;rt(o,Lt(_)),Bt(_)}),o.querySelectorAll("#screenResults .idchip").forEach(_=>{_.addEventListener("click",()=>{const v=_.dataset.copyId??"";v&&(be(v),rt(o,`${l.results_id_copied} <b>${f(v)}</b>`))})}),W(o),o.querySelectorAll("#screenResults [data-withdraw-here]").forEach(_=>{_.addEventListener("click",()=>{const v=parseInt(_.dataset.agentId,10),x=n.find(A=>A.id===v);if(!x)return;const I=(x.withdrawal_max??0)>=e;t.trackClick(v,"withdrawal",{amount:e,source:I?"list":"partial"}),x.withdrawal_id&&be(x.withdrawal_id),rt(o,`${l.results_id_copied} <b>${f(x.withdrawal_id??"")}</b> · `+Lt(s.settings.withdrawal_redirect_path)),Ve({agent:x,amount:e,messageTemplate:s.settings.withdrawal_message_with_amount,redirectPath:s.settings.withdrawal_redirect_path,payout:M,playerId:q})})})}function ln(t,e,n){const{shadow:i,getData:a}=t,o=a();if(!(!o||!(o.directory??[]).find(s=>s.id===e))){if(n==="withdrawal"){N(t),B(i,"amount");return}j(t),B(i,"depask")}}function dn(t,e){const n=t.getData();if(!n)return;const i=(n.directory??[]).find(a=>a.id===e);i&&(t.trackClick(e,"contact",{source:"recent"}),window.open(`https://telegram.me/${encodeURIComponent(i.telegram_username)}`,"_blank","noopener"))}function cn(t){const{shadow:e}=t;e.querySelector("#screenDepAsk .top")&&j(t,{keepAmount:!0}),e.querySelector("#screenAmount .top")&&N(t,{keepAmount:!0}),St&&e.querySelector("#screenResults .top")&&Z(t,...St)}function pn(t){const e=[...t];for(let n=e.length-1;n>0;n--){const i=Math.floor(Math.random()*(n+1));[e[n],e[i]]=[e[i],e[n]]}return e}function ve(t,e){var x;const n=D(),i=H[n],a=t.agents.filter(I=>I.status==="live"),o=t.agents.filter(I=>I.status==="recently_offline").sort((I,A)=>{const P=I.last_seen_at?new Date(I.last_seen_at).getTime():0;return(A.last_seen_at?new Date(A.last_seen_at).getTime():0)-P}),r=a.filter(I=>I.is_pinned),s=a.filter(I=>!I.is_pinned),d=[...r,...t.settings.shuffle_live_agents&&!t.settings.server_ranked_agents?pn(s):s],y=$t(t)||((x=t.settings)==null?void 0:x.chat_prefilled_message)||"Hi Kemerbet agent, I want to deposit",p=t.settings.pair_mode_enabled?!!t.agents_available:a.length>0,g=p?t.settings.pair_mode_enabled?i.agents_online_plain:`${a.length} ${i.agents_online}`:i.no_agents_online,c=e.getElementById("liveCountText");c&&(c.textContent=g,c.classList.toggle("none-on",!p));const w=e.getElementById("liveHeading");w&&(w.textContent=p?g:"");const $=e.getElementById("offlineWrap");if(t.settings.pair_mode_enabled){$&&($.style.display="none");return}const _=e.getElementById("liveGrid");_&&(_.innerHTML=a.length===0?ht(i.no_agents_title,o.length>0?i.no_agents_desc:i.pair_none_desc):d.map(I=>mt(I,y,n)).join(""));const v=e.getElementById("offlineGrid");$&&v&&($.style.display=o.length>0?"":"none",v.innerHTML=o.map(I=>mt(I,y,n)).join(""))}function un(t){const e=t.dataset.api;if(e)return e;const n=document.querySelectorAll('script[src*="embed.js"]'),i=n[n.length-1];if(i!=null&&i.src)try{return new URL(i.src).origin}catch{}return window.location.origin}function xe(){var I,A,P;const t=document.getElementById("kemerbet-agents");if(!t)return;const e=un(t),n=t.attachShadow({mode:"open"}),i=document.createElement("style");i.textContent=Ie,n.appendChild(i);const a=D();t.setAttribute("lang",a);const o=document.createElement("div");o.innerHTML=gn(a),n.appendChild(o),sessionStorage.getItem("kemerbet_visited")||(sessionStorage.setItem("kemerbet_visited","1"),fetch(`${e}/api/public/visit`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({referrer:document.referrer||null})}).catch(()=>{}));let r=null,s=null,d=null,l=null,y=null,p=null;function g(h,m){fetch(`${e}/api/public/agents/${h}/click`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({referrer:window.location.href,payment_methods:m&&m.length>0?m:null}),keepalive:!0}).catch(()=>{})}const c={shadow:n,apiBase:e,getData:()=>r,trackClick:(h,m,u)=>{st(h,m),fetch(`${e}/api/public/agents/${h}/click`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({referrer:window.location.href,intent:m,amount:(u==null?void 0:u.amount)??null,source:(u==null?void 0:u.source)??null,payment_methods:u!=null&&u.paymentMethods&&u.paymentMethods.length>0?u.paymentMethods:null}),keepalive:!0}).catch(()=>{})},openOfflineModal:(h,m,u)=>{s=h,d=String(m),l=u,_()},onPairDisabled:()=>{w()}};async function w(){var h;try{const m=await fetch(`${e}/api/public/agents?viewer_id=${encodeURIComponent(at())}`);if(!m.ok)throw new Error(`HTTP ${m.status}`);const u=await m.json();if(r=u,ve(u,n),ce(c),p){const k=p;p=null,(h=n.getElementById("screenHome"))!=null&&h.classList.contains("active")&&x(k)}if(u.settings.pair_mode_enabled){const k=nn(u);k&&bt(e,k),ye(c,!0)}}catch{console.warn("[kemerbet-agents] fetch failed, retrying in 60s")}}function $(){y=window.setTimeout(async()=>{document.hidden||await w(),document.hidden?y=null:$()},6e4)}document.addEventListener("visibilitychange",()=>{document.hidden?y!==null&&(clearTimeout(y),y=null):y===null&&(w(),$())});function _(){var h;(h=n.getElementById("offlineWarnModal"))==null||h.classList.add("show")}function v(){var h;(h=n.getElementById("offlineWarnModal"))==null||h.classList.remove("show"),s=null,d=null,l=null}(I=n.getElementById("confirmDepositBtn"))==null||I.addEventListener("click",()=>{d&&(g(d,l??void 0),st(parseInt(d,10),"deposit")),s&&window.open(s,"_blank","noopener"),v()}),(A=n.getElementById("cancelWarnBtn"))==null||A.addEventListener("click",()=>{v()}),(P=n.getElementById("offlineWarnModal"))==null||P.addEventListener("click",h=>{h.target.id==="offlineWarnModal"&&v()}),document.addEventListener("keydown",h=>{if(h.key==="Escape"){const m=n.getElementById("offlineWarnModal");m!=null&&m.classList.contains("show")&&v()}}),n.addEventListener("click",h=>{const u=h.target.closest("#liveGrid [data-agent-id], #offlineGrid [data-agent-id]");if(!u)return;const k=u.dataset.agentId,S=JSON.parse(u.dataset.paymentMethods||"[]"),V=u.dataset.tgUser||"",C=r,T=C?$t(C):null;u.dataset.offline==="true"?(h.preventDefault(),s=T&&V?dt(V,T):u.dataset.depositUrl||null,d=k,l=S,_()):(T&&V&&(u.href=dt(V,T)),g(k,S),st(parseInt(k,10),"deposit"))});function x(h){if(!r){p=h;return}h==="withdraw"?(N(c),B(n,"amount")):(j(c),B(n,"depask"))}n.addEventListener("click",h=>{const m=h.target,u=m.closest("[data-intent-choice]");if(u){x(u.dataset.intentChoice);return}const k=m.closest("[data-nav]");if(k){const C=k.dataset.nav;C==="depask"&&j(c,{keepAmount:!0}),B(n,C);return}const S=m.closest("[data-recent-main]");if(S){ln(c,parseInt(S.dataset.agentId,10),S.dataset.intent);return}const V=m.closest("[data-recent-contact]");if(V){dn(c,parseInt(V.dataset.agentId,10));return}}),n.addEventListener("click",h=>{const m=h.target.closest(".lang-btn");if(!m)return;const u=m.dataset.lang;Ee(u),fn(u,n,t),r&&(ve(r,n),ce(c),ye(c,!1),cn(c))}),w(),$()}function fn(t,e,n){const i=H[t];n.setAttribute("lang",t),e.querySelectorAll("[data-i18n]").forEach(a=>{const o=a.dataset.i18n;i[o]!==void 0&&(a.textContent=i[o])}),e.querySelectorAll(".lang-btn").forEach(a=>{const o=a;o.classList.toggle("active",o.dataset.lang===t),o.setAttribute("aria-pressed",String(o.dataset.lang===t))})}function gn(t){const e=H[t];return`
    <div class="modal-backdrop" id="offlineWarnModal">
      <div class="modal-warn" role="dialog" aria-modal="true" aria-labelledby="warnTitle">
        <span class="warn">${E("warn",34)}</span>
        <h3 id="warnTitle" data-i18n="warn_title">${e.warn_title}</h3>
        <p data-i18n="warn_desc">${e.warn_desc}</p>
        <button type="button" class="go" id="confirmDepositBtn"><span data-i18n="continue">${e.continue}</span>${E("send",20)}</button>
        <button type="button" class="no" id="cancelWarnBtn" data-i18n="cancel">${e.cancel}</button>
      </div>
    </div>

    <div class="agents-wrapper">
      <!-- ============ HOME ============ -->
      <div class="screen active" id="screenHome">
        ${Y({cls:"home",body:`<div class="count none-on" id="liveCountText">${e.loading}</div>
            <p class="say" data-i18n="intent_question">${e.intent_question}</p>`})}
        <div class="in">
          <button type="button" class="act dep" data-intent-choice="deposit">
            <b data-i18n="intent_deposit">${e.intent_deposit}</b>
            <span data-i18n="intent_deposit_desc">${e.intent_deposit_desc}</span>
            ${E("down",44)}
          </button>
          <button type="button" class="act wd" data-intent-choice="withdraw">
            <b data-i18n="intent_withdraw">${e.intent_withdraw}</b>
            <span data-i18n="intent_withdraw_desc">${e.intent_withdraw_desc}</span>
            ${E("up",34)}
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
  `}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",xe):xe()})();
