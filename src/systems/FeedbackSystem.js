/**
 * FeedbackSystem.js
 * ------------------------------------------------------------------
 * Makes all the text the player reads after cooking:
 *  - how happy the customer is (satisfaction %) and what they say
 *  - strengths, things to improve and tips (for the report)
 * All sentences are short and simple on purpose.
 */
import { clamp } from '../utils/helpers.js';
import { DONE_PERFECT, MIX_PERFECT } from './ScoringSystem.js';

/** One short sentence about a weak area. */
function weaknessComment(key, meta) {
    switch (key) {
        case 'timing':
            if ((meta.doneness ?? 90) < DONE_PERFECT[0]) return 'The food was not cooked enough.';
            return 'The food was cooked too long.';
        case 'temperature': return 'The heat was not steady.';
        case 'mixing':
            if ((meta.mixProgress ?? 80) < MIX_PERFECT[0]) return 'It needed more mixing.';
            return 'It was mixed too much.';
        case 'ingredients': return 'Some ingredients were wrong or missing.';
        case 'preparation': return 'The cutting was not even.';
        case 'presentation': return 'The plate looked a bit messy.';
        default: return '';
    }
}

/** The category with the lowest score. */
export function weakestCategory(result) {
    return Object.values(result.categories).sort((a, b) => a.fraction - b.fraction)[0];
}

/**
 * How the customer reacts after eating.
 * Satisfaction = 70% of the total score + 30% of the category the
 * customer cares about today (their mood), plus a bonus for their
 * favourite dish.
 * @param {object} customer customer data
 * @param {string} dishId   the dish that was cooked
 * @param {object} result   the cooking result
 * @param {string} focus    category the customer cares about today
 */
export function customerReaction(customer, dishId, result, focus = 'timing') {
    const focusCat = result.categories[focus];
    let satisfaction = result.total * 0.7 + focusCat.fraction * 100 * 0.3;
    const isFavorite = customer.favorite === dishId;
    if (isFavorite) satisfaction += 8;
    satisfaction = Math.round(clamp(satisfaction, 0, 100));

    let tier = 'poor';
    if (satisfaction >= 85) tier = 'excellent';
    else if (satisfaction >= 70) tier = 'good';
    else if (satisfaction >= 50) tier = 'okay';

    const expression = { excellent: 'excited', good: 'happy', okay: 'neutral', poor: 'sad' }[tier];
    const weak = weakestCategory(result);
    // Very happy customers keep it short; others say what to fix.
    const comment = weak.fraction < 0.8 && tier !== 'excellent' ? weaknessComment(weak.key, result.meta) : '';
    const tip = Math.round(satisfaction / 10) * (tier === 'excellent' ? 2 : 1);

    return {
        satisfaction, tier, expression, isFavorite,
        message: customer.lines[tier],
        comment,
        tip,
        hearts: { excellent: 5, good: 4, okay: 3, poor: 1 }[tier]
    };
}

const STRENGTH_TEXT = {
    ingredients: 'You picked the right ingredients.',
    preparation: 'Your cutting was neat.',
    mixing: 'You mixed it just right.',
    temperature: 'You kept the heat steady.',
    timing: 'You cooked it for the right time.',
    presentation: 'Your plate looked great.'
};

const TIP_TEXT = {
    ingredients: 'Look at the recipe card well before you pick.',
    preparation: 'Tap when the knife is on the dotted line.',
    mixing: 'Stop mixing when the bar is green.',
    temperature: 'Set the heat in the green band, then press Hold.',
    timing: 'Turn off the heat when the bar is green.',
    presentation: 'Put each topping right on its spot.'
};

/** Lists for the report screen and the PDF (max 3 each). */
export function buildInsights(result) {
    const cats = Object.values(result.categories);
    const strengths = cats.filter((c) => c.fraction >= 0.85).map((c) => STRENGTH_TEXT[c.key]);
    const weak = cats.filter((c) => c.fraction < 0.7).sort((a, b) => a.fraction - b.fraction);
    const improvements = weak.map((c) => weaknessComment(c.key, result.meta));
    const recommendations = weak.map((c) => TIP_TEXT[c.key]);

    if (!strengths.length) {
        const best = [...cats].sort((a, b) => b.fraction - a.fraction)[0];
        strengths.push(`Your best part was ${best.label.toLowerCase()}.`);
    }
    if (!improvements.length) improvements.push('Nothing big. Great cooking!');
    if (!recommendations.length) recommendations.push('Try a harder dish next time.');
    return {
        strengths: strengths.slice(0, 3),
        improvements: improvements.slice(0, 3),
        recommendations: recommendations.slice(0, 3)
    };
}
