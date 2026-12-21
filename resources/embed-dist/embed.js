(function(){"use strict";const nt=`
:host{
  --bg-dark:#0a1628;
  --bg-darker:#050d1a;
  --green-primary:#00a86b;
  --green-dark:#078343;
  --green-light:#1dd88c;
  --green-glow:#22ff9a;
  --gold:#f5c518;
  --gold-light:#ffd93d;
  --text-light:#ffffff;
  --text-muted:#a8b3c1;
  --text-dim:#6b7a8f;
  --card-bg:rgba(255,255,255,0.04);
  --card-border:rgba(255,255,255,0.08);
  --red:#ef4444;

  display:block;
  font-family:'Inter','Noto Sans Ethiopic',system-ui,-apple-system,sans-serif;
  color:var(--text-light);
  -webkit-font-smoothing:antialiased;
  background:var(--bg-dark);
  background-image:
    radial-gradient(circle at 20% 0%,rgba(0,168,107,0.15) 0%,transparent 50%),
    radial-gradient(circle at 80% 100%,rgba(245,197,24,0.08) 0%,transparent 50%);
}

*{box-sizing:border-box;margin:0;padding:0}

.agents-wrapper{max-width:420px;margin:0 auto;padding:20px 18px 48px;min-height:100vh}

.screen{display:none}
.screen.active{display:block}

.topbar{display:flex;align-items:center;justify-content:flex-end;margin-bottom:14px}
.lang-switcher{display:inline-flex;background:var(--card-bg);border:1px solid var(--card-border);border-radius:999px;padding:3px;gap:2px;backdrop-filter:blur(10px)}
.lang-btn{padding:5px 12px;border:none;background:transparent;color:var(--text-muted);font-family:inherit;font-weight:700;font-size:.72rem;border-radius:999px;cursor:pointer;transition:all .25s ease;letter-spacing:.5px}
.lang-btn:hover{color:var(--text-light)}
.lang-btn.active{background:linear-gradient(135deg,var(--gold),var(--gold-light));color:var(--bg-darker);box-shadow:0 2px 8px rgba(245,197,24,.3)}

.header{text-align:center;margin-bottom:20px}
.header-logo{display:inline-flex;align-items:center;gap:9px;padding:7px 15px;background:rgba(0,168,107,.15);border:1px solid rgba(0,168,107,.4);border-radius:999px;font-size:.72rem;font-weight:800;color:var(--green-light);letter-spacing:1.2px;text-transform:uppercase;margin-bottom:14px}
:host([lang="am"]) .header-logo{letter-spacing:.3px;text-transform:none}
.live-indicator{width:8px;height:8px;background:var(--green-glow);border-radius:50%;box-shadow:0 0 12px var(--green-glow);animation:headerPulse 1.4s ease-in-out infinite}
@keyframes headerPulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(.7)}}
.header h1{font-size:1.55rem;font-weight:900;background:linear-gradient(135deg,var(--gold),var(--gold-light));-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;letter-spacing:-.5px;margin-bottom:6px}
.header p{color:var(--text-muted);font-size:.8rem;line-height:1.55;max-width:340px;margin:0 auto}
:host([lang="am"]) .header p{font-size:.82rem;line-height:1.7}

.section-title{display:flex;align-items:center;justify-content:space-between;margin-bottom:13px}
.section-title h2{font-size:.98rem;font-weight:800;display:flex;align-items:center;gap:9px;letter-spacing:-.2px}
.section-title h2::before{content:"";width:4px;height:18px;background:linear-gradient(180deg,var(--gold),var(--green-primary));border-radius:2px}
.section-title span{font-size:.68rem;color:var(--text-dim);font-weight:600}
.agent-count{background:rgba(0,168,107,.15);color:var(--green-light);padding:5px 11px;border-radius:999px;font-size:.72rem;font-weight:800;border:1px solid rgba(0,168,107,.3)}

.backrow{display:flex;align-items:center;gap:10px;margin-bottom:16px}
.backbtn{width:34px;height:34px;border-radius:11px;background:var(--card-bg);border:1px solid var(--card-border);color:var(--text-muted);font-size:15px;cursor:pointer;display:grid;place-items:center;font-family:inherit}
.backbtn:hover{color:var(--text-light)}
.backrow h2{font-size:1.05rem;font-weight:800;letter-spacing:-.3px;display:flex;align-items:center;gap:9px}
.backrow h2::before{content:"";width:4px;height:19px;background:linear-gradient(180deg,var(--gold),var(--green-primary));border-radius:2px}

.intent{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.intent-card{border:1px solid transparent;border-radius:18px;padding:19px 14px 16px;text-align:left;cursor:pointer;color:#fff;position:relative;overflow:hidden;transition:.2s;font-family:inherit}
.intent-card:hover{transform:translateY(-3px)}
.intent-card:active{transform:scale(.97)}
.intent-card .ic{font-size:22px;margin-bottom:9px;display:block}
.intent-card b{font-size:1rem;font-weight:900;display:block;margin-bottom:4px;letter-spacing:-.3px}
.intent-card span{font-size:.68rem;opacity:.9;line-height:1.45;display:block;font-weight:600}
:host([lang="am"]) .intent-card span{font-size:.72rem}
.intent-card.dep{background:linear-gradient(135deg,var(--green-primary),var(--green-dark));box-shadow:0 8px 24px rgba(0,168,107,.3)}
.intent-card.wdr{background:linear-gradient(135deg,rgba(245,197,24,.16),rgba(245,197,24,.05));border-color:rgba(245,197,24,.45)}
.intent-card.wdr b{background:linear-gradient(135deg,var(--gold),var(--gold-light));-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
.intent-card.wdr span{color:var(--text-muted)}

.recents{display:flex;flex-direction:column;gap:9px;margin-bottom:22px}
.recent{background:var(--card-bg);backdrop-filter:blur(10px);border:1px solid var(--card-border);border-radius:14px;padding:11px 12px;display:flex;align-items:center;gap:11px;transition:.25s}
.recent:hover{border-color:rgba(0,168,107,.35)}
.recent.is-off{opacity:.6;filter:saturate(.65)}
.rc-mid{flex:1;min-width:0}
.rc-name{font-size:.85rem;font-weight:800;letter-spacing:-.2px}
.rc-sub{font-size:.66rem;color:var(--text-dim);margin-top:2px;font-weight:600}
.rc-btns{display:flex;gap:6px;flex:0 0 auto}
.btn-s{border:0;border-radius:9px;font:800 .68rem 'Inter',sans-serif;padding:8px 11px;cursor:pointer;transition:.2s;letter-spacing:.3px;font-family:inherit}
.btn-s:active{transform:scale(.95)}
.btn-s.dep{background:linear-gradient(135deg,var(--green-primary),var(--green-dark));color:#fff;box-shadow:0 3px 9px rgba(0,168,107,.25)}
.btn-s.wdr{background:linear-gradient(135deg,var(--gold),var(--gold-light));color:var(--bg-darker);box-shadow:0 3px 9px rgba(245,197,24,.25)}
.btn-s.grey{background:rgba(255,255,255,.08);color:var(--text-muted)}
.btn-s.line{background:transparent;border:1px solid var(--card-border);color:var(--text-muted)}
.btn-s.line:hover{color:var(--text-light);border-color:rgba(255,255,255,.2)}

.agent-avatar{width:40px;height:40px;border-radius:11px;background:linear-gradient(135deg,var(--green-primary),var(--green-dark));display:flex;align-items:center;justify-content:center;font-weight:900;font-size:.85rem;color:#fff;border:1.5px solid rgba(255,255,255,.12);flex-shrink:0;position:relative}
.agent-avatar.off{background:linear-gradient(135deg,#3a4a64,#2a3850)}
.agent-avatar.live::after{content:"";position:absolute;bottom:-2px;right:-2px;width:11px;height:11px;background:var(--green-glow);border:2.5px solid var(--bg-dark);border-radius:50%;box-shadow:0 0 8px var(--green-glow);animation:avatarBlink 1s infinite}
@keyframes avatarBlink{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.5;transform:scale(.85)}}

.agent-grid{display:flex;flex-direction:column;gap:14px}
.agent-card{background:var(--card-bg);backdrop-filter:blur(10px);border:1px solid var(--card-border);border-radius:16px;padding:16px 16px 14px;transition:all .3s ease;position:relative;overflow:hidden;display:flex;flex-direction:column}
.agent-card::before{content:"";position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,var(--green-primary),var(--gold));opacity:0;transition:opacity .3s ease}
.agent-card:hover{transform:translateY(-3px);border-color:rgba(0,168,107,.4);box-shadow:0 12px 36px rgba(0,0,0,.4)}
.agent-card:hover::before{opacity:1}
.agent-card.live{border-color:rgba(34,255,154,.22);background:linear-gradient(135deg,rgba(0,168,107,.07) 0%,rgba(255,255,255,.04) 100%);animation:cardBreathe 3s ease-in-out infinite}
@keyframes cardBreathe{0%,100%{box-shadow:0 0 0 0 rgba(34,255,154,.08)}50%{box-shadow:0 0 0 1px rgba(34,255,154,.3),0 0 22px rgba(34,255,154,.08)}}
.agent-card.offline{opacity:.55;filter:saturate(.6);animation:none}
.agent-top{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}
.agent-name-wrap{display:flex;align-items:center;gap:11px}
.agent-name{font-weight:800;font-size:.95rem;letter-spacing:-.2px}
.badge{font-size:.6rem;padding:5px 10px;border-radius:999px;font-weight:900;letter-spacing:1.3px;text-transform:uppercase}
.badge.live{position:relative;background:linear-gradient(135deg,var(--green-primary),var(--green-dark));color:#fff;padding-left:19px;border:1px solid rgba(34,255,154,.4);animation:headerPulse 1.5s infinite}
:host([lang="am"]) .badge.live{letter-spacing:.3px;text-transform:none;padding-left:20px}
.badge.live::before{content:"";position:absolute;left:8px;top:50%;transform:translateY(-50%);width:7px;height:7px;background:var(--green-glow);border-radius:50%;box-shadow:0 0 8px var(--green-glow)}
.badge.offline{background:rgba(255,255,255,.07);color:var(--text-dim);border:1px solid var(--card-border)}
:host([lang="am"]) .badge.offline{letter-spacing:.3px;text-transform:none}
.waiting-text{font-size:.7rem;color:var(--green-light);margin-bottom:11px;display:flex;align-items:center;gap:7px;font-weight:700}
:host([lang="am"]) .waiting-text{font-size:.8rem}
.typing-dots{display:inline-flex;gap:3px}
.typing-dots span{width:3px;height:3px;background:var(--green-light);border-radius:50%;animation:typing 1.4s ease-in-out infinite}
.typing-dots span:nth-child(2){animation-delay:.2s}
.typing-dots span:nth-child(3){animation-delay:.4s}
@keyframes typing{0%,60%,100%{opacity:.3;transform:translateY(0)}30%{opacity:1;transform:translateY(-2px)}}
.last-seen{font-size:.7rem;color:var(--text-dim);margin-bottom:11px;font-weight:600}
:host([lang="am"]) .last-seen{font-size:.8rem}
.banks{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:13px;padding-top:11px;border-top:1px solid var(--card-border)}
.bank{background:linear-gradient(135deg,rgba(255,255,255,.1),rgba(255,255,255,.05));border:1px solid rgba(255,255,255,.14);padding:4px 9px;font-size:.64rem;border-radius:6px;font-weight:800;letter-spacing:.3px}
.agent-card.live .bank{background:linear-gradient(135deg,rgba(0,168,107,.2),rgba(0,168,107,.08));border-color:rgba(0,168,107,.32)}
.deposit-btn{margin-top:auto;display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:11px 14px;background:linear-gradient(135deg,var(--green-primary),var(--green-dark));color:#fff;text-decoration:none;border-radius:10px;font-size:.82rem;font-weight:800;transition:all .2s ease;border:none;cursor:pointer;letter-spacing:.3px;box-shadow:0 4px 12px rgba(0,168,107,.25);position:relative;overflow:hidden;font-family:inherit}
:host([lang="am"]) .deposit-btn{font-size:.9rem;letter-spacing:0}
.deposit-btn::after{content:"";position:absolute;top:0;left:-100%;width:100%;height:100%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.22),transparent)}
.agent-card.live .deposit-btn::after{animation:shimmer 3s ease-in-out infinite}
@keyframes shimmer{0%{left:-100%}60%,100%{left:100%}}
.deposit-btn:active{transform:scale(.98)}
.deposit-btn.gold{background:linear-gradient(135deg,var(--gold),var(--gold-light));color:var(--bg-darker);box-shadow:0 4px 12px rgba(245,197,24,.25)}
.deposit-btn.grey{background:rgba(255,255,255,.08);color:var(--text-muted);box-shadow:none}
.offline-divider{display:flex;align-items:center;gap:14px;margin:22px 0 14px;color:var(--text-dim);font-size:.64rem;font-weight:800;text-transform:uppercase;letter-spacing:1.5px}
:host([lang="am"]) .offline-divider{text-transform:none;letter-spacing:0;font-size:.75rem}
.offline-divider::before,.offline-divider::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,transparent,var(--card-border),transparent)}

.empty-state{text-align:center;padding:30px 16px;color:var(--text-dim)}
.empty-state .icon{font-size:26px;margin-bottom:10px;opacity:.5}
.empty-state h3{font-size:.9rem;font-weight:700;margin-bottom:5px;color:var(--text-muted)}
.empty-state p{font-size:.72rem}

.cap-chip{display:inline-flex;align-items:center;font-size:.66rem;font-weight:800;padding:5px 10px;border-radius:999px;background:rgba(245,197,24,.12);color:var(--gold);border:1px solid rgba(245,197,24,.35);letter-spacing:.3px;white-space:nowrap}

.videobox{position:relative;border-radius:14px;overflow:hidden;border:1px solid var(--card-border);background:linear-gradient(135deg,#0e1d33,#0a1628);aspect-ratio:16/9;margin-bottom:12px;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:9px;transition:.2s}
.videobox:hover{border-color:rgba(245,197,24,.45)}
.videobox::before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 50% 40%,rgba(0,168,107,.16),transparent 65%)}
.videobox .vplay{width:52px;height:52px;border-radius:50%;background:linear-gradient(135deg,var(--gold),var(--gold-light));display:grid;place-items:center;font-size:17px;color:var(--bg-darker);box-shadow:0 6px 20px rgba(245,197,24,.35);position:relative;z-index:1}
.videobox b{font-size:.8rem;font-weight:800;position:relative;z-index:1}
.videobox small{font-size:.62rem;color:var(--text-dim);font-weight:600;position:relative;z-index:1}
.videobox iframe{position:absolute;inset:0;width:100%;height:100%;border:0}

.amount-wrap{background:var(--card-bg);backdrop-filter:blur(10px);border:1px solid var(--card-border);border-radius:16px;padding:14px 16px;text-align:center;margin-bottom:12px}
.amount-wrap label{font-size:.72rem;color:var(--text-muted);display:block;margin-bottom:8px;font-weight:600}
.amt-line{display:flex;align-items:baseline;justify-content:center;gap:8px;border-bottom:2px solid rgba(245,197,24,.5);padding-bottom:7px;margin-bottom:6px}
.amt-line input{background:none;border:0;outline:0;color:var(--text-light);font:900 28px 'Inter',sans-serif;width:150px;text-align:right;letter-spacing:-1px}
.amt-line input::placeholder{color:#26344b}
.amt-line b{font-size:.9rem;color:var(--gold);font-weight:800}
.amt-hint{font-size:.66rem;color:var(--text-dim);font-weight:600}
.amt-hint.err{color:var(--red)}
.quick{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:14px 0 6px}
.q{background:var(--card-bg);border:1px solid var(--card-border);color:var(--text-muted);font:700 .72rem 'Inter',sans-serif;padding:8px 13px;border-radius:999px;cursor:pointer;transition:.2s}
.q:hover{color:var(--gold);border-color:rgba(245,197,24,.4)}
.bigcta{width:100%;border:0;border-radius:12px;padding:14px;font:900 .88rem 'Inter',sans-serif;background:linear-gradient(135deg,var(--gold),var(--gold-light));color:var(--bg-darker);cursor:pointer;transition:.2s;box-shadow:0 4px 14px rgba(245,197,24,.25);letter-spacing:.2px}
:host([lang="am"]) .bigcta{font-size:.95rem}
.bigcta:disabled{background:rgba(255,255,255,.08);color:var(--text-dim);cursor:default;box-shadow:none}
.bigcta:not(:disabled):active{transform:scale(.98)}
.ownagent{width:100%;margin-top:10px;display:flex;align-items:center;justify-content:center;gap:8px;background:linear-gradient(135deg,var(--green-primary),var(--green-dark));color:#fff;border:0;border-radius:12px;padding:13px;font:900 .82rem 'Inter',sans-serif;cursor:pointer;box-shadow:0 4px 12px rgba(0,168,107,.25);letter-spacing:.3px;transition:.2s;font-family:inherit}
.ownagent:active{transform:scale(.98)}
.ownagent .ow{text-align:center}
.ownagent small{font-size:.6rem;font-weight:700;opacity:.85;display:block;letter-spacing:.2px}
.amt-note{margin-top:15px;font-size:.68rem;color:var(--text-dim);line-height:1.65;text-align:center}
:host([lang="am"]) .amt-note{font-size:.74rem;line-height:1.8}

.res-head{background:rgba(245,197,24,.08);border:1px solid rgba(245,197,24,.3);border-radius:13px;padding:11px 14px;display:flex;justify-content:space-between;align-items:center;margin-bottom:15px}
.res-head small{font-size:.62rem;color:var(--text-muted);display:block;font-weight:600;text-transform:uppercase;letter-spacing:.8px}
.res-head b{font-size:.98rem;background:linear-gradient(135deg,var(--gold),var(--gold-light));-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
.res-head button{background:none;border:0;color:var(--green-light);font:700 .7rem 'Inter',sans-serif;cursor:pointer;text-decoration:underline}
.nores{background:var(--card-bg);border:1px dashed rgba(255,255,255,.2);border-radius:16px;padding:18px 15px;text-align:center;margin-bottom:15px}
.nores h4{font-size:.85rem;font-weight:800;margin-bottom:5px}
.nores p{font-size:.72rem;color:var(--text-muted);line-height:1.6}

.notice{background:linear-gradient(135deg,rgba(245,197,24,.12),rgba(0,168,107,.07));border:1px solid rgba(245,197,24,.35);border-radius:16px;padding:14px;margin-bottom:20px;position:relative}
.notice .close{position:absolute;top:10px;right:12px;background:none;border:0;color:var(--text-dim);font-size:14px;cursor:pointer;font-family:inherit}
.nb-tag{display:inline-flex;align-items:center;gap:6px;font-size:.62rem;font-weight:800;letter-spacing:1.2px;color:var(--gold);text-transform:uppercase;margin-bottom:7px}
.notice h3{font-size:.92rem;font-weight:800;margin-bottom:5px;letter-spacing:-.2px}
.notice p,.notice .nb-rich{font-size:.76rem;color:var(--text-muted);line-height:1.55;margin-bottom:11px}
.notice .nb-rich a{color:var(--gold);font-weight:700}
.notice .nb-rich ul,.notice .nb-rich ol{margin:0 0 8px 1.1em}
.notice .vid{display:flex;align-items:center;gap:10px;background:rgba(5,13,26,.55);border:1px solid var(--card-border);border-radius:12px;padding:9px 11px;cursor:pointer;transition:.2s}
.notice .vid:hover{border-color:rgba(245,197,24,.4)}
.notice .vid .play{width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,var(--gold),var(--gold-light));display:grid;place-items:center;font-size:11px;color:var(--bg-darker);flex:0 0 auto}
.notice .vid b{font-size:.78rem;font-weight:700;display:block}
.notice .vid small{font-size:.66rem;color:var(--text-dim)}
.notice .nb-action{display:flex;width:100%;margin-top:11px;align-items:center;justify-content:center;gap:8px;padding:12px 14px;border-radius:12px;background:linear-gradient(135deg,var(--gold),var(--gold-light));color:var(--bg-darker);font-weight:800;font-size:.78rem;text-decoration:none}
.player-notice-board{padding:11px 13px;margin-bottom:14px;border-left:3px solid var(--gold);overflow-wrap:anywhere}
.player-notice-board .nb-tag{margin-bottom:5px}
.player-notice-board>p,.player-notice-board>.nb-rich{margin-bottom:0}
.player-notice-board .nb-details>summary{list-style:none;cursor:pointer}
.player-notice-board .nb-details>summary::-webkit-details-marker{display:none}
.player-notice-board .nb-snippet{display:block;font-size:.76rem;color:var(--text-muted);line-height:1.55}
.player-notice-board .nb-more{display:inline-block;padding:5px 0;font-size:.72rem;font-weight:700;color:var(--gold)}
.player-notice-board .nb-close-label,.player-notice-board .nb-details[open] .nb-open-label,.player-notice-board .nb-details[open] .nb-snippet{display:none}
.player-notice-board .nb-details[open] .nb-close-label{display:inline-block}
.player-notice-board .nb-details>p,.player-notice-board .nb-details>.nb-rich{white-space:pre-line;margin-bottom:0}
.player-notice-board .videobox{margin:10px 0 0}

.refresh-indicator{position:fixed;top:16px;left:16px;display:flex;align-items:center;gap:8px;background:var(--card-bg);border:1px solid var(--card-border);border-radius:999px;padding:6px 13px;font-size:.7rem;color:var(--text-muted);opacity:0;transition:opacity .3s ease;z-index:50;backdrop-filter:blur(10px)}
.refresh-indicator.show{opacity:1}
.refresh-indicator .spinner{width:10px;height:10px;border:2px solid var(--card-border);border-top-color:var(--green-light);border-radius:50%;animation:spin .7s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}

.modal-backdrop{position:fixed;inset:0;background:rgba(5,13,26,.8);display:none;align-items:center;justify-content:center;z-index:100;padding:20px}
.modal-backdrop.show{display:flex}
.modal-warn{background:#0e1d33;border:1px solid var(--card-border);border-radius:20px;padding:26px 22px;width:100%;max-width:360px;text-align:center;animation:pop .22s ease}
@keyframes pop{from{transform:scale(.92);opacity:0}to{transform:none;opacity:1}}
.modal-warn .icon-wrap{font-size:30px;margin-bottom:10px}
.modal-warn h3{font-size:.98rem;font-weight:800;margin-bottom:6px}
.modal-warn p{font-size:.76rem;color:var(--text-muted);line-height:1.6;margin-bottom:17px}
.modal-actions{display:flex;gap:9px}
.modal-btn{flex:1;border:0;border-radius:11px;padding:12px;font:800 .78rem 'Inter',sans-serif;cursor:pointer;font-family:inherit}
.modal-btn.cancel{background:rgba(255,255,255,.08);color:var(--text-muted)}
.modal-btn.confirm{background:linear-gradient(135deg,var(--green-primary),var(--green-dark));color:#fff;box-shadow:0 4px 12px rgba(0,168,107,.25)}

.wtoast{position:fixed;left:16px;right:16px;bottom:18px;max-width:420px;margin:auto;background:#0e1d33;border:1px solid rgba(34,255,154,.4);border-radius:13px;padding:12px 14px;font-size:.7rem;line-height:1.6;color:var(--text-light);z-index:9999;display:none;box-shadow:0 12px 36px rgba(0,0,0,.5)}
.wtoast.show{display:block}
.wtoast b{color:var(--green-light)}

.kb-video-wrap{position:relative;padding-bottom:56.25%;height:0;margin:0 0 16px 0;border-radius:12px;overflow:hidden;background:#000}
.kb-video-wrap iframe{position:absolute;top:0;left:0;width:100%;height:100%;border:0}

/* ---- payout details form (above amount) ---- */
.payout{background:var(--card-bg);border:1px solid var(--card-border);border-radius:16px;padding:13px 14px;margin-bottom:12px}
.payout-title{font-size:.78rem;font-weight:800;letter-spacing:-.2px;margin-bottom:10px;display:flex;align-items:center;gap:8px}
.payout-title::before{content:"";width:4px;height:15px;background:linear-gradient(180deg,var(--gold),var(--green-primary));border-radius:2px}
.pf{width:100%;background:rgba(5,13,26,.5);border:1px solid var(--card-border);border-radius:11px;padding:10px 12px;color:var(--text-light);font:700 .84rem 'Inter',sans-serif;outline:0;transition:.2s;margin-bottom:7px;font-family:inherit}
.pf::placeholder{color:var(--text-dim)}
.pf:focus{border-color:var(--green-primary)}
select.pf{appearance:none;-webkit-appearance:none;cursor:pointer;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b7a8f' stroke-width='3'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 13px center;padding-right:34px}
select.pf option{background:#0e1d33;color:var(--text-light)}
.payout-note{font-size:.64rem;color:var(--text-dim);line-height:1.6;margin-top:3px}
:host([lang="am"]) .payout-note{font-size:.7rem}
.payout-saved{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin:2px 0 10px}
.psug{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:1px;width:100%;text-align:left;background:rgba(0,168,107,.07);border:1px solid rgba(0,168,107,.28);border-radius:10px;padding:9px 11px 9px 11px;cursor:pointer;transition:.2s;font-family:inherit;overflow:hidden}
.psug:hover{border-color:rgba(0,168,107,.55);background:rgba(0,168,107,.12)}
.psug:active{transform:scale(.98)}
.psug-x{position:absolute;top:4px;left:4px;width:18px;height:18px;border-radius:6px;border:0;background:rgba(239,68,68,.15);color:#ef4444;font-size:10px;line-height:1;cursor:pointer;display:grid;place-items:center;font-family:inherit;padding:0;z-index:2}
.psug-x:hover{background:rgba(239,68,68,.3)}
.psug-name{font-size:.76rem;font-weight:800;color:var(--text-light);padding-left:20px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.psug-meta{font-size:.62rem;color:var(--text-muted);font-weight:600;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.nb-video{margin-top:11px;margin-bottom:0}
.idchip{display:inline-flex;align-items:center;gap:6px;background:rgba(245,197,24,.08);border:1px solid rgba(245,197,24,.35);color:var(--gold);border-radius:9px;padding:6px 10px;font:700 .7rem 'Inter',sans-serif;cursor:pointer;transition:.2s;margin:2px 0 10px;font-family:inherit}
.idchip:hover{background:rgba(245,197,24,.16);border-color:rgba(245,197,24,.6)}
.idchip:active{transform:scale(.97)}
.idchip b{font-weight:900;letter-spacing:.4px}
.pid-row{display:flex;flex-wrap:wrap;gap:6px;margin:2px 0 9px}
.pid-chip{display:inline-flex;align-items:center;background:rgba(0,168,107,.07);border:1px solid rgba(0,168,107,.28);border-radius:9px;overflow:hidden}
.pid-use{background:transparent;border:0;color:var(--text-light);font:800 .72rem 'Inter',sans-serif;padding:6px 4px 6px 10px;cursor:pointer;font-family:inherit}
.pid-x{background:transparent;border:0;color:var(--text-dim);font-size:.9rem;font-weight:800;padding:6px 8px;cursor:pointer;line-height:1;font-family:inherit}
.pid-x:hover{color:#ff6b6b}
.psug-wrap{display:flex;align-items:stretch;gap:0}
.psug-wrap .psug{flex:1;border-top-right-radius:0;border-bottom-right-radius:0}
.psug-wrap .psug-x{border:1px solid rgba(0,168,107,.28);border-left:0;border-radius:0 10px 10px 0;background:rgba(0,168,107,.07)}
.pid-note{font-size:.66rem;font-weight:700;color:var(--text-dim);margin:2px 2px 5px;display:flex;align-items:center;gap:5px}
.pid-note.auto{color:var(--green-primary)}
.pid-note.auto::before{content:"\\2713";font-weight:900}
.pf-locked{display:flex;align-items:center;justify-content:space-between;gap:8px;cursor:default;user-select:all;-webkit-user-select:all;letter-spacing:.3px}
.pf-locked .lock{font-size:.72rem;opacity:.7;user-select:none;-webkit-user-select:none}
.pid-missing{background:rgba(239,68,68,.08);border:1px solid rgba(239,68,68,.35);border-radius:11px;padding:11px 12px;margin-bottom:7px;display:flex;flex-direction:column;gap:4px}
.pid-missing b{font-size:.8rem;font-weight:800;color:#ff6b6b}
.pid-missing span{font-size:.7rem;color:var(--text-muted);line-height:1.55}
.pid-retry{align-self:flex-start;margin-top:5px;background:transparent;border:1px solid rgba(255,255,255,.2);color:var(--text-light);border-radius:9px;padding:6px 12px;font:800 .72rem 'Inter',sans-serif;cursor:pointer;font-family:inherit}
.pid-retry:hover{border-color:var(--gold);color:var(--gold)}
.pair-retry{margin-top:10px}
`,D={am:{title:"Kemerbet ኤጀንቶች",subtitle:"ኦንላይን ያሉ ኤጀንቶች ቅድሚያ ይታያሉ። ዲፖዚት ለማድረግ ይምረጡ።",live_now:"አሁን ኦንላይን",recently_online:"በቅርብ ጊዜ ኦንላይን የነበሩ",agents_online:"ኤጀንቶች ኦንላይን ናቸው",no_agents_online:"ምንም ኤጀንት ኦንላይን የለም",live_label:"ኦንላይን",offline_label:"ኦፍላይን",truly_online:"ትክክለኛ ኦንላይን ያሉ",last_seen:"መጨረሻ የታየው",just_now:"አሁን",min_ago_suffix:"ደቂቃ በፊት",hour_unit:"ሰዓት",day_unit:"ቀን",ago:"በፊት",deposit:"ዲፖዚት",agent:"ኤጀንት",live_count:"ኦንላይን",no_agents_title:"ምንም ኤጀንት አሁን ኦንላይን የለም",no_agents_desc:"ከታች በቅርብ ጊዜ ኦንላይን የነበሩ ኤጀንቶችን ይመልከቱ።",loading:"በመጫን ላይ…",updating:"እያዘመነ ነው",warn_title:"ይህ ኤጀንት ኦፍላይን ሊሆን ይችላል",warn_desc:"ኤጀንቱ ለተወሰነ ጊዜ ኦንላይን አልነበረም እና በፍጥነት ላይመልስልዎ ይችላል። መቀጠል ይፈልጋሉ?",cancel:"ይቅር",continue:"ቀጥል",intent_question:"ምን ማድረግ ይፈልጋሉ?",intent_deposit:"ዲፖዚት",intent_deposit_desc:"ኦንላይን ያሉ ኤጀንቶችን አይተው ገንዘብ ያስገቡ",intent_withdraw:"ማውጣት",intent_withdraw_desc:"መጠን ያስገቡ → የሚከፍሉ ኤጀንቶች ይታያሉ",withdraw_title:"ማውጣት",withdraw_amount_label:"ምን ያህል ማውጣት ይፈልጋሉ?",withdraw_min_prefix:"ዝቅተኛ",withdraw_min_error:"ዝቅተኛው መጠን",withdraw_see_agents:"ይህን መጠን የሚከፍሉ ኤጀንቶችን ይመልከቱ",withdraw_own_agent:"የራሴ ኤጀንት",withdraw_own_agent_desc:"በቀጥታ በሳይቱ ላይ ያውጡ",withdraw_note:"የገንዘብ መጠንዎን የሚሸፍኑ ኤጀንቶችን ብቻ እናሳያለን። የቴሌግራም መልእክትዎ ከመጠኑ እና ከኤጀንቱ የማውጫ መለያ ጋር ዝግጁ ሆኖ ይመጣል።",withdraw_howto:"ማውጣት እንዴት እንደሚሰራ",withdraw_howto_sub:"ቪዲዮ",results_title:"ለመጠንዎ ኤጀንቶች",results_withdrawing:"በማውጣት ላይ",results_change:"ቀይር",results_cap_prefix:"እስከ",results_ready:"ኦንላይን · ለመክፈል ዝግጁ",results_withdraw_here:"እዚህ ያውጡ",results_withdraw_partial:"በከፊል ያውጡ",results_none_title:"አሁን ይህን ሙሉ መጠን የሚከፍል ኤጀንት የለም",results_none_desc:"እነዚህ በጣም ቅርብ ናቸው — መጠኑን መከፋፈል፣ ትንሽ መጠን መምረጥ ወይም ቆይተው መመለስ ይችላሉ።",recents_title:"የቅርብ ጊዜ ኤጀንቶችዎ",recents_only_you:"እርስዎ ብቻ ያዩታል",recents_contact:"አግኝ",recents_online:"ኦንላይን",recents_offline:"ኦፍላይን",back:"ተመለስ",payout_title:"ገንዘቡ የሚላክበት መረጃ",payout_name_ph:"ሙሉ ስም",payout_bank_ph:"ባንክ ይምረጡ",payout_account_ph:"የሂሳብ ቁጥር",payout_note:"ይህ መረጃ ለኤጀንቱ በቴሌግራም መልእክት ውስጥ ይላካል። በመሳሪያዎ ላይ ብቻ ይቀመጣል።",depask_title:"ምን ያህል ማስገባት ይፈልጋሉ?",depask_see_agents:"ዝግጁ ኤጀንቶችን ይመልከቱ",player_id_ph:"የተጫዋች መለያ (Player ID)",pid_auto_label:"የተጫዋች መለያ — በራስ-ሰር ተሞልቷል",pid_login_hint:"የተጫዋች መለያዎ በራስ-ሰር እንዲሞላ ወደ ሳይቱ ይግቡ",howto_dep_title:"እንዴት ገንዘብ ማስገባት እንደሚቻል",howto_wd_title:"እንዴት ገንዘብ ማውጣት እንደሚቻል",results_id_label:"የመውጫ መለያ",results_id_copied:"መለያው ተቀድቷል:",notice_board:"ማስታወቂያ",notice_read_more:"ተጨማሪ ያንብቡ",notice_show_less:"አሳጥር",agents_online_plain:"ኤጀንቶች ኦንላይን ናቸው",pair_loading:"ኤጀንቶችዎን በመፈለግ ላይ…",pair_error:"ኤጀንቶችን መጫን አልተቻለም። ግንኙነትዎን አረጋግጠው እንደገና ይሞክሩ።",pair_none_desc:"እባክዎ ከጥቂት ደቂቃዎች በኋላ እንደገና ይሞክሩ።",pid_locked_label:"የተጫዋች መለያዎ (ከአካውንትዎ የተወሰደ)",pid_missing_title:"የተጫዋች መለያ (Player ID) አልተገኘም",pid_missing_desc:"ለመቀጠል ወደ አካውንትዎ ይግቡ፣ ከዚያ «እንደገና ሞክር» ይጫኑ።",pid_retry:"እንደገና ሞክር"},en:{title:"Kemerbet Agents",subtitle:"Live agents are shown first. Tap to deposit.",live_now:"Live Now",recently_online:"Recently online",agents_online:"agents online",no_agents_online:"No agents online",live_label:"Live",offline_label:"Offline",truly_online:"Truly online",last_seen:"Last seen",just_now:"just now",min_ago_suffix:"min ago",hour_unit:"h",day_unit:"d",ago:"ago",deposit:"Deposit",agent:"Agent",live_count:"live",no_agents_title:"No agents live right now",no_agents_desc:"Check below for recently online agents.",loading:"Loading agents…",updating:"Updating",warn_title:"This agent may be offline",warn_desc:"The agent has not been online for a while and may not respond quickly. Do you want to continue?",cancel:"Cancel",continue:"Continue",intent_question:"What do you want to do?",intent_deposit:"Deposit",intent_deposit_desc:"See all online agents and send money",intent_withdraw:"Withdraw",intent_withdraw_desc:"Enter amount → matched to agents who can pay it",withdraw_title:"Withdraw",withdraw_amount_label:"How much do you want to withdraw?",withdraw_min_prefix:"Minimum",withdraw_min_error:"Minimum is",withdraw_see_agents:"See agents who can pay this",withdraw_own_agent:"My own agent",withdraw_own_agent_desc:"withdraw directly on the site",withdraw_note:"We only show agents whose cash covers your amount, so you don't waste time asking. Your Telegram message comes ready with the amount and the agent's Withdrawal ID.",withdraw_howto:"How withdrawal works",withdraw_howto_sub:"Video",results_title:"Agents for your amount",results_withdrawing:"Withdrawing",results_change:"Change",results_cap_prefix:"Up to",results_ready:"Online · ready to pay",results_withdraw_here:"Withdraw here",results_withdraw_partial:"Withdraw partial",results_none_title:"No agent can pay this full amount right now",results_none_desc:"These agents are closest — split your withdrawal, choose a smaller amount, or check back soon.",recents_title:"Your recent agents",recents_only_you:"only you see this",recents_contact:"Contact",recents_online:"Online",recents_offline:"Offline",back:"Back",payout_title:"Where should the agent send the money?",payout_name_ph:"Full name",payout_bank_ph:"Select bank",payout_account_ph:"Account number",payout_note:"This is included in your Telegram message to the agent. Saved only on your device.",depask_title:"How much will you deposit?",depask_see_agents:"See available agents",player_id_ph:"Player ID",pid_auto_label:"Player ID — filled automatically",pid_login_hint:"Log in to fill your Player ID automatically",howto_dep_title:"How to deposit",howto_wd_title:"How to withdraw",results_id_label:"Withdrawal ID",results_id_copied:"ID copied:",notice_board:"Notice board",notice_read_more:"Read more",notice_show_less:"Show less",agents_online_plain:"Agents online",pair_loading:"Finding your agents…",pair_error:"Couldn’t load your agents. Check your connection and try again.",pair_none_desc:"Please check back in a few minutes.",pid_locked_label:"Your Player ID (from your account)",pid_missing_title:"Player ID not detected",pid_missing_desc:"Log in to your account to continue, then tap Try again.",pid_retry:"Try again"}},ve="kemerbet_lang";function C(){try{const t=localStorage.getItem(ve);if(t==="am"||t==="en")return t}catch{}return"am"}function at(t){try{localStorage.setItem(ve,t)}catch{}}const rt={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function y(t){return String(t).replace(/[&<>"']/g,e=>rt[e])}const it={p:"p",div:"p",br:"br",b:"strong",strong:"strong",i:"em",em:"em",u:"u",s:"s",strike:"s",del:"s",ul:"ul",ol:"ol",li:"li",a:"a"},ot=new Set(["script","style","iframe","object","embed","link","meta"]);function xe(t){return/<\/?[a-z][a-z0-9]*\b/i.test(t)}function st(t){return t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function dt(t){if(!xe(t))return t;const e=new DOMParser().parseFromString(t,"text/html"),n=document.createElement("div");return e.body.childNodes.forEach(a=>K(a,n)),n.innerHTML}function K(t,e){var r;if(t.nodeType===Node.TEXT_NODE){e.appendChild(document.createTextNode(t.textContent??""));return}if(!(t instanceof HTMLElement))return;const n=t.tagName.toLowerCase();if(ot.has(n))return;const a=it[n];if(!a){t.childNodes.forEach(o=>K(o,e));return}if(a==="br"){e.appendChild(document.createElement("br"));return}if(a==="a"){const o=((r=t.getAttribute("href"))==null?void 0:r.trim())??"";if(!lt(o)){t.childNodes.forEach(l=>K(l,e));return}const s=document.createElement("a");s.setAttribute("href",o),s.setAttribute("target","_blank"),s.setAttribute("rel","noopener noreferrer"),t.childNodes.forEach(l=>K(l,s)),e.appendChild(s);return}const i=document.createElement(a);t.childNodes.forEach(o=>K(o,i)),e.appendChild(i)}function lt(t){try{const e=new URL(t);return e.protocol==="http:"||e.protocol==="https:"}catch{return!1}}function ct(t){return xe(t)?`<div class="nb-rich">${dt(t)}</div>`:`<p>${st(t)}</p>`}const _e="kemerbet_recent_agents",pt=20;function ke(){try{const t=localStorage.getItem(_e);if(!t)return[];const e=JSON.parse(t);return Array.isArray(e)?e.filter(n=>n&&typeof n.agent_id=="number"&&typeof n.ts=="number"):[]}catch{return[]}}function gt(t){try{localStorage.setItem(_e,JSON.stringify(t.slice(0,pt)))}catch{}}function ae(t,e){const n=ke().filter(a=>a.agent_id!==t);n.unshift({agent_id:t,intent:e,ts:Date.now()}),gt(n)}function ut(t,e){const n=new Map(t.map(i=>[i.id,i])),a=[];for(const i of ke().sort((r,o)=>o.ts-r.ts)){const r=n.get(i.agent_id);if(r&&(a.push({entry:i,agent:r}),a.length>=e))break}return a}function re(t){const e=window.location.origin;let n=t||"/sport/popup/withdrawal";if(/^https?:\/\//i.test(n))try{const a=new URL(n);n=a.pathname+a.search+a.hash}catch{n="/sport/popup/withdrawal"}return n.startsWith("/")||(n="/"+n),e+n}function $e(t,e){var o,s,l;const n=e.withdrawal_id??"",a=((o=e.payout)==null?void 0:o.account)??"",i=(e.player_id??"").trim();return t.replace(/\{amount\}/g,e.amount!=null?e.amount.toLocaleString("en-US"):"").replace(/\{withdrawal_id\}/g,n?"`"+n+"`":"").replace(/\{name\}/g,((s=e.payout)==null?void 0:s.name)??"").replace(/\{bank\}/g,((l=e.payout)==null?void 0:l.bank)??"").replace(/\{account\}/g,a?"`"+a+"`":"").replace(/\{player_id\}/g,i?"`"+i+"`":"").split(`
`).filter(d=>!/^[^:\n]{0,40}:\s*$/.test(d.trim())||d.trim()==="").join(`
`).replace(/\n{3,}/g,`

`).trim()}function ie(t,e){return`https://telegram.me/${encodeURIComponent(t)}?text=${encodeURIComponent(e)}`}function ft(t){const e=$e(t.messageTemplate,{amount:t.amount,withdrawal_id:t.agent.withdrawal_id??"",payout:t.payout??null,player_id:t.playerId??null}),n=ie(t.agent.telegram_username,e),a=re(t.redirectPath);window.open(n,"_blank","noopener"),window.location.href=a}function Ie(t){window.location.href=re(t)}const Ee="kemerbet_payout_accounts",mt=4;function X(){try{const t=localStorage.getItem(Ee);if(!t)return[];const e=JSON.parse(t);return Array.isArray(e)?e.filter(n=>n&&typeof n.name=="string"&&typeof n.bank=="string"&&typeof n.account=="string"):[]}catch{return[]}}function Se(t){try{localStorage.setItem(Ee,JSON.stringify(t.slice(0,mt)))}catch{}}function ht(t){const e=t.name.trim(),n=t.bank.trim(),a=t.account.trim(),i=(t.playerId??"").trim();if(!e||!n||!a)return;const r=X().filter(o=>!(o.bank===n&&o.account===a));r.unshift({name:e,bank:n,account:a,playerId:i,ts:Date.now()}),Se(r)}function bt(t,e){const n=t.trim(),a=e.trim();Se(X().filter(i=>!(i.bank===n&&i.account===a)))}function wt(t){const e=t.trim();if(!e)return null;const n=X().filter(a=>a.bank===e).sort((a,i)=>i.ts-a.ts)[0];return n?{name:n.name,bank:n.bank,account:n.account,playerId:n.playerId}:null}function Le(t){return X().sort((e,n)=>n.ts-e.ts).slice(0,t).map(e=>({name:e.name,bank:e.bank,account:e.account,playerId:e.playerId}))}const Te="kemerbet_player_ids",oe=4,yt=12;function se(){try{const t=localStorage.getItem(Te);if(!t)return[];const e=JSON.parse(t);return Array.isArray(e)?e.filter(n=>n&&typeof n.id=="string"&&n.id!==""):[]}catch{return[]}}function Ae(t){try{const e=[...t].sort((n,a)=>Math.max(a.depTs??0,a.wdTs??0)-Math.max(n.depTs??0,n.wdTs??0));localStorage.setItem(Te,JSON.stringify(e.slice(0,yt)))}catch{}}function vt(t,e){const n=t.trim();if(!n)return;const a=se(),i=a.find(o=>o.id===n),r=i??{id:n};r.depTs=Date.now(),i||a.unshift(r),Ae(a)}function xt(t){Ae(se().filter(e=>e.id!==t))}function Be(t){const e=se(),n=o=>o.depTs??0,a=o=>o.wdTs??0,r=e.filter(o=>n(o)>0).sort((o,s)=>n(s)-n(o)).slice(0,oe).map(o=>o.id);if(r.length<oe){const o=e.filter(s=>n(s)===0&&a(s)>0).sort((s,l)=>a(l)-a(s));for(const s of o){if(r.length>=oe)break;r.includes(s.id)||r.push(s.id)}}return r}function Z(t){if(typeof t!="string"&&typeof t!="number")return null;const e=String(t).trim();return/^[A-Za-z0-9_-]{3,32}$/.test(e)?e:null}function _t(t){if(typeof t!="string"&&typeof t!="number")return null;const e=String(t).trim().match(/[A-Za-z0-9_-]{3,32}/);return e?e[0]:null}function kt(t){const e=t.indexOf("."),n=e===-1?t:t.slice(0,e),a=e===-1?[]:t.slice(e+1).split(".");for(const i of[sessionStorage,localStorage]){let r=null;try{r=i.getItem(n)}catch{continue}if(r!=null)if(a.length>0)try{let o=JSON.parse(r);for(const l of a)if(o&&typeof o=="object")o=o[l];else{o=void 0;break}const s=Z(o);if(s)return s}catch{}else{const o=Z(r);if(o)return o;try{const s=JSON.parse(r);for(const l of["id","playerId","player_id","userId","user_id"]){const d=Z(s==null?void 0:s[l]);if(d)return d}}catch{}}}return null}function $t(t){try{const n=Z(window.KEMERBET_PLAYER_ID);if(n)return n}catch{}if(t.storageKey){const e=kt(t.storageKey.trim());if(e)return e}if(t.domSelector)try{const e=document.querySelector(t.domSelector),n=_t((e==null?void 0:e.textContent)??(e==null?void 0:e.value)??null);if(n)return n}catch{}return null}const de='<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm0 2.25c-4.14 0-7.5 2.35-7.5 5.25 0 .83.67 1.5 1.5 1.5h12c.83 0 1.5-.67 1.5-1.5 0-2.9-3.36-5.25-7.5-5.25Z"/></svg>';function It(t,e){const n=D[e],a=Math.max(0,Math.floor((Date.now()-new Date(t).getTime())/1e3));if(a<60)return`${n.last_seen} ${n.just_now}`;const i=Math.floor(a/60);if(i<60)return`${n.last_seen} ${i} ${n.min_ago_suffix}`;const r=Math.floor(i/60),o=i%60;if(r<24)return e==="am"?o>0?`${n.last_seen} ${r} ${n.hour_unit} ${o} ደቂቃ ${n.ago}`:`${n.last_seen} ${r} ${n.hour_unit} ${n.ago}`:o>0?`${n.last_seen} ${r}${n.hour_unit} ${o}m ${n.ago}`:`${n.last_seen} ${r}${n.hour_unit} ${n.ago}`;const s=Math.floor(r/24);return e==="am"?`${n.last_seen} ${s} ${n.day_unit} ${n.ago}`:`${n.last_seen} ${s}${n.day_unit} ${n.ago}`}function le(t,e,n){const a=D[n],i=t.status==="live",r=y(t.telegram_username),o=encodeURIComponent(e),s=`https://telegram.me/${r}?text=${o}`,l=(t.payment_methods||[]).map(m=>m.slug),d=y(JSON.stringify(l)),u=(t.payment_methods||[]).map(m=>`<span class="bank">${y(m.display_name)}</span>`).join(""),h=i?`<div class="waiting-text">
         <span class="typing-dots"><span></span><span></span><span></span></span>
         ${a.truly_online}
       </div>`:`<div class="last-seen">⏱ ${t.last_seen_at?It(t.last_seen_at,n):""}</div>`,f=i?`<div class="badge live">${a.live_label}</div>`:`<div class="badge offline">${a.offline_label}</div>`,c=i?`<a href="${s}" class="deposit-btn" target="_blank" rel="noopener" data-agent-id="${t.id}" data-tg-user="${r}" data-payment-methods="${d}">
         <span>${a.deposit}</span>
         <span class="arrow">→</span>
       </a>`:`<button class="deposit-btn" data-agent-id="${t.id}" data-tg-user="${r}" data-deposit-url="${y(s)}" data-offline="true" data-payment-methods="${d}">
         <span>${a.deposit}</span>
         <span class="arrow">→</span>
       </button>`;return`
    <div class="agent-card ${i?"live":"offline"}">
      <div class="agent-top">
        <div class="agent-name-wrap">
          <div class="agent-avatar">${de}</div>
          <div>
            <div class="agent-name">${a.agent}</div>
          </div>
        </div>
        ${f}
      </div>
      ${h}
      <div class="banks">${u}</div>
      ${c}
    </div>
  `}const ze="kemerbet_device_id",De="kemerbet_pair_synced",Et=/^[A-Za-z0-9-]{16,64}$/;let ce=null,pe=null;function Me(){try{if(typeof crypto<"u"&&typeof crypto.randomUUID=="function")return crypto.randomUUID()}catch{}const t=new Uint8Array(16);try{crypto.getRandomValues(t)}catch{for(let n=0;n<t.length;n++)t[n]=Math.floor(Math.random()*256)}const e=Array.from(t,n=>n.toString(16).padStart(2,"0")).join("");return`${e.slice(0,8)}-${e.slice(8,12)}-${e.slice(12,16)}-${e.slice(16,20)}-${e.slice(20)}`}function Q(){try{const t=localStorage.getItem(ze);if(t&&Et.test(t))return t;const e=Me();return localStorage.setItem(ze,e),e}catch{return ce||(ce=Me()),ce}}async function Ce(t,e){const n=await fetch(`${t}/api/public/pair`,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({device_id:Q(),player_id:e.playerId,intent:e.intent,amount:e.amount??null,bank:e.bank?e.bank:null})});if(!n.ok)throw new Error(`HTTP ${n.status}`);const a=await n.json();return{enabled:(a==null?void 0:a.enabled)===!0,agents:Array.isArray(a==null?void 0:a.agents)?a.agents:[],partial:(a==null?void 0:a.partial)===!0}}function ge(t,e){const n=`${Q()}|${e.trim().toLowerCase()}`;try{if(localStorage.getItem(De)===n)return}catch{}pe!==n&&(pe=n,fetch(`${t}/api/public/pair/sync`,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({device_id:Q(),player_id:e.trim()})}).then(a=>a.ok?a.json():null).then(a=>{if(a&&a.ok===!0)try{localStorage.setItem(De,n)}catch{}}).catch(()=>{}).finally(()=>{pe=null}))}function Pe(t,e){if(!e||e.length===0){const a=[...t];for(let i=a.length-1;i>0;i--){const r=Math.floor(Math.random()*(i+1));[a[i],a[r]]=[a[r],a[i]]}return a}const n=a=>{const i=e.indexOf(a);return i===-1?Number.MAX_SAFE_INTEGER:i};return[...t].sort((a,i)=>n(a.id)-n(i.id))}let q=0,z={name:"",bank:"",account:""},P="",I={amount:0,playerId:""};function F(t){return $t({storageKey:t.settings.player_id_storage_key||void 0,domSelector:t.settings.player_id_dom_selector||void 0})}function St(t){return F(t)}function Y(t){return t.settings.pair_mode_enabled===!0}let J=[],ue=[],fe=0,me=0;function He(t,e,n){return e?`
      <div class="pid-note auto">${t.pid_locked_label}</div>
      <div class="pf pf-locked">${y(e)}<span class="lock">🔒</span></div>`:`
    <div class="pid-missing">
      <b>${t.pid_missing_title}</b>
      <span>${t.pid_missing_desc}</span>
      <button class="pid-retry" id="${n}">${t.pid_retry}</button>
    </div>`}let Ne=!1,je=!1;function Lt(){try{if(window.location.hash.toLowerCase()==="#withdraw")return!0;const t=new URLSearchParams(window.location.search);return t.get("withdraw")==="1"||t.get("intent")==="withdraw"}catch{return!1}}function M(t){return t.toLocaleString("en-US")}function S(t,e){var a;["Home","DepAsk","Deposit","Amount","Results"].forEach(i=>{const r=t.getElementById("screen"+i);r&&r.classList.toggle("active",i.toLowerCase()===e)});const n=e==="depask"?"screenDepAsk":"screen"+e.charAt(0).toUpperCase()+e.slice(1);(a=t.getElementById(n))==null||a.scrollIntoView({block:"nearest"})}function Tt(t,e){const n=t==null?void 0:t.trim(),a=e==null?void 0:e.trim();if(!n||!a)return"";try{const i=new URL(a);if(i.protocol!=="http:"&&i.protocol!=="https:")return""}catch{return""}return`<a class="nb-action" href="${y(a)}" target="_blank" rel="noopener noreferrer">${y(n)} →</a>`}function We(t){if(!t)return null;const e=[/youtube\.com\/watch\?v=([\w\-_]+)/i,/youtube\.com\/embed\/([\w\-_]+)/i,/youtu\.be\/([\w\-_]+)/i];for(const n of e){const a=t.match(n);if(a)return a[1]}return null}function O(t,e,n){return`
    <div class="videobox" data-video="${y(n)}">
      <div class="vplay">▶</div>
      <b>${y(t)}</b>
      ${e?`<small>${y(e)}</small>`:""}
    </div>`}const qe=new WeakMap;function ee(t,e){const n=D[C()],a=(e.notices??[]).map(i=>{var _;const r=ct(i.body),o=((_=new DOMParser().parseFromString(r.replace(/<\/(?:p|li)>|<br\s*\/?>/gi," "),"text/html").body.textContent)==null?void 0:_.replace(/\s+/g," ").trim())??"",s=Array.from(o),l=s.length>180,d=s.slice(0,180).join("")+(l?"…":""),u=i.video_url??"",f=We(u)!==null||/\.(mp4|webm|mov)(\?|#|$)/i.test(u)||/(?:iframe|player)\.mediadelivery\.net\//i.test(u)?O(n.withdraw_howto,"",u):"",c=Tt(i.button_label,i.button_url),m=l||f?`<details class="nb-details">
          <summary><span class="nb-snippet">${y(d)}</span><span class="nb-more nb-open-label">${n.notice_read_more}</span><span class="nb-more nb-close-label">${n.notice_show_less}</span></summary>
          ${r}${f}${c}
        </details>`:r+c;return`<article class="notice player-notice-board" data-notice-id="${i.id}" aria-label="${y(n.notice_board)}">
      <div class="nb-tag">${i.priority==="urgent"?"📣":"📌"} ${y(i.title||n.notice_board)}</div>
      ${m}
    </article>`}).join("");t.querySelectorAll("[data-player-notices]").forEach(i=>{if(qe.get(i)===a)return;const r=new Set(Array.from(i.querySelectorAll("details[open]")).map(o=>{var s;return(s=o.closest("[data-notice-id]"))==null?void 0:s.getAttribute("data-notice-id")}));i.innerHTML=a,i.querySelectorAll("details").forEach(o=>{var s;o.open=r.has((s=o.closest("[data-notice-id]"))==null?void 0:s.getAttribute("data-notice-id"))}),qe.set(i,a)}),V(t)}function te(t,e){let n=t.getElementById("wToast");n||(n=document.createElement("div"),n.id="wToast",n.className="wtoast",t.appendChild(n)),n.innerHTML=e,n.classList.add("show"),window.setTimeout(()=>n&&n.classList.remove("show"),4500)}function Oe(t){const{shadow:e,getData:n}=t,a=n();if(!a)return;const i=C(),r=D[i],o=a.settings.withdrawals_enabled!==!1,s=e.querySelector("#screenDeposit .backrow");if(o)s&&(s.style.display="");else{s&&(s.style.display="none");const f=e.querySelector(".screen.active");(!f||f.id==="screenHome")&&(R(t),S(e,"depask"))}o&&!Ne&&Lt()&&(Ne=!0,H(t),S(e,"amount")),je||(je=!0,window.addEventListener("hashchange",()=>{const f=t.getData();f&&f.settings.withdrawals_enabled!==!1&&window.location.hash.toLowerCase()==="#withdraw"&&(H(t),S(t.shadow,"amount"))})),ee(e,a);const l=e.getElementById("depHowtoWrap");if(l){const f=a.settings.deposit_howto_video_url||"";l.innerHTML=f?O(r.howto_dep_title,"",f):""}const d=e.getElementById("howtoWrap");if(d){const f=a.settings.deposit_howto_video_url||"",c=a.settings.withdrawal_howto_video_url||"";!o||!f&&!c?d.innerHTML="":d.innerHTML=`
        <div class="notice">
          ${f?O(r.howto_dep_title,"",f):""}
          ${c?O(r.howto_wd_title,"",c):""}
        </div>`}const u=e.getElementById("recentsWrap");if(u)if(a.settings.recents_enabled&&!Y(a)){const f=ut(a.directory??[],a.settings.recents_count??5);if(f.length===0)u.style.display="none";else{u.style.display="block";const c=f.map(_=>{const w=_.agent,k=w.online,p=k?r.recents_online:r.recents_offline,$=_.entry.intent==="withdrawal",T=$?r.intent_withdraw:r.deposit,g=k?$?"wdr":"dep":"grey";return`
              <div class="recent${k?"":" is-off"}">
                <div class="agent-avatar ${k?"live":"off"}">${de}</div>
                <div class="rc-mid">
                  <div class="rc-name">${r.agent}</div>
                  <div class="rc-sub">${p}</div>
                </div>
                <div class="rc-btns">
                  <button class="btn-s ${g}" data-recent-main data-agent-id="${w.id}" data-intent="${_.entry.intent}">${T}</button>
                  <button class="btn-s line" data-recent-contact data-agent-id="${w.id}">${r.recents_contact}</button>
                </div>
              </div>`}).join(""),m=e.getElementById("recentsGrid");m&&(m.innerHTML=c)}}else u.style.display="none";const h=e.getElementById("intentQuestion");h&&(h.textContent=r.intent_question)}function he(t){if(!I.playerId.trim()||I.amount<=0)return null;const e=t.settings.deposit_message||"Hi Kemerbet agent, I want to deposit {amount} ETB. My Player ID: {player_id}";return $e(e,{amount:I.amount,player_id:I.playerId})}function Re(t,e){return t.length===0?"":`<div class="pid-row" data-pid-input="${e}">${t.map(n=>`<span class="pid-chip"><button class="pid-use" data-pid="${y(n)}">${y(n)}</button><button class="pid-x" data-pid-del="${y(n)}">×</button></span>`).join("")}</div>`}function Ue(t,e,n){const{shadow:a}=t;a.querySelectorAll(".pid-row .pid-use").forEach(i=>i.addEventListener("click",()=>n(i.dataset.pid||""))),a.querySelectorAll(".pid-row .pid-x").forEach(i=>i.addEventListener("click",()=>{xt(i.dataset.pidDel||""),e()}))}function R(t,e={}){var k;const{shadow:n,getData:a}=t,i=a();if(!i)return;const r=C(),o=D[r],s=n.getElementById("screenDepAsk");if(!s)return;const l=Y(i),d=(i.settings.deposit_quick_amounts??[]).map(p=>`<button class="q" data-dep-quick="${p}">${M(p)}</button>`).join("");e.keepAmount||(I.amount=0);const u=F(i);l?(I.playerId=u??"",u&&ge(t.apiBase,u)):u&&(I.playerId=u);const h=u||l?[]:Be();if(!u&&!l)for(const p of Le(8)){if(h.length>=4)break;const $=(p.playerId??"").trim();$&&!h.includes($)&&h.push($)}const f=i.settings.deposit_howto_video_url||"";s.innerHTML=`
    <div class="backrow" id="depAskBack"><button class="backbtn" data-nav="home">←</button><h2>${o.intent_deposit}</h2></div>
    <div data-player-notices></div>
    ${f?O(o.howto_dep_title,"",f):""}
    <div class="payout">
      <div class="payout-title">${o.depask_title}</div>
      <div class="amt-line" style="justify-content:flex-start;padding:0 2px 7px">
        <input id="depAmtInput" type="text" inputmode="numeric" placeholder="0" value="${e.keepAmount&&I.amount>0?M(I.amount):""}" style="width:130px;background:transparent;border:0;outline:0;color:var(--text-light);font:900 26px 'Inter',sans-serif" />
        <b>ETB</b>
      </div>
      ${d?`<div class="quick" style="margin:8px 0 4px">${d}</div>`:""}
      ${l?`<div style="margin-top:8px">${He(o,u,"depPidRetry")}</div>`:`<div class="pid-note${u?" auto":""}" style="margin-top:8px">${u?o.pid_auto_label:o.pid_login_hint}</div>
      <input class="pf" id="depPidInput" type="text" autocomplete="off" placeholder="${o.player_id_ph}" value="${y(I.playerId)}" />
      ${Re(h.slice(0,4),"depPidInput")}`}
    </div>
    <button class="bigcta" id="depGo" disabled>${o.depask_see_agents}</button>
  `,ee(n,i);const c=n.getElementById("depAmtInput"),m=n.getElementById("depPidInput"),_=n.getElementById("depGo"),w=()=>{if(!c||!_)return;const p=c.value.replace(/[^0-9]/g,"");I.amount=parseInt(p||"0",10),p&&(c.value=M(I.amount)),l||(I.playerId=(m==null?void 0:m.value)??""),_.disabled=!(I.amount>0&&I.playerId.trim()!=="")};c==null||c.addEventListener("input",w),m==null||m.addEventListener("input",w),n.querySelectorAll("#screenDepAsk [data-dep-quick]").forEach(p=>p.addEventListener("click",()=>{c&&(c.value=M(parseInt(p.dataset.depQuick,10))),w()})),Ue(t,()=>R(t),p=>{m&&(m.value=p),w()}),(k=n.getElementById("depPidRetry"))==null||k.addEventListener("click",()=>R(t,{keepAmount:!0})),V(n),w(),_==null||_.addEventListener("click",()=>{if(I.amount>0&&I.playerId.trim()!==""){if(l){S(n,"deposit"),be(t,!0);return}vt(I.playerId),S(n,"deposit")}})}function be(t,e){const{shadow:n,getData:a,apiBase:i}=t,r=a();if(!r||!Y(r))return;const o=D[C()],s=n.getElementById("liveGrid");if(!s)return;const l=F(r),d=I.playerId.trim();if(!e&&!l)return;if(!d||!l||l!==d){R(t),S(n,"depask");return}e&&(J=[],ue=[],s.innerHTML=`<div class="empty-state"><h3>${o.pair_loading}</h3></div>`);const u=++fe;Ce(i,{playerId:d,intent:"deposit"}).then(h=>{if(u===fe){if(!h.enabled){t.onPairDisabled();return}J=Pe(h.agents,e?null:ue),ue=J.map(f=>f.id),Ge(t)}}).catch(()=>{var h;u===fe&&(!e&&J.length>0||(s.innerHTML=`
        <div class="empty-state">
          <div class="icon">!</div>
          <h3>${o.pair_error}</h3>
          <button class="pid-retry pair-retry" id="depPairRetry">${o.pid_retry}</button>
        </div>`,(h=n.getElementById("depPairRetry"))==null||h.addEventListener("click",()=>be(t,!0))))})}function Ge(t){const e=t.getData();if(!e)return;const n=C(),a=D[n],i=t.shadow.getElementById("liveGrid");if(!i)return;if(J.length===0){i.innerHTML=`
      <div class="empty-state">
        <div class="icon">○</div>
        <h3>${a.no_agents_title}</h3>
        <p>${a.pair_none_desc}</p>
      </div>`;return}const r=he(e)||e.settings.chat_prefilled_message||"";i.innerHTML=J.map(o=>le(o,r,n)).join("")}function Ye(t,e){const n=t.getData();if(!n||!Y(n))return;const a=t.shadow.querySelector(".screen.active");(a==null?void 0:a.id)==="screenDeposit"&&(e?be(t,!1):Ge(t))}function H(t){var Qe,et,tt;const{shadow:e,getData:n}=t,a=n();if(!a)return;const i=C(),r=D[i],o=a.settings.withdrawal_min??200,s=a.settings.withdrawal_howto_video_url??"",l=e.getElementById("screenAmount");if(!l)return;const d=a.settings.withdrawal_require_payout_details!==!1,u=(a.settings.withdrawal_quick_amounts??[]).map(x=>`<button class="q" data-wq="${x}">${M(x)}</button>`).join(""),h=a.settings.withdrawal_bank_options??[],f=['<option value="">'+r.payout_bank_ph+"</option>"].concat(h.map(x=>`<option value="${y(x)}">${y(x)}</option>`)).join(""),c=Y(a),m=F(a);c?(P=m??"",m&&ge(t.apiBase,m)):m&&(P=m);const _=d?Le(4):[],w=_.map(x=>(x.playerId??"").trim()).filter(Boolean),k=c||m||_.length>=4?[]:Be().filter(x=>!w.includes(x)).slice(0,4-_.length),p=_.length?`<div class="payout-saved" id="payoutSaved">${_.map((x,G)=>`<div class="psug" data-sug="${G}"><button class="psug-x" data-del="${G}" aria-label="Delete">✕</button><span class="psug-name">${y(x.name)}</span><span class="psug-meta">${y(x.bank)} · ${y(x.account)}${x.playerId&&!c?" · ID "+y(x.playerId):""}</span></div>`).join("")}</div>`:"",$=c?He(r,m,"wdPidRetry"):`<div class="pid-note${m?" auto":""}">${m?r.pid_auto_label:r.pid_login_hint}</div>
      <input class="pf" id="pfPlayerId" type="text" autocomplete="off" placeholder="${r.player_id_ph}" value="${y(P)}" />
      ${Re(k,"pfPlayerId")}`,T=d?`
    <div class="payout">
      <div class="payout-title">${r.payout_title}</div>
      ${$}
      <input class="pf" id="pfName" type="text" autocomplete="off" placeholder="${r.payout_name_ph}" value="${y(z.name)}" />
      <select class="pf" id="pfBank">${f}</select>
      <input class="pf" id="pfAccount" type="text" inputmode="numeric" autocomplete="off" placeholder="${r.payout_account_ph}" value="${y(z.account)}" />
      ${p}
    </div>`:c?`<div class="payout">${$}</div>`:"";l.innerHTML=`
    <div class="backrow"><button class="backbtn" data-nav="home">←</button><h2>${r.withdraw_title}</h2></div>
    <div data-player-notices></div>
    ${s?O(r.howto_wd_title,r.withdraw_howto_sub,s):""}
    ${T}
    <div class="amount-wrap">
      <label>${r.withdraw_amount_label}</label>
      <div class="amt-line">
        <input id="amtInput" type="text" inputmode="numeric" placeholder="0" />
        <b>ETB</b>
      </div>
      <div class="amt-hint" id="amtHint">${r.withdraw_min_prefix} ${M(o)} ETB</div>
    </div>
    ${u?`<div class="quick">${u}</div>`:""}
    <button class="bigcta" id="amtGo" disabled>${r.withdraw_see_agents}</button>
    <button class="ownagent" id="ownAgentBtn"><span class="ow">${r.withdraw_own_agent}<small>${r.withdraw_own_agent_desc}</small></span><span>→</span></button>
  `,ee(e,a);const g=e.getElementById("amtInput"),v=e.getElementById("amtHint"),b=e.getElementById("amtGo"),B=e.getElementById("pfPlayerId"),A=e.getElementById("pfName"),E=e.getElementById("pfBank"),L=e.getElementById("pfAccount");E&&z.bank&&(E.value=z.bank);const j=()=>P.trim()===""?!1:d?z.name.trim()!==""&&z.bank.trim()!==""&&z.account.trim()!=="":!0,U=()=>{B&&(P=B.value),z={name:(A==null?void 0:A.value)??"",bank:(E==null?void 0:E.value)??"",account:(L==null?void 0:L.value)??""}},N=()=>{if(!g||!v||!b)return;const x=g.value.replace(/[^0-9]/g,"");q=parseInt(x||"0",10),x&&(g.value=M(q));const G=q>=o;q>0&&q<o?(v.textContent=`${r.withdraw_min_error} ${M(o)} ETB`,v.classList.add("err")):(v.textContent=`${r.withdraw_min_prefix} ${M(o)} ETB`,v.classList.remove("err")),b.disabled=!(G&&j())};g==null||g.addEventListener("input",N),e.querySelectorAll("#screenAmount [data-wq]").forEach(x=>x.addEventListener("click",()=>{g&&(g.value=M(parseInt(x.dataset.wq,10))),N()})),B==null||B.addEventListener("input",()=>{U(),N()}),A==null||A.addEventListener("input",()=>{U(),N()}),L==null||L.addEventListener("input",()=>{U(),N()}),E==null||E.addEventListener("change",()=>{U();const x=wt(z.bank);x&&(A&&!A.value.trim()&&(A.value=x.name),L&&!L.value.trim()&&(L.value=x.account),U()),N()}),Ue(t,()=>H(t),x=>{B&&(B.value=x),U(),N()}),(Qe=e.getElementById("wdPidRetry"))==null||Qe.addEventListener("click",()=>H(t)),e.querySelectorAll("#screenAmount .psug").forEach(x=>{x.addEventListener("click",G=>{const jt=parseInt(x.dataset.sug,10),W=_[jt];if(!W)return;if(G.target.closest("[data-del]")){G.stopPropagation(),bt(W.bank,W.account),H(t);return}A&&(A.value=W.name),E&&(E.value=W.bank),L&&(L.value=W.account),B&&W.playerId&&!m&&(B.value=W.playerId),U(),N()})}),b==null||b.addEventListener("click",()=>{q>=o&&j()&&(d&&ht({...z,playerId:P}),Ke(t,q),S(e,"results"))}),(et=e.getElementById("ownAgentBtn"))==null||et.addEventListener("click",()=>{const x=a.settings.withdrawal_redirect_path;te(e,we(x)),Ie(x)}),(tt=e.querySelector('#screenAmount [data-nav="home"]'))==null||tt.addEventListener("click",()=>S(e,"home")),V(e),N()}function Je(t){try{if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(t);return}}catch{}try{const e=document.createElement("textarea");e.value=t,e.style.position="fixed",e.style.opacity="0",document.body.appendChild(e),e.select(),document.execCommand("copy"),document.body.removeChild(e)}catch{}}function we(t){const e=re(t);return`Opening the cashier withdrawals — pick <b>AgentEpos</b> and withdraw directly. <br><small>${y(e)}</small>`}function At(t){const e=[...t];for(let n=e.length-1;n>0;n--){const a=Math.floor(Math.random()*(n+1));[e[n],e[a]]=[e[a],e[n]]}return e}function Ke(t,e){const{getData:n}=t,a=n();if(!a)return;if(Y(a)){const h=F(a);if(!h||h!==P.trim()){H(t),S(t.shadow,"amount");return}const f=++me;ne(t,e,[],!1,"loading"),Ce(t.apiBase,{playerId:P.trim(),intent:"withdrawal",amount:e,bank:z.bank||void 0}).then(c=>{if(f!==me)return;if(!c.enabled){t.onPairDisabled();return}const m=Pe(c.agents,null);ne(t,e,m,c.partial||m.length===0)}).catch(()=>{f===me&&ne(t,e,[],!1,"error")});return}const i=h=>h.toLowerCase().replace(/[\s_-]+/g,""),r=i(z.bank),o=h=>r?(h.withdrawal_methods??[]).some(f=>i(f.display_name)===r||i(f.slug)===r):!0,s=a.agents.filter(h=>h.status==="live"&&h.accepts_withdrawals&&h.withdrawal_id&&o(h)),l=At(s.filter(h=>(h.withdrawal_max??0)>=e));let d,u=!1;l.length>0?d=l:a.settings.withdrawal_no_match_behavior==="closest"?(u=!0,d=[...s].sort((h,f)=>(f.withdrawal_max??0)-(h.withdrawal_max??0)).slice(0,3)):(u=!0,d=[]),ne(t,e,d,u)}function ne(t,e,n,a,i="ready"){var m,_;const{shadow:r,getData:o}=t,s=o();if(!s)return;const l=C(),d=D[l],u=r.getElementById("screenResults");if(!u)return;const h=n.map(w=>{const k=(w.withdrawal_max??0)>=e,p=(w.withdrawal_methods||[]).map(T=>`<span class="bank">${y(T.display_name)}</span>`).join(""),$=k?d.results_withdraw_here:d.results_withdraw_partial;return`
        <div class="agent-card live">
          <div class="agent-top">
            <div class="agent-name-wrap"><div class="agent-avatar live">${de}</div><div class="agent-name">${d.agent}</div></div>
            <span class="cap-chip">${d.results_cap_prefix} ${M(w.withdrawal_max??0)} ETB</span>
          </div>
          <div class="waiting-text"><span class="typing-dots"><span></span><span></span><span></span></span>${d.results_ready}</div>
          <button class="idchip" data-copy-id="${y(w.withdrawal_id??"")}">${d.results_id_label}: <b>${y(w.withdrawal_id??"")}</b> ⧉</button>
          <div class="banks">${p}</div>
          <button class="deposit-btn gold" data-withdraw-here data-agent-id="${w.id}"><span>${$}</span><span>→</span></button>
        </div>`}).join(""),f=i==="loading"?`<div class="empty-state"><h3>${d.pair_loading}</h3></div>`:i==="error"?`<div class="empty-state"><div class="icon">!</div><h3>${d.pair_error}</h3><button class="pid-retry pair-retry" id="resPairRetry">${d.pid_retry}</button></div>`:h,c=s.settings.withdrawal_howto_video_url||"";u.innerHTML=`
    <div class="backrow"><button class="backbtn" data-nav="amount">←</button><h2>${d.results_title}</h2></div>
    <div data-player-notices></div>
    ${c?O(d.howto_wd_title,"",c):""}
    <div class="res-head">
      <div><small>${d.results_withdrawing}</small><b>${M(e)} ETB</b></div>
      <button data-nav="amount">${d.results_change}</button>
    </div>
    <button class="ownagent" style="margin:0 0 15px" id="ownAgentBtn2"><span class="ow">${d.withdraw_own_agent}<small>${d.withdraw_own_agent_desc}</small></span><span>→</span></button>
    ${a?`<div class="nores"><h4>${d.results_none_title}</h4><p>${d.results_none_desc}</p></div>`:""}
    <div class="agent-grid" id="resList">${f}</div>
  `,ee(r,s),r.querySelectorAll('#screenResults [data-nav="amount"]').forEach(w=>w.addEventListener("click",()=>S(r,"amount"))),(m=r.getElementById("resPairRetry"))==null||m.addEventListener("click",()=>Ke(t,e)),(_=r.getElementById("ownAgentBtn2"))==null||_.addEventListener("click",()=>{const w=s.settings.withdrawal_redirect_path;te(r,we(w)),Ie(w)}),r.querySelectorAll("#screenResults .idchip").forEach(w=>{w.addEventListener("click",()=>{const k=w.dataset.copyId??"";k&&(Je(k),te(r,`${d.results_id_copied} <b>${y(k)}</b>`))})}),V(r),r.querySelectorAll("#screenResults [data-withdraw-here]").forEach(w=>{w.addEventListener("click",()=>{const k=parseInt(w.dataset.agentId,10),p=n.find(T=>T.id===k);if(!p)return;const $=(p.withdrawal_max??0)>=e;t.trackClick(k,"withdrawal",{amount:e,source:$?"list":"partial"}),p.withdrawal_id&&Je(p.withdrawal_id),te(r,`${d.results_id_copied} <b>${y(p.withdrawal_id??"")}</b> · `+we(s.settings.withdrawal_redirect_path)),ft({agent:p,amount:e,messageTemplate:s.settings.withdrawal_message_with_amount,redirectPath:s.settings.withdrawal_redirect_path,payout:z,playerId:P})})})}function Bt(t,e,n){const{shadow:a,getData:i}=t,r=i();if(!(!r||!(r.directory??[]).find(s=>s.id===e))){if(n==="withdrawal"){H(t),S(a,"amount");return}R(t),S(a,"depask")}}function zt(t,e){const n=t.getData();if(!n)return;const a=(n.directory??[]).find(i=>i.id===e);a&&(t.trackClick(e,"contact",{source:"recent"}),window.open(`https://telegram.me/${encodeURIComponent(a.telegram_username)}`,"_blank","noopener"))}const Fe=new WeakSet;function V(t){t.querySelectorAll(".videobox").forEach(e=>{Fe.has(e)||(Fe.add(e),e.addEventListener("click",()=>{const n=e.dataset.video||"";if(!n||e.querySelector("iframe, video"))return;if(/(?:iframe|player)\.mediadelivery\.net\//i.test(n)){const i=n.includes("?")?"&":"?";e.innerHTML=`<iframe src="${y(n)}${i}autoplay=true" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe>`,e.style.cursor="default";return}if(/\.(mp4|webm|mov)(\?|#|$)/i.test(n)){e.innerHTML=`<video controls autoplay playsinline style="position:absolute;inset:0;width:100%;height:100%;background:#000" src="${y(n)}"></video>`,e.style.cursor="default";return}const a=We(n);a&&(e.innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${a}?autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe>`,e.style.cursor="default")}))})}function Dt(t){const e=[...t];for(let n=e.length-1;n>0;n--){const a=Math.floor(Math.random()*(n+1));[e[n],e[a]]=[e[a],e[n]]}return e}const ye="kemerbet_first_seen_at",Mt=1440*60*1e3;function Ct(){try{const t=localStorage.getItem(ye);if(!t)return localStorage.setItem(ye,String(Date.now())),!0;const e=parseInt(t,10);return isNaN(e)?(localStorage.setItem(ye,String(Date.now())),!0):Date.now()-e<Mt}catch{return!0}}function Pt(t){if(!t)return null;const e=[/youtube\.com\/watch\?v=([\w\-_]+)/i,/youtube\.com\/embed\/([\w\-_]+)/i,/youtu\.be\/([\w\-_]+)/i];for(const n of e){const a=t.match(n);if(a)return a[1]}return null}function Ve(t,e){var k;const n=C(),a=D[n],i=e.getElementById("videoWrap");if(i){const p=t.settings.onboarding_video_url??"",$=Pt(p);$!==null&&Ct()?i.innerHTML=`
        <div class="kb-video-wrap">
          <iframe
            src="https://www.youtube.com/embed/${$}"
            frameborder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
            title="How to Deposit"
          ></iframe>
        </div>
      `:i.innerHTML=""}const r=t.agents.filter(p=>p.status==="live"),o=t.agents.filter(p=>p.status==="recently_offline").sort((p,$)=>{const T=p.last_seen_at?new Date(p.last_seen_at).getTime():0;return($.last_seen_at?new Date($.last_seen_at).getTime():0)-T}),s=r.filter(p=>p.is_pinned),l=r.filter(p=>!p.is_pinned),d=[...s,...t.settings.shuffle_live_agents&&!t.settings.server_ranked_agents?Dt(l):l],h=he(t)||((k=t.settings)==null?void 0:k.chat_prefilled_message)||"Hi Kemerbet agent, I want to deposit";if(t.settings.pair_mode_enabled){const p=e.getElementById("liveCountText");p&&(p.textContent=t.agents_available?a.agents_online_plain:a.no_agents_online);const $=e.getElementById("liveCountInline");$&&($.style.display="none");const T=e.getElementById("offlineWrap");T&&(T.style.display="none");return}const f=e.getElementById("liveCountText");f&&(f.textContent=r.length>0?`${r.length} ${a.agents_online}`:a.no_agents_online);const c=e.getElementById("liveCountInline");c&&(c.style.display="",c.textContent=`${r.length} ${a.live_count}`);const m=e.getElementById("liveGrid");m&&(r.length===0?m.innerHTML=`
        <div class="empty-state">
          <div class="icon">○</div>
          <h3>${a.no_agents_title}</h3>
          <p>${a.no_agents_desc}</p>
        </div>
      `:m.innerHTML=d.map(p=>le(p,h,n)).join(""));const _=e.getElementById("offlineWrap"),w=e.getElementById("offlineGrid");_&&w&&(o.length>0?(_.style.display="block",w.innerHTML=o.map(p=>le(p,h,n)).join("")):_.style.display="none")}function Ht(t){const e=t.dataset.api;if(e)return e;const n=document.querySelectorAll('script[src*="embed.js"]'),a=n[n.length-1];if(a!=null&&a.src)try{return new URL(a.src).origin}catch{}return window.location.origin}function Xe(){var p,$,T;const t=document.getElementById("kemerbet-agents");if(!t)return;const e=Ht(t),n=t.attachShadow({mode:"open"}),a=document.createElement("style");a.textContent=nt,n.appendChild(a);const i=C();t.setAttribute("lang",i);const r=document.createElement("div");r.innerHTML=Nt(i),n.appendChild(r),Ze(i,n,t),sessionStorage.getItem("kemerbet_visited")||(sessionStorage.setItem("kemerbet_visited","1"),fetch(`${e}/api/public/visit`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({referrer:document.referrer||null})}).catch(()=>{}));let o=null,s=null,l=null,d=null,u=null;function h(){const g=n.getElementById("refreshIndicator");g&&(g.classList.add("show"),setTimeout(()=>g.classList.remove("show"),1400))}function f(g,v){fetch(`${e}/api/public/agents/${g}/click`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({referrer:window.location.href,payment_methods:v&&v.length>0?v:null}),keepalive:!0}).catch(()=>{})}const c={shadow:n,apiBase:e,getData:()=>o,trackClick:(g,v,b)=>{ae(g,v),fetch(`${e}/api/public/agents/${g}/click`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({referrer:window.location.href,intent:v,amount:(b==null?void 0:b.amount)??null,source:(b==null?void 0:b.source)??null,payment_methods:b!=null&&b.paymentMethods&&b.paymentMethods.length>0?b.paymentMethods:null}),keepalive:!0}).catch(()=>{})},openOfflineModal:(g,v,b)=>{s=g,l=String(v),d=b,w()},onPairDisabled:()=>{m()}};async function m(){h();try{const g=await fetch(`${e}/api/public/agents?viewer_id=${encodeURIComponent(Q())}`);if(!g.ok)throw new Error(`HTTP ${g.status}`);const v=await g.json();if(o=v,Ve(v,n),Oe(c),V(n),v.settings.pair_mode_enabled){const b=St(v);b&&ge(e,b),Ye(c,!0)}}catch{console.warn("[kemerbet-agents] fetch failed, retrying in 60s")}}function _(){u=window.setTimeout(async()=>{document.hidden||await m(),document.hidden?u=null:_()},6e4)}document.addEventListener("visibilitychange",()=>{document.hidden?u!==null&&(clearTimeout(u),u=null):u===null&&(m(),_())});function w(){var g;(g=n.getElementById("offlineWarnModal"))==null||g.classList.add("show")}function k(){var g;(g=n.getElementById("offlineWarnModal"))==null||g.classList.remove("show"),s=null,l=null,d=null}(p=n.getElementById("confirmDepositBtn"))==null||p.addEventListener("click",()=>{l&&(f(l,d??void 0),ae(parseInt(l,10),"deposit")),s&&window.open(s,"_blank","noopener"),k()}),($=n.getElementById("cancelWarnBtn"))==null||$.addEventListener("click",()=>{k()}),(T=n.getElementById("offlineWarnModal"))==null||T.addEventListener("click",g=>{g.target.id==="offlineWarnModal"&&k()}),document.addEventListener("keydown",g=>{if(g.key==="Escape"){const v=n.getElementById("offlineWarnModal");v!=null&&v.classList.contains("show")&&k()}}),n.addEventListener("click",g=>{const b=g.target.closest("#liveGrid [data-agent-id], #offlineGrid [data-agent-id]");if(!b)return;const B=b.dataset.agentId,A=JSON.parse(b.dataset.paymentMethods||"[]"),E=b.dataset.tgUser||"",L=o,j=L?he(L):null;b.dataset.offline==="true"?(g.preventDefault(),s=j&&E?ie(E,j):b.dataset.depositUrl||null,l=B,d=A,w()):(j&&E&&(b.href=ie(E,j)),f(B,A),ae(parseInt(B,10),"deposit"))}),n.addEventListener("click",g=>{const v=g.target,b=v.closest("[data-intent-choice]");if(b){b.dataset.intentChoice==="withdraw"?(H(c),S(n,"amount")):(R(c),S(n,"depask"));return}if(v.closest('#screenDeposit [data-nav="home"]')){R(c),S(n,"depask");return}if(v.closest('#screenDepAsk [data-nav="home"]')){S(n,"home");return}const E=v.closest("[data-recent-main]");if(E){Bt(c,parseInt(E.dataset.agentId,10),E.dataset.intent);return}const L=v.closest("[data-recent-contact]");if(L){zt(c,parseInt(L.dataset.agentId,10));return}}),n.querySelectorAll(".lang-btn").forEach(g=>{g.addEventListener("click",()=>{var b;const v=g.dataset.lang;at(v),Ze(v,n,t),o&&(Ve(o,n),Oe(c),Ye(c,!1),(b=n.getElementById("screenAmount"))!=null&&b.classList.contains("active")&&(H(c),S(n,"amount")))})}),m(),_()}function Ze(t,e,n){const a=D[t];n.setAttribute("lang",t),e.querySelectorAll("[data-i18n]").forEach(i=>{const r=i.dataset.i18n;a[r]!==void 0&&(i.textContent=a[r])}),e.querySelectorAll(".lang-btn").forEach(i=>{const r=i;r.classList.toggle("active",r.dataset.lang===t)})}function Nt(t){const e=D[t];return`
    <div class="refresh-indicator" id="refreshIndicator">
      <div class="spinner"></div>
      <span data-i18n="updating">${e.updating}</span>
    </div>

    <div class="modal-backdrop" id="offlineWarnModal">
      <div class="modal-warn">
        <div class="icon-wrap">⚠️</div>
        <h3 data-i18n="warn_title">${e.warn_title}</h3>
        <p data-i18n="warn_desc">${e.warn_desc}</p>
        <div class="modal-actions">
          <button class="modal-btn cancel" id="cancelWarnBtn" data-i18n="cancel">${e.cancel}</button>
          <button class="modal-btn confirm" id="confirmDepositBtn" data-i18n="continue">${e.continue}</button>
        </div>
      </div>
    </div>

    <div class="agents-wrapper">
      <div class="topbar">
        <div class="lang-switcher" role="group" aria-label="Language">
          <button class="lang-btn${t==="am"?" active":""}" data-lang="am">አማ</button>
          <button class="lang-btn${t==="en"?" active":""}" data-lang="en">EN</button>
        </div>
      </div>

      <!-- ============ HOME ============ -->
      <div class="screen active" id="screenHome">
        <div class="header">
          <div class="header-logo">
            <span class="live-indicator"></span>
            <span id="liveCountText">${e.loading}</span>
          </div>
          <h1 data-i18n="title">${e.title}</h1>
          <p data-i18n="subtitle">${e.subtitle}</p>
        </div>

        <!-- player notice board (admin-managed) -->
        <div id="noticeWrap" data-player-notices></div>
        <div id="howtoWrap"></div>

        <!-- intent choice -->
        <div class="section-title"><h2 id="intentQuestion">${e.intent_question}</h2></div>
        <div class="intent">
          <button class="intent-card dep" data-intent-choice="deposit">
            <span class="ic">💰</span>
            <b>${e.intent_deposit}</b>
            <span>${e.intent_deposit_desc}</span>
          </button>
          <button class="intent-card wdr" data-intent-choice="withdraw">
            <span class="ic">🏧</span>
            <b>${e.intent_withdraw}</b>
            <span>${e.intent_withdraw_desc}</span>
          </button>
        </div>

        <!-- recents -->
        <div id="recentsWrap" style="display:none">
          <div class="section-title" style="margin-top:22px"><h2>${e.recents_title}</h2><span>${e.recents_only_you}</span></div>
          <div class="recents" id="recentsGrid"></div>
        </div>
      </div>

      <!-- ============ DEPOSIT (own screen) ============ -->
      <div class="screen" id="screenDepAsk"></div>

      <div class="screen" id="screenDeposit">
        <div class="backrow"><button class="backbtn" data-nav="home">←</button><h2>${e.intent_deposit}</h2></div>

        <div id="noticeWrapDep" data-player-notices></div>
        <div id="depHowtoWrap"></div>
        <div id="videoWrap"></div>

        <div class="section-title">
          <h2 data-i18n="live_now">${e.live_now}</h2>
          <div class="agent-count" id="liveCountInline">—</div>
        </div>

        <div class="agent-grid" id="liveGrid">
          <div class="empty-state"><h3 data-i18n="loading">${e.loading}</h3></div>
        </div>

        <div id="offlineWrap" style="display:none">
          <div class="offline-divider" data-i18n="recently_online">${e.recently_online}</div>
          <div class="agent-grid" id="offlineGrid"></div>
        </div>
      </div>

      <!-- ============ AMOUNT ============ -->
      <div class="screen" id="screenAmount"></div>

      <!-- ============ RESULTS ============ -->
      <div class="screen" id="screenResults"></div>
    </div>
  `}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",Xe):Xe()})();
