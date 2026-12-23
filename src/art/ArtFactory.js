/**
 * ArtFactory.js
 * ------------------------------------------------------------------
 * Turns the canvas drawing functions into Phaser textures.
 *
 * - BootScene calls getBootTasks() and runs the tasks a few per frame
 *   so a smooth loading bar can be shown.
 * - Character textures are created lazily (only when first needed),
 *   because a custom chef can have thousands of combinations.
 */
import { drawKitchenBg, drawCounterBg, drawDiningBg, drawMenuBg, TOOL_DRAWERS, TOOL_SIZES, FX, drawMixContents } from './KitchenArt.js';
import { drawIngredient, INGREDIENT_IDS, drawSlice, SLICE_IDS, LAYERS, drawLayer, drawDish, drawCookItem, drawPizzaBase, drawPastaBase, drawBiryaniBase, drawPlateSide } from './FoodArt.js';
import { drawChef, drawCustomer, CHAR_W, CHAR_H } from './CharacterArt.js';
import { DISHES } from '../data/dishes.js';

/**
 * Creates (once) a canvas texture and draws into it.
 * @param {Phaser.Scene} scene
 * @param {string} key   texture key
 * @param {number} w,h   logical size
 * @param {Function} draw (ctx, w, h) => void, drawn in logical units
 * @param {number} res   pixel density (2 = extra crisp)
 */
export function makeTexture(scene, key, w, h, draw, res = 1) {
    if (scene.textures.exists(key)) return key;
    const tex = scene.textures.createCanvas(key, Math.ceil(w * res), Math.ceil(h * res));
    const ctx = tex.getContext();
    ctx.save();
    ctx.scale(res, res);
    draw(ctx, w, h);
    ctx.restore();
    tex.refresh();
    return key;
}

/** All static textures, as a list of small jobs for the loading bar. */
export function getBootTasks(scene) {
    const t = [];
    const add = (fn) => t.push(fn);

    // Backgrounds
    add(() => makeTexture(scene, 'bg-kitchen', 1280, 720, (c) => drawKitchenBg(c)));
    add(() => makeTexture(scene, 'bg-counter', 1280, 720, (c) => drawCounterBg(c)));
    add(() => makeTexture(scene, 'bg-dining', 1280, 720, (c) => drawDiningBg(c)));
    add(() => makeTexture(scene, 'bg-menu', 1280, 720, (c) => drawMenuBg(c)));

    // Tools and appliances
    Object.keys(TOOL_DRAWERS).forEach((k) => {
        const [w, h] = TOOL_SIZES[k];
        add(() => makeTexture(scene, k, w, h, (c) => TOOL_DRAWERS[k](c, w, h)));
    });

    // FX particles
    Object.entries(FX).forEach(([k, [size, fn]]) => add(() => makeTexture(scene, k, size, size, fn)));

    // Ingredients (drawn in 120-space, stored at 160 px for crisp zooming)
    INGREDIENT_IDS.forEach((id) => add(() => makeTexture(scene, `ing-${id}`, 120, 120, (c) => drawIngredient(c, id), 4 / 3)));
    // Slices / toppings
    SLICE_IDS.forEach((id) => add(() => makeTexture(scene, `slice-${id}`, 70, 70, (c) => drawSlice(c, id), 1.3)));
    // Topping aliases used by plate data
    add(() => {
        makeTexture(scene, 'top-pepper', 70, 70, (c) => drawSlice(c, 'bellPepper'), 1.3);
        makeTexture(scene, 'top-mushroom', 70, 70, (c) => drawSlice(c, 'mushroom'), 1.3);
        makeTexture(scene, 'top-basil', 70, 70, (c) => drawSlice(c, 'basil'), 1.3);
        makeTexture(scene, 'top-parmesan', 70, 70, (c) => drawSlice(c, 'parmesan'), 1.3);
        makeTexture(scene, 'top-friedOnion', 70, 70, (c) => drawSlice(c, 'friedOnion'), 1.3);
        makeTexture(scene, 'top-mint', 70, 70, (c) => drawSlice(c, 'mint'), 1.3);
        makeTexture(scene, 'top-lemon', 70, 70, (c) => drawSlice(c, 'lemon'), 1.3);
    });
    // Stack layers
    Object.entries(LAYERS).forEach(([id, L]) => add(() => makeTexture(scene, `layer-${id}`, L.w, L.h, (c) => drawLayer(c, id))));
    // Plates and scatter bases
    add(() => makeTexture(scene, 'plate', 320, 90, (c) => drawPlateSide(c)));
    add(() => makeTexture(scene, 'base-pizza', 300, 300, (c) => drawPizzaBase(c, false)));
    add(() => makeTexture(scene, 'base-pasta', 300, 310, (c) => drawPastaBase(c, false)));
    add(() => makeTexture(scene, 'base-biryani', 300, 310, (c) => drawBiryaniBase(c, false)));

    // Per dish: finished dish, raw cook item, mixing bowl contents
    DISHES.forEach((d) => {
        add(() => makeTexture(scene, `dish-${d.id}`, 300, 300, (c) => drawDish(c, d.id), 1.5));
        add(() => makeTexture(scene, `cook-${d.id}`, 240, 240, (c) => drawCookItem(c, d.id)));
        add(() => {
            makeTexture(scene, `mix-${d.id}-raw`, 260, 260, (c) => drawMixContents(c, d.mix, false));
            makeTexture(scene, `mix-${d.id}-done`, 260, 260, (c) => drawMixContents(c, d.mix, true));
        });
    });
    return t;
}

/* ---------------- Characters (lazy) ---------------- */

const lookKey = (look) => [look.skin, look.hairStyle, look.hairColor, look.outfit, look.accessory, look.eyes].join('_');

/** Returns the texture key for a chef look + expression (creates it if needed). */
export function chefTexture(scene, look, expr = 'happy', blink = false) {
    const key = `chef-${lookKey(look)}-${expr}-${blink ? 1 : 0}`;
    return makeTexture(scene, key, CHAR_W, CHAR_H, (c) => drawChef(c, look, expr, blink));
}

/** Returns the texture key for a customer + expression (creates it if needed). */
export function customerTexture(scene, customer, expr = 'happy', blink = false) {
    const key = `cust-${customer.id}-${expr}-${blink ? 1 : 0}`;
    return makeTexture(scene, key, CHAR_W, CHAR_H, (c) => drawCustomer(c, customer, expr, blink));
}

/** Data URL of any texture (used to put pictures into the PDF report). */
export function textureDataURL(scene, key) {
    const src = scene.textures.get(key).getSourceImage();
    if (src instanceof HTMLCanvasElement) return src.toDataURL('image/png');
    const cv = document.createElement('canvas');
    cv.width = src.width; cv.height = src.height;
    cv.getContext('2d').drawImage(src, 0, 0);
    return cv.toDataURL('image/png');
}
