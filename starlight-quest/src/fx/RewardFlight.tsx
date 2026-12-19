import React from 'react';
import { getFxStatus } from './worldfx.js';

// Observe committed totals only. The pickup/answer already plays its chime.
// Fixed pool, one flight per currency. A new pickup replaces an unfinished flight.
export function RewardFlight({ value, target, gem = false }: {
  value: number;
  target: React.RefObject<HTMLSpanElement | null>;
  gem?: boolean;
}) {
  const previous = React.useRef(value);
  const pool = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const earned = value > previous.current;
    previous.current = value;
    const goal = target.current;
    if (!earned || !goal?.animate || !pool.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const nodes = pool.current.children;
    const box = goal.getBoundingClientRect();
    const x = innerWidth * .5, y = innerHeight * .59;
    const dx = box.left + box.width / 2 - x, dy = box.top + box.height / 2 - y;
    const at = (u: number, v: number, s: number, h = s) =>
      `translate(${u}px,${v}px) translate(-50%,-50%) scale(${s},${h})`;
    const frames: Keyframe[] = [
      { offset: 0, transform: at(x,y,.7), opacity: 0 },
      { offset: .1, transform: at(x,y+6,1,.56), opacity: 1 },
    ];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8, bow = Math.sin(t * Math.PI);
      frames.push({offset: .26 + t * .54, opacity: 1, transform: at(
        x + dx*t + (gem ? -1 : 1)*bow*Math.min(92,x*.52),
        y + dy*t - (1-t)*55 - bow*34, 1.26-.72*t)});
    }
    frames.push({ offset: 1, transform: at(x+dx,y+dy,.24), opacity: 0 });
    const animations = [
      nodes[0].animate(frames, 1040),
      goal.animate([{transform:'scale(1)'},{transform:'scale(1.45) rotate(12deg)'},{transform:'scale(1)'}],
        {delay:780, duration:290, easing:'ease-out'}),
    ];
    // Gem pickups also emit two/six points in the world.
    const low = getFxStatus().level === 'low';
    const count = gem ? (low ? 6 : 16) : (low ? 8 : 18);
    for (let i = 0; i < count; i++) {
      const a = i * Math.PI * 2 / count, r = 52 + i%4 * 13;
      animations.push(nodes[i+1].animate([
        { transform: at(x,y,.2), opacity: 0 },
        { opacity: 1, offset: .22 },
        { transform: at(x+r*Math.cos(a),y-35+r*Math.sin(a),1.2), opacity: 0 },
      ], {delay: 105+i%3*30, duration: 540, easing:'ease-out'}));
    }
    return () => animations.forEach(a => a.cancel());
  }, [value, target, gem]);

  return <div ref={pool} aria-hidden="true" className="fixed inset-0 z-[59] pointer-events-none overflow-hidden">
    {Array.from({length:19}, (_,i) => <span key={i} className="absolute top-0 left-0 opacity-0"
      style={{fontSize:i?19:38,color:gem?'#bfffff':'#fffbd6',textShadow:gem?'0 0 9px #00bfee':'0 0 9px #ffae18'}}>
      {i?'✦':gem?'💎':'⭐'}
    </span>)}
  </div>;
}
