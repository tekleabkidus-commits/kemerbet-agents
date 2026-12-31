# Project State — Kemerbet Agents

**Last updated:** 2026-12-31

## Random list of agents (2026-12-31, on branch `claude/random-ten`, not live)

Kidus asked for a plain random list for now: only agents who fit are in the draw, everyone who fits has the same chance, 10 are listed in random order, and a player doesn't keep getting the same ones. Scores and limits per agent are not built; Kidus has an idea to discuss first.

- Works when Settings > Agent list > "Show each player only some of the agents" is on. "Agents per player" sets the number (10). With it off, players see every online agent, as before.
- `POST /api/public/draw` (`RandomAgentDraw`) draws from the shared cached list at every opening. Deposit: online with a deposit bank (the page doesn't ask for a bank). Withdrawal: online, pays to the player's bank, and `withdrawal_max` covers the amount. Before, a withdrawal only searched the player's own short list.
- **No repeats:** the phone keeps who it was shown (`kemerbet_shown_agents`, deposit and withdrawal apart) and sends it with the next draw. Agents not shown yet come first. A round ends when everyone who fits had a turn, or after 24 hours, and the next list never repeats the last one while enough others fit. Without the 24 hours, agents who are rarely online got up to 1.7 times their even share in a test.
- The 30-second refresh keeps the cards in place, and fills the place of an agent who went offline at the end of the list.
- Ranks and pins have no effect on this list. `RandomAgentDraw::PINNED_PLACES = 2` gives pinned agents two places at the top again.
- `GET /api/public/agents` still sends its own short list (old picking rules), for widgets saved on phones before this and as a fallback when a draw fails. Pair mode, the full list and the history of 5 are unchanged.

**Tests:** `tests/Feature/Public/RandomListTest.php`, `resources/js/embed/__tests__/random-list.test.ts`.

## Previous agents with a limited list (2026-12-31, on branch `claude/previous-agents`, not live)

With the "limit how many agents a player sees" setting on, a player's previous agent disappeared unless it was one of the agents picked for them (since 2026-10-27).

- The page now sends the ids its phone remembers (`&recent=12,7`), and the server adds those agents, online or offline, to `directory`. It returns the last 5 contacted at most (`recents_count`, now capped at 5 on the server, in the page and in the settings API, whatever is saved), never disabled or deleted ones, and ignores anything malformed.
- Only deposits and withdrawals change the history. The Contact button used to overwrite the agent's saved intent and move them to the front.
- Which agents are picked for a player, the full list and pair mode are unchanged. Older saved widgets send no ids and get what they got before.

**Tests:** `tests/Feature/Public/PreviousAgentsTest.php`, "previous agents" in `player-pages.test.ts`.

## Faster agent list on the player page (2026-12-31, on branch `claude/faster-agent-list`, not live)

Kidus asked that players see an agent go online or offline sooner. It took up to 2 minutes: the page asked once a minute, and the shared list could itself be a minute old.

- The shared list is dropped as soon as an agent changes (`Agent::booted()`, after the transaction commits), and it ends by itself when the first online agent's time runs out. A list built while an agent was changing is not kept.
- The player page asks every 30 seconds (`POLL_MS` in `resources/js/embed/main.ts`).
- The request limit is now 60 a minute per viewer and 240 per address. It was 30 per address, which players on the same phone network shared.
- Code that changes agents without the model (`Agent::where()->update()`, bank `sync()`) must call `PublicAgentsCache::forget()` itself.

**Tests:** `tests/Feature/Public/FasterAgentListTest.php`, "background refresh" in `player-pages.test.ts`.

## Smaller cache for the player page (2026-12-31, merged to main)

Since 2026-10-27 the shared `public_agents` cache held every online agent as a full model with all its payment methods, and it was read on every player page load. In December that moved about 31 TB and kept the cache on the 50 GB size.

- `App\Services\PublicAgentsCache` now owns that cache (key `public_agents:v3`, 60 seconds at most, compressed). It holds plain arrays only. **Never put models in it.** Clear it with `PublicAgentsCache::forget()`.
- What players receive is unchanged: same agents, order, limits, pins and ranks.

**Tests:** `tests/Feature/Public/NormalListLimitTest.php`.

## Shorter player pages (2026-12-27, merged to main)

Players had to scroll past the yellow top to reach the bank details and the button. Kidus approved a shorter top; `docs/mockups/player-pages.html` is updated to match.

- The sentence "I want to deposit / withdraw" is gone from every page: the page name sits beside the back arrow, and only the amount and "ብር / ETB" remain. The ready amounts are smaller. Home is unchanged, except that the "N agents online" line was removed afterwards at Kidus's request (the agent list still shows it).
- Withdraw: details are in two columns, "My own agent" is under the main button. The button ends about 640px from the top (it was above 1,000px).
- Notices on the two form pages are one line under the button; a tap opens the full text. Other pages show them in full.
- **Saved bank accounts are kept.** They live on the player's phone (`kemerbet_payout_accounts`, unchanged) and are now shown above the form. Never rename that key or change its shape without a migration.

## Player pages redesign (2026-12-27, merged to main)

Kidus chose option 5 ("Sentence") and asked for it on the real player pages. The mockup is `docs/mockups/player-pages.html`; it replaces `docs/mockups/public-agents-block.html` and the older public-page design locks in `CLAUDE.md` (dark navy, green and gold, breathing cards, badges).

- **Amount:** typed inside the sentence "I want to deposit [amount] ETB", in a white box with a blinking cursor and a pencil, with the ready amounts below it. "Change" on the next page keeps the amount.
- **Videos:** Home shows only the withdrawal video, as a big card. Every other page starts with a thin strip: the deposit video on deposit pages, the withdrawal video on withdrawal pages. No video link, no box. The admin's "video for new players" appears on the deposit list only when there is no deposit video.
- **Notices** stay on every page, now below the video.
- **Unchanged:** the API, click tracking, Telegram messages, agent order, pair rule, withdrawal deep link, and the agent page.
- **Fixed on the way:** the minute refresh no longer stops a playing video; the language switch now also changes the open page and keeps what was typed; a tap before the first load no longer opens an empty page; the Player ID is always asked for on the withdrawal page (it was required but not shown when bank details are optional).

**Code:** `resources/js/embed/ui.ts` (new: icons, yellow top, amount box, videos), `styles.ts`, `flow.ts`, `main.ts`, `render.ts`, `card.ts`, `i18n.ts`; built file `resources/embed-dist/embed.js`.
**Tests:** `resources/js/embed/__tests__/player-pages.test.ts` (new, runs the whole widget), `notices.test.ts`.
**Fonts:** Ubuntu if the betting site loads it, otherwise the phone's own font. The KEMER logo is a drawn stand-in until the real logo file is provided.

## Correct online time (2026-12-27, merged to main)

`SessionMinutesCalculator` now replays an agent's events as one timeline, so no minute is counted twice and future minutes are never counted. Going online while already live is logged as `extended`, not as a new session. Admin disable, token regeneration and deletion end the session. Past `daily_stats` rows still hold the old values and have not been recalculated.

## Back office redesign (2026-12-27, merged to main)

Only the back office changed. The agent page and the player pages look the same as before.

- One look in the Kemer colors (green menu, navy cards, yellow main buttons), with a bottom menu on phones. The light/dark switch is gone.
- Five pages: **Home** (today's numbers, is the work shared fairly, needs attention), **Agents**, **Reports** (Agents, Players, Withdrawals, Activity), **Notices**, **Settings** (Deposits, Withdrawals, Agent list, Payment methods, Website, Password). Old links redirect to the matching tab.
- Removed from the screens: disabled Export CSV buttons, "coming later" placeholders, pin report, second leaderboard, all-time records, funnel, repeat clickers, agent and hour filters on reports, and three settings nothing reads (`agent_hide_after_hours`, `public_refresh_interval_seconds`, `warn_on_offline_click`). Their API keys and endpoints still exist.
- Fixed: the bank and amount boxes in Settings no longer swallow commas and new lines.

Counting fixes:

- Withdrawal clicks were counted as deposits. `ClickEvent::deposits()` now defines a deposit click everywhere.
- Withdrawal reports used UTC days (3 hours off); they now use Ethiopian days.
- The widget's `partial` click source was rejected, so requests above every agent's limit were never recorded. It is now accepted.

Still open: `getTodayMetrics` on the agent page uses UTC bounds, past `daily_stats` rows are not recalculated, and the fair-turns idea is not built. New designs for the player pages are mockups only until Kidus picks one.

## Inline player notices and agent display choice (2026-12-21)

Player notices now appear as compact boards above the existing how-to video on the direct deposit questionnaire, deposit agent list, withdrawal form, and withdrawal results. The existing home board remains. Long messages expand inline; player notices never open a notice popup. Polling refreshes only the notice containers, preserving entered amounts, account details, focus, and expanded notices. English and Amharic labels follow the existing language selector.

The notice editor adds **Agent display: Notice board / Popup** for the Agent and Both audiences. This choice affects agents only; Player and Both audiences always show an inline board to players. New notices default to a board. The additive `agent_display_mode` migration preserves existing agent notices as popups, and editing a notice without changing its mode preserves its saved choice and popup settings.

Agent boards reuse the existing notice-card styling above the status controls, with manual navigation and inline expansion. Popup notices retain their existing design and dismissal behavior. The header notice icon opens only popup notices, and switching an open popup to a board releases its scroll lock.

All style additions are scoped to notices or their editor preview. The surrounding forms, agent cards, status controls, payment flow, and withdrawal navigation are unchanged. The committed embed bundle is rebuilt from the updated source.

Validation: all 83 frontend tests pass across 13 files (`npm test -- --maxWorkers=1 --testTimeout=30000`; the longer test timeout accommodates this execution environment). The 27 focused admin/agent notice tests pass with 180 assertions on an isolated PostgreSQL 17 database. The production build, PHP syntax checks, and scoped Pint checks pass. TypeScript checking still reports the same five pre-existing errors reproduced on unmodified `35650f6`; this update does not expand scope to those unrelated errors.

## Agent dashboard cards (2026-12-02)

The agent secret page (`/a/{token}`) uses the approved Option 2 dashboard-card layout: welcome header, status hero (countdown, ends-at, session progress), segmented duration picker, today's online time and taps, recent activity, withdrawal settings, alerts, and contact admin. Stats and activity read the existing state payload (`metrics` from `click_events` / `status_events`, `recent_activity` from `status_events`). Extend still replaces the remaining time with the picked duration; the button says "Reset to N min" for that reason. The 11 PM EAT duration rules still come from `available_durations`.

Notices open as `AgentNoticePopup` instead of an inline board. The megaphone sits in the dashboard header `.o2-right`, next to the push-permission bell.

Today's tap count no longer drops clicks that arrive while the agent is live. `SessionMinutesCalculator` was calling `utc()` on the caller's "now" carbon.

## Notice popup (2026-12-02)

The agent secret page opens a gold popup when a notice is new or edited. Dismissal is stored in localStorage (notice id plus `updated_at`). A per-notice "Don't show again" checkbox hides that notice permanently. The header megaphone reopens the popup. Bodies may be sanitized HTML. Each notice stores popup width, height, corner radius, overlay, and whether the checkbox is offered.

**Current phase:** Phase H — Admin Polish & Security (in progress)
**Build progress:** Phase A–G functionally complete. Phase H near-complete — H1, H2, H3, EV1-3, Wave 2 shipped.

---

## Phase progress

| Phase | Scope | Status |
|-------|-------|--------|
| A | Foundation: repo, migrations, models, admin auth, seeds | Complete |
| B | Admin agent CRUD + payment methods + settings | Complete |
| C | Agent secret page (Blade) | Complete |
| D | Public API + HTML block | Complete |
| E | Notifications (service worker) | Complete |
| F | Analytics (rollups, charts, leaderboard) | Complete (F7 smoke test checklist written, manual walkthrough not yet performed) |
| G | Polish & Deploy | Complete (G1, G2, G2.5, G3 shipped; smoke test + deploy prep remaining) |
| H | Admin Polish & Security | In progress — H1, H2, H3, EV1-3, Wave 2 shipped |

---

## Phase H — Admin Polish & Security (in progress)

### Shipped tonight (2026-05-01)

- **H1 (6b18c6f)** — Admin password change feature in Settings > Security tab. POST /api/admin/auth/change-password endpoint with current-password verification, min-8-char rule, can't-reuse-current-password rule. Frontend form with success/error states, 6 backend + 2 frontend tests.

- **H2 (39590d9)** — Branded 404 page replacing Laravel's default. Dark navy theme, gold "K" letter mark, "Wrong page" headline, two action buttons (Go to Kemerbet → kemerbet.com, Contact Support → @KemerbetSupport on Telegram). Mobile-responsive, fully inline CSS. 3 backend tests covering HTML route, JSON API route, and admin SPA fallback.

- **H3 (df4658d)** — Login rate limit widened from 5 attempts per 1 minute to 5 attempts per 15 minutes per IP. One-line change in AppServiceProvider; existing throttle infrastructure already wired. 3 new tests verifying boundary, Retry-After header, and rate limit applies even with valid credentials. AuthTest description string updated to match new window.

- **EV1 (1020caa)** — Backend onboarding_video_url setting. Validation accepts YouTube URL formats (youtube.com/watch, youtu.be, youtube.com/embed) and empty string. Exposed via existing /api/public/agents endpoint. Seeded with empty default. 6 backend tests.

- **EV2 (e73bbb3)** — Settings General tab UI panel for editing the video URL. Inline regex validation feedback (green/red/neutral). Auto-wired to existing dirty detection and diff-only PATCH save flow. 2 frontend tests.

- **EV3 (7489774)** — Embed widget integration. localStorage-based 24h visibility (kemerbet_first_seen_at key), YouTube URL parser handles 3 supported formats, conditional iframe injection in #videoWrap above agent list. Verified end-to-end in browser. Skipped tests (no embed test infrastructure exists).

- **Wave 2 honesty pass (249ee43)** — Removed deceptive alert("coming soon") patterns from Dashboard + Analytics pages. Export CSV buttons now disabled with tooltip; "Custom" date range and "Conversion Rate" sort options removed entirely. Matches G2.3 honesty pattern applied to Settings.

### Remaining for Phase H

- **Force logout other devices on password change** — Requires AuthenticateSession middleware setup. Deferred from H1 due to cascading risk.

- **Audit log infrastructure** — admin_audit_log table for password changes, settings changes, login events. Deferred from H1.

- **2FA for admin login** — TOTP setup, backup codes. Major scope. Phase H2 (sub-phase).

- **Public Page settings tab** — Currently shows "Available in Phase H" placeholder. Customize public agent listing branding (if a public listing exists in scope).

- **Account settings tab** — Currently shows "Available in Phase H" placeholder. Admin profile (name/email/notifications).

- **Frontend 429 handling** — LoginPage should detect rate limit response and show formatted "try again in X minutes" message using Retry-After header.

---

## Phase G status (complete)

### Shipped

- **G1 — Payment Methods CRUD** (commit 5c72617): Replaces 3-line stub. Backend: 4 endpoints (create, update, delete with 422 protection if linked to agents, reorder). Frontend: 501-line page with table, add/edit modal, optimistic toggle and reorder. 10 backend + 4 frontend tests.
- **G2 — Settings Page** (commit ec742ac): Replaces 3-line stub. Backend: GET + PATCH with validation. Frontend: 410-line page with 4 panels (Telegram prefill, Agent Behavior, Notifications read-only, Danger Zone placeholder). Dirty detection, diff-only PATCH. 10 backend + 4 frontend tests.
- **G2.5 — Install Embed Panel** (commit 31b8609): Build pipeline fix (embed + admin builds). New "Install Embed" panel in Settings with copy-paste snippet. embed_base_url added to settings API response. 1 backend + 2 frontend tests.
- **G3 — Activity Timeline** (commit 2b2ecb1): Replaced table layout with vertical timeline matching mockup. Day-grouped events, colored dots, metadata display. 3 frontend tests. No backend changes.

### Remaining

- **F+G final smoke test execution** — Checklist exists at docs/F-AND-G-FINAL-SMOKE-TEST.md. Manual run with seeded data has not been performed. This is the equivalent of F7 + G smoke test combined. ESTIMATED: 30-45 min.
- **Real-device smoke test for Phase E notifications** — Deferred from end of Phase E. See docs/staging-deployment-checklist.md for the validation plan.
- **Real-device E2E for embed widget** — Test on actual mobile + desktop browsers, not just dev environment.
- **Bundle size optimization** — Admin chunk grew to 151KB gzipped after Recharts (F5C). Consider code-splitting AnalyticsPage via React.lazy so other admin pages stay light.
- **Production deployment preparation** — environment config, secrets management, deployment runbook, CI/CD setup.

---

## Previously recorded Phase H test counts

- Backend: 309 (1006 assertions)
- Frontend: 30 across 6 test files
  - DashboardPage.test.tsx (5 tests, Phase F)
  - AnalyticsPage.test.tsx (7 tests, Phase F)
  - PaymentMethodsPage.test.tsx (4 tests, G1)
  - SettingsPage.test.tsx (11 tests, G2 + G2.5 + H1 + EV2)
  - ActivityPage.test.tsx (3 tests, G3)
  - NotFoundPage.test.tsx (1 test, H2)
- **Total: 339 tests**

---

## Phase F summary (completed 2026-04-30)

### Backend (8 commits)
F0 visit tracking, F0.5 payment methods at click time, SessionMinutesCalculator refactor, F1A DailyStatsService, F1B rollup command, F2 StatsService with 5min cache, F3 admin API endpoints (overview/timeline/leaderboard/agentDetail), F5-PRE-1 heatmap endpoint, F5-PRE-2 payment methods breakdown endpoint.

Mid-session bug fix: parseRange returned 7-day range when range=today was passed. Silent — affected all stats endpoints. Fixed with regression test.

### Frontend (10 commits)
- F4-MOCKUP: HTML mockup for dashboard locked from architect-provided design system (7 mockups total).
- F4A: Dashboard visual port — CSS + structure with hardcoded data.
- F4B: Dashboard real data wiring + 30s polling with visibility-change pause.
- F4C: Frontend test infrastructure (vitest + @testing-library + jsdom) + 5 dashboard tests.
- F5A: Analytics visual port — all 5 sections with hardcoded sample data.
- F5B: Analytics real data wiring + date range state.
- F5D-PRE: is_live boolean added to leaderboard response.
- F5D: Leaderboard wired to real data with sort dropdown.
- F5C: Replaced static SVG trends chart with Recharts dual-Y-axis AreaChart.
- F5E: 7 frontend tests for AnalyticsPage.
- F6: Per-agent stats grid in EditAgentModal (last 30 days).
- F7: Smoke test checklist documented (manual execution rolled into Phase G smoke test).

### Architectural decisions locked in Phase F
- Architect-provided mockup wins over earlier revision suggestions
- Frontend test infrastructure: vitest + @testing-library/react + jsdom
- StatCard exported from DashboardPage for AnalyticsPage reuse
- Recharts dual Y-axis trends chart (overrides mockup's single axis for production resilience)
- Recharts ResponsiveContainer requires test mocking (jsdom returns 0 width)
- Bundle size +105KB gzipped accepted; code-split deferred to Phase G optimization
- F6 modal-embedded stats grid (no dedicated agent edit page exists)
- parseRange today bug fix with regression test

---

## Resume next session

**Next action:** No specific next feature scoped. Phase H mostly complete.

Open work that could be picked up:
- Force logout other devices on password change (deferred from H1, requires AuthenticateSession middleware)
- Audit log infrastructure (admin_audit_log table for password changes, settings changes, login events)
- 2FA for admin login (TOTP setup, backup codes — major scope)
- Public Page settings tab (currently placeholder, scope unclear)
- Account settings tab (currently placeholder, admin profile)
- Frontend 429 handling on LoginPage (read Retry-After, format wait time)
- Embed test infrastructure (set up vitest scaffold for the embed widget)
- F+G manual smoke test execution (checklist exists at docs/F-AND-G-FINAL-SMOKE-TEST.md, untested)
- Bundle size optimization (code-split AnalyticsPage)
- Production deployment prep
- Hosting decision (Forge+DO recommended; Laravel Cloud also viable)
- Real-device validation (Phase E notifications + embed widget on actual mobile/desktop)

---

## Pair rule — each player only sees their own agents (2026-09-26)

Admin switch: Settings → General → **Player Agent Pairing** (`pair_mode_enabled`, ships **off**; `pair_size`, default 2).

**Rules (agreed with Kidus):**
- A player = device id (random, localStorage `kemerbet_device_id`) + Player ID auto-detected from the login. Every agent a player is given is remembered under BOTH (`player_agent_assignments`, subject_type `device` / `player`) and the two memories are merged on every request.
  - New account on the same device → same agents. Same account on another device → same agents. Login detected → device agents copied to the Player ID (`POST /api/public/pair/sync`). Clashes merge (nothing lost).
- `POST /api/public/pair` picks the agents: previous agents who can serve the request first (most recently shown on the deposit list, then most recently shown anywhere), and only then random never-given agents to fill the pair. New agents join the memory.
- Withdrawals use the same memory: the deposit agents first if they are online, accept withdrawals, cover the amount and pay to the chosen bank; otherwise topped up with new agents who can. Nobody covers the amount → `withdrawal_no_match_behavior` (closest / empty), previous agents first.
- While on: no full list / directory / count in `GET /api/public/agents`, no offline agents, no recents, pins ignored. Player ID can't be typed or edited — not detected = "Player ID not detected" + Try again, cannot continue.
- Agent numbers are never shown to players (both modes): cards read "Agent" with a person icon.

**Code:** `app/Services/AgentPairingService.php`, `PublicAgentsController@pair/@pairSync`, `resources/js/embed/pairing.ts`, `card.ts`, pair sections in `flow.ts`.
**Tests:** `tests/Feature/Public/AgentPairingTest.php`, `tests/Feature/Admin/PairSettingsTest.php`, `resources/js/embed/__tests__/pairing.test.ts`, `resources/js/admin/__tests__/PairSettings.test.tsx`.
**Side fix:** withdraw buttons (and recents buttons) no longer also record a phantom *deposit* click (`main.ts` click delegation scoped to the deposit grids).

**Follow-up (2026-09-26 evening):**
- *Incident:* a few players saw "no agents" after the questionnaire. Their phones still had the pre-pair-rule widget cached; with the pair rule on the public list is empty. Fix: in pair mode `GET /api/public/agents` now sends old widgets a small numberless sample of online agents (`pair_size`, stable per IP + browser per hour; `pair_pool` is cached server-side only). Current widgets ignore it.
- *Widget delivery:* `/embed/embed.js` is no longer a static file (static files could be cached for hours). The bundle is built to `resources/embed-dist/embed.js` and served by `EmbedScriptController` (route registered outside the web group in `bootstrap/app.php`: no session/cookies) with `Cache-Control: public, max-age=300, s-maxage=300` + ETag/304. New widget versions reach phones within ~5 minutes.
- *Pair reset:* Settings → General → Player Agent Pairing → "Reset pairs automatically" (`pair_reset_enabled`, ships off) + "Reset every N hours" (`pair_reset_hours`, 1–720, default 72). Counted per player from when the current pairing started; on the next visit after it expires the device + player memory is forgotten and a fresh random pair is chosen, agents from the old pairing only if not enough others are online.

---

## Key file locations

- Public docs: `docs/PROJECT_STATE.md` (this file), `docs/SPECIFICATION.md`, `docs/F-AND-G-FINAL-SMOKE-TEST.md`, `docs/staging-deployment-checklist.md`
- Design mockups: `docs/design-mockups/admin-*.html` (7 locked mockups)
- Working agreement: `CLAUDE.md`
