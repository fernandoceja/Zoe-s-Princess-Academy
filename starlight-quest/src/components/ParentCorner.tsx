import React, { useEffect, useState } from 'react';
import { getFxStatus, onFxStatus, setFxQuality } from '../fx/worldfx.js';
import { QUALITY_CHOICES, QUALITY_LABELS, qualityNote } from '../flow/quality.js';
import { AMBIENCE_CHOICES, AMBIENCE_LABELS } from '../flow/ambience.js';
import { getAmbience, setAmbience } from '../fx/ambience.js';
import { applyLang, langMode } from '../i18n/lang.js';
import { PRINCESSES, NPC_ORDER } from '../engine-core.js';
import {
  gateQuestion,
  wordsStatus,
  wordsSavedNote,
} from '../flow/parent.js';
import { PARENT_CORNER_HTML, WEEK, WEEK_DEFAULT, landState, Save, testSentence } from '../engine-core.js';
import { wordsToPractice } from '../flow/spelltest.js';
import { skillRows } from '../flow/skills.js';
import { makeBackup, readBackup, applyBackup, MAX_BACKUP_BYTES } from '../flow/backup.js';
import { today } from '../engine-core.js';

export interface WeekForm {
  spelling: string;
  sight: string;
  dictation: string;
  vowels: string;
  weekOf?: string;
  sentences?: Record<string, string>;
}

// Field labels and placeholders copied from ui.js _weekBlock (1517-1523).
const WEEK_FIELDS: { key: keyof WeekForm; label: string; placeholder: string }[] = [
  { key: 'spelling', label: 'Spelling words', placeholder: 'lend, send, fast' },
  { key: 'sight', label: 'Sight words', placeholder: 'of, he' },
  { key: 'dictation', label: 'Dictation sentence', placeholder: WEEK_DEFAULT.dictation },
  { key: 'vowels', label: 'Short-vowel words', placeholder: 'sat, hip, pen' },
];

// Typing must never reach the game's key controls (ui.js stops keydown in every editor field).
const stopKey = (e: React.KeyboardEvent) => e.stopPropagation();

export interface WeekPack {
  spelling: string[];
  sight: string[];
  dictation: string;
  vowels: string[];
}

const weekToForm = (w: WeekPack): WeekForm => ({
  spelling: w.spelling.join(', '),
  sight: w.sight.join(', '),
  dictation: w.dictation,
  vowels: w.vowels.join(', '),
  weekOf: (Save.data.weekMeta && Save.data.weekMeta.weekOf) || '',
  sentences: { ...((Save.data.weekMeta && Save.data.weekMeta.sentences) || {}) },
});

// "Nov 9" from 2026-11-09 (plain text, no time zone maths).
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const shortDay = (d: string) => { const m = /^\d{4}-(\d{2})-(\d{2})$/.exec(d); return m ? `${MONTHS[+m[1] - 1] || ''} ${+m[2]}` : d; };

interface ParentCornerProps {
  stars: number;
  doneLands: string[];
  ladderState: Record<string, any>;
  schoolWords: string[];
  onSaveWords: (input: string) => string[];
  onSaveWeek: (form: WeekForm) => WeekPack;
  onResetWeek: () => WeekPack;
  // Starts Belle's Thursday practice test (only grown-ups can reach it now, play-test fix 5).
  onStartTest?: () => void;
  onBack: () => void;
}

export const ParentCorner: React.FC<ParentCornerProps> = ({
  stars,
  doneLands,
  ladderState,
  schoolWords,
  onSaveWords,
  onSaveWeek,
  onResetWeek,
  onStartTest,
  onBack,
}) => {
  // Grown-up gate (ui.js showParentGate): a random sum, three answer buttons, a new question after a miss.
  const [locked, setLocked] = useState(true);
  const [gate, setGate] = useState(() => gateQuestion());
  const [lockError, setLockError] = useState(false);
  const [weekFields, setWeekFields] = useState<WeekForm>(() => weekToForm(WEEK));
  const [weekStat, setWeekStat] = useState('');
  const [wordsInput, setWordsInput] = useState(schoolWords.join(', '));
  const [wordsStat, setWordsStat] = useState(() => wordsStatus(schoolWords));
  // Backup and restore (M8): a file the grown-up keeps; nothing leaves this device.
  const [backupNote, setBackupNote] = useState('');
  const [pendingBackup, setPendingBackup] = useState<any>(null);

  // Picture quality (visual polish): Auto / High / Low, kept on this device.
  const [fx, setFx] = useState(() => getFxStatus());
  useEffect(() => onFxStatus(setFx), []);
  // Background sound (Nov 16): Off / Soft / Medium, kept on this device.
  const [amb, setAmb] = useState(() => getAmbience());
  // Language (Nov 16): English / Español for the game. Parent Corner itself stays in English.
  const [lang, setLangChoice] = useState(() => langMode());
  const chooseLang = (l: 'EN' | 'ES') => {
    Save.data.lang = l;
    Save.save();
    setLangChoice(applyLang(l));
  };

  const handleSaveBackup = () => {
    try {
      const { text, filename } = makeBackup(Save.data, today());
      const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      setBackupNote(`Your backup file is ready: ${filename}. On iPhone it goes to Files, then Downloads. Keep a copy somewhere safe, like iCloud Drive.`);
    } catch (e) {
      setBackupNote('The backup could not be saved on this device.');
    }
  };

  const handleChooseBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    setPendingBackup(null);
    if (!file) return;
    if (file.size > MAX_BACKUP_BYTES) { setBackupNote('That file is too big to be a Starlight Quest backup.'); return; }
    let text = '';
    try { text = await file.text(); } catch (err) { setBackupNote('That file could not be read.'); return; }
    const res = readBackup(text);
    if (!res.ok) { setBackupNote(res.error); return; }
    setBackupNote('');
    setPendingBackup(res);
  };

  const handleReplaceProgress = () => {
    if (!pendingBackup) return;
    applyBackup(Save, pendingBackup.data);
    Save.save();
    // Save.save() swallows storage errors, so read it back and only reload onto a write that really landed.
    const wanted = JSON.stringify(pendingBackup.data);
    let landed = false;
    try { landed = JSON.stringify(Save.load()) === wanted; } catch (err) { landed = false; }
    if (!landed) { setPendingBackup(null); setBackupNote('The backup could not be loaded on this device.'); return; }
    window.location.reload();
  };

  const checkAnswer = (n: number) => {
    if (n === gate.sum) {
      setLocked(false);
      setLockError(false);
    } else {
      setLockError(true);
      setGate(gateQuestion());
    }
  };

  const handleSaveWeek = () => {
    setWeekFields(weekToForm(onSaveWeek(weekFields)));
    setWeekStat('Saved. Anything left blank or not valid uses the default.');
  };

  const handleResetWeek = () => {
    setWeekFields(weekToForm(onResetWeek()));
    setWeekStat('Back to the default list.');
  };

  const handleSaveWords = () => {
    const words = onSaveWords(wordsInput);
    setWordsInput(words.join(', '));
    setWordsStat(wordsStatus(words, wordsSavedNote(words)));
  };

  const handleClearWords = () => {
    const words = onSaveWords('');
    setWordsInput('');
    setWordsStat(wordsStatus(words, 'Cleared.'));
  };

  if (locked) {
    return (
      <div data-zsq-en className="zsq-parent-wrap fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in pointer-events-auto">
        <div className="w-full max-w-sm bg-white rounded-3xl border-4 border-amber-300 p-6 text-center shadow-2xl">
          <div className="text-4xl mb-2">🔒</div>
          <h2 className="text-xl font-black text-slate-800 mb-1">Grown-ups Corner</h2>
          <p className="text-xs text-slate-500 mb-4">
            Please answer this quick question to enter:
          </p>

          <p className="text-base font-bold text-slate-700">
            Tap the answer to <span className="text-amber-600 font-black">{gate.a} + {gate.b}</span>
          </p>
          <div className="flex flex-col gap-2">
            {gate.options.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => checkAnswer(n)}
                className="py-2.5 rounded-xl border-2 border-slate-300 bg-white hover:border-amber-400 text-lg font-black text-slate-800"
              >
                {n}
              </button>
            ))}
          </div>
          {lockError && (
            <span className="text-xs font-bold text-red-500">Oops, try again!</span>
          )}
          <button
            type="button"
            onClick={onBack}
            className="w-full py-2.5 rounded-full bg-slate-100 text-slate-600 font-bold text-sm"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div data-zsq-en className="zsq-parent-wrap fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in pointer-events-auto overflow-y-auto">
      <div className="w-full max-w-2xl bg-gradient-to-b from-[#fefdf9] to-[#f5f8fd] rounded-[32px] border-4 border-[#ebd373] p-5 sm:p-7 shadow-2xl my-auto max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between mb-4 shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-3xl">📊</span>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-amber-950">
                Parent & Educator Corner
              </h2>
              <p className="text-xs font-bold text-slate-500">
                Zoe's California Grade 1 learning progress & curriculum mapping
              </p>
            </div>
          </div>
          <button
            onClick={onBack}
            className="w-9 h-9 rounded-full bg-slate-200 hover:bg-slate-300 font-black text-slate-700 flex items-center justify-center text-lg active:scale-95"
            aria-label="Back"
          >
            ✕
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-4">
          {/* Progress Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            <div className="p-3 bg-white rounded-2xl border border-amber-200 shadow-xs text-center">
              <div className="text-2xl font-black text-amber-600">⭐ {stars}</div>
              <div className="text-xs font-bold text-slate-600">Total Stars</div>
            </div>
            <div className="p-3 bg-white rounded-2xl border border-amber-200 shadow-xs text-center">
              <div className="text-2xl font-black text-purple-700">
                {doneLands.length} / {NPC_ORDER.length}
              </div>
              <div className="text-xs font-bold text-slate-600">Lands Glowing</div>
            </div>
            <div className="col-span-2 sm:col-span-1 p-3 bg-white rounded-2xl border border-amber-200 shadow-xs text-center">
              <div className="text-2xl font-black text-emerald-600">No Fails</div>
              <div className="text-xs font-bold text-slate-600">Adaptive Learning</div>
            </div>
          </div>

          {/* This week's school pack (ui.js _weekBlock) */}
          <div className="p-4 bg-white rounded-2xl border-2 border-indigo-200 shadow-xs">
            <h3 className="text-sm font-black text-indigo-950 mb-1">This week</h3>
            <p className="text-xs text-slate-600 mb-2">
              This week's school list. Separate words with commas.
            </p>
            <div className="flex flex-col gap-2">
              {WEEK_FIELDS.map((f) => (
                <label key={f.key} className="flex flex-col gap-1 text-xs font-bold text-slate-700">
                  {f.label}
                  <input
                    type="text"
                    value={weekFields[f.key]}
                    placeholder={f.placeholder}
                    autoComplete="off"
                    autoCapitalize={f.key === 'dictation' ? 'sentences' : 'off'}
                    spellCheck={false}
                    onKeyDown={stopKey}
                    onChange={(e) => setWeekFields({ ...weekFields, [f.key]: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-400"
                  />
                </label>
              ))}
            </div>
            <label className="flex flex-col gap-1 text-xs font-bold text-slate-700 mt-2">
              Week of (optional, filed with the Thursday test)
              <input
                type="date"
                value={weekFields.weekOf || ''}
                onKeyDown={stopKey}
                onChange={(e) => setWeekFields({ ...weekFields, weekOf: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-400"
              />
            </label>
            <div className="mt-2">
              <div className="text-xs font-bold text-slate-700">Thursday test sentences (optional)</div>
              <p className="text-[11px] text-slate-500 mb-1">Belle reads the word, then this sentence, then the word. It must contain the word. Blank uses a built-in sentence.</p>
              <div className="flex flex-col gap-1">
                {weekFields.spelling.split(/[,\n;]+/).map((x) => x.trim().toLowerCase()).filter((x, i, a) => /^[a-z]{1,12}$/.test(x) && a.indexOf(x) === i).slice(0, 15).map((w) => (
                  <label key={w} className="flex items-center gap-2 text-xs font-bold text-slate-700">
                    <span className="w-14 shrink-0">{w}</span>
                    <input
                      type="text"
                      value={(weekFields.sentences && weekFields.sentences[w]) || ''}
                      placeholder={testSentence(w)}
                      autoComplete="off"
                      autoCapitalize="sentences"
                      spellCheck={false}
                      onKeyDown={stopKey}
                      onChange={(e) => setWeekFields({ ...weekFields, sentences: { ...(weekFields.sentences || {}), [w]: e.target.value } })}
                      className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-400"
                    />
                  </label>
                ))}
              </div>
            </div>
            <div className="flex gap-2 mt-3">
              <button
                onClick={handleSaveWeek}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs shadow-xs active:scale-95"
              >
                Save
              </button>
              <button
                onClick={handleResetWeek}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs active:scale-95"
              >
                Back to defaults
              </button>
            </div>
            {weekStat && <p className="text-xs font-bold text-emerald-600 mt-1">{weekStat}</p>}
          </div>

          {/* Picture quality (visual polish) */}
          <div className="p-4 bg-white rounded-2xl border-2 border-indigo-200 shadow-xs">
            <h3 className="text-sm font-black text-indigo-950 mb-1">Picture quality</h3>
            <p className="text-xs text-slate-600 mb-2">
              Soft shadows, glow and land colours for the 3D world. Auto starts on High and switches to Low if the game slows down.
            </p>
            <div className="flex gap-2" role="radiogroup" aria-label="Picture quality">
              {QUALITY_CHOICES.map((c) => (
                <button
                  key={c}
                  role="radio"
                  aria-checked={fx.choice === c}
                  onClick={() => setFxQuality(c)}
                  className={`flex-1 min-h-[48px] px-3 py-2 rounded-xl font-black text-sm shadow-xs active:scale-95 border-2 ${
                    fx.choice === c ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {QUALITY_LABELS[c]}
                </button>
              ))}
            </div>
            <p className="text-xs font-bold text-slate-600 mt-2" data-testid="quality-note">{qualityNote(fx.choice, fx.level)}</p>
          </div>

          {/* Language (Nov 16) */}
          <div className="p-4 bg-white rounded-2xl border-2 border-indigo-200 shadow-xs">
            <h3 className="text-sm font-black text-indigo-950 mb-1">Language / Idioma</h3>
            <p className="text-xs text-slate-600 mb-2">
              The princesses, questions and screens in English or Spanish. Math, shapes, time and tallies are in Spanish; reading rounds (and Rapunzel's plant rounds) stay in English, because they teach English words. This corner stays in English.
            </p>
            <div className="flex gap-2" role="radiogroup" aria-label="Language">
              {(['EN', 'ES'] as const).map((l) => (
                <button
                  key={l}
                  role="radio"
                  aria-checked={lang === l}
                  lang={l === 'ES' ? 'es' : 'en'}
                  onClick={() => chooseLang(l)}
                  className={`flex-1 min-h-[48px] px-3 py-2 rounded-xl font-black text-sm shadow-xs active:scale-95 border-2 ${
                    lang === l ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {l === 'ES' ? 'Español' : 'English'}
                </button>
              ))}
            </div>
          </div>

          {/* Background sound (Nov 16) */}
          <div className="p-4 bg-white rounded-2xl border-2 border-indigo-200 shadow-xs">
            <h3 className="text-sm font-black text-indigo-950 mb-1">Background sound</h3>
            <p className="text-xs text-slate-600 mb-2">
              A soft, quiet tune for each land, made inside the game (no downloads). It goes quieter while a princess talks and during questions. The 🔊 button turns it off too.
            </p>
            <div className="flex gap-2" role="radiogroup" aria-label="Background sound">
              {AMBIENCE_CHOICES.map((c) => (
                <button
                  key={c}
                  role="radio"
                  aria-checked={amb === c}
                  onClick={() => setAmb(setAmbience(c))}
                  className={`flex-1 min-h-[48px] px-3 py-2 rounded-xl font-black text-sm shadow-xs active:scale-95 border-2 ${
                    amb === c ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {AMBIENCE_LABELS[c]}
                </button>
              ))}
            </div>
          </div>

          {/* Backup and restore (M8) */}
          <div className="p-4 bg-white rounded-2xl border-2 border-indigo-200 shadow-xs">
            <h3 className="text-sm font-black text-indigo-950 mb-1">Backup</h3>
            <p className="text-xs text-slate-600 mb-2">
              Save Zoe's progress as a file so it survives a new iPad or cleared Safari data. It stays on your device; nothing is sent anywhere.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={handleSaveBackup}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs shadow-xs active:scale-95"
              >
                Save a backup
              </button>
              <label className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs active:scale-95 cursor-pointer">
                Load a backup
                <input type="file" accept=".json,application/json" className="hidden" onChange={handleChooseBackup} />
              </label>
            </div>
            {pendingBackup && (
              <div className="mt-2 p-3 rounded-xl bg-amber-50 border border-amber-200">
                <p className="text-xs font-bold text-amber-900">
                  Found a backup{pendingBackup.summary.savedOn ? ` from ${pendingBackup.summary.savedOn}` : ''}: {pendingBackup.summary.stars} stars, {pendingBackup.summary.lands} lands finished.
                  Loading it replaces the progress on this device.
                </p>
                <div className="flex gap-2 mt-2">
                  <button onClick={handleReplaceProgress} className="px-3 py-2 rounded-xl bg-amber-500 text-white font-black text-xs active:scale-95">Replace progress</button>
                  <button onClick={() => setPendingBackup(null)} className="px-3 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs active:scale-95">Cancel</button>
                </div>
              </div>
            )}
            {backupNote && <p className="text-xs font-bold text-emerald-700 mt-2">{backupNote}</p>}
          </div>

          {/* School skills (M5): Mastered / Practicing / Not started */}
          <div className="p-4 bg-white rounded-2xl border-2 border-indigo-200 shadow-xs">
            <h3 className="text-sm font-black text-indigo-950 mb-1">School skills</h3>
            <p className="text-sm font-bold text-indigo-900">
              {Save.data.practice
                ? `${Save.data.practice.total} quest questions completed since ${Save.data.practice.since}`
                : 'Practice totals start with the next quest question.'}
            </p>
            <p className="text-xs text-slate-600 mb-2">
              Includes replays, partial quests and answers shown after hints. Retries count once.
              Tests are separate. Only some questions match the skills below.
              Older saves keep recent results but no totals.
            </p>
            <p className="text-xs text-slate-600 mb-2">
              Mastery uses up to 10 recent questions per skill from finished quests across days.
              Mastered means 8 of her last 10 first-try answers were right, on at least 2 different days.
            </p>
            <ul className="flex flex-col gap-1">
              {skillRows(Save.data).map((r: any) => (
                <li key={r.id} className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-slate-800">{r.label}
                    {Save.data.practice && <span className="block text-indigo-800">
                      Practiced {Save.data.practice.counts[r.id] || 0} times since {Save.data.practice.since}
                    </span>}
                  </span>
                  <span className="text-right">
                    <span
                      className={
                        'px-2 py-0.5 rounded-full font-black ' +
                        (r.status === 'mastered' ? 'bg-emerald-100 text-emerald-800'
                          : r.status === 'practicing' ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-100 text-slate-600')
                      }
                    >
                      {r.status === 'mastered' ? 'Mastered' : r.status === 'practicing' ? 'Practicing' : 'No sample'}
                    </span>
                    {r.status !== 'notstarted' && <span className="block text-xs text-slate-600">{r.detail}</span>}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Thursday practice test history (M3): what she built, and the words to practice */}
          <div className="p-4 bg-white rounded-2xl border-2 border-indigo-200 shadow-xs">
            <h3 className="text-sm font-black text-indigo-950 mb-1">Thursday tests</h3>
            {onStartTest && (
              <button
                onClick={onStartTest}
                className="mb-2 min-h-[44px] px-4 py-2 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-black shadow-sm active:scale-95"
              >
                Start the Thursday test with Zoe 📝
              </button>
            )}
            {(!Save.data.spellTests || Save.data.spellTests.length === 0) && (
              <p className="text-xs text-slate-600">No test yet. The button above starts one (it is not on Zoe's own screens).</p>
            )}
            {(Save.data.spellTests || []).map((t: any) => {
              const practice = wordsToPractice(t);
              return (
                <div key={t.weekOf} className="mt-2 first:mt-0">
                  <div className="text-xs font-black text-indigo-900">Week of {shortDay(t.weekOf)} {t.crown ? '👑' : ''}</div>
                  <ul className="text-xs text-slate-700">
                    {Object.keys(t.words).map((w) => (
                      <li key={w}>
                        <span className="font-bold">{w}</span>
                        {t.words[w].ok ? ' ✓' : ` · she built "${t.words[w].built}"`}
                        <span className="text-slate-400"> · {shortDay(t.words[w].date)}</span>
                      </li>
                    ))}
                    {t.dictation && (
                      <li>
                        <span className="font-bold">Sentence</span>
                        {t.dictation.ok ? ' ✓' : ` · she built "${t.dictation.built}"`}
                      </li>
                    )}
                  </ul>
                  {practice.length > 0 && (
                    <p className="text-xs font-bold text-amber-700 mt-1">Words to practice: {practice.join(', ')}</p>
                  )}
                </div>
              );
            })}
          </div>

          {/* Class sight words (ui.js _wordsBlock) */}
          <div className="p-4 bg-white rounded-2xl border-2 border-indigo-200 shadow-xs">
            <h3 className="text-sm font-black text-indigo-950 mb-1">This week's class words</h3>
            <p className="text-xs text-slate-600 mb-2">
              Type the sight words from school, separated by commas. Belle's Core level will use them (3 or more).
            </p>
            <input
              type="text"
              value={wordsInput}
              onChange={(e) => setWordsInput(e.target.value)}
              onKeyDown={stopKey}
              placeholder="jump, look, play"
              aria-label="Class sight words, separated by commas"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-400"
            />
            <div className="flex gap-2 mt-3">
              <button
                onClick={handleSaveWords}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs shadow-xs active:scale-95"
              >
                Save
              </button>
              <button
                onClick={handleClearWords}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs active:scale-95"
              >
                Clear
              </button>
            </div>
            <p className="text-xs font-bold text-emerald-600 mt-1">{wordsStat}</p>
          </div>

          {/* Each land: portrait, name, tier chip (landState, as ui.js _progressHtml) */}
          <div className="bg-white rounded-2xl border-2 border-amber-200 p-3 sm:p-4 shadow-xs">
            <h3 className="text-sm font-black text-amber-950 mb-2">Zoe's progress</h3>
            <div className="flex flex-col gap-2">
              {NPC_ORDER.map((id) => {
                const p = PRINCESSES[id];
                const isComplete = doneLands.includes(id);
                const tier = landState(ladderState[id]).tier;
                return (
                  <div
                    key={id}
                    className="p-2.5 rounded-xl border border-slate-200 bg-slate-50/60 flex items-center gap-2.5 text-xs"
                  >
                    <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 border border-amber-300 bg-white">
                      <img src={p?.portrait} alt={p?.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0 flex items-center justify-between gap-1">
                      <span className="font-black text-slate-900 truncate">
                        {p?.name} · {p?.landName}
                      </span>
                      <span className="font-extrabold text-[10px] px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-800 shrink-0">
                        Tier {tier} {isComplete ? '✨ Glowing' : ''}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Standards and what each land practices: the engine's own Parent Corner text */}
          <div dangerouslySetInnerHTML={{ __html: PARENT_CORNER_HTML }} />
        </div>

        {/* Back Button */}
        <button
          onClick={onBack}
          className="mt-4 w-full py-3 rounded-full bg-gradient-to-r from-amber-400 to-yellow-400 text-amber-950 font-black text-base shadow-md active:scale-95 shrink-0"
        >
          Return to Game
        </button>
      </div>
    </div>
  );
};
