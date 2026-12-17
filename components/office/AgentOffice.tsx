'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useLang } from '@/lib/i18n';
import { OfficeEngine, fmt } from '@/lib/office/engine';
import { OUI } from '@/lib/office/ui';
import OfficeScene from './OfficeScene';
import { CommandBar, KpiStrip, Legend, Sidebar, TopBar, ZoomControls, type Tab } from './Panels';

export default function AgentOffice() {
  const { lang, toggle, t } = useLang();
  const engineRef = useRef<OfficeEngine | null>(null);
  if (!engineRef.current) engineRef.current = new OfficeEngine();
  const engine = engineRef.current;

  const [frame, setFrame] = useState(0);
  const [, setUiTick] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [follow, setFollow] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('team');
  const [zoomCmd, setZoomCmd] = useState<{ n: number; dir: 1 | -1 | 0 }>({ n: 0, dir: 0 });
  const [cmd, setCmd] = useState('');
  const [target, setTarget] = useState('');
  const [flash, setFlash] = useState<string | null>(null);
  const flashTimer = useRef<ReturnType<typeof setTimeout>>();

  /* main loop: simulate every animation frame, refresh panels ~4×/s */
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let lastUi = 0;
    const loop = (now: number) => {
      engine.tick((now - last) / 1000);
      last = now;
      setFrame((f) => f + 1);
      if (now - lastUi > 250) {
        lastUi = now;
        setUiTick((u) => u + 1);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [engine]);

  const select = useCallback((id: string | null) => {
    setSelected(id);
    if (id) setTab('team');
    else setFollow(null);
  }, []);

  const selectAndFollow = useCallback((id: string | null) => {
    setSelected(id);
    setFollow(id);
    if (id) setTab('team');
  }, []);

  const submit = () => {
    const text = cmd.trim();
    if (!text) return;
    engine.addUserTask(text, undefined, target || undefined);
    setCmd('');
    const msg = target ? fmt(OUI.cmd.sentTo, { a: engine.agent(target).def.name })[lang] : t(OUI.cmd.sent);
    setFlash(msg);
    clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setFlash(null), 2600);
    setTarget('');
  };

  /* keyboard shortcuts */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'SELECT' || el.tagName === 'TEXTAREA')) return;
      if (e.code === 'Space') {
        e.preventDefault();
        engine.paused = !engine.paused;
      } else if (e.key === 'Escape') {
        setSelected(null);
        setFollow(null);
      } else if (['1', '2', '3', '4'].includes(e.key)) {
        engine.speed = [1, 2, 4, 8][Number(e.key) - 1];
      } else if (e.key === 'm' || e.key === 'M') {
        engine.callMeeting();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [engine]);

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#07070d] text-ink lg:h-[100dvh] lg:overflow-hidden">
      <TopBar
        engine={engine}
        t={t}
        lang={lang}
        onToggleLang={toggle}
        onTogglePause={() => (engine.paused = !engine.paused)}
        onSpeed={(s) => (engine.speed = s)}
        onMeeting={() => engine.callMeeting()}
      />
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <main className="relative h-[62vh] min-h-[420px] flex-1 overflow-hidden lg:h-auto lg:min-h-0">
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 70% 60% at 50% 45%, rgba(124,92,255,0.14), transparent 70%), radial-gradient(ellipse 50% 40% at 80% 80%, rgba(34,211,238,0.08), transparent 70%)',
            }}
          />
          <div className="noise pointer-events-none absolute inset-0 opacity-[0.035]" />
          <OfficeScene
            engine={engine}
            frame={frame}
            lang={lang}
            selected={selected}
            follow={follow}
            onSelect={select}
            onFollowEnd={() => setFollow(null)}
            zoomCmd={zoomCmd}
          />
          <KpiStrip engine={engine} t={t} />
          <Legend t={t} />
          <ZoomControls
            t={t}
            onZoom={(dir) => {
              if (dir === 0) setFollow(null);
              setZoomCmd((z) => ({ n: z.n + 1, dir }));
            }}
            following={follow ? engine.agent(follow) : null}
            onStopFollow={() => setFollow(null)}
          />
          <CommandBar
            t={t}
            lang={lang}
            value={cmd}
            onChange={setCmd}
            target={target}
            onTarget={setTarget}
            onSubmit={submit}
            flash={flash}
          />
          {engine.paused && (
            <div className="pointer-events-none absolute left-1/2 top-4 z-10 -translate-x-1/2 rounded-full border border-white/10 bg-black/60 px-3 py-1 text-xs text-muted backdrop-blur">
              ❚❚ {t(OUI.pause)}
            </div>
          )}
        </main>
        <Sidebar
          engine={engine}
          t={t}
          lang={lang}
          tab={tab}
          onTab={setTab}
          selected={selected}
          onSelect={selectAndFollow}
          follow={follow}
          onFollow={setFollow}
          onAssign={(id) => {
            setTarget(id);
            const input = document.querySelector<HTMLInputElement>('form input');
            input?.focus();
          }}
        />
      </div>
    </div>
  );
}
