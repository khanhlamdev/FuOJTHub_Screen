import { seedData } from "../data/mockData.js?v=13";

const STORAGE_KEY = "ojtHubPrototypeState";
const clone = (value) => JSON.parse(JSON.stringify(value));

export function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const initial = clone(seedData);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }
  try {
    const parsed = JSON.parse(raw);
    const merged = clone(seedData);
    for (const key in parsed) {
      if (Array.isArray(parsed[key]) && Array.isArray(merged[key])) {
        // Deep merge array by id
        const parsedMap = new Map(parsed[key].map(item => [item.id, item]));
        merged[key] = merged[key].map(seedItem => {
          return parsedMap.has(seedItem.id) ? { ...seedItem, ...parsedMap.get(seedItem.id) } : seedItem;
        });
        // Append newly added items from localStorage
        const seedIds = new Set(merged[key].map(x => x.id));
        merged[key].push(...parsed[key].filter(x => !seedIds.has(x.id)));
      } else if (typeof parsed[key] === "object" && parsed[key] !== null && typeof merged[key] === "object") {
        merged[key] = { ...merged[key], ...parsed[key] };
      } else {
        merged[key] = parsed[key];
      }
    }
    return merged;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return clone(seedData);
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function updateState(mutator) {
  const state = loadState();
  mutator(state);
  saveState(state);
  return state;
}

export function resetState() {
  localStorage.removeItem(STORAGE_KEY);
  window.location.reload();
}
