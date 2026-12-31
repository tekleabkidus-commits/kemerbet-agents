import { useState } from 'react';
import { ToggleRow } from '@/components/Toggle';
import { AmountsField, LinesField, NumberField, Panel, TextField, VideoField, type TabProps } from './fields';

export function DepositsTab({ form, update }: TabProps) {
    return (
        <Panel title="Deposits">
            <AmountsField
                label="Quick amounts (ETB)"
                help="The amount buttons players see. Put a comma between amounts."
                value={form.deposit_quick_amounts}
                onChange={(v) => update('deposit_quick_amounts', v)}
            />
            <TextField
                label="Message sent to the agent"
                help="{amount} and {player_id} are filled in for the player."
                rows={3}
                maxLength={600}
                value={form.deposit_message}
                onChange={(v) => update('deposit_message', v)}
            />
            <TextField
                label="Short message, when the amount is not known"
                help={`${form.prefill_message.length} of 200 letters`}
                rows={2}
                maxLength={200}
                value={form.prefill_message}
                onChange={(v) => update('prefill_message', v)}
            />
            <VideoField label="How to deposit video" value={form.deposit_howto_video_url} onChange={(v) => update('deposit_howto_video_url', v)} />
        </Panel>
    );
}

export function WithdrawalsTab({ form, update }: TabProps) {
    return (
        <>
            <Panel title="Withdrawals">
                <ToggleRow title="Players can withdraw through agents" value={form.withdrawals_enabled} onChange={(v) => update('withdrawals_enabled', v)} />
                <ToggleRow
                    title="Ask for name, bank and account first"
                    desc="The player fills these in before seeing agents."
                    value={form.withdrawal_require_payout_details}
                    onChange={(v) => update('withdrawal_require_payout_details', v)}
                />
                <ToggleRow
                    title="Show the closest agents when the amount is too big"
                    desc="If off, the player is told no agent is available."
                    value={form.withdrawal_no_match_behavior === 'closest'}
                    onChange={(v) => update('withdrawal_no_match_behavior', v ? 'closest' : 'empty')}
                />
            </Panel>
            <Panel title="Amounts">
                <NumberField label="Smallest withdrawal (ETB)" min={1} value={form.withdrawal_min} onChange={(v) => update('withdrawal_min', v)} />
                <NumberField label="Highest limit an agent can choose (ETB)" min={1} value={form.withdrawal_max_default} onChange={(v) => update('withdrawal_max_default', v)} />
                <AmountsField
                    label="Quick amounts (ETB)"
                    help="Put a comma between amounts."
                    value={form.withdrawal_quick_amounts}
                    onChange={(v) => update('withdrawal_quick_amounts', v)}
                />
            </Panel>
            <Panel title="Banks and message">
                <LinesField
                    label="Banks players can choose"
                    help="One bank per line. Each agent's own banks are set on the Agents page."
                    value={form.withdrawal_bank_options}
                    onChange={(v) => update('withdrawal_bank_options', v)}
                />
                <TextField
                    label="Message sent to the agent"
                    help="{amount}, {withdrawal_id}, {name}, {bank} and {account} are filled in for the player."
                    rows={5}
                    maxLength={600}
                    value={form.withdrawal_message_with_amount}
                    onChange={(v) => update('withdrawal_message_with_amount', v)}
                />
                <TextField
                    label="Withdrawal page on the site"
                    help="The part after the site address."
                    maxLength={300}
                    placeholder="/sport/popup/withdrawal"
                    value={form.withdrawal_redirect_path}
                    onChange={(v) => update('withdrawal_redirect_path', v)}
                />
                <VideoField label="How to withdraw video" value={form.withdrawal_howto_video_url} onChange={(v) => update('withdrawal_howto_video_url', v)} />
            </Panel>
        </>
    );
}

export function AgentListTab({ form, update }: TabProps) {
    const noPlayerId = !form.player_id_storage_key && !form.player_id_dom_selector;
    return (
        <>
            <Panel title="Agents that players see">
                <ToggleRow
                    title="Mix the order of online agents"
                    desc="Keep this on, so the same agents are not always first."
                    value={form.shuffle_live_agents}
                    onChange={(v) => update('shuffle_live_agents', v)}
                />
                <ToggleRow
                    title="Also show agents who just went offline"
                    desc="They appear below the online agents."
                    value={form.show_offline_agents}
                    onChange={(v) => update('show_offline_agents', v)}
                />
                <ToggleRow
                    title="Show each player only some of the agents"
                    desc="A new random list each time a player opens it, only with agents who can serve them. Ranks and pins don't change who is picked."
                    value={form.normal_list_limit_enabled}
                    onChange={(v) => update('normal_list_limit_enabled', v)}
                />
                {form.normal_list_limit_enabled && (
                    <NumberField label="Agents per player" help="From 1 to 30." min={1} max={30} value={form.normal_list_limit} onChange={(v) => update('normal_list_limit', v)} />
                )}
            </Panel>
            <Panel title="Fixed agents per player">
                <ToggleRow
                    title="Each player keeps the same agents"
                    desc="Players only see their own agents, chosen at random the first time. The full list is hidden."
                    value={form.pair_mode_enabled}
                    onChange={(v) => update('pair_mode_enabled', v)}
                />
                {form.pair_mode_enabled && (
                    <>
                        {noPlayerId && (
                            <div className="note" role="alert">
                                Player ID is not set up under Website. Players will see &ldquo;Player ID not detected&rdquo; and cannot continue,
                                unless the site itself provides the ID.
                            </div>
                        )}
                        <NumberField label="Agents for each player" help="From 1 to 5." min={1} max={5} value={form.pair_size} onChange={(v) => update('pair_size', v)} />
                        <ToggleRow
                            title="Change the agents after some time"
                            value={form.pair_reset_enabled}
                            onChange={(v) => update('pair_reset_enabled', v)}
                        />
                        {form.pair_reset_enabled && (
                            <NumberField label="Change after (hours)" help="72 hours is 3 days." min={1} max={720} value={form.pair_reset_hours} onChange={(v) => update('pair_reset_hours', v)} />
                        )}
                    </>
                )}
            </Panel>
        </>
    );
}

export function WebsiteTab({ form, update, baseUrl }: TabProps & { baseUrl: string }) {
    const [copied, setCopied] = useState(false);
    const snippet = `<div id="kemerbet-agents"></div>\n<script src="${baseUrl}/embed/embed.js"></script>`;

    async function copy() {
        try {
            await navigator.clipboard.writeText(snippet);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Clipboard not allowed: the code can still be selected by hand.
        }
    }

    return (
        <>
            <Panel title="Code for the site">
                <div>
                    <p className="form-help">Paste this where the agents should appear.</p>
                    <div className="code-box">{snippet}</div>
                    <div className="row-actions">
                        <button type="button" className="btn btn-secondary" onClick={copy}>{copied ? 'Copied' : 'Copy code'}</button>
                        <a className="btn btn-ghost" href="/embed-test.html" target="_blank" rel="noopener noreferrer">See it live</a>
                    </div>
                </div>
            </Panel>
            <Panel title="Welcome video">
                <VideoField label="Video for new players" value={form.onboarding_video_url} onChange={(v) => update('onboarding_video_url', v)} />
            </Panel>
            <Panel title="Finding the player ID">
                <p className="form-help">For your developer. Fill in one of these and players do not have to type their ID.</p>
                <TextField label="Storage key" maxLength={120} placeholder="player.id" value={form.player_id_storage_key} onChange={(v) => update('player_id_storage_key', v)} />
                <TextField label="Page element (CSS selector)" maxLength={300} placeholder=".user-panel .player-id" value={form.player_id_dom_selector} onChange={(v) => update('player_id_dom_selector', v)} />
            </Panel>
        </>
    );
}
