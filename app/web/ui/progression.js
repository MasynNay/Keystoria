import { mergeMastery, masteryFromRuns } from './story-mastery.js?v=0.1.0';
import { MISSIONS } from './missions.js';
/** Local-only progression, retained independently of active room state. */
const HISTORY_KEY = "panic.history.v1";
const CAREER_KEY = "panic.career.v1";
const HISTORY_LIMIT = 24;
const SEEN_LIMIT = 256;
const WORLDS = ["station", "hollow", "outbreak"];
const validMissions=values=>[...new Set((Array.isArray(values)?values:[]).filter(id=>typeof id==="string"&&Object.hasOwn(MISSIONS,id)))];

function readJSON(storage,key,fallback) {
  try { return JSON.parse(storage.getItem(key) || "null") ?? fallback; }
  catch { return fallback; }
}
const validRunId=id=>typeof id==="string"&&id.length>0&&id.length<=128;
const boundedHistory=entries=>{
  const seen=new Set();
  return (Array.isArray(entries)?entries:[]).filter(entry=>{
    if(!entry||!validRunId(entry.runId)||seen.has(entry.runId))return false;
    seen.add(entry.runId);return true;
  }).slice(0,HISTORY_LIMIT);
};
const canonical=value=>value?.recordVersion===2&&Number.isSafeInteger(value.runs)&&value.runs>=0&&Array.isArray(value.recent)&&Array.isArray(value.seenRunIds);
export function readHistory(storage = globalThis.localStorage) {
  const value=readJSON(storage,CAREER_KEY,null);
  return boundedHistory(canonical(value)?value.recent:readJSON(storage,HISTORY_KEY,[]));
}

function fromHistory(history) {
  const wins = history.filter(run => run.won === true);
  return {
    runs: history.length, wins: wins.length,
    best: history.reduce((max, run) => Math.max(max, Number.isFinite(run.score)?run.score:0), 0),
    worlds: [...new Set(wins.map(run => run.mission).filter(id => WORLDS.includes(id)))],
    completedMissions: validMissions(wins.filter(run=>run.won===true).map(run=>run.mission)),
    mastery: masteryFromRuns(history),
    overdriveWin: wins.some(run => run.difficulty === "overdrive"),
    cleanWin: wins.some(run => run.mistakes === 0),
    pulseUsed: history.some(run => run.pulses > 0),
  };
}

export function readCareer(storage = globalThis.localStorage) {
  const fallback = fromHistory(readHistory(storage));
  try {
    const value = readJSON(storage, CAREER_KEY, null);
    if (!value || !Number.isSafeInteger(value.runs) || value.runs < 0) return fallback;
    return {
      runs: value.runs,
      wins: Number.isSafeInteger(value.wins) ? Math.min(value.runs,Math.max(0,value.wins)) : 0,
      best: Number.isFinite(value.best) ? Math.max(0, value.best) : 0,
      worlds: validMissions([...(Array.isArray(value.worlds)?value.worlds:[]),...fallback.worlds]).filter(id=>WORLDS.includes(id)),
      completedMissions: validMissions([...validMissions(value.completedMissions),...validMissions(value.worlds),...fallback.completedMissions,...Object.keys(mergeMastery(value.mastery))]),
      mastery: mergeMastery(value.mastery,fallback.mastery),
      overdriveWin: value.overdriveWin === true,
      cleanWin: value.cleanWin === true,
      pulseUsed: value.pulseUsed === true,
    };
  } catch {
    return fallback;
  }
}

export function recordResult(room, storage = globalThis.localStorage) {
  const history = readHistory(storage);
  if (!["won", "lost"].includes(room.phase) || !validRunId(room.runId) || !Object.hasOwn(MISSIONS,room.mission)) return history;
  const previous=readJSON(storage,CAREER_KEY,null);
  const seen=[...new Set([...(canonical(previous)?previous.seenRunIds.filter(validRunId):[]),...history.map(entry=>entry.runId)])].slice(0,SEEN_LIMIT);
  if (seen.includes(room.runId)) return history;

  const self = (Array.isArray(room.players)?room.players:[]).find(player => player?.id === room.viewerId);
  const typing = room.typing?.find(stat => stat.id === room.viewerId);
  const record = {
    runId: room.runId, mission: room.mission, difficulty: room.difficulty,
    won: room.phase === "won", grade: room.finalGrade,
    score: Number.isFinite(room.finalScore)?Math.max(0,room.finalScore):0, accuracy: typing?.accuracy ?? 0,
    wpm: typing?.wpm ?? 0, streak: self?.bestStreak ?? 0,
    mistakes: self?.mistakes ?? 0, pulses: room.pulsesUsed ?? 0,
    solo: Boolean(room.solo), timestamp: Date.now(),
  };
  const career = readCareer(storage);
  const updated = {
    runs: career.runs + 1,
    wins: career.wins + (record.won ? 1 : 0),
    best: Math.max(career.best, record.score),
    worlds: validMissions([...career.worlds,...(record.won?[record.mission]:[])]).filter(id=>WORLDS.includes(id)),
    completedMissions: validMissions([...career.completedMissions,...(record.won?[record.mission]:[])]),
    mastery: mergeMastery(career.mastery,masteryFromRuns([record])),
    overdriveWin: career.overdriveWin || (record.won && record.difficulty === "overdrive"),
    cleanWin: career.cleanWin || (record.won && record.mistakes === 0),
    pulseUsed: career.pulseUsed || record.pulses > 0,
  };
  const recent = [record, ...history].slice(0, HISTORY_LIMIT);
  try {
    // Commit counters, mastery, recent history and deduplication together.
    // The legacy history key remains readable by older versions only.
    storage.setItem(CAREER_KEY, JSON.stringify({...updated,recordVersion:2,recent,seenRunIds:[room.runId,...seen].slice(0,SEEN_LIMIT)}));
  } catch { return history; }
  try { storage.setItem(HISTORY_KEY, JSON.stringify(recent)); } catch { /* Canonical commit is already durable. */ }
  return recent;
}

export const MILESTONES = [
  { id: "first", title: "FIRST EXTRACTION", detail: "Survive your first operation.", unlocked: career => career.wins > 0 },
  { id: "all-worlds", title: "TRIPLE THREAT", detail: "Win in all three worlds.", unlocked: career => career.worlds.length === 3 },
  { id: "hard", title: "NO WAY BACK", detail: "Win on Overdrive.", unlocked: career => career.overdriveWin },
  { id: "clean", title: "STEADY HANDS", detail: "Win without a wrong command.", unlocked: career => career.cleanWin },
  { id: "sync", title: "TWO OF A KIND", detail: "Finish a run with a Signal Pulse.", unlocked: career => career.pulseUsed },
  { id: "veteran", title: "VETERAN OPERATOR", detail: "Finish ten operations.", unlocked: career => career.runs >= 10 },
];

export function summarizeHistory(history, storage = globalThis.localStorage) {
  const career = readCareer(storage);
  return {
    runs: career.runs,
    wins: career.wins,
    best: career.best,
    unlocked: MILESTONES.filter(badge => badge.unlocked(career)).length,
  };
}
