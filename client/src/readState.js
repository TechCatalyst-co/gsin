// Reader-side memory kept in this browser only: which stories were opened,
// when the newsroom was last visited, and the preferred story text size.
// Nothing here is sent to the server.

const READ_KEY = 'gsin.read';
const READ_CAP = 500;
const VISIT_KEY = 'gsin.lastVisit';
const VISIT_BASELINE_KEY = 'gsin.visitBaseline';
const SIZE_KEY = 'gsin.textSize';

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: the feature simply does nothing */
  }
}

// ---------------------------------------------------------------- read marks

let readIds = null;
const readSet = () => (readIds ??= new Set(load(READ_KEY, [])));

export const isRead = (id) => !!id && readSet().has(String(id));

export function markRead(id) {
  if (!id) return;
  const set = readSet();
  const key = String(id);
  set.delete(key); // re-insert so it counts as the newest
  set.add(key);
  while (set.size > READ_CAP) set.delete(set.values().next().value);
  save(READ_KEY, [...set]);
}

// ------------------------------------------------------- new since last visit

// The baseline is fixed for the whole browser-tab session, so going into a
// story and back doesn't reset the "new" count. A new tab session moves it
// forward to the previous visit time. Returns null on a first visit.
export function visitBaseline() {
  let baseline;
  try {
    baseline = sessionStorage.getItem(VISIT_BASELINE_KEY);
    if (baseline == null) {
      baseline = String(load(VISIT_KEY, ''));
      sessionStorage.setItem(VISIT_BASELINE_KEY, baseline);
    }
  } catch {
    baseline = '';
  }
  save(VISIT_KEY, new Date().toISOString());
  const t = baseline ? new Date(baseline) : null;
  return t && !Number.isNaN(t.getTime()) ? t : null;
}

export const isNewSince = (item, since) => !!since && !!item?.published && new Date(item.published) > since;

// ------------------------------------------------------------------ text size

export const TEXT_SIZES = [15, 17, 19, 21, 23];
const DEFAULT_SIZE = 17;

export function textSize() {
  const n = load(SIZE_KEY, DEFAULT_SIZE);
  return TEXT_SIZES.includes(n) ? n : DEFAULT_SIZE;
}

export const saveTextSize = (n) => save(SIZE_KEY, n);

// -------------------------------------------------------------- reading time

const WPM = 230;

// Minutes to read everything GSIN shows for a story (not the original source).
export function readingMinutes(item) {
  if (!item) return 0;
  const text = [item.title, item.headline, item.impact, item.summary, item.industryLine, item.whoCares, item.whatIsNew, item.analysis]
    .filter((s) => typeof s === 'string')
    .join(' ');
  const words = text.split(/\s+/).filter(Boolean).length;
  return words ? Math.max(1, Math.round(words / WPM)) : 0;
}
