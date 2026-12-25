import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Loader2, Play } from 'lucide-react';
import { TRACKS } from '../data/tracks';
import { isLevelUnlocked, levelById, levelLockHint, levelsForTrack } from '../data/levels';
import { useAuth } from '../../context/AuthContext';
import { loadCompletedLevelIds, saveCompletedLevelIds } from '../services/guest-store';
import { buildPreviewDocument } from '../services/code-preview';
import {
  runArenaLive,
  usesLiveJavaRunner,
  usesSqlSandbox,
  type ArenaRunResult,
} from '../services/arena-live-run';
import { LevelBrief } from '../components/LevelBrief';
import type { CodeLevel, TrackId } from '../types';

export interface CodeTracksPageProps {
  initialTrack?: TrackId;
  onBack: () => void;
}

type MobilePanel = 'code' | 'output' | 'checks';

function firstPlayableLevel(track: TrackId, completed: string[], signedIn: boolean): CodeLevel {
  const list = levelsForTrack(track);
  return list.find((l) => isLevelUnlocked(l, completed, signedIn)) ?? list[0];
}

const editorStyle: React.CSSProperties = {
  width: '100%',
  minHeight: 220,
  marginTop: '0.5rem',
  padding: '0.65rem',
  borderRadius: 10,
  border: '1px solid #1e293b',
  background: '#05070b',
  color: '#f8fafc',
  fontFamily: 'ui-monospace, monospace',
  fontSize: '0.82rem',
  resize: 'vertical',
};

export const CodeTracksPage: React.FC<CodeTracksPageProps> = ({ initialTrack = 'html', onBack }) => {
  const { user, openLoginModal, authInitialized } = useAuth();
  /** Only treat as guest after Firebase auth has finished loading — avoids prompting signed-in users. */
  const signedIn = authInitialized && Boolean(user);
  const [track, setTrack] = useState<TrackId>(initialTrack);
  const [completed, setCompleted] = useState<string[]>(() => loadCompletedLevelIds());
  const levels = useMemo(() => levelsForTrack(track), [track]);
  const [levelId, setLevelId] = useState(
    () => firstPlayableLevel(initialTrack, loadCompletedLevelIds(), false).id,
  );
  const level = levelById(levelId) ?? levels[0];
  const [code, setCode] = useState(level.starter);
  const [previewCode, setPreviewCode] = useState(level.starter);
  const [checkResults, setCheckResults] = useState<{ id: string; label: string; pass: boolean }[]>([]);
  const [xpMsg, setXpMsg] = useState<string | null>(null);
  const [mobileTab, setMobileTab] = useState<MobilePanel>('code');
  const [running, setRunning] = useState(false);
  const [runResult, setRunResult] = useState<ArenaRunResult | null>(null);
  const runAbortRef = useRef<AbortController | null>(null);

  const cancelLiveRun = useCallback(() => {
    runAbortRef.current?.abort();
    runAbortRef.current = null;
    setRunning(false);
  }, []);

  useEffect(() => {
    cancelLiveRun();
    setTrack(initialTrack);
    const done = loadCompletedLevelIds();
    const pick = firstPlayableLevel(initialTrack, done, signedIn);
    setLevelId(pick.id);
    setCode(pick.starter);
    setPreviewCode(pick.starter);
    setCheckResults([]);
    setXpMsg(null);
    setRunResult(null);
  }, [initialTrack, cancelLiveRun, signedIn]);

  useEffect(() => {
    if (level.preview !== 'web') return undefined;
    const timer = window.setTimeout(() => setPreviewCode(code), 350);
    return () => window.clearTimeout(timer);
  }, [code, level.preview]);


  const selectLevel = useCallback(
    (id: string) => {
      const next = levelById(id);
      if (!next || !isLevelUnlocked(next, completed, signedIn)) return;
      cancelLiveRun();
      setLevelId(id);
      setCode(next.starter);
      setPreviewCode(next.starter);
      setCheckResults([]);
      setXpMsg(null);
      setRunResult(null);
    },
    [cancelLiveRun, completed, signedIn],
  );

  const changeTrack = (nextTrack: TrackId) => {
    cancelLiveRun();
    setTrack(nextTrack);
    const pick = firstPlayableLevel(nextTrack, completed, signedIn);
    setLevelId(pick.id);
    setCode(pick.starter);
    setPreviewCode(pick.starter);
    setCheckResults([]);
    setXpMsg(null);
    setRunResult(null);
  };

  useEffect(() => () => cancelLiveRun(), [cancelLiveRun]);

  const runLive = useCallback(async () => {
    if (running) {
      cancelLiveRun();
    }
    setPreviewCode(code);
    const controller = new AbortController();
    runAbortRef.current = controller;
    setRunning(true);
    setMobileTab('output');
    try {
      const result = await runArenaLive(level, track, code, '', controller.signal);
      if (!controller.signal.aborted) {
        setRunResult(result);
      }
    } finally {
      if (runAbortRef.current === controller) {
        runAbortRef.current = null;
        setRunning(false);
      }
    }
  }, [cancelLiveRun, code, level, running, track]);

  const runChecks = () => {
    if (usesLiveJavaRunner(level, track)) {
      if (!runResult?.success) {
        setXpMsg('Run code successfully first, then run checks.');
        setCheckResults(
          level.checks.map((c) => ({ id: c.id, label: c.label, pass: false })),
        );
        return;
      }
      const outputText = runResult.lines.join('\n');
      if (!new RegExp(`L${level.order}\\b`).test(outputText)) {
        setXpMsg(`Output must show L${level.order}. Add System.out.println(...), run code, then run checks.`);
        setCheckResults(
          level.checks.map((c) => ({ id: c.id, label: c.label, pass: false })),
        );
        return;
      }
    }
    if (usesSqlSandbox(level, track)) {
      if (!runResult?.success) {
        setXpMsg('Run code successfully first, then run checks.');
        setCheckResults(
          level.checks.map((c) => ({ id: c.id, label: c.label, pass: false })),
        );
        return;
      }
    }
    if (level.preview === 'web' && !runResult) {
      setXpMsg('Click Run code at least once to preview, then run checks.');
      setCheckResults(
        level.checks.map((c) => ({ id: c.id, label: c.label, pass: false })),
      );
      return;
    }
    const results = level.checks.map((c) => ({ id: c.id, label: c.label, pass: c.test(code) }));
    setCheckResults(results);
    const allPass = results.length > 0 && results.every((r) => r.pass);
    if (!allPass) {
      setXpMsg(null);
      return;
    }
    if (completed.includes(level.id)) {
      setXpMsg('All checks passed (already completed).');
      return;
    }
    const nextDone = [...completed, level.id];
    setCompleted(nextDone);
    saveCompletedLevelIds(nextDone);
    setXpMsg(`Level complete! +${level.xp} XP`);
  };

  const trackMeta = TRACKS.find((t) => t.id === track);
  const previewDoc = level.preview === 'web' ? buildPreviewDocument(level, previewCode) : '';
  const isJavaTrack = usesLiveJavaRunner(level, track);

  const outputPanel = (
    <div className="arena-preview-shell" style={{ padding: level.preview === 'web' ? 0 : '0.75rem', overflow: 'auto' }}>
      {level.preview === 'web' ? (
        <>
          <iframe className="arena-preview-frame" title="Live preview" sandbox="allow-scripts" srcDoc={previewDoc} />
          <p className="arena-muted" style={{ padding: '0.5rem 0.75rem', margin: 0, fontSize: '0.8rem' }}>
            Live preview while you type.
          </p>
        </>
      ) : running ? (
        <p className="arena-muted" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Loader2 size={16} className="arena-spin" aria-hidden /> Running…
        </p>
      ) : runResult ? (
        <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontSize: '0.82rem' }}>
          {runResult.lines.join('\n')}
          {'\n\n'}
          <span className="arena-muted">{runResult.note}</span>
        </pre>
      ) : (
        <p className="arena-muted" style={{ fontSize: '0.85rem' }}>
          {isJavaTrack
            ? 'Click Run code to compile and run Java.'
            : usesSqlSandbox(level, track)
              ? 'Click Run code to run your SQL in the live sandbox.'
              : level.preview === 'http'
                ? 'Click Run code for an annotation preview. For a real JVM run, use the Java track.'
                : 'Click Run code to see output.'}
        </p>
      )}
    </div>
  );

  const checksPanel = (
    <div>
      <h3 className="arena-level-brief__label" style={{ marginTop: 0 }}>
        Test cases
      </h3>
      <p className="arena-muted" style={{ fontSize: '0.85rem', margin: '0 0 0.65rem' }}>
        When your code is ready, run checks. All items must pass to complete the level.
      </p>
      <button type="button" className="arena-btn arena-btn-primary" onClick={runChecks}>
        Run checks
      </button>
      {xpMsg ? (
        <p
          className="arena-muted"
          style={{
            marginTop: '0.5rem',
            color:
              xpMsg.includes('must') ||
              xpMsg.includes('first') ||
              xpMsg.includes('Finish') ||
              xpMsg.includes('Sign in')
                ? '#fca5a5'
                : '#86efac',
          }}
        >
          {xpMsg}
        </p>
      ) : null}
      <ul style={{ margin: '0.75rem 0 0', paddingLeft: '1.1rem' }}>
        {(checkResults.length ? checkResults : level.checks.map((c) => ({ id: c.id, label: c.label, pass: false }))).map(
          (row) => (
            <li key={row.id} style={{ color: checkResults.length && row.pass ? '#86efac' : undefined, marginBottom: 0.25 }}>
              {checkResults.length && row.pass ? '✓' : '○'} {row.label}
            </li>
          ),
        )}
      </ul>
    </div>
  );

  const briefPanel = <LevelBrief trackName={trackMeta?.name ?? track} level={level} />;

  const codePanel = (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center', justifyContent: 'space-between' }}>
        <p className="arena-kicker" style={{ margin: 0 }}>
          {level.filename}
        </p>
        <button type="button" className="arena-btn arena-btn-primary" onClick={() => void runLive()} disabled={running}>
          {running ? (
            <>
              <Loader2 size={14} aria-hidden className="arena-spin" /> Running
            </>
          ) : (
            <>
              <Play size={14} aria-hidden /> Run code
            </>
          )}
        </button>
      </div>
      <textarea
        aria-label="Level code editor"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        style={editorStyle}
      />
    </div>
  );

  const levelGrid = (
    <div style={{ marginTop: '0.65rem' }}>
      {authInitialized && !user ? (
        <p className="arena-muted" style={{ margin: '0 0 0.5rem', fontSize: '0.78rem' }}>
          Level 1 is open for everyone. Levels 2–30 need a free sign-in after you finish level 1.
        </p>
      ) : null}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '0.35rem' }}>
        {levels.map((lv) => {
          const unlocked = isLevelUnlocked(lv, completed, signedIn);
          const done = completed.includes(lv.id);
          const active = lv.id === levelId;
          const prevId =
            lv.order > 1 ? `${track}-${String(lv.order - 1).padStart(2, '0')}` : '';
          const prevDone = lv.order === 1 || completed.includes(prevId);
          const needsSignIn = authInitialized && !user && lv.order > 1 && prevDone;
          const needsPrev = lv.order > 1 && !prevDone;
          const canInteract = lv.order === 1 || unlocked || needsSignIn || needsPrev;
          return (
            <button
              key={lv.id}
              type="button"
              title={levelLockHint(lv, completed, signedIn)}
              onClick={() => {
                if (needsSignIn) {
                  setXpMsg('Sign in to continue this track from level 2 onward.');
                  openLoginModal();
                  return;
                }
                if (needsPrev) {
                  setXpMsg(`Finish level ${lv.order - 1} before opening level ${lv.order}.`);
                  return;
                }
                if (unlocked) selectLevel(lv.id);
              }}
              style={{
                border: active ? '1px solid #2563eb' : '1px solid #1e293b',
                borderRadius: 8,
                padding: '0.35rem 0',
                fontSize: '0.72rem',
                fontWeight: 600,
                cursor: canInteract ? 'pointer' : 'not-allowed',
                opacity: unlocked || lv.order === 1 ? 1 : needsSignIn ? 1 : 0.55,
                background: done ? 'color-mix(in srgb, #22c55e 22%, #0e1117)' : '#0e1117',
                color: unlocked || lv.order === 1 || needsSignIn ? '#f8fafc' : '#64748b',
                boxShadow: needsSignIn ? '0 0 0 1px #2563eb' : undefined,
              }}
            >
              {needsSignIn ? `${lv.order}🔒` : lv.order}
            </button>
          );
        })}
      </div>
    </div>
  );

  const mobileTabs: { id: MobilePanel; label: string }[] = [
    { id: 'code', label: 'Code' },
    { id: 'output', label: 'Output' },
    { id: 'checks', label: 'Checks' },
  ];

  return (
    <div className="arena-code-tracks">
      <section className="arena-card" style={{ marginBottom: '0.65rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
          <button type="button" className="arena-btn arena-btn-ghost" onClick={onBack}>
            Back
          </button>
          <select
            aria-label="Track"
            value={track}
            onChange={(e) => changeTrack(e.target.value as TrackId)}
            style={{
              padding: '0.45rem 0.6rem',
              borderRadius: 10,
              border: '1px solid #1e293b',
              background: '#05070b',
              color: '#f8fafc',
            }}
          >
            {TRACKS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.shortName}
              </option>
            ))}
          </select>
          <span className="arena-muted" style={{ fontSize: '0.82rem' }}>
            {completed.filter((id) => id.startsWith(`${track}-`)).length}/{levels.length} complete
          </span>
        </div>
        {levelGrid}
      </section>

      <style>{`
        @media (max-width: 768px) {
          .arena-code-desktop { display: none !important; }
          .arena-code-mobile-body { display: block; }
        }
        @media (min-width: 769px) {
          .arena-code-mobile-body { display: none !important; }
          .arena-code-desktop {
            display: grid !important;
            grid-template-columns: minmax(200px, 1fr) minmax(280px, 1.2fr) minmax(200px, 1fr);
            gap: 0.75rem;
          }
        }
      `}</style>
      <div className="arena-code-desktop">
        <section className="arena-card">{briefPanel}</section>
        <section className="arena-card">
          {codePanel}
          {outputPanel}
        </section>
        <section className="arena-card">{checksPanel}</section>
      </div>
      <div className="arena-code-mobile-body">
        <section className="arena-card">
          {mobileTab === 'code' ? (
            <>
              {briefPanel}
              {codePanel}
            </>
          ) : null}
          {mobileTab === 'output' ? outputPanel : null}
          {mobileTab === 'checks' ? checksPanel : null}
        </section>
        <div className="arena-mobile-bar" role="tablist" aria-label="Editor panels">
          {mobileTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={mobileTab === tab.id}
              className={mobileTab === tab.id ? 'is-active' : undefined}
              onClick={() => setMobileTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};