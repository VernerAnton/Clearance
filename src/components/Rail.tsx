import { useRef, type KeyboardEvent } from 'react';
import { LEVELS, MODES, levelInfo, modeById, type Level, type ModeId } from '../../shared/clearance';
import { APP_VERSION } from '../version';

interface Props {
  mode: ModeId;
  level: Level;
  /** Settings: the level goes back to 1 after each message (otherwise it stays). */
  levelResets: boolean;
  resetNote: string;
  onMode: (mode: ModeId) => void;
  onLevel: (level: Level) => void;
  onNewMission: () => void;
  onOpenSettings: () => void;
}

export function Rail({ mode, level, levelResets, resetNote, onMode, onLevel, onNewMission, onOpenSettings }: Props) {
  const current = modeById(mode);
  const laddersOn = current.hasLevels;
  const rungRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Arrow keys move between rungs, like any radio group.
  const onLadderKey = (e: KeyboardEvent) => {
    const step = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = Math.min(5, Math.max(1, level + step)) as Level;
    onLevel(next);
    rungRefs.current[next - 1]?.focus();
  };

  return (
    <aside className="rail">
      <div className="brand">
        <h1>
          Clearance<span className="slashes">//</span>
          {/* The version is what you compare between devices; the build line under the
              tagline is for when something looks wrong. On screen, not only in a tooltip,
              so it can be read on a phone. */}
          <span className="version-number" title={`Build ${__BUILD_COMMIT__}, ${__BUILD_TIME__}`}>
            V{APP_VERSION}
          </span>
        </h1>
        <p>Coding tutor. You pick how much help; the app enforces it.</p>
        <p className="version-build" title={`Build ${__BUILD_COMMIT__}, built ${__BUILD_TIME__}`}>
          {__BUILD_COMMIT__} · {__BUILD_TIME__}
        </p>
      </div>

      <section>
        <h2 id="mode-h">Mode</h2>
        <div className="modes" role="group" aria-labelledby="mode-h">
          {MODES.map((m) => (
            <button key={m.id} type="button" className="mode" aria-pressed={m.id === mode} onClick={() => onMode(m.id)}>
              <span aria-hidden="true">{m.icon}</span>
              {m.label}
            </button>
          ))}
        </div>
        <p className="hint">{current.plain}.</p>
      </section>

      <section>
        <h2 id="level-h">Clearance for your next message</h2>
        <div
          className={`ladder${laddersOn ? '' : ' off'}`}
          role="radiogroup"
          aria-labelledby="level-h"
          aria-disabled={!laddersOn}
          onKeyDown={laddersOn ? onLadderKey : undefined}
        >
          {LEVELS.map((l) => {
            const checked = laddersOn && l.level === level;
            return (
              <button
                key={l.level}
                ref={(el) => {
                  rungRefs.current[l.level - 1] = el;
                }}
                type="button"
                role="radio"
                className="rung"
                aria-checked={checked}
                tabIndex={laddersOn && l.level === level ? 0 : -1}
                disabled={!laddersOn}
                onClick={() => onLevel(l.level)}
              >
                <span className="rung-num" aria-hidden="true">
                  {l.level}
                </span>
                <span className="rung-text">
                  <span className="rung-name">
                    <span className="sr">Clearance {l.level}: </span>
                    {l.name}
                  </span>
                  <span className="rung-plain">{l.plain}</span>
                </span>
              </button>
            );
          })}
        </div>
        {laddersOn ? (
          <p className="hint">
            Next reply at <strong>Clearance {level}: {levelInfo(level).name}</strong>.{' '}
            {levelResets ? 'Resets to 1 after every message.' : 'Stays until you change it.'}
          </p>
        ) : (
          <p className="hint">{current.label} mode has no clearance levels.</p>
        )}
        <p className="reset-note" aria-live="polite">
          {resetNote}
        </p>
      </section>

      <section>
        <button type="button" className="btn" onClick={onNewMission}>
          New mission
        </button>
        <p className="hint">Clears the chat. Your tabs stay.</p>
      </section>

      <button type="button" className="btn settings-btn" onClick={onOpenSettings}>
        <span aria-hidden="true">⚙</span> Settings
      </button>
    </aside>
  );
}
