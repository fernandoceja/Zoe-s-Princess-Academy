import React, { useEffect, useRef, useState } from 'react';
import { Narrator } from '../engine-dom.js';
import { PRINCESSES, pathSegments, kingdomLands, CASTLE_POS, INNER_LAND_ANGLES, LAND_DIST, WORLD_RADIUS } from '../engine-core.js';
import { FLY_TEXT, flyAskSay } from '../flow/flight.js';
import { KINGDOM_MAP, LAND_ICON, MAP_HALF, MIN_TARGET_PX, mapPercent, mapSay, landSay, landLook, landLabel } from '../flow/kingdommap.js';

interface KingdomMapProps {
  doneIds: string[];
  todayStar?: string;
  player: { x: number; z: number };
  onPick: (npc: string, mode: 'fly' | 'walk') => void;
  onClose: () => void;
}

type Land = { npc: string; land: string; center: { x: number; z: number }; pad: { x: number; z: number }; open: boolean };

// The painted map: one inline SVG (ground, paths, castle, Zoe) with a real <button> on every land. No images, nothing to download.
export const KingdomMap: React.FC<KingdomMapProps> = ({ doneIds, todayStar, player, onPick, onClose }) => {
  const lands: Land[] = kingdomLands();
  const name = (npc: string) => (PRINCESSES as any)[npc]?.landName || npc;
  // A tap picks a land and says its name ("Fly or walk?"); then Fly or Walk. Tapping the same land again flies.
  const [armed, setArmed] = useState<string | null>(null);
  const pickedRef = useRef(false);   // after a pick the next line ("Follow the fireflies") is already speaking: do not cut it off
  const list = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);
  const checkScroll = () => {
    const el = list.current;
    setMore(!!el && el.scrollHeight > el.scrollTop + el.clientHeight + 2);
  };
  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, []);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    Narrator.speakText(mapSay(todayStar && kingdomLands().some((l: Land) => l.npc === todayStar) ? name(todayStar) : ''), { pitch: 1.15, rate: 0.95 });
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); if (!pickedRef.current) Narrator.stop(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const go = (npc: string, mode: 'fly' | 'walk') => {
    if (pickedRef.current) return;
    pickedRef.current = true;
    setArmed(null);
    onPick(npc, mode);
  };
  const pick = (l: Land) => {
    if (!l.open) { Narrator.speakText(landSay(name(l.npc), false) + ' ' + KINGDOM_MAP.closed + '.', { pitch: 1.15, rate: 0.95 }); return; }
    if (armed === l.npc) { go(l.npc, 'fly'); return; }
    setArmed(l.npc);
    Narrator.speakText(flyAskSay(name(l.npc)), { pitch: 1.15, rate: 0.95 });
  };
  const armedLand = armed ? lands.find((l) => l.npc === armed) : undefined;
  const todayLand = lands.find((l) => l.npc === todayStar);
  const zoe = mapPercent(player.x, player.z);
  const innerCenters = Object.values(INNER_LAND_ANGLES as Record<string, number>).map((a) => ({ x: Math.cos(a) * LAND_DIST, z: Math.sin(a) * LAND_DIST }));

  return (
    <div className="zsq-modal-wrap fixed inset-0 z-40 flex items-center justify-center p-3 bg-night/80 backdrop-blur-xs animate-fade-in pointer-events-auto overflow-y-auto"
      role="dialog" aria-modal="true" aria-label={KINGDOM_MAP.heading}>
      <div className="zsq-map-card w-full max-w-3xl my-auto bg-cream rounded-[28px] border-4 border-gold p-3 sm:p-4 shadow-2xl relative">
        <h2 className="text-center font-title font-extrabold text-xl text-night mb-2">{KINGDOM_MAP.heading}</h2>
        <div className="zsq-map-body grid gap-3 items-center">
          <div className="zsq-locator relative mx-auto" style={{ width: 'var(--zsq-map-size)', aspectRatio: '1 / 1' }}>
            <svg viewBox={`${-MAP_HALF} ${-MAP_HALF} ${MAP_HALF * 2} ${MAP_HALF * 2}`} className="absolute inset-0 w-full h-full" aria-hidden="true">
              <circle cx="0" cy="0" r={WORLD_RADIUS} fill="#C9B3F2" fillOpacity="0.55" stroke="#2B1E5C" strokeOpacity="0.35" strokeWidth="0.8" />
              {innerCenters.map((c, i) => <line key={'i' + i} x1="0" y1="0" x2={c.x} y2={c.z} stroke="#FFF8EC" strokeWidth="3.2" strokeLinecap="round" />)}
              {(pathSegments() as any[]).map((s, i) => <line key={'p' + i} x1={s.from.x} y1={s.from.z} x2={s.to.x} y2={s.to.z} stroke="#FFF8EC" strokeWidth="3.2" strokeLinecap="round" />)}
              <circle cx="0" cy="0" r="8" fill="#F6C945" fillOpacity="0.5" />
              <text x={CASTLE_POS.x} y={CASTLE_POS.z} fontSize="11" textAnchor="middle" dominantBaseline="central">🏰</text>
              {todayLand && <line x1={player.x} y1={player.z} x2={todayLand.pad.x} y2={todayLand.pad.z} stroke="#8FD6C4" strokeWidth="1" strokeDasharray="2 3" strokeLinecap="round" />}
              {lands.map(l => (
                <g key={l.npc} transform={`translate(${l.center.x} ${l.center.z})`}>
                  <circle r="10" fill={l.npc === armed ? '#FF8FB8' : l === todayLand ? '#F6C945' : '#fff'} />
                  <text fontSize="13" textAnchor="middle" dominantBaseline="central">{(LAND_ICON as any)[l.land] || '⭐'}</text>
                </g>
              ))}
            </svg>
            {/* Zoe */}
            <div aria-hidden="true" className="absolute pointer-events-none" style={{ left: `${zoe.left}%`, top: `${zoe.top}%`, transform: 'translate(-50%, -50%)' }}>
              <div style={{ width: 18, height: 18, borderRadius: '50%', background: '#FF8FB8', border: '3px solid #fff', boxShadow: '0 0 0 2px #2B1E5C' }} />
            </div>
          </div>
          <div ref={list} onScroll={checkScroll} className="zsq-lands grid grid-cols-2 gap-2 overflow-y-auto p-2">
            {lands.map((l) => {
              const look = landLook(l, doneIds, todayStar);
              const bg = look === 'glow' || look === 'today' ? '#F6C945' : look === 'closed' ? '#cbd5e1' : '#C9B3F2';
              return (
                <button
                  key={l.npc}
                  onClick={() => pick(l)}
                  aria-label={landLabel(name(l.npc), look)}
                  aria-disabled={!l.open}
                  className={`relative flex flex-col items-center justify-center rounded-2xl border-[3px] text-2xl active:scale-95 transition-transform${armed === l.npc ? ' ring-4 ring-rose' : ''}${look === 'today' ? ' zsq-map-today' : ''}`}
                  style={{ minHeight: MIN_TARGET_PX,
                    background: bg, borderColor: look === 'new' ? '#2B1E5C' : '#fff', boxShadow: look === 'glow' || look === 'today' ? '0 0 14px 4px rgba(246,201,69,.85)' : '0 2px 4px rgba(42,33,64,.35)', opacity: look === 'closed' ? 0.6 : 1 }}
                >
                  <span aria-hidden="true">{(LAND_ICON as any)[l.land] || '⭐'}</span>
                  <span className="text-base leading-tight text-night font-extrabold">{name(l.npc)}</span>
                  {look === 'today' && <span aria-hidden="true" className="absolute top-0 right-1 text-xl">⭐</span>}
                </button>
              );
            })}
          </div>
          <div className="flex flex-col gap-2">
            {more && <button className="rounded-full bg-lilac font-bold text-night min-h-[60px]"
              onClick={() => list.current?.scrollBy({ top: list.current.clientHeight * .85 })}>More lands ↓</button>}
            {armedLand && (
              <div className="zsq-map-go flex items-center justify-center gap-3 flex-wrap" aria-live="polite">
                <strong className="w-full text-center text-night text-xl">{name(armedLand.npc)}</strong>
                <button onClick={() => go(armedLand.npc, 'fly')} className="min-h-[60px] px-5 rounded-full bg-gold text-ink font-read font-bold text-xl border-2 border-white shadow-md active:scale-95"
                  aria-label={`${FLY_TEXT.fly}: ${name(armedLand.npc)}`}>
                  ✨ {FLY_TEXT.fly}
                </button>
                <button onClick={() => go(armedLand.npc, 'walk')} className="min-h-[60px] px-5 rounded-full bg-lilac text-ink font-read font-bold text-xl border-2 border-night shadow-md active:scale-95"
                  aria-label={`${FLY_TEXT.walk}: ${name(armedLand.npc)}`}>
                  👣 {FLY_TEXT.walk}
                </button>
              </div>
            )}
            <div className="flex items-center justify-center gap-3 flex-wrap">
              {todayLand && !armed && (
                <button onClick={() => pick(todayLand)} className="min-h-[60px] px-5 rounded-full bg-gold text-ink font-read font-bold text-xl border-2 border-white shadow-md active:scale-95">
                  ⭐ {KINGDOM_MAP.today}
                </button>
              )}
              <button ref={closeRef} onClick={onClose} className="min-h-[60px] min-w-[60px] px-5 rounded-full bg-night text-cream font-read font-bold text-xl border-2 border-white shadow-md active:scale-95" aria-label={KINGDOM_MAP.close}>
                ✖ {KINGDOM_MAP.close}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
