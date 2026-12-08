// Reads prompts/clearance-rules.md: one rule line per level, plus one for each
// mode without levels (Explain, Chat).
import { MODES } from '../shared/clearance.ts';

export interface ClearanceRules {
  levels: Record<number, string>;
  /** The rule for each mode that has no levels, keyed by mode id. */
  modes: Record<string, string>;
}

export function parseClearanceRules(markdown: string): ClearanceRules {
  const levels: Record<number, string> = {};
  const modes: Record<string, string> = {};
  for (const line of markdown.split('\n')) {
    const match = line.match(/^([1-5]|[a-z]+):\s*(.+)$/);
    if (!match) continue;
    if (/^[1-5]$/.test(match[1])) levels[Number(match[1])] = match[2].trim();
    else modes[match[1]] = match[2].trim();
  }
  for (let level = 1; level <= 5; level++) {
    if (!levels[level]) throw new Error(`prompts/clearance-rules.md has no rule for level ${level}`);
  }
  for (const mode of MODES) {
    if (!mode.hasLevels && !modes[mode.id]) throw new Error(`prompts/clearance-rules.md has no "${mode.id}:" line`);
  }
  return { levels, modes };
}
