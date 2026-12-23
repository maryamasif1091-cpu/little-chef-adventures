/**
 * TopBar.js
 * ------------------------------------------------------------------
 * Small round toolbar buttons shown in the top-right corner of every
 * screen: Home (optional), Sound on/off and Fullscreen.
 */
import UIButton from './UIButton.js';
import { Sound } from '../systems/SoundSystem.js';
import { GAME_WIDTH, SCENES } from '../utils/constants.js';
import { goToScene } from '../utils/helpers.js';

export function addTopBar(scene, opts = {}) {
    const y = opts.y ?? 44;
    let x = GAME_WIDTH - 44;
    const buttons = [];

    const fs = new UIButton(scene, x, y, '', {
        round: true, width: 56, height: 56, variant: 'light',
        icon: scene.scale.isFullscreen ? 'minimize' : 'maximize',
        onClick: () => {
            scene.scale.toggleFullscreen();
            // Try to lock landscape on phones (ignored where unsupported).
            try { screen.orientation?.lock?.('landscape').catch(() => {}); } catch (e) { /* not supported */ }
        }
    });
    buttons.push(fs);
    x -= 68;

    const snd = new UIButton(scene, x, y, '', {
        round: true, width: 56, height: 56, variant: 'light', icon: Sound.enabled ? 'volume-2' : 'volume-x',
        onClick: () => {
            Sound.unlock();
            const on = Sound.toggleSound();
            snd.icon.setTexture(on ? 'icon-volume-2' : 'icon-volume-x');
        }
    });
    buttons.push(snd);
    x -= 68;

    if (opts.home) {
        const home = new UIButton(scene, x, y, '', {
            round: true, width: 56, height: 56, variant: 'light', icon: 'house',
            onClick: () => { if (opts.onHome) opts.onHome(); else goToScene(scene, SCENES.SPLASH); }
        });
        buttons.push(home);
    }
    buttons.forEach((b) => b.setDepth(300));
    return buttons;
}
