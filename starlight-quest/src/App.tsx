import { SingingShells } from './components/SingingShells';
import React, { useState, useEffect, useRef } from 'react';
import {
  createWorld,
  SoundFX,
  Narrator,
  Input,
  installAudioCare,
  isIOS,
  canBypassSilentSwitch,
  startPadNav,
} from './engine-dom.js';
import {
  PRINCESSES,
  NPC_ORDER,
  QUESTS,
  WEEK,
  revealLines,
  BELLE_CLIP_DIR,
  setSchoolWords,
  setWeek,
  Save,
  buildRounds,
} from './engine-core.js';
import {
  todayKey,
  collectTreasure,
  rolloverTreasures,
  treasuresGotToday,
  landTreasureCount,
  TREASURES_PER_LAND,
  findsTotal,
  findsToday,
  TREASURE_LAND_NAMES,
  awardRowStar,
  ALL_SECRETS,
  foundSecret,
  createSecretTracker,
  clockLine,
  doublesLine,
  shapeLine,
  storyLine,
  sentenceLine,
  tallyLine,
  wordLine,
  plantLine,
  spellLine,
} from './engine-core.js';
import { builtSlotIds, openLandIds, today, shouldRunFinale, landState } from './engine-core.js';
import { startSpellTest, newTestLog, noteWrong, finishRound, recordSpellTest, readBackLines, CROWN_STARS } from './flow/spelltest.js';
import {
  createQuestbook,
  roundView,
  pick,
  nextRound,
  praiseLine,
  sortFirstLine,
} from './flow/questbook.js';
import { voiceText } from './flow/voice.js';
import { canPauseIn, walksAfterResume } from './flow/pause.js';
import { say as herSay, herLine, herGreeting } from './flow/say.js';
import { countPractice } from './flow/skills.js';
import { DRAG_START_PX } from './flow/playfix.js';
import { applyLang } from './i18n/lang.js';
import { shortHint, mergedLines } from './flow/playfix.js';
import { visualHtml } from './flow/visuals.js';
import {
  NPC_TO_LAND,
  questStart,
  roundsFor,
  restCard,
  questComplete,
  todayStarTarget,
  afterQuestCard,
  nextAfterQuest,
  kingdomsToAnnounce,
  markKingdomsSeen,
  kingdomCard,
} from './flow/outcomes.js';

import { HUD } from './components/HUD';
import { KingdomMap } from './components/KingdomMap';
import { followLine, followSay, arrivedLine } from './flow/kingdommap.js';
import { flewLine, flewSay } from './flow/flight.js';
import { pathGemSpots, pathGemsGot, collectPathGem, counterFinds, gemLine } from './flow/pathgems.js';
import { scootPlan, withBonus, expectedArrival, legLine, legSay, chipText, SCOOT_TEXT, LANTERN_TOTAL } from './flow/lanterns.js';
import { TitleModal } from './components/TitleModal';
import { spoken } from './flow/screens.js';
import { TutorialModal } from './components/TutorialModal';
import { DialogueModal } from './components/DialogueModal';
import { ChallengeModal, Feedback } from './components/ChallengeModal';
import { CelebrationModal } from './components/CelebrationModal';
import { PauseMenu } from './components/PauseMenu';
import { WardrobeModal } from './components/WardrobeModal';
import { TreasureBookModal } from './components/TreasureBookModal';
import { ParentCorner, type WeekForm } from './components/ParentCorner';
import { glenTunes } from './fx/rosewood.js';
import { bayouTunes } from './fx/bayouBand.js';
import { fjordTunes } from './fx/fjord.js';
import { gardenTunes } from './fx/moonrise.js';
import { islandTunes } from './fx/voyage.js';
import { seaNotes } from './fx/pearl.js';
import { installWorldFx, villageCheer, coveCheer, isleCheer, gardenCheer, glenCheer, bayouCheer, fjordCheer } from './fx/worldfx.js';
import { installHall } from './fx/hall.js';
import './fx/hall.css';
import { installNav, navApi } from './fx/navfx.js';
import { installAmbience, startAmbience, hushMusic } from './fx/ambience.js';
import { applyWeek, resetWeek, applyWords } from './flow/parent.js';
import { VirtualJoystick } from './components/VirtualJoystick';
import { DragWalk } from './components/DragWalk';
import { PrincessId } from './types';

const NPC_IDS = NPC_ORDER as PrincessId[];

// Let the star burst and happy hop play out before a full-screen card covers the world (main.js CELEBRATE_VIEW_MS).
const CELEBRATE_VIEW_MS = 1800;

type Phase = 'title' | 'tutorial' | 'roam' | 'scoot' | 'dialogue' | 'challenge' | 'celebrate' | 'finale';

interface Dialogue {
  id: number;
  npcId: PrincessId;
  kind: 'greeting' | 'praise';
  lines: string[];
  actionLabel?: string;
  secondaryLabel?: string;
  onSecondary?: () => void;
  onDone: () => void;
}

interface Card {
  kind: 'celebrate' | 'finale' | 'milestone' | 'rest';
  title: string;
  sub: string;
  emoji?: string;
  say?: string;
  voice?: string;
  actionLabel?: string;
  onContinue: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
}

export const App: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<any>(null);

  // The quest state lives in one plain object (src/flow/questbook.js). React state only re-renders.
  const qb = useRef<any>(null);
  const serialRef = useRef(0);
  const dialogueSerial = useRef(0);
  // Refs for the world hooks, which are created once at boot and must see the current phase.
  const phaseRef = useRef<Phase>('title');
  const pausedRef = useRef(false);
  // The princess Zoe is near, as the world reports it (the HUD talk button uses it, as E and tapping do).
  const nearNPCRef = useRef<PrincessId | null>(null);

  // Core Game State
  const [gameState, setGameStateRaw] = useState<Phase>('title');
  const setPhase = (p: Phase) => {
    phaseRef.current = p;
    setGameStateRaw(p);
  };

  const [paused, setPaused] = useState(false);
  const [flightName, setFlightName] = useState('');
  const [mapOpen, setMapOpen] = useState(false);
  const hall = useRef<ReturnType<typeof installHall> | null>(null);
  const [indoors, setIndoors] = useState(false);
  const [castleRoom,setCastleRoom]=useState('hall');
  const [praise,setPraise]=useState(0);
  useEffect(()=>{
    if(!praise)return;
    const end=window.setTimeout(()=>setPraise(0),2500);
    return ()=>window.clearTimeout(end);
  },[praise]);
  const [atDoors, setAtDoors] = useState(false);
  const [entering, setEntering] = useState(false);
  const gateGlow = useRef<HTMLDivElement>(null);
  const mapRef = useRef(false);
  mapRef.current = mapOpen;
  const mirror = useRef(false);
  const scootRef = useRef<any>(null);   // B4 lantern scoot: { plan, i } while she walks Jasmine's lanterns
  const [scootChip, setScootChip] = useState<string | null>(null);
  const [stopArmed, setStopArmed] = useState(false);   // Stop asks twice, so a stray tap does not end the walk
  const [mapPlayer, setMapPlayer] = useState({ x: 0, z: 4 });
  // Swallow a rapid second tap that would land on a newly mounted sheet.
  const sheetReady = useRef(0);
  const openCollection = (tab: 'wardrobe' | 'treasurebook') => {
    sheetReady.current = performance.now() + 320;
    setPauseTab(tab);
  };
  const [pauseTab, setPauseTab] = useState<
    'menu' | 'wardrobe' | 'treasurebook' | 'tutorial' | 'parent'
  >('menu');

  const [activeNPC, setActiveNPC] = useState<PrincessId | null>(null);
  useEffect(() => {
    if (activeNPC === 'aurora') return () => glenCheer();
    if (activeNPC === 'tiana') return () => bayouCheer();
    if (activeNPC === 'anna') return () => fjordCheer();
    if (activeNPC === 'jasmine') return () => gardenCheer();
    if (activeNPC === 'moana') return () => isleCheer();
    if (activeNPC === 'ariel') return () => coveCheer();
    if (activeNPC === 'cinderella') return () => villageCheer();
  }, [activeNPC]);
  const [interactPrompt, setInteractPrompt] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [daily, setTodayStar] = useState<PrincessId | undefined>(undefined);
  const [destination, setDestination] = useState<PrincessId | undefined>();
  const walkingTo = useRef<PrincessId | null>(null);
  const todayStar = destination || daily;
  useEffect(() => {
    navApi.setToday(todayStar || null);
    worldRef.current?.setTodayStar(todayStar || null);
  }, [todayStar]);
  const [renderFailed, setRenderFailed] = useState(false);
  const [tapMark, setTapMark] = useState<{ x:number, y:number, id:number } | null>(null);

  // Quest view state (the flow decides; these only draw it)
  const [view, setView] = useState<any>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [questStep, setQuestStep] = useState<{ current: number; total: number } | undefined>(undefined);
  const [dialogue, setDialogue] = useState<Dialogue | null>(null);
  const [card, setCard] = useState<Card | null>(null);

  // Progress State
  const [stars, setStars] = useState(0);
  const [doneLands, setDoneLands] = useState<string[]>([]);
  const [treasuresToday, setTreasuresToday] = useState(0);
  const [treasuresTotal, setTreasuresTotal] = useState(50);
  const [unlockedMilestones, setUnlockedMilestones] = useState<string[]>([]);
  const [currentOutfit, setCurrentOutfit] = useState<any>({});
  const [foundSecrets, setFoundSecrets] = useState<string[]>([]);
  const [muted, setMuted] = useState(false);
  const [ladderState, setLadderState] = useState<Record<string, any>>({});
  const [schoolWords, setSchoolWordsState] = useState<string[]>([]);

  // Secret tracker ref
  const shellTap = useRef<null | (() => void)>(null);
  const secretTrackerRef = useRef(createSecretTracker());

  // A pop-up message is read aloud too (Q2). `say`: custom spoken words, or false when something else is already speaking.
  const showToast = (msg: string, duration = 3000, say?: string | false) => {
    if (say !== false) Narrator.speakText(say || spoken(msg), { pitch: 1.15, rate: 0.95 });
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, duration);
  };

  // The 💎 counter: land treasures plus path gems found today, never past its total (no new currency).
  const finds = (day: string) => {
    const open = openLandIds();
    return counterFinds(findsToday(Save.data, day, open), pathGemsGot(Save.data, day).length, findsTotal(open));
  };
  // Today's path gems not yet picked up (new spots every day).
  const gemsLeft = (day: string) => {
    const got = pathGemsGot(Save.data, day);
    return pathGemSpots(day).filter((g: any) => !got.includes(g.id));
  };
  const gemDayRef = useRef('');
  const refreshGems = (day: string) => { gemDayRef.current = day; navApi.setGems(gemsLeft(day)); };
  const onPathGem = (id: string) => {
    const day = todayKey();
    if (day !== gemDayRef.current) { refreshGems(day); setTreasuresToday(finds(day)); return; }   // past midnight: today's gems, not yesterday's
    if (!collectPathGem(Save.data, id, day)) return;
    Save.save();
    SoundFX.chime();
    const n = finds(day);
    setTreasuresToday(n);
    // Chime and sparkle only: no voice per gem, so a row of gems never cuts itself (or a princess) off.
    showToast(`💎 +1 gem! ${gemLine(n, findsTotal(openLandIds()))} ✨`, 2200, false);
  };

  // Grass friends (Nov 17): each has its own little sound. Sound effects only (no words), so they never talk over a princess.
  const critterSound = (kind: string) => {
    if (kind === 'butterfly') SoundFX.sparkle();
    else if (kind === 'bunny') { SoundFX.pop(); window.setTimeout(() => { if (!pausedRef.current) SoundFX.pop(); }, 260); window.setTimeout(() => { if (!pausedRef.current) SoundFX.pop(); }, 520); }
    else SoundFX.chime();
  };

  // Reveal secrets & sticker rewards (main.js revealSecret)
  const revealSecret = (id: string) => {
    const def = ALL_SECRETS.find((x: any) => x.id === id);
    if (!def) return;
    let line: string;
    if (id === 'clock') {
      const c = clockLine();
      if (worldRef.current) worldRef.current.setClockTime(c.h, c.m);
      line = c.say;
    } else if (id === 'icetwins') line = doublesLine().say;
    else if (id === 'shellrhyme') line = ''; // Recorded pair already played by SingingShells.
    else if (id === 'shapestones') line = shapeLine().say;
    else if (id === 'storylanterns') line = storyLine().say;
    else if (id === 'sentenceflags') line = sentenceLine().say;
    else if (id === 'tallymarks') line = tallyLine().say;
    else if (id === 'wordgarden') line = wordLine().say;
    else if (id === 'bookstack') {
      const sp = spellLine(WEEK.spelling);
      line = sp.say;
      showToast(`📚 ${sp.show}`, 3000, false);
    } else line = plantLine().say;

    SoundFX.chime();
    if (line) Narrator.speakExact(def.npc, line);
    if (line && id !== 'bookstack') showToast(`${def.emoji} ${line}`, 3000, false);

    if (foundSecret(Save.data, id)) {
      Save.save();
      setFoundSecrets([...Save.data.secrets]);
      setTimeout(() => {
        showToast(`New sticker: ${def.label}! ${def.emoji}`, 3000, id === 'shellrhyme' ? false : undefined);
      }, 2600);
    }
  };

  // Toggle Mute
  const handleToggleMute = () => {
    SoundFX.pop();
    const newMuted = !muted;
    Narrator.setMuted(newMuted);
    if (newMuted) hushMusic();
    Save.data.muted = newMuted;
    Save.save();
    setMuted(newMuted);
  };

  // Toggle Pause
  // Pause anytime (Nov 16): also during a talk, a question or a card. The quest is not touched: the talk or question
  // stays mounted under the menu (inert, so nothing can be tapped through), and it is read again on Resume.
  const handleTogglePause = () => {
    if (!canPauseIn(phaseRef.current)) return;
    const nextPaused = !pausedRef.current;
    pausedRef.current = nextPaused;
    setPaused(nextPaused);
    if (!nextPaused && scootRef.current && scootRef.current.pending && phaseRef.current === 'scoot') window.setTimeout(() => arriveLeg(), 0);
    mirror.current = false;
    setPauseTab('menu');
    // The world keeps running under the pause menu (it delivers the gamepad resume key); see the cover rule at boot.
    // Walking input comes back only where she walks, never under a talk or a question.
    if (worldRef.current && !hall.current?.active) worldRef.current.setInputEnabled(!nextPaused && walksAfterResume(phaseRef.current));
    if (nextPaused) {
      Narrator.stop();
    }
  };

  // Pause holds the map's firefly trail still too (the world keeps drawing under the menu). The new layer reads pausedRef itself.
  // Resuming in the middle of a flight keeps walking off until she lands (the landing gives it back).
  useEffect(() => {
    try { worldRef.current?.freezeTrail?.(paused); } catch (e) { /* decoration only */ }
    if (!paused && navApi.isFlying()) worldRef.current?.setInputEnabled(false);
  }, [paused]);

  // Resume only ever un-pauses (a double tap on Resume must not pause again).
  const handleResume = () => { if (pausedRef.current) handleTogglePause(); };

  // ---------- quest flow ----------

  // Show the flow's next round (main.js startRound): the view carries the choices, narrowing and voice.
  const showRound = (npcId: PrincessId) => {
    const q = qb.current;
    if (!q) return;
    const v = roundView(q);
    const voice = voiceText(npcId, v.round, v.choices) + (v.round.sort ? ' ' + sortFirstLine(v.round.sort) : '');
    serialRef.current += 1;
    setView({ ...v, voiceText: voice, visualHtml: visualHtml(npcId, v.round), serial: serialRef.current });
    setFeedback(null);
    setQuestStep({ current: Math.min(q.roundIdx + 1, q.rounds.length), total: q.rounds.length });
    setPhase('challenge');
  };

  const openDialogue = (d: Omit<Dialogue, 'id'>) => {
    dialogueSerial.current += 1;
    const id = dialogueSerial.current;
    const done = d.onDone;
    const second = d.onSecondary;
    setDialogue({ ...d, id, onDone: () => { setDialogue(null); done(); }, onSecondary: second ? () => { setDialogue(null); second(); } : undefined });
  };

  // Follow the same daily objective as the HUD. A deliberate return visit can still replay a land.
  const showRest = (npcId: PrincessId, revisit = false) => {
    const next = todayStarTarget(Save.data, today()) as PrincessId | null;
    const label = next && !revisit ? `Next: ${PRINCESSES[next].name}` : 'Play again';
    const r = restCard(npcId);
    setPhase('dialogue');
    setInteractPrompt(null);
    setCard({
      kind: 'rest',
      title: next && !revisit ? 'Ready for another adventure?' : r.title,
      sub: next && !revisit ? PRINCESSES[next].landName : r.sub,
      say: next && !revisit ? label : r.speak,
      voice: npcId,
      actionLabel: 'Back to world',
      onContinue: () => { setCard(null); endToRoam(); },
      secondaryLabel: label,
      onSecondary: () => {
        setCard(null);
        if (!next || revisit) { startQuest(npcId, { again: true }); return; }
        endToRoam();
        pickKingdom(next, 'fly', () => startQuest(next));
      },
    });
  };

  // B2: the Kingdom Map. Opens only while roaming; the world pauses behind it (cover observer).
  const openMap = () => {
    if (phaseRef.current !== 'roam' || pausedRef.current || !worldRef.current || navApi.isFlying()) return;
    try { const p = worldRef.current.getPlayerXZ(); if (p) setMapPlayer({ x: p.x, z: p.z }); } catch (e) { /* keep the last spot */ }
    worldRef.current.setInputEnabled(false);
    setMapOpen(true);
  };
  const closeMap = () => {
    setMapOpen(false);
    worldRef.current?.setInputEnabled(!hall.current?.active);
  };
  const pickKingdom = (npcId: string, mode: 'fly' | 'walk' = 'walk', onArrival?: () => void) => {
    if (navApi.isFlying()) return;
    hall.current?.leave(true);
    closeMap();
    if (!PRINCESSES[npcId]) return;
    walkingTo.current = null;
    setDestination(npcId as PrincessId);
    const landName = PRINCESSES[npcId].landName;
    if (mode === 'fly') {
      // A short sparkle flight (under 2 s, src/fx/navfx.js). No walking while she is in the air.
      worldRef.current?.clearTrail(); navApi.setFirefliesActive(false);
      worldRef.current?.setInputEnabled(false);
      const flying = navApi.flyTo(npcId, () => {
        setDestination(npcId as PrincessId);
        setFlightName('');
        if (phaseRef.current === 'roam' && !pausedRef.current) worldRef.current?.setInputEnabled(true);
        SoundFX.chime();
        if (onArrival) { onArrival(); return; }
        showToast(flewLine(landName), 3000, flewSay(landName));
      });
      if (flying) { setFlightName(landName); SoundFX.sparkle(); return; }
      worldRef.current?.setInputEnabled(true);   // could not fly (world not drawn yet): walk with the fireflies instead
    }
    let lit = false;
    try { lit = !!worldRef.current?.showTrail(npcId); } catch (e) { /* decoration only */ }
    const name = PRINCESSES[npcId].landName;
    if (lit) { walkingTo.current = npcId as PrincessId; navApi.setFirefliesActive(true); showToast(followLine(name), 3500, followSay(name)); }
    else showToast(`${name} is right here!`, 3000, spoken(`${name} is right here!`));
  };

  // The world only announces a change of neighbour. Refresh on exit too,
  // so Zoe can speak again without walking away and back.
  const updateProximity = (npcId: string | null) => {
    nearNPCRef.current = npcId && PRINCESSES[npcId] ? (npcId as PrincessId) : null;
    if (npcId && walkingTo.current && walkingTo.current !== npcId && phaseRef.current === 'roam') {
      walkingTo.current = null;
      worldRef.current?.clearTrail();
      navApi.setFirefliesActive(false);
      setDestination(npcId as PrincessId);
    }
    if (phaseRef.current !== 'roam' || pausedRef.current || !npcId || !PRINCESSES[npcId]) {
      setInteractPrompt(null);
      return;
    }
    const c = Input.describeControls();
    const name = PRINCESSES[npcId].name;
    setInteractPrompt(c.gamepad
      ? `💬 Press ✕ to talk to ${name} ✨`
      : c.touch
        ? `💬 Tap ${name} to talk ✨`
        : `💬 Click ${name} (or press E) ✨`);
  };

  // Talk to a princess: the same guard as js/main.js onInteractRequest. Used by E, tapping her and the HUD button.
  const requestInteract = (npcId: string | null) => {
    if (phaseRef.current !== 'roam' || pausedRef.current || navApi.isFlying()) return;
    if (!npcId || !QUESTS[npcId]) return;
    startQuest(npcId as PrincessId);
  };

  // ---- B4 lantern scoot (Jasmine): walk to each lantern, answer one round, the lantern lights. The graded quest stays five rounds. ----
  const resetLanterns = () => { for (let i = 0; i < LANTERN_TOTAL; i++) worldRef.current?.gardenLantern?.(i, 'reset'); };
  const beginLeg = (i: number) => {
    const w = worldRef.current, sc = scootRef.current;
    if (!w || !sc) return;
    const step = sc.plan.steps[i];
    if (!step) { endScoot(); completeQuest(); return; }
    sc.i = i;
    setStopArmed(false);
    setPhase('scoot');
    setView(null);
    setFeedback(null);
    setDialogue(null);
    w.unfocus();
    w.setInputEnabled(true);
    if (step.lantern != null) w.gardenLantern(step.lantern, 'next');
    try { if (step.lantern != null) w.showTrailTo(expectedArrival(step), sc.spots[step.lantern]); else w.showTrail('jasmine'); } catch (e) { /* decoration only */ }
    setScootChip(chipText(step, sc.plan.n));
    showToast(legLine(step), 3500, legSay(step));
  };
  const beginScoot = (): boolean => {
    const w = worldRef.current, q = qb.current;
    if (!w || !q || q.test || !w.gardenLanternXZ) return false;
    const spots = [];
    for (let i = 0; i < LANTERN_TOTAL; i++) { const s = w.gardenLanternXZ(i); if (!s) return false; spots.push(s); }
    const tier = landState(Save.data.ladder.jasmine).tier;
    const plan = scootPlan(tier, spots, w.getPlayerXZ());
    const rounds = withBonus(q.rounds, () => buildRounds('jasmine', Math.random, { tier, review: [] }), plan.total).slice(0, plan.total);
    if (rounds.length < plan.total) return false;   // could not make enough rounds: play the ordinary quest, untouched
    q.rounds = rounds;
    scootRef.current = { plan, spots, i: 0 };
    for (let i = 0; i < LANTERN_TOTAL; i++) w.gardenLantern(i, 'off');
    beginLeg(0);
    return true;
  };
  const arriveLeg = () => {
    if (!scootRef.current || phaseRef.current !== 'scoot') return;
    if (pausedRef.current) { scootRef.current.pending = true; return; }   // she slid up to the lantern as she paused: ask when she resumes
    scootRef.current.pending = false;
    worldRef.current?.clearTrail(); navApi.setFirefliesActive(false);
    worldRef.current?.setInputEnabled(false);
    setScootChip(null);
    setToastMsg(null);
    showRound('jasmine');
  };
  const endScoot = (keepLights = false) => {
    scootRef.current = null;
    setScootChip(null);
    setStopArmed(false);
    if (!keepLights) resetLanterns();   // after a finished quest the last lantern stays lit until she is back to roaming (endToRoam)
    worldRef.current?.clearTrail(); navApi.setFirefliesActive(false);
  };
  const stopScoot = () => {
    if (!stopArmed) { setStopArmed(true); window.setTimeout(() => setStopArmed(false), 3000); return; }
    endScoot(); Narrator.stop(); endToRoam();
  };

  // Start Quest with NPC (main.js startQuest)
  const startQuest = (npcId: PrincessId, opts: { again?: boolean } = {}) => {
    walkingTo.current = null;
    const d = questStart(Save.data, npcId, opts, today());
    setActiveNPC(npcId);
    setPhase('dialogue');
    if (worldRef.current) {
      worldRef.current.clearTrail?.(); navApi.setFirefliesActive(false);
      worldRef.current.setInputEnabled(false);
      worldRef.current.focus(npcId);
    }
    setInteractPrompt(null);
    if (d.kind === 'rest') {
      // The Thursday test is for grown-ups to start (Parent Corner), so Belle no longer offers it here (play-test fix 5).
      showRest(npcId, true);
      return;
    }
    qb.current = createQuestbook(npcId, roundsFor(Save.data, npcId));
    // Back in a glowing land: she greets Zoe with her recorded hello (when she has one that fits).
    const hello = d.practice && !d.again ? herGreeting(npcId) : undefined;
    openDialogue({
      npcId,
      kind: d.dialogue.kind,
      lines: hello ? [hello, 'Welcome back, Zoe! My land is glowing because of you! 💖'] : d.dialogue.lines,
      actionLabel: d.practice ? undefined : 'Start Quest! ⭐',
      onDone: () => { if (npcId === 'jasmine' && beginScoot()) return; showRound(npcId); },
    });
  };

  // Parent Corner > Thursday tests > Start: close the pause menu and go straight to Belle's test (grown-ups only, fix 5).
  const startTestFromParent = () => {
    if (phaseRef.current !== 'roam' && phaseRef.current !== 'scoot') return;
    if (scootRef.current) endScoot();
    pausedRef.current = false;
    setPaused(false);
    setPauseTab('menu');
    setMapOpen(false);
    setInteractPrompt(null);
    if (worldRef.current) {
      worldRef.current.clearTrail?.(); navApi.setFirefliesActive(false);
      worldRef.current.setInputEnabled(false);
      worldRef.current.focus('belle');
    }
    beginSpellTest();
  };

  // ---- Thursday practice test (M3): the questbook runs it with qb.test set; no ladder, review queue or rest rule is touched. ----
  const beginSpellTest = () => {
    const tier = landState(Save.data.ladder.belle).tier;
    const q = createQuestbook('belle', startSpellTest(Save.data, tier));
    q.test = { log: newTestLog() };
    qb.current = q;
    setActiveNPC('belle');
    showRound('belle');
  };

  // The test is over: file the results, Belle reads the words back, then the test crown (+3 stars the first time for that week).
  const finishSpellTest = () => {
    const q = qb.current;
    if (!q || !q.test) return;
    const { firstCrown } = recordSpellTest(Save.data, q.test.log, today());
    if (firstCrown) Save.data.stars += CROWN_STARS;
    Save.save();
    setStars(Save.data.stars);
    setView(null);
    setFeedback(null);
    const rounds = q.rounds;
    openDialogue({
      npcId: 'belle',
      kind: 'praise',
      lines: readBackLines(rounds),
      onDone: () => {
        SoundFX.chime();
        setPhase('dialogue');
        setCard({
          kind: 'milestone',
          title: 'Test crown! 👑',
          sub: firstCrown ? `You finished your test! ⭐ +${CROWN_STARS} stars` : 'You finished your test again! Great practice!',
          emoji: '👑',
          say: firstCrown ? `You earned a test crown! Plus ${CROWN_STARS} stars!` : 'You finished your test again! Great practice!',
          voice: 'belle',
          onContinue: () => {
            setCard(null);
            const m = afterQuestCard(Save.data, 'belle');
            if (!m) { endToRoam(); return; }
            Save.save();
            setUnlockedMilestones([...Save.data.milestones]);
            setCard({ kind: 'milestone', title: m.title, sub: m.sub, emoji: m.emoji, say: m.say, voice: 'belle', onContinue: () => { setCard(null); endToRoam(); } });
          },
        });
      },
    });
  };

  // A pick from the challenge view goes to the flow, which decides what the view shows next.
  const handlePick = (pickedId: string, info?: any) => {
    const q = qb.current;
    if (!q || !view || pausedRef.current) return;   // a paused question never answers (controller, stray tap)
    const npcId = q.npcId as PrincessId;
    const round = view.round;
    // A test never gives per-word stars or shards: pick() works on a scratch save.
    const kind = pick(q, pickedId, view.correctId, q.test ? { stars: 0, done: ['belle'], shards: { belle: 0 } } : Save.data);

    if (q.test && kind === 'spellwrong') noteWrong(q.test.log, info && info.index, info && info.tile);
    if (q.test && kind === 'correct') finishRound(q.test.log, round, today());

    if (!q.test && (kind === 'correct' || kind === 'reveal')) {
      countPractice(Save.data, npcId, round, today());
      Save.save();
      setStars(Save.data.stars);
    }
    if (kind === 'correct') {
      if (q.test) SoundFX.chime(); else SoundFX.star();
      // Her recorded praise on rounds 1, 3 and 5 (when she has one in this language); the usual lines otherwise.
      const praise = (!q.test && q.roundIdx % 2 === 0 && herLine(npcId, 'praise')) || praiseLine();
      herSay(npcId, praise);
      setFeedback({ kind, pickedId, correctId: view.correctId, message: q.test ? `Lovely! ${praise}` : `⭐ +1 star! ${praise}` });
    } else if (kind === 'reveal') {
      // Third miss: show the answer gently and count it as done (no star).
      SoundFX.retry();
      const { shown, say } = revealLines(round);
      Narrator.speakExact(npcId, say);
      setFeedback({ kind, pickedId, correctId: view.correctId, message: shown });
    } else if (kind === 'retry') {
      // Gentle retry: never reveal the answer, never penalize. One short hint line, shown and spoken; the cards
      // wiggle and work again by themselves after about a second (onRetryReady), no "Try again" button.
      SoundFX.retry();
      // First miss: her recorded "almost" line in front of the hint (only when she has one), then the hint.
      const enc = !q.test && q.misses === 1 ? herLine(npcId, 'encourage') : undefined;
      const lead = enc ? enc + ' ' : '';
      herSay(
        npcId,
        lead + shortHint(round.hintSay || round.hint),
        round.sound ? () => Narrator.playClip(BELLE_CLIP_DIR + round.sound) : undefined
      );
      setFeedback({ kind, pickedId, correctId: null, message: lead + shortHint(round.hint) });
    } else if (kind === 'spellwrong') {
      SoundFX.retry();
      const say = shortHint((info && info.say) || round.hintSay || round.hint);
      Narrator.speakExact(npcId, say);
      setFeedback({ kind, pickedId, correctId: null, message: shortHint((info && info.say) || round.hint) });
    } else if (kind === 'sortwrong') {
      SoundFX.retry();
      // The word hops back to its place (ChallengeModal) and the hint is spoken.
      const say = shortHint(info || round.hint);
      Narrator.speakExact(npcId, say);
      setFeedback({ kind, pickedId, correctId: null, message: say });
    }
  };

  // The wrong-pick wiggle is over: the cards take taps again. After a second miss the choices narrow to two (F7) in
  // place, without a new screen, so the hint she is hearing is not cut off and the question is not read again.
  const handleRetryReady = () => {
    const q = qb.current;
    if (!q) return;
    setFeedback((f) => (f && f.kind === 'retry' ? { ...f, pickedId: '' } : f));
    if (q.misses < 2) return;
    setView((prev: any) => {
      if (!prev || prev.round !== q.rounds[q.roundIdx] || prev.round.sort || prev.tileRound) return prev;
      const v = roundView(q);
      return { ...prev, choices: v.choices, correctId: v.correctId, voiceText: voiceText(q.npcId, v.round, v.choices) };
    });
  };

  // Next after a locked round (main.js: revealAnswer's onNext = startRound or nextRound).
  const handleAdvance = () => {
    const q = qb.current;
    if (!q || !feedback || pausedRef.current) return;
    const f = feedback;
    setFeedback(null);
    SoundFX.pop();
    Narrator.stop();
    if (f.kind === 'retry') {
      showRound(q.npcId);
      return;
    }
    const sc = scootRef.current;
    if (sc) {
      const step = sc.plan.steps[sc.i];
      if (step && step.lantern != null) worldRef.current?.gardenLantern(step.lantern, 'lit');
      SoundFX.chime();
      if (nextRound(q)) { endScoot(true); completeQuest(); } else beginLeg(sc.i + 1);
      return;
    }
    if (nextRound(q)) { if (q.test) finishSpellTest(); else completeQuest(); }
    else showRound(q.npcId);
  };

  // The quest is over (main.js completeQuest). Saves here, as main.js does on each path.
  const completeQuest = () => {
    const q = qb.current;
    if (!q) return;
    const npcId = q.npcId as PrincessId;
    const out = questComplete(Save.data, npcId, q.results, today());
    setStars(Save.data.stars);
    setDoneLands([...Save.data.done]);
    setLadderState({ ...Save.data.ladder });
    setDestination(undefined);
    if (out.todayStar !== undefined) {
      try { worldRef.current?.setTodayStar(out.todayStar); } catch (e) { /* decoration only */ }
      // The "Today" chip, the map's star and the guiding sparkle trail move to the next princess too.
      setTodayStar((out.todayStar || undefined) as PrincessId | undefined);
      navApi.setToday(out.todayStar || null);
    }

    const practice = out.kind === 'practice';
    const m = afterQuestCard(Save.data, npcId);
    if (m) setUnlockedMilestones([...Save.data.milestones]);
    const k = kingdomsToAnnounce(Save.data);
    const news = k && kingdomCard(k.first, k.names);
    Save.save();
    if (practice && !m && !news) {
      SoundFX.chime();
      showRest(npcId);
      return;
    }

    setPhase('celebrate');
    const P = PRINCESSES[npcId];
    if (!practice) {
      worldRef.current?.setNPCState(npcId, 'done');
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
        worldRef.current?.celebrate(NPC_TO_LAND[npcId]);
    }
    // One reward summary, then one choice (or the crown). Never reopen a card after leaving.
    const summary = [
      !practice && `You earned the ${P.landName} star shard! ⭐ +3 stars`,
      m && m.title, m && m.sub, news && news.title, news && news.sub,
    ].filter(Boolean).join(' ');
    setTimeout(() => {
      if (qb.current !== q) return;
      setCard({
        kind: practice ? 'milestone' : 'celebrate',
        title: `${P.name}'s land is glowing!`,
        sub: summary,
        voice: npcId,
        say: practice ? summary : QUESTS[npcId].complete.join(' '),
        onContinue: () => {
          setCard(null);
          if (news) { markKingdomsSeen(Save.data); Save.save(); }
          const nx = nextAfterQuest(Save.data, npcId, { practice, npcIds: NPC_IDS, builtCount: builtSlotIds().length });
          if (nx.kind === 'finale') runFinale();
          else showRest(npcId);
        },
      });
    }, CELEBRATE_VIEW_MS);
  };

  // Grand finale (main.js runFinale).
  const runFinale = () => {
    const q = qb.current;
    setPhase('finale');
    worldRef.current?.setCastleCrown(true);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      NPC_IDS.forEach((id, i) => setTimeout(() => qb.current === q && worldRef.current?.celebrate(NPC_TO_LAND[id]), i * 120));
    setTimeout(() => qb.current === q && setCard({
      kind: 'finale',
      title: 'The Starlight Crown is Restored! 👑',
      sub: 'All ten lands are glowing together across the kingdom! You did it, Princess Zoe!',
      onContinue: () => { setCard(null); endToRoam(); },
    }), CELEBRATE_VIEW_MS);
  };

  const endToRoam = () => {
    if (!scootRef.current) resetLanterns();
    qb.current = null;
    setActiveNPC(null);
    setView(null);
    setFeedback(null);
    setDialogue(null);
    setPhase('roam');
    updateProximity(nearNPCRef.current);
    if (worldRef.current) {
      worldRef.current.setInputEnabled(true);
      worldRef.current.unfocus();
    }
  };

  const leaveAdventure = (title: boolean) => {
    hall.current?.leave(true);
    Narrator.stop();
    pausedRef.current = false;
    setPaused(false);
    setCard(null);
    setToastMsg(null);
    setInteractPrompt(null);
    setMapOpen(false);
    navApi.cancelFlight();
    setFlightName('');
    endScoot();
    endToRoam();
    if (title) {
      hushMusic();
      worldRef.current?.setInputEnabled(false);
      setPhase('title');
    }
  };

  // The New kingdoms card (Q6). Returns true when a card was shown; `then` runs when it is dismissed.
  const showKingdomCard = (then: (() => void) | null): boolean => {
    const k = kingdomsToAnnounce(Save.data);
    if (!k) return false;
    const c = kingdomCard(k.first, k.names);
    setCard({
      kind: 'milestone',
      title: c.title,
      sub: c.sub,
      emoji: c.emoji,
      onContinue: () => {
        markKingdomsSeen(Save.data);
        Save.save();
        setCard(null);
        if (then) then();
      },
    });
    return true;
  };

  // Title -> world (main.js enterWorld).
  const enterWorld = () => {
    startAmbience();   // also after How to Play (the tutorial's last tap is a gesture too); safe to call again
    setPhase('roam');
    updateProximity(nearNPCRef.current);
    if (worldRef.current) worldRef.current.setInputEnabled(true);
    showToast('Walk to a princess and say hello! 👑', 3000, false);   // the welcome line below says it
    // New kingdoms: the big card the first time (only once she has finished a quest, Q6), a short card when a kingdom opens later.
    const k = showKingdomCard(null);
    if (isIOS() && !canBypassSilentSwitch()) {
      setTimeout(() => showToast('🔔 No sound? Flip the silent switch off and turn the volume up.', 3000, false), 2500);
    }
    const c = Input.describeControls();
    const how = c.gamepad ? 'press ✕' : c.touch ? 'tap her' : 'click her or press E';
    // After this tap's screen change, so the Title / How to Play cleanup cannot cut it off. A New kingdoms card speaks instead.
    if (!k) {
      setTimeout(() => {
        Narrator.speakText(
          `Welcome to Starlight Quest! Walk to a princess and ${how} to say hello.`,
          { pitch: 1.15, rate: 0.95 }
        );
      }, 0);
    }
  };

  // Start Adventure from Title
  const handleStartTitle = () => {
    SoundFX.ensure();
    startAmbience();   // inside the Start tap, so iOS lets the background sound play
    SoundFX.chime();
    Save.data.started = true;
    Save.save();

    let seen = false;
    try {
      seen = !!window.localStorage.getItem('zsq_tutorial_seen_v1');
    } catch (e) {}

    if (seen) {
      enterWorld();
    } else {
      setPhase('tutorial');
    }
  };

  // 1. Initialize Game & 3D World (boot once; no StrictMode in main.tsx)
  useEffect(() => {
    Save.load();
    const day = todayKey();
    let coverObserver: MutationObserver | null = null;
    rolloverTreasures(Save.data, day);
    setSchoolWords(Save.data.schoolWords);
    setWeek(Save.data.week);
    applyLang(Save.data.lang === 'ES' ? 'ES' : 'EN');
    Narrator.setMuted(!!Save.data.muted);

    // Sync state from Save
    setStars(Save.data.stars || 0);
    setDoneLands(Save.data.done || []);
    setUnlockedMilestones(Save.data.milestones || []);
    setCurrentOutfit(Save.data.outfit || {});
    setFoundSecrets(Save.data.secrets || []);
    setMuted(!!Save.data.muted);
    setLadderState(Save.data.ladder || {});
    setSchoolWordsState(Save.data.schoolWords || []);

    const openLands = openLandIds();
    setTreasuresToday(finds(day));
    setTreasuresTotal(findsTotal(openLands));

    try {
      const t = todayStarTarget(Save.data, today());
      if (t !== undefined) setTodayStar((t || undefined) as PrincessId | undefined);
      navApi.setToday(t || null);
    } catch (e) {}

    // Init Input, audio care and the 3D Canvas
    Input.init();
    // A keyup can go to another tab. Drop held keys and queued actions on focus loss.
    const releaseKeys = () => {
      Input._keys = Object.create(null);
      Input._interactEdge = Input._pauseEdge = false;
    };
    window.addEventListener('blur', releaseKeys);
    document.addEventListener('visibilitychange', releaseKeys);
    startPadNav();
    installAudioCare();
    const tap = (e: MouseEvent) => {
      if ((e.target as Element)?.closest?.('button:enabled')) SoundFX.soft(440, 0.11, 0.115);
    };
    document.addEventListener('click', tap, true);
    Input.onGamepadChange = (connected: boolean) => {
      showToast(connected
        ? '🎮 Controller connected! Left stick walks, ✕ talks.'
        : '🎮 Controller disconnected.', 3000, false);
    };

    Save.onWriteError = () => showToast("This device can't save right now. Ask a grown-up for help.", 6500, false);
    const displayError = () => {
      Narrator.stop();
      hushMusic();
      worldRef.current?.setInputEnabled(false);
      setRenderFailed(true);
    };
    if (containerRef.current) try {
      // Visual polish layer (lights, shadows, bloom, land moods, idle motion): wraps the renderer before the world draws.
      installWorldFx();
      // Getting around (Nov 17): the guiding sparkle trail to today's princess. Stands still while paused.
      installNav({ getPhase: () => hall.current?.active ? 'castle' : phaseRef.current, isPaused: () => pausedRef.current, onGem: (id: string) => onPathGem(id),
        onCritter: (kind: string) => critterSound(kind) });
      refreshGems(day);
      // Gentle background sound per land (made in code; Parent Corner has Off / Soft / Medium).
      installAmbience({ getXZ: () => { try { return worldRef.current?.getPlayerXZ() || null; } catch (e) { return null; } }, getPhase: () => phaseRef.current, isPaused: () => pausedRef.current, flying: () => navApi.isFlying() });
      const world = createWorld(containerRef.current, {
        onRenderError: displayError,
        dragThreshold: DRAG_START_PX,
        onTap(x: number, y: number) {
          setTapMark({ x, y, id: performance.now() });
        },
        onGroundTap() {
          if (phaseRef.current === 'roam') showToast('Drag the crown to walk', 1600, false);
        },
        onLandChange(id: PrincessId | null) {
          if (phaseRef.current !== 'roam' || navApi.isFlying()) return;
          // Preserve an explicit Walk route when leaving the departure land.
          if (walkingTo.current) return;
          setDestination(id || undefined);
        },
        onTrailArrived(npcId: string) {
          const sc = scootRef.current;
          if (sc && phaseRef.current === 'scoot') { if (npcId === expectedArrival(sc.plan.steps[sc.i])) arriveLeg(); return; }
          walkingTo.current = null;
          navApi.setFirefliesActive(false);
          if (phaseRef.current !== 'roam' || !PRINCESSES[npcId]) return;
          const nm = PRINCESSES[npcId].landName;
          showToast(arrivedLine(nm), 3000, spoken(arrivedLine(nm)));
        },
        onNearNPC: updateProximity,
        onWalkEdge() {
          if (!pausedRef.current) showToast('The flowers mark the edge. Walk along them!', 4200);
        },
        onInteractRequest(npcId: string) {
          requestInteract(npcId);
        },
        onPauseRequest() {
          handleTogglePause();
        },
        onWorldTap(kind: string) {
          if (phaseRef.current !== 'roam' || pausedRef.current) return;
          if (kind === 'pearl-song' && shellTap.current) return shellTap.current();
          if (Object.hasOwn(fjordTunes, kind)) {
            fjordTunes[kind as keyof typeof fjordTunes].forEach((hz, i) => SoundFX.soft(hz, .11, .34, i * .14));
          } else if (Object.hasOwn(bayouTunes, kind)) {
            bayouTunes[kind as keyof typeof bayouTunes].forEach((hz, i) => SoundFX.soft(hz, .11, .34, i * .14));
          } else if (Object.hasOwn(glenTunes, kind)) {
            glenTunes[kind as keyof typeof glenTunes].forEach((hz, i) => SoundFX.soft(hz, .1, .34, i * .14));
          } else if (Object.hasOwn(gardenTunes, kind)) {
            gardenTunes[kind as keyof typeof gardenTunes].forEach((hz, i) => SoundFX.soft(hz, .1, .4, i * .15));
          } else if (Object.hasOwn(islandTunes, kind)) {
            islandTunes[kind as keyof typeof islandTunes].forEach((hz, i) => SoundFX.soft(hz, .1, .34, i * .16));
          } else if (Object.hasOwn(seaNotes, kind)) {
            seaNotes[kind as keyof typeof seaNotes].forEach((hz, i) => SoundFX.soft(hz, .11, .32, i * .13));
          } else if (kind === 'coach-bell') {
            [988,1318].forEach((hz,i) => SoundFX.soft(hz,.1,.45,i*.23));
          } else if (kind === 'coach-mouse') {
            [1047,1568,1047].forEach((hz,i) => SoundFX.soft(hz,.085,.13,i*.13));
          } else if (kind === 'pumpkin-coach') {
            [392,494,587,784].forEach((hz,i) => SoundFX.soft(hz,.12,.23,i*.12));
          } else if (kind === 'toy-mushroom') {
            SoundFX.soft(392, .15, .11);
            SoundFX.soft(659, .13, .15, .08);
          } else if (kind === 'toy-bell') {
            SoundFX.soft(880, .21, .75);
            SoundFX.soft(1318, .07, .56, .05);
          } else if (kind === 'toy-flower' || kind === 'toy-sunwheel') {
            [523,659,784,1047].forEach((hz,i) => SoundFX.soft(hz,.12,.26,i*.09));
          } else if (kind === 'toy-bee') {
            SoundFX.soft(330, .1, .15);
            SoundFX.soft(494, .1, .22, .11);
          } else if (kind === 'toy-watering-can') {
            [1047, 784, 659].forEach((hz,i) => SoundFX.soft(hz,.09,.19,.24+i*.11));
          } else if (kind === 'toy-penguin') {
            [392,523,392].forEach((hz,i) => SoundFX.soft(hz,.12,.16,i*.14));
          } else if (kind === 'toy-cocoa') {
            [659,494,330].forEach((hz,i) => SoundFX.soft(hz,.11,.28,.12+i*.12));
          } else if (kind === 'toy-flake') {
            [784,988,1175,1568].forEach((hz,i) => SoundFX.soft(hz,.085,.36,i*.11));
          } else SoundFX.chime();
        },
        onGateTap() {
          if (phaseRef.current !== 'roam' || pausedRef.current) return;
          SoundFX.chime();
          showToast('A new kingdom will open here soon! ✨');
        },
        onSecretTap(part: string) {
          if (phaseRef.current !== 'roam' || pausedRef.current) return;
          if (part.startsWith('shell-')) return shellTap.current?.();
          const id = secretTrackerRef.current.tap(part, Date.now());
          if (id) revealSecret(id);
        },
        treasuresGot() {
          return treasuresGotToday(Save.data, todayKey());
        },
        onTreasure(kind: string, landId: string, id: string) {
          const dayKey = todayKey();
          if (!collectTreasure(Save.data, id, kind, dayKey)) return;
          Save.save();
          SoundFX.chime();
          const found = `You found ${kind === 'seaglass' ? 'a piece of sea glass' : kind === 'anchor' ? 'an anchor' : `a ${kind}`}! ${landTreasureCount(Save.data, landId, dayKey)} of ${TREASURES_PER_LAND} here today ✨`;
          const rowDone = awardRowStar(Save.data, landId, dayKey);
          const rowMsg = `All ${TREASURES_PER_LAND} treasures in ${TREASURE_LAND_NAMES[landId]}! +1 ⭐`;
          // One voice line for both messages, so the second does not cut the first.
          showToast(found, 3000, rowDone ? spoken(found, `All ${TREASURES_PER_LAND} treasures in ${TREASURE_LAND_NAMES[landId]}! Plus one star.`) : undefined);
          if (rowDone) {
            // Same award path as a won round: +1 star, save, counter.
            Save.data.stars += 1;
            Save.save();
            setStars(Save.data.stars);
            SoundFX.star();
            setTimeout(() => showToast(rowMsg, 3000, false), 1600);
          }
          setTreasuresToday(finds(dayKey));
        },
      });

      worldRef.current = world;
      hall.current = installHall(world, containerRef.current, Input, SoundFX, {
        roam: () => phaseRef.current === 'roam' && !navApi.isFlying(),
        blocked: () => pausedRef.current || mapRef.current,
        map: () => mapRef.current,
        earned: () => Save.data.done?.length || 0,
        pause: handleTogglePause,
        failed: () => showToast('Let’s play outside!', 2400, false),
        near: setAtDoors, inside: (active: boolean) => { setIndoors(active); setCastleRoom('hall'); setPraise(0); },
        room: setCastleRoom, praise:()=>setPraise(n=>n+1), transition: setEntering,
        glow: (x: number, y: number) => {
          if (gateGlow.current) gateGlow.current.style.transform = 'translate(' + x + 'px,' + y + 'px)';
        },
      });
      world.setInputEnabled(false);

      // Restore world saved state
      for (const id of Save.data.done || []) {
        if (NPC_IDS.includes(id as PrincessId)) {
          world.setNPCState(id, 'done');
        }
      }
      world.setCastleCrown(
        shouldRunFinale(Save.data.done, NPC_IDS, builtSlotIds().length)
      );
      world.setOutfit(Save.data.outfit);
      // The guiding star over today's land, as main.js boot does (refreshTodayStar, main.js:180).
      try { world.setTodayStar(todayStarTarget(Save.data, today())); } catch (e) { /* decoration only */ }

      // Stop drawing the 3D world while a full-screen card covers it (saves battery, keeps the phone cool).
      // The pause menu is left out on purpose: it is translucent and the world loop delivers its resume key.
      // Same selector and rule as js/main.js (155-168).
      const COVER_SELECTOR = '.zsq-title, .zsq-tutorial, .zsq-modal-wrap, .zsq-celebrate, .zsq-finale, .zsq-parent-wrap';
      const syncWorldCover = () => {
        if (!worldRef.current) return;
        const covered = Array.from(document.querySelectorAll(COVER_SELECTOR))
          .some((n) => !n.classList.contains('zsq-hidden') && !n.classList.contains('zsq-leaving'));
        if (covered || hall.current?.active) worldRef.current.pause(); else worldRef.current.resume();
      };
      coverObserver = new MutationObserver(syncWorldCover);
      coverObserver.observe(document.getElementById('root') || document.body, {
        subtree: true, childList: true, attributes: true, attributeFilter: ['class'],
      });
      syncWorldCover();
    } catch (error) {
      console.error('Could not open the kingdom', error);
      displayError();
    }

    return () => {
      Save.onWriteError = null;
      window.removeEventListener('blur', releaseKeys);
      document.removeEventListener('visibilitychange', releaseKeys);
      document.removeEventListener('click', tap, true);
      if (coverObserver) coverObserver.disconnect();
      hall.current?.dispose(); hall.current = null;
      if (worldRef.current) {
        worldRef.current.dispose();
      }
    };
  }, []);

  // Parent Corner editors: the flow saves, the App keeps its copy of the class words in state.
  const handleSaveCustomWords = (input: string) => {
    const words = applyWords(Save.data, input);
    setSchoolWordsState(words);
    return words;
  };
  const handleSaveWeek = (form: WeekForm) => applyWeek(Save.data, form);
  const handleResetWeek = () => resetWeek(Save.data);

  // Wardrobe Outfit Changed
  const handleSelectOutfit = (newOutfit: any) => {
    Save.data.outfit = newOutfit;
    Save.save();
    setCurrentOutfit(newOutfit);
    if (worldRef.current) {
      worldRef.current.setOutfit(newOutfit);
    }
  };

  // Challenge dots: 5 per quest (a missed round may come back), as main.js startRound.
  // A quest is always 5 rounds; the Thursday test has one per spelling word plus the sentence (M3).
  const progressTotal = qb.current && qb.current.test ? qb.current.rounds.length : 5;
  const progress = { current: Math.min((qb.current ? qb.current.roundIdx : 0) + 1, progressTotal), total: progressTotal };

  if (renderFailed) return (
    <main role="alert" className="fixed inset-0 bg-cream text-night grid place-content-center text-center p-6 text-xl font-bold">
      <h1 className="text-3xl mb-4">👑 The kingdom needs a little help</h1>
      <p>Try again. If the picture stays dark, ask a grown-up to open the game in another browser.</p>
      <button className="rounded-full bg-gold m-5 p-4" onClick={() => window.location.reload()}>Try again</button>
    </main>
  );

  return (
    <div className="relative w-screen h-screen supports-[height:100dvh]:h-[100dvh] overflow-hidden select-none bg-[#1a1033] font-['Nunito',sans-serif]">
      {/* 3D Three.js Canvas Container */}
      <div ref={containerRef} className="storybook-world absolute inset-0 z-0 touch-none" />
      <SingingShells visible={gameState === 'roam' && !mapOpen && !paused && !entering && !indoors && !flightName && !card}
        muted={muted} trigger={shellTap} finish={() => revealSecret('shellrhyme')} />
      {entering && <div className="hall-doors"><i/><i/></div>}
      {!paused && !mapOpen && !entering && gameState === 'roam' && !flightName && (
        indoors ? <>
          <button className="hall-action hall-passage" onClick={() => hall.current?.cross()}>
            {castleRoom==='dress'||castleRoom==='gallery'?'← Royal Hall':castleRoom==='tea'?'Royal Hall →':'← Tea Room'}
          </button>
          {castleRoom==='hall' && (
            <button className="hall-action hall-gallery" onClick={() => hall.current?.cross(false, true)}>
              ⭐ Star Gallery
            </button>
          )}
          {castleRoom==='hall' && <button className="hall-action hall-fitting" onClick={()=>hall.current?.cross(true)}>👗 Dressing Room →</button>}
          {castleRoom==='dress' && <>
            <button className="hall-action hall-fitting" onClick={()=>{handleTogglePause(); mirror.current=true; openCollection('wardrobe');}}>👗 Wardrobe</button>
            {!!praise && <span role="status" className="hall-praise">You sparkle, Zoe! ✨</span>}
          </>}
          <button className="hall-action hall-out" onClick={() => hall.current?.leave()}>🌳 Outside</button>
        </>
          : atDoors && <>
            <div className="hall-glow" ref={gateGlow} aria-hidden="true"><span>✦ ✦</span></div>
            <button className="hall-action" onClick={() => hall.current?.enter()}>🏰 Go inside!</button>
          </>
      )}
      {/* Drag anywhere on the world to walk (play-test fix 1); the joystick below still works too. */}
      <DragWalk targetRef={containerRef} enabled={(gameState === 'roam' || gameState === 'scoot') && !paused && !mapOpen} />

      {flightName && !paused && (
        <div className="fixed inset-x-0 top-[70px] bottom-0 z-30 flex items-center justify-center touch-none" role="status">
          <div className="mt-36 rounded-full bg-night text-cream px-5 py-3 font-bold text-lg shadow-lg">
            <span className="inline-block animate-spin" aria-hidden="true">✨</span> {flightName}
          </div>
        </div>
      )}

      {/* Floating HUD: the top bar stays up through dialogue and challenges (main.js keeps it; only the joystick is roam-only) */}
      {gameState !== 'title' && gameState !== 'tutorial' && !paused && (
        <>
          <HUD
            stars={stars}
            doneCount={doneLands.length}
            totalLands={NPC_ORDER.length}
            treasuresToday={treasuresToday}
            treasuresTotal={treasuresTotal}
            activeNPC={activeNPC}
            questStep={activeNPC && (gameState === 'challenge' || gameState === 'scoot') ? questStep : undefined}
            canPause={canPauseIn(gameState)}
            pauseOnTop={(gameState === 'dialogue' || gameState === 'challenge') && !card}
            pauseAboveCard={!!card && !paused && canPauseIn(gameState)}
            interactPrompt={flightName ? null : interactPrompt}
            muted={muted}
            onToggleMute={handleToggleMute}
            onPause={handleTogglePause}
            onInteract={() => requestInteract(nearNPCRef.current)}
            todayStarNPC={todayStar}
            nextNPC={todayStar}
            showNext={gameState === 'roam' && !mapOpen}
            castlePrompt={indoors || atDoors}
            onOpenMap={gameState === 'roam' ? openMap : undefined}
          />
          {(gameState === 'roam' || gameState === 'scoot') && <VirtualJoystick />}
          {gameState === 'scoot' && scootChip && (
            <div className="fixed inset-x-0 mx-auto w-fit max-w-[calc(100vw-1rem)] bottom-44 z-30 flex items-center gap-2 pointer-events-auto flex-wrap justify-center">
              <span className="min-h-[60px] px-4 flex items-center whitespace-nowrap rounded-full bg-gold text-ink font-read font-bold text-xl border-2 border-white shadow-md">🏮 {scootChip}</span>
              <button onClick={arriveLeg} className="min-h-[60px] px-4 rounded-full bg-cream text-ink font-read font-bold text-xl border-2 border-gold shadow-md active:scale-95">{SCOOT_TEXT.ask} ✨</button>
              <button onClick={stopScoot} className="min-h-[60px] px-4 rounded-full bg-night text-cream font-read font-bold text-xl border-2 border-white shadow-md active:scale-95">{stopArmed ? SCOOT_TEXT.stopSure : SCOOT_TEXT.stop} 🌙</button>
            </div>
          )}
        </>
      )}

      {mapOpen && (
        <KingdomMap indoors={indoors} world={worldRef.current} doneIds={doneLands} todayStar={todayStar} player={mapPlayer} onPick={pickKingdom} onClose={closeMap} />
      )}

      {tapMark && <span key={tapMark.id} className="zsq-touch" aria-hidden="true"
        style={{ left: tapMark.x, top: tapMark.y }} onAnimationEnd={() => setTapMark(null)} />}
      {!paused && !card && (gameState === 'dialogue' || gameState === 'challenge') && (
        <button className="fixed top-2 left-2 z-[45] min-h-[60px] rounded-full px-5 bg-cream text-night font-black text-lg border-2 border-gold"
          onClick={() => leaveAdventure(false)}>← Later</button>
      )}
      {/* Toast Notification */}
      {toastMsg && !mapOpen && (
        <div className="zsq-toast fixed inset-x-0 mx-auto text-center break-words z-50 pointer-events-none">
          <div className="bg-amber-400 text-amber-950 font-black text-sm sm:text-base px-5 py-2.5 rounded-full border-2 border-white shadow-lg">
            {toastMsg}
          </div>
        </div>
      )}

      {/* Title Modal */}
      {gameState === 'title' && (
        <TitleModal
          onStart={handleStartTitle}
          hasSeenTutorial={true}
          onOpenTutorial={() => setPhase('tutorial')}
        />
      )}

      {/* Tutorial Modal */}
      {gameState === 'tutorial' && (
        <TutorialModal
          onComplete={() => {
            try {
              window.localStorage.setItem('zsq_tutorial_seen_v1', '1');
            } catch (e) {}
            enterWorld();
          }}
        />
      )}

      {/* Talk, question and cards stay mounted while paused: inert, so taps and keys cannot reach them under the menu. */}
      <div inert={paused || undefined} aria-hidden={paused || undefined}>
      {/* Dialogue Modal */}
      {dialogue && (
        <DialogueModal
          key={dialogue.id}
          npcId={dialogue.npcId}
          lines={mergedLines(dialogue.lines)}
          kind={dialogue.kind}
          onDone={dialogue.onDone}
          actionLabel={dialogue.actionLabel}
          secondaryLabel={dialogue.secondaryLabel}
          onSecondary={dialogue.onSecondary}
          paused={paused}
        />
      )}

      {/* Challenge Modal */}
      {gameState === 'challenge' && activeNPC && view && (
        <ChallengeModal
          key={view.serial}
          npcId={activeNPC}
          view={view}
          progress={progress}
          feedback={feedback}
          onPick={handlePick}
          onAdvance={handleAdvance}
          onRetryReady={handleRetryReady}
          paused={paused}
        />
      )}

      {/* Cards: land glowing, milestone, new kingdom, rest, finale */}
      {card && (
        <CelebrationModal
          paused={paused}
          kind={card.kind}
          title={card.title}
          sub={card.sub}
          emoji={card.emoji}
          say={card.say}
          voice={card.voice}
          actionLabel={card.actionLabel}
          onContinue={card.onContinue}
          secondaryLabel={card.secondaryLabel}
          onSecondary={card.onSecondary}
        />
      )}
      </div>

      {/* Pause Menu & Secondary Modals */}
      {paused && (
        <div onClickCapture={e => {
          if (e.detail && performance.now() < sheetReady.current) e.stopPropagation();
        }}>
          {pauseTab === 'menu' && (
            <PauseMenu
              onResume={handleResume}
              onWorld={gameState !== 'roam' || card ? () => leaveAdventure(false) : undefined}
              onTitle={() => leaveAdventure(true)}
              onOpenWardrobe={() => openCollection('wardrobe')}
              onOpenTreasureBook={() => openCollection('treasurebook')}
              onOpenTutorial={() => setPauseTab('tutorial')}
              onOpenParentCorner={() => setPauseTab('parent')}
            />
          )}

          {pauseTab === 'wardrobe' && (
            <WardrobeModal
              stars={stars}
              unlockedMilestones={unlockedMilestones}
              currentOutfit={currentOutfit}
              onSelectOutfit={handleSelectOutfit}
              onBack={() => mirror.current ? handleResume() : setPauseTab('menu')}
            />
          )}

          {pauseTab === 'treasurebook' && (
            <TreasureBookModal
              foundSecrets={foundSecrets}
              treasuresToday={treasuresToday}
              treasuresTotal={treasuresTotal}
              onBack={() => setPauseTab('menu')}
            />
          )}

          {pauseTab === 'tutorial' && (
            <TutorialModal onComplete={() => setPauseTab('menu')} />
          )}

          {pauseTab === 'parent' && (
            <ParentCorner
              stars={stars}
              doneLands={doneLands}
              ladderState={ladderState}
              schoolWords={schoolWords}
              onSaveWords={handleSaveCustomWords}
              onSaveWeek={handleSaveWeek}
              onResetWeek={handleResetWeek}
              onStartTest={gameState === 'roam' || gameState === 'scoot' ? startTestFromParent : undefined}
              onBack={() => setPauseTab('menu')}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default App;
