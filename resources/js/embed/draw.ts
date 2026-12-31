import { getDeviceId } from './pairing';
import type { PublicAgent, PublicAgentsResponse } from './types';

// Limited list ("Show each player only some of the agents"): the server draws a
// few agents at random from everyone who fits this deposit or withdrawal. Which
// agents this player was already shown is kept here, on their own phone, so the
// next draw brings others first. The server decides what is remembered (see
// RandomAgentDraw); this module only stores it and sends it back.

export type DrawIntent = 'deposit' | 'withdrawal';

const MEMORY_KEY = 'kemerbet_shown_agents';
const MAX_SEEN = 2000; // the most the server accepts
const MAX_LIST = 30;

interface Memory {
  seen: number[];
  last: number[];
  since: number; // when this round began, by the server's clock
}

// Used when the browser doesn't let us store anything.
let fallback: Partial<Record<DrawIntent, Memory>> = {};

const ids = (v: unknown, max: number): number[] =>
  Array.isArray(v) ? v.filter((id): id is number => Number.isInteger(id) && id > 0).slice(-max) : [];

const clean = (m: Partial<Memory> | undefined): Memory => ({
  seen: ids(m?.seen, MAX_SEEN),
  last: ids(m?.last, MAX_LIST),
  since: Number.isInteger(m?.since) ? (m!.since as number) : 0,
});

function readAll(): Partial<Record<DrawIntent, Memory>> {
  try {
    const raw = localStorage.getItem(MEMORY_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed && typeof parsed === 'object' ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function read(intent: DrawIntent): Memory {
  const m = readAll()[intent];
  return clean(m);
}

function write(intent: DrawIntent, memory: Partial<Memory> | undefined): void {
  if (!memory) return;
  fallback = { ...readAll(), [intent]: clean(memory) };
  try {
    localStorage.setItem(MEMORY_KEY, JSON.stringify(fallback));
  } catch {
    /* storage blocked: remembered until the page closes */
  }
}

/** True when the server draws this player's list. */
export function isRandomList(data: PublicAgentsResponse): boolean {
  return data.settings.normal_list_limit_enabled === true && data.settings.pair_mode_enabled !== true;
}

export interface DrawResult {
  enabled: boolean;
  agents: PublicAgent[];
  partial: boolean;
}

/**
 * Ask for a list. `keep` holds the agents already on screen: they stay, in the
 * same order, while they are still online; free places are filled at the end.
 */
export async function fetchDraw(
  apiBase: string,
  req: { intent: DrawIntent; amount?: number; bank?: string; keep?: number[] },
): Promise<DrawResult> {
  const res = await fetch(`${apiBase}/api/public/draw`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      device_id: getDeviceId(),
      intent: req.intent,
      amount: req.amount ?? null,
      bank: req.bank ? req.bank : null,
      keep: (req.keep ?? []).slice(0, MAX_LIST),
      ...read(req.intent),
    }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (typeof data?.enabled !== 'boolean' || !Array.isArray(data.agents)) throw new Error('Unexpected answer');
  write(req.intent, data.memory);
  return { enabled: data.enabled, agents: data.agents as PublicAgent[], partial: data.partial === true };
}
