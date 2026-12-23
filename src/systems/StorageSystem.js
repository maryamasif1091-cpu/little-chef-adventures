/**
 * StorageSystem.js
 * ------------------------------------------------------------------
 * Saves player progress in the browser with LocalStorage:
 * total coins, best score per dish, cooking history, the custom chef
 * and sound settings. All calls are wrapped in try/catch so the game
 * still works in private mode or when storage is blocked.
 */
import { STORAGE_KEY } from '../utils/constants.js';

const DEFAULTS = {
    coins: 0,
    best: {},          // { pizza: 87, ... }
    history: [],       // last 20 rounds
    customChef: null,  // { name, look }
    sound: true,
    music: true
};

let cache = null;

export function loadSave() {
    if (cache) return cache;
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        cache = { ...DEFAULTS, ...(raw ? JSON.parse(raw) : {}) };
    } catch (e) {
        cache = { ...DEFAULTS };
    }
    return cache;
}

function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cache)); } catch (e) { /* storage unavailable */ }
}

export function updateSave(patch) {
    loadSave();
    Object.assign(cache, patch);
    persist();
    return cache;
}

/** Records a finished round. Returns { isNewBest, previousBest }. */
export function recordRound({ chefName, dishId, dishName, total, stars, coins, customer, satisfaction, time }) {
    const save = loadSave();
    const previousBest = save.best[dishId] ?? 0;
    const isNewBest = total > previousBest;
    if (isNewBest) save.best[dishId] = total;
    save.coins += coins;
    save.history.unshift({ chefName, dishId, dishName, total, stars, coins, customer, satisfaction, time, date: new Date().toISOString() });
    save.history = save.history.slice(0, 20);
    persist();
    return { isNewBest, previousBest };
}

export function getCustomChef() { return loadSave().customChef; }
export function saveCustomChef(chef) { updateSave({ customChef: chef }); }
