// Player pages, "Sentence" design (docs/mockups/player-pages.html).
//   - Shadow DOM: theme variables live on :host, there is no body in here.
//   - Sizes are px, not rem: rem would follow the betting site's own font size.
//   - Fonts come from the betting site (Ubuntu) with the phone's own font as
//     fallback. The logo is drawn, so it never depends on a font.
//   - One centered column of at most 420px, since the slot may be wide.

export const STYLES = `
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
`;
