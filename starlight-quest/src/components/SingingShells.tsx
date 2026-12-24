import React, { useEffect, useRef, useState } from 'react';
import { Narrator, SoundFX } from '../engine-dom.js';
import { coveGeometry } from '../engine-core.js';
import { choose, clip, makeRounds, startRound } from '../flow/shells.js';
import { onWorldFrame, coveCheer } from '../fx/worldfx.js';
import { seaNotes } from '../fx/pearl.js';
import './shells.css';

const { center, pad } = coveGeometry();
const art: Record<string, string> = { shell: '🐚', bell: '🔔', fish: '🐠', moon: '🌙', spoon: '🥄' };
function Picture({ word }: { word: string }) {
  return word === 'dish' ? (
    <svg width="48" height="44" viewBox="0 0 54 44" aria-hidden>
      <ellipse cx="27" cy="25" rx="24" ry="14" fill="#1579a4" />
      <ellipse cx="27" cy="21" rx="25" ry="15" fill="#fcfffa" stroke="#185f9d" strokeWidth="2" />
      <ellipse cx="27" cy="21" rx="19" ry="10" fill="#bcf2fe" stroke="#38a0cd" strokeWidth="2" />
      <ellipse cx="27" cy="23" rx="16" ry="8" fill="white" />
    </svg>
  ) : (
    <span aria-hidden>{art[word]}</span>
  );
}
type Props = {
  visible: boolean;
  muted: boolean;
  finish: () => void;
  trigger: React.MutableRefObject<null | (() => void)>;
};
export function SingingShells({ visible, muted, finish, trigger }: Props) {
  const [near, setNear] = useState(false);
  const [game, setGame] = useState<ReturnType<typeof startRound> | null>(null);
  // A fresh draw from Ariel's recorded rhyme pairs each time she opens the clam or plays again.
  const [rounds, setRounds] = useState(() => makeRounds());
  const [beat, setBeat] = useState(0);
  const active = useRef(false);
  const clam = useRef<any>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const anchor = useRef<HTMLButtonElement>(null);
  const round = game && rounds[game.index];
  const show = visible && near;
  function stop() {
    const a = audio.current;
    if (a) {
      a.onended = null;
      a.pause();
    }
  }
  function say(word: string, then?: () => void) {
    stop();
    if (muted) return;
    Narrator.stop();
    // Keep the user-activated element for both words of a pair on mobile Safari.
    const a = (audio.current ??= new Audio());
    a.src = clip(word);
    a.volume = 0.82;
    const ended = () => {
      a.onended = null;
      then?.();
    };
    a.onended = ended;
    void a.play().catch(() => {
      if (a.onended === ended) a.onended = null;
    });
  }
  // Track the real clamshell using the game's existing frame loop. The
  // invitation stays within thumb reach when the clam is below the camera.
  useEffect(() => {
    const off = onWorldFrame(({ player, scene, camera }: any) => {
      if (!player) return;
      const { x, z } = player.position;
      const inside = Math.hypot(x - center.x, z - center.z) < 11.6 || Math.hypot(x - pad.x, z - pad.z) < 4;
      if (active.current !== inside) {
        active.current = inside;
        setNear(inside);
        if (!inside) {
          stop();
          setGame(null);
          return;
        }
      }
      if (!inside) return;
      if (clam.current?.parent !== scene)
        clam.current = scene.children.find(
          (g: any) =>
            g.userData.hinge && g.children.some((m: any) => m.userData.tapItem?.kind === 'pearl-song'),
        );
      const el = anchor.current;
      if (el && clam.current) {
        const q = clam.current.position.clone();
        q.y += 0.9;
        q.project(camera);
        el.style.left = Math.max(40, Math.min(innerWidth - 40, ((1 + q.x) * innerWidth) / 2)) + 'px';
        el.style.top = Math.max(148, Math.min(innerHeight - 145, ((1 - q.y) * innerHeight) / 2)) + 'px';
      }
    });
    return () => {
      off();
      stop();
    };
  }, []);
  useEffect(() => {
    if (!show || muted) stop();
  }, [show, muted]);
  // Hold the existing hinged lid open during play, without creating another mesh.
  useEffect(() => {
    const hinge = clam.current?.userData.hinge;
    if (!show || !game || !hinge) return;
    const off = onWorldFrame(() => {
      hinge.rotation.x = -2.1;
    });
    return () => {
      off();
      hinge.rotation.x = 0;
    };
  }, [show, !!game]);
  function open(index = 0) {
    let set = rounds;
    if (index === 0) {
      set = makeRounds(Math.random, { avoid: game ? rounds[rounds.length - 1]?.word : null });
      setRounds(set);
    }
    if (!set[index]) return;
    setGame(startRound(index));
    setBeat((n) => n + 1);
    SoundFX.chime();
    say(set[index].word);
  }
  function centerTap() {
    if (!game || !round) return open();
    if (game.matched) return open((game.index + 1) % rounds.length);
    setBeat((n) => n + 1);
    say(round.word);
  }
  useEffect(() => {
    trigger.current = show ? centerTap : null;
    return () => {
      trigger.current = null;
    };
  });
  if (!show) return null;
  if (!game || !round)
    return (
      <button
        type="button"
        ref={anchor}
        className="shell-invite"
        aria-label="Play Singing Seashells"
        onClick={() => open()}
      >
        🐚<b>✦</b>
        <i>✧</i>
      </button>
    );
  const last = game.index === rounds.length - 1;
  function tap(word: string) {
    if (!game || !round) return;
    setBeat((n) => n + 1);
    if (game.matched) {
      say(word);
      return;
    }
    const next = choose(game, round, word);
    setGame(next);
    if (next.matched) {
      say(round.word, () => say(word));
      seaNotes['pearl-song'].forEach((hz, i) => SoundFX.soft(hz, 0.08, 0.32, i * 0.14));
      coveCheer();
      if (last) finish();
    } else if (!next.heard) {
      SoundFX.chime();
      say(word, () => say(round.word));
    } else say(word);
  }
  const count = game.index + Number(game.matched);
  return (
    <section className={`zsq-sheet shell-song${game.matched ? ' singing' : ''}`} aria-label="Singing Seashells">
      <div className="shell-progress" role="status" aria-label={count + ' of ' + rounds.length + ' matched'}>
        {rounds.map((r, i) => (
          <span key={r.word}>{i < count ? '⭐' : '○'}</span>
        ))}
      </div>
      <button
        type="button"
        className="shell-face shell-source"
        aria-label={game.matched ? (last ? 'Play again' : 'Next pair') : 'Hear ' + round.word}
        onClick={centerTap}
      >
        <div key={beat}>
          <Picture word={round.word} />
        </div>
        <b>{game.matched ? (last ? '↻' : '➜') : '♪'}</b>
      </button>
      {round.choices.map((word, i) => {
        const chosen = word === game.heard,
          hint = game.clue && word === round.friend;
        return (
          <button
            type="button"
            key={word}
            className={
              'shell-face shell-option slot-' + i + (chosen ? ' picked' : '') + (hint ? ' suggested' : '')
            }
            aria-label={(chosen && !game.matched ? 'Choose ' : 'Hear ') + word}
            onClick={() => tap(word)}
          >
            <div key={chosen || hint || game.matched ? beat : 0}>
              <Picture word={word} />
            </div>
            <b>{chosen ? (game.matched ? '♥' : '✓') : hint ? '✦' : '♪'}</b>
          </button>
        );
      })}
      <div aria-hidden className="shell-bubbles">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <i key={i} style={{ left: 9 + i * 12 + '%', animationDelay: (i % 4) * 0.12 + 's' }} />
        ))}
      </div>
      <button
        type="button"
        className="shell-close"
        aria-label="Leave Singing Seashells"
        onClick={() => {
          stop();
          setGame(null);
          SoundFX.chime();
        }}
      >
        ×
      </button>
    </section>
  );
}
