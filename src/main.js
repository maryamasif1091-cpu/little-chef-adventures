/**
 * main.js — game entry point
 * ------------------------------------------------------------------
 * 1. Waits for the Google Fonts (so text renders in the cartoon font)
 * 2. Creates the Phaser game with responsive FIT scaling
 * 3. Registers all scenes in the order of the game flow
 * 4. Unlocks audio on the first click / tap (browser autoplay rule)
 */
import * as Phaser from 'phaser';
// Note: style.css is linked in index.html (loads before the game, so no unstyled flash).

import BootScene from './scenes/BootScene.js';
import SplashScene from './scenes/SplashScene.js';
import CharacterScene from './scenes/CharacterScene.js';
import CustomCharacterScene from './scenes/CustomCharacterScene.js';
import DishScene from './scenes/DishScene.js';
import CookingScene from './scenes/CookingScene.js';
import CustomerScene from './scenes/CustomerScene.js';
import DeliveryScene from './scenes/DeliveryScene.js';
import ResultScene from './scenes/ResultScene.js';

import { GAME_WIDTH, GAME_HEIGHT } from './utils/constants.js';
import { Sound } from './systems/SoundSystem.js';

const config = {
    type: Phaser.AUTO,               // WebGL when available, Canvas otherwise
    parent: 'game-container',
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    backgroundColor: '#FFE9CC',
    scale: {
        mode: Phaser.Scale.FIT,       // keeps 16:9 and fits any screen size
        autoCenter: Phaser.Scale.CENTER_BOTH,
        fullscreenTarget: 'app'
    },
    dom: { createContainer: true },  // needed for the name <input> on the custom chef screen
    input: { activePointers: 2 },
    render: { antialias: true, roundPixels: false },
    scene: [
        BootScene,
        SplashScene,
        CharacterScene,
        CustomCharacterScene,
        DishScene,
        CookingScene,
        CustomerScene,
        DeliveryScene,
        ResultScene
    ]
};

/** Wait (max 1.5 s) for the web fonts so the first frames use them. */
async function waitForFonts() {
    if (!document.fonts) return;
    const fonts = ['700 40px Fredoka', '600 20px Fredoka', '400 20px Nunito', '700 20px Nunito', '800 20px Nunito'];
    await Promise.race([
        Promise.all(fonts.map((f) => document.fonts.load(f))).catch(() => {}),
        new Promise((resolve) => setTimeout(resolve, 1500))
    ]);
}

// Browsers only allow sound after the player interacts with the page.
['pointerdown', 'keydown', 'touchstart'].forEach((evt) =>
    window.addEventListener(evt, () => Sound.unlock(), { passive: true }));

// Portrait-phone hint (see index.html / style.css)
document.getElementById('rotate-continue')?.addEventListener('click', () => {
    document.body.classList.add('rotate-dismissed');
});

waitForFonts().then(() => {
    const game = new Phaser.Game(config);
    window.littleChefGame = game; // handy for debugging in the browser console
    // Hide the HTML loading screen once Phaser has drawn its first frame.
    game.events.once('ready', () => document.getElementById('loading')?.remove());
});
