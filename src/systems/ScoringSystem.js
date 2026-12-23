/**
 * ScoringSystem.js
 * ------------------------------------------------------------------
 * Converts what the player actually did in each mini-game into a
 * score out of 100 (see SCORE_WEIGHTS in constants.js):
 *
 *   Ingredient Selection 25 | Food Preparation 20 | Mixing 15
 *   Temperature 15          | Cooking Timing 15   | Presentation 10
 *
 * Every "scoreX" function returns a fraction between 0 and 1.
 */
import { SCORE_WEIGHTS, CATEGORY_LABELS, STAR_THRESHOLDS } from '../utils/constants.js';
import { clamp } from '../utils/helpers.js';

/** Correct picks earn points, wrong picks and recipe peeks cost points. */
export function scoreIngredients({ correct, required, wrong, peeks }) {
    const base = required ? correct / required : 0;
    return clamp(base - wrong * 0.12 - peeks * 0.05, 0, 1);
}

/** Average cut quality (1 = perfect, 0.6 = good) minus missed chops. */
export function scorePreparation({ qualities, misses }) {
    if (!qualities.length) return 0;
    const avg = qualities.reduce((a, b) => a + b, 0) / qualities.length;
    return clamp(avg - misses * 0.06, 0, 1);
}

/** Mixing meter: 75–92 is perfect, under-mixing or over-mixing loses points. */
export const MIX_PERFECT = [75, 92];
export function scoreMixing(progress) {
    const [lo, hi] = MIX_PERFECT;
    if (progress >= lo && progress <= hi) return 1;
    if (progress < lo) return clamp((progress / lo) * 0.85, 0, 0.85);
    return clamp(1 - (progress - hi) / 40, 0.35, 1);
}

/** Share of cooking time the temperature stayed inside the target band. */
export function scoreTemperature(inBand, total) {
    if (total <= 0) return 0;
    return clamp(inBand / total, 0, 1);
}

/** Doneness: 80–100 is perfect. Raw or burnt food loses points. */
export const DONE_PERFECT = [80, 100];
export function scoreTiming(doneness) {
    const [lo, hi] = DONE_PERFECT;
    if (doneness >= lo && doneness <= hi) return 1;
    if (doneness < lo) return clamp(doneness / lo - 0.15, 0, 0.85);
    return clamp(1 - (doneness - hi) / 30, 0, 1);
}

/** Plating accuracy (0..1 average) minus wrong placements. */
export function scorePresentation({ accuracy, mistakes }) {
    return clamp(accuracy - mistakes * 0.1, 0, 1);
}

export function starsFor(total) {
    return STAR_THRESHOLDS.filter((t) => total >= t).length;
}

export function gradeFor(total) {
    if (total >= 90) return { letter: 'A+', label: 'Master Chef!' };
    if (total >= 80) return { letter: 'A', label: 'Excellent!' };
    if (total >= 70) return { letter: 'B', label: 'Great Job!' };
    if (total >= 55) return { letter: 'C', label: 'Good Effort' };
    if (total >= 40) return { letter: 'D', label: 'Keep Practicing' };
    return { letter: 'E', label: 'Try Again' };
}

/**
 * Builds the final result object from the six fractions.
 * @param {object} fractions { ingredients, preparation, mixing, temperature, timing, presentation } (0..1)
 * @param {object} meta extra details for feedback (doneness, mixProgress, time...)
 */
export function buildResult(fractions, meta = {}) {
    const categories = {};
    let total = 0;
    Object.entries(SCORE_WEIGHTS).forEach(([key, max]) => {
        const fraction = clamp(fractions[key] ?? 0, 0, 1);
        const points = Math.round(fraction * max);
        categories[key] = { key, label: CATEGORY_LABELS[key], fraction, points, max };
        total += points;
    });
    return {
        categories,
        total,
        stars: starsFor(total),
        grade: gradeFor(total),
        accuracy: Math.round(((categories.ingredients.fraction + categories.preparation.fraction + categories.presentation.fraction) / 3) * 100),
        meta
    };
}
