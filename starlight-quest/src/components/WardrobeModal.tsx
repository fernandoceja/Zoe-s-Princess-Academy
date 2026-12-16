import React, { useEffect } from 'react';
import { OUTFIT, PORTRAIT_ZOE } from '../engine-core.js';
import { SoundFX, Narrator } from '../engine-dom.js';
import { WARDROBE, WARDROBE_CATS, wardrobeStatus, wardrobeSay, wardrobeCatSay, spoken } from '../flow/screens.js';

interface WardrobeModalProps {
  stars: number;
  unlockedMilestones: string[];
  currentOutfit: {
    trail?: string;
    gem?: string;
    skirt?: string;
    buddy?: boolean;
  };
  onSelectOutfit: (newOutfit: any) => void;
  onBack: () => void;
}

const color = (n: number) => '#' + n.toString(16).padStart(6, '0');

// Reuse the portrait and the world's palette without a second WebGL scene.
function OutfitPreview({ outfit }: { outfit: WardrobeModalProps['currentOutfit'] }) {
  const pick = (slot: 'skirt' | 'gem' | 'trail') => {
    const options = OUTFIT[slot].choices;
    return options.find(c => c.id === outfit[slot]) || options[0];
  };
  const trail = pick('trail');
  const colors = trail.rainbow ? [0xff8080, 0xffdf4d, 0x57de99, 0x80aaff, 0xd980ff] : trail.trail;
  return (
    <svg viewBox="0 0 130 120" className="w-24 shrink-0" role="img" aria-label="Zoe">
      <defs><clipPath id="zoe-face"><circle cx="65" cy="43" r="27" /></clipPath></defs>
      <ellipse cx="65" cy="109" rx="48" ry="7" fill="#e9dafb" />
      <path d="M53 61 Q37 61 33 78 L47 82 L26 103 Q65 119 104 103 L83 82 L97 78 Q93 61 77 61Z"
        fill={color(pick('skirt').color)} stroke="#91507c" strokeWidth="2" />
      <path d="M49 80 Q65 86 81 80 M32 100 Q65 112 98 100" stroke="#fff6c2" strokeWidth="4" fill="none" />
      <image href={PORTRAIT_ZOE} x="38" y="16" width="54" height="54" clipPath="url(#zoe-face)" />
      <path d="M45 24 L41 6 L55 15 L65 2 L75 15 L89 6 L85 24Z" fill="#ffd15a" stroke="#a86a22" strokeWidth="2" />
      <path d="M65 7 L72 16 L65 25 L58 16Z" fill={color(pick('gem').color)} stroke="white" />
      {colors.map((c: number, i: number) => <text key={i} x={i % 2 ? 104 : 1} y={107 - i * 18}
        fill={color(c)} fontSize="26" stroke="#865883" strokeWidth=".5">✦</text>)}
      {outfit.buddy && <text x="93" y="42" fontSize="26">🦋</text>}
    </svg>
  );
}

export const WardrobeModal: React.FC<WardrobeModalProps> = ({
  stars,
  unlockedMilestones,
  currentOutfit,
  onSelectOutfit,
  onBack,
}) => {
  const list = React.useRef<HTMLDivElement>(null);
  const [more, setMore] = React.useState(false);
  const checkScroll = () => {
    const el = list.current;
    if (el) setMore(el.scrollTop + el.clientHeight < el.scrollHeight - 2);
  };
  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, []);
  const has = (id: string) => unlockedMilestones.includes(id);
  const next = WARDROBE_CATS.find(item => !has(item.milestone));
  const cat = (id: string) => WARDROBE_CATS.find((c: any) => c.id === id)!;
  const say = (text: string) => Narrator.speakText(text, { pitch: 1.15, rate: 0.95 });

  const [hint, setHint] = React.useState({ text: '', count: 0 });
  const explain = (id: string) => {
    const item = cat(id);
    if (has(item.milestone)) { say(wardrobeCatSay(item, true)); return; }
    const left = item.stars - stars;
    const text = left <= 0 ? 'Finish the quest to unlock!' : left === 1 ? 'Earn 1 more star!' : `Earn ${left} more stars!`;
    setHint(last => ({ text, count: last.count + 1 }));
    say(text);
  };

  useEffect(() => {
    say(wardrobeSay(stars));
    return () => { Narrator.stop(); };
  }, []);

  const handleChoose = (category: string, value: any) => {
    setHint(last => ({ ...last, text: '' }));
    SoundFX.pop();
    const picked = typeof value === 'string'
      ? (OUTFIT as any)[category]?.choices?.find((c: any) => c.id === value)?.label
      : value ? 'Fluttering with Zoe' : 'Butterfly Friend resting';
    if (picked) say(spoken(picked));
    const updated = { ...currentOutfit, [category]: value };
    onSelectOutfit(updated);
  };

  return (
    <div className="zsq-sheet fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in pointer-events-auto overflow-y-auto">
      <div className="zsq-wardrobe w-full max-w-lg bg-gradient-to-b from-[#fefbf6] to-[#f4f7fd] rounded-[32px] border-4 border-[#ebd373] p-3 sm:p-5 shadow-2xl my-auto flex flex-col max-h-[94dvh]">
        {/* Header */}
        <div className="zsq-outfit flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <OutfitPreview outfit={currentOutfit} />
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-amber-950">
                {WARDROBE.heading}
              </h2>
              <p className="text-xs font-bold text-slate-500">
                {WARDROBE.sub} (⭐ {stars} stars)
              </p>
            </div>
          </div>
          <button
            onClick={onBack}
            className="w-[60px] h-[60px] shrink-0 rounded-full bg-slate-200 hover:bg-slate-300 font-black text-slate-700 flex items-center justify-center text-2xl active:scale-95"
            aria-label="Back"
          >
            ✕
          </button>
        </div>

        <div role="status" className="shrink-0 min-h-7 text-center font-bold text-purple-900">
          {hint.text ? <p key={hint.count} className="shake-card">{hint.text}</p> : next && (
            <div className="flex items-center justify-center gap-2">
              ⭐ {stars} / {next.stars}
              <progress className="w-24 accent-amber-500" aria-label={next.title}
                value={Math.min(stars, next.stars)} max={next.stars} />
              <span aria-hidden="true">→ {next.emoji}</span>
            </div>
          )}
        </div>
        {/* Categories */}
        <div ref={list} onScroll={checkScroll} className="zsq-categories flex flex-col gap-4 min-h-0 max-h-[54dvh] overflow-y-auto overscroll-contain pr-1">
          {/* Sparkle Trail (10 Stars) */}
          <div className="p-3.5 bg-white rounded-2xl border-2 border-amber-200 shadow-xs">
            <button type="button" className="w-full min-h-[60px] flex items-center justify-between mb-2 text-left" onClick={() => explain('trail')}>
              <span className="font-black text-sm text-purple-900">{cat('trail').emoji} {cat('trail').title}</span>
              <span className="text-xs font-bold text-amber-700">
                {has('trail-10') ? wardrobeStatus(cat('trail'), true) : 'More colors at 10 ⭐'}
              </span>
            </button>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {OUTFIT.trail.choices.filter(c => has('trail-10') || c.id === 'pinkgold' || c.id === 'lilac').map((c: any) => (
                <button
                  key={c.id}
                  onClick={() => handleChoose('trail', c.id)}
                  className={`min-h-[60px] p-2 rounded-xl border-2 text-sm font-bold transition-all ${
                    (currentOutfit.trail || 'pinkgold') === c.id
                      ? 'border-purple-600 bg-purple-50 font-black text-purple-900 shadow-sm'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <span aria-hidden="true" className="block mx-auto mb-1 h-5 w-8 rounded-full border border-black/20"
                    style={{ background: c.rainbow ? 'linear-gradient(90deg,#ff9090,#ffe177,#89deac,#b490fd)' : color(c.color) }} />
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tiara Gem Color (25 Stars) */}
          <div className="p-3.5 bg-white rounded-2xl border-2 border-amber-200 shadow-xs">
            <button type="button" className="w-full min-h-[60px] flex items-center justify-between mb-2 text-left" onClick={() => explain('gem')}>
              <span className="font-black text-sm text-purple-900">{cat('gem').emoji} {cat('gem').title}</span>
              <span className="text-xs font-bold text-amber-700">
                {wardrobeStatus(cat('gem'), has('tiara-25'))}
              </span>
            </button>
            {has('tiara-25') ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {OUTFIT.gem.choices.map((c: any) => (
                  <button
                    key={c.id}
                    onClick={() => handleChoose('gem', c.id)}
                    className={`min-h-[60px] p-2 rounded-xl border-2 text-sm font-bold transition-all ${
                      (currentOutfit.gem || 'pink') === c.id
                        ? 'border-purple-600 bg-purple-50 font-black text-purple-900 shadow-sm'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span aria-hidden="true" className="block mx-auto mb-1 h-5 w-8 rounded-full border border-black/20"
                      style={{ background: c.rainbow ? 'linear-gradient(90deg,#ff9090,#ffe177,#89deac,#b490fd)' : color(c.color) }} />
                    {c.label}
                  </button>
                ))}
              </div>
            ) : (
              <button className="w-full min-h-[60px] text-sm text-slate-600" onClick={() => explain('gem')}>{cat('gem').locked}</button>
            )}
          </div>

          {/* Skirt Color (50 Stars) */}
          <div className="p-3.5 bg-white rounded-2xl border-2 border-amber-200 shadow-xs">
            <button type="button" className="w-full min-h-[60px] flex items-center justify-between mb-2 text-left" onClick={() => explain('skirt')}>
              <span className="font-black text-sm text-purple-900">{cat('skirt').emoji} {cat('skirt').title}</span>
              <span className="text-xs font-bold text-amber-700">
                {wardrobeStatus(cat('skirt'), has('skirt-50'))}
              </span>
            </button>
            {has('skirt-50') ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {OUTFIT.skirt.choices.map((c: any) => (
                  <button
                    key={c.id}
                    onClick={() => handleChoose('skirt', c.id)}
                    className={`min-h-[60px] p-2 rounded-xl border-2 text-sm font-bold transition-all ${
                      (currentOutfit.skirt || 'rose') === c.id
                        ? 'border-purple-600 bg-purple-50 font-black text-purple-900 shadow-sm'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span aria-hidden="true" className="block mx-auto mb-1 h-5 w-8 rounded-full border border-black/20"
                      style={{ background: c.rainbow ? 'linear-gradient(90deg,#ff9090,#ffe177,#89deac,#b490fd)' : color(c.color) }} />
                    {c.label}
                  </button>
                ))}
              </div>
            ) : (
              <button className="w-full min-h-[60px] text-sm text-slate-600" onClick={() => explain('skirt')}>{cat('skirt').locked}</button>
            )}
          </div>

          {/* Butterfly Companion (100 Stars) */}
          <div className="p-3.5 bg-white rounded-2xl border-2 border-amber-200 shadow-xs">
            <button type="button" className="w-full min-h-[60px] flex items-center justify-between mb-2 text-left" onClick={() => explain('buddy')}>
              <span className="font-black text-sm text-purple-900">{cat('buddy').emoji} {cat('buddy').title}</span>
              <span className="text-xs font-bold text-amber-700">
                {wardrobeStatus(cat('buddy'), has('butterfly-100'))}
              </span>
            </button>
            {has('butterfly-100') ? (
              <button
                onClick={() => handleChoose('buddy', !currentOutfit.buddy)}
                className={`w-full min-h-[60px] py-2.5 rounded-xl border-2 text-sm font-black transition-all ${
                  currentOutfit.buddy
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900 shadow-sm'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                {currentOutfit.buddy ? '✨ Fluttering with Zoe (Active)' : 'Fly with Butterfly Friend'}
              </button>
            ) : (
              <button className="w-full min-h-[60px] text-sm text-slate-600" onClick={() => explain('buddy')}>{cat('buddy').locked}</button>
            )}
          </div>
        </div>

        <div className="h-6 shrink-0 text-center font-bold text-purple-900">
          {more && <span>↓ <span>More outfits</span> ↓</span>}
        </div>
        {/* Back Button */}
        <button
          onClick={onBack}
          className="shrink-0 w-full min-h-[60px] py-3 rounded-full bg-gradient-to-r from-amber-400 to-yellow-400 text-amber-950 font-black text-base shadow-md active:scale-95"
        >
          {WARDROBE.done}
        </button>
      </div>
    </div>
  );
};
