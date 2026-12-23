/**
 * constants.js
 * ------------------------------------------------------------------
 * One place for every "magic number" in the game: canvas size, the
 * colour palette, fonts, scene keys and scoring limits.
 * Change a value here and the whole game follows.
 */

// Logical game resolution (16:9). Phaser scales this to fit any screen.
export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;

/**
 * Colour palette — warm "cozy kitchen" scheme used everywhere.
 * Numbers (0xRRGGBB) are for Phaser graphics, CSS strings are for text.
 */
export const COLORS = {
    cream: 0xFFF6E9,
    peach: 0xFFE3C2,
    sand: 0xF6D2A2,
    orange: 0xFF8A3D,      // primary buttons / highlights
    orangeDark: 0xD9631C,
    tomato: 0xE8553D,      // accent, titles
    tomatoDark: 0xB83A26,
    brown: 0x4A2C1D,       // outlines and main text
    brownSoft: 0x8A5A3B,
    teal: 0x2FB3A3,        // success / secondary buttons
    tealDark: 0x1E8478,
    yellow: 0xFFC93C,      // stars, coins
    yellowDark: 0xE0A100,
    mint: 0x8FD694,
    pink: 0xFF8FA3,
    sky: 0x8ED1FC,
    white: 0xFFFFFF,
    shadow: 0x000000,
    danger: 0xE5484D
};

export const CSS = {
    cream: '#FFF6E9',
    peach: '#FFE3C2',
    orange: '#FF8A3D',
    tomato: '#E8553D',
    brown: '#4A2C1D',
    brownSoft: '#8A5A3B',
    teal: '#2FB3A3',
    tealDark: '#1E8478',
    yellow: '#FFC93C',
    white: '#FFFFFF',
    danger: '#E5484D'
};

// Google Fonts loaded in index.html (with safe fallbacks).
export const FONTS = {
    title: '"Fredoka", "Arial Rounded MT Bold", "Trebuchet MS", sans-serif',
    body: '"Nunito", "Segoe UI", Arial, sans-serif'
};

// Scene keys — use these instead of typing strings.
export const SCENES = {
    BOOT: 'BootScene',
    SPLASH: 'SplashScene',
    CHARACTER: 'CharacterScene',
    CUSTOM: 'CustomCharacterScene',
    DISH: 'DishScene',
    COOKING: 'CookingScene',
    CUSTOMER: 'CustomerScene',
    DELIVERY: 'DeliveryScene',
    RESULT: 'ResultScene'
};

/**
 * Scoring: the 100-point system from the project description.
 * Every category is first scored 0..1, then multiplied by its weight.
 */
export const SCORE_WEIGHTS = {
    ingredients: 25,
    preparation: 20,
    mixing: 15,
    temperature: 15,
    timing: 15,
    presentation: 10
};

export const CATEGORY_LABELS = {
    ingredients: 'Ingredient Selection',
    preparation: 'Food Preparation',
    mixing: 'Mixing',
    temperature: 'Temperature Management',
    timing: 'Cooking Timing',
    presentation: 'Food Presentation'
};

// Short names (for small labels)
export const CATEGORY_SHORT = {
    ingredients: 'Ingredients',
    preparation: 'Chopping',
    mixing: 'Mixing',
    temperature: 'Temperature',
    timing: 'Timing',
    presentation: 'Presentation'
};

// Order of the cooking stages inside CookingScene.
export const COOKING_STEPS = [
    { key: 'ingredients', title: 'Pick', icon: 'icon-basket' },
    { key: 'preparation', title: 'Chop', icon: 'icon-knife' },
    { key: 'mixing', title: 'Mix', icon: 'icon-bowl' },
    { key: 'cooking', title: 'Cook', icon: 'icon-fire' },
    { key: 'presentation', title: 'Plate', icon: 'icon-plate' }
];

export const STORAGE_KEY = 'little-chef-adventures-save-v2';

// Star thresholds (total score out of 100).
export const STAR_THRESHOLDS = [40, 65, 85];
