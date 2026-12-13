import React, { useRef, useState, useEffect } from 'react';
import { Input } from '../engine-dom.js';

export const VirtualJoystick: React.FC = () => {
  const baseRef = useRef<HTMLDivElement>(null);
  const [knobPos, setKnobPos] = useState({ x: 0, y: 0 });
  const pointerId = useRef<number | null>(null);

  const radius = 48; // Max radius in px

  // If the stick unmounts mid-touch (pause, a dialogue), stop Zoe instead of leaving her walking.
  useEffect(() => {
    const release = () => {
      if (pointerId.current === null) return;
      pointerId.current = null;
      setKnobPos({ x: 0, y: 0 });
      Input.setJoystick(0, 0);
    };
    window.addEventListener('blur', release);
    document.addEventListener('visibilitychange', release);
    return () => {
      window.removeEventListener('blur', release);
      document.removeEventListener('visibilitychange', release);
      Input.setJoystick(0, 0);
    };
  }, []);

  const begin = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerId.current !== null || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointerId.current = e.pointerId;
    updateKnob(e.clientX, e.clientY);
  };

  const releasePointer = (e: React.PointerEvent) => {
    if (pointerId.current !== e.pointerId) return;
    pointerId.current = null;
    setKnobPos({ x: 0, y: 0 });
    Input.setJoystick(0, 0);
  };

  const updateKnob = (clientX: number, clientY: number) => {
    if (!baseRef.current) return;
    const rect = baseRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const dx = clientX - centerX;
    const dy = clientY - centerY;
    const dist = Math.hypot(dx, dy);

    let kx = dx;
    let ky = dy;

    if (dist > radius) {
      kx = (dx / dist) * radius;
      ky = (dy / dist) * radius;
    }

    setKnobPos({ x: kx, y: ky });

    // Ignore a resting thumb and smoothly ramp to full speed at the edge.
    const dead = 6;
    const gain = dist <= dead ? 0 : Math.min(1, (dist - dead) / (radius - dead)) / dist;
    Input.setJoystick(dx * gain, dy * gain);
  };

  return (
    <div className="fixed bottom-6 left-6 z-20 pointer-events-auto touch-none select-none sm:block">
      <div
        ref={baseRef}
        onPointerDown={begin}
        onPointerMove={e => { if (pointerId.current === e.pointerId) updateKnob(e.clientX, e.clientY); }}
        onPointerUp={releasePointer}
        onPointerCancel={releasePointer}
        onLostPointerCapture={releasePointer}
        className="w-28 h-28 rounded-full bg-white/70 backdrop-blur-md border-4 border-[#ebd373] shadow-lg flex items-center justify-center relative active:scale-95 transition-transform"
      >
        {/* Joystick Center Indicator */}
        <div className="w-4 h-4 rounded-full bg-amber-200/80 pointer-events-none" />

        {/* Joystick Movable Knob */}
        <div
          style={{
            transform: `translate(${knobPos.x}px, ${knobPos.y}px)`,
          }}
          className="absolute w-12 h-12 rounded-full bg-gradient-to-tr from-amber-400 to-yellow-300 border-2 border-white shadow-md pointer-events-none flex items-center justify-center text-sm font-black text-amber-950"
        >
          👑
        </div>
      </div>
    </div>
  );
};
