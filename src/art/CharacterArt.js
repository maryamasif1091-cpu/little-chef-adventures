/**
 * CharacterArt.js
 * ------------------------------------------------------------------
 * Draws the cartoon chefs (humans) and customers (cute animals)
 * onto a 240 × 320 canvas. Feet are at the bottom-centre, so sprites
 * use origin (0.5, 1) when placed in a scene.
 *
 * Expressions: 'happy' | 'excited' | 'neutral' | 'sad' | 'wow' | 'chew'
 * blink = true draws closed eyes (used for the idle blink animation).
 */
import { OUTLINE, shade, rrect, ell, fillOut, softGrad, gloss, groundShadow, starPath } from './draw.js';

export const CHAR_W = 240;
export const CHAR_H = 320;

const HEAD = { x: 120, y: 132, rx: 72, ry: 68 };

/* ================================================================
 * Shared body parts
 * ================================================================ */

function drawLegs(ctx, pantsColor) {
    ctx.save();
    rrect(ctx, 88, 268, 28, 36, 10); fillOut(ctx, pantsColor, 4);
    rrect(ctx, 124, 268, 28, 36, 10); fillOut(ctx, pantsColor, 4);
    // shoes
    ell(ctx, 100, 304, 22, 11); fillOut(ctx, '#5A3424', 4);
    ell(ctx, 140, 304, 22, 11); fillOut(ctx, '#5A3424', 4);
    ctx.restore();
}

/** Torso shape path (slightly wider at the bottom). */
function torsoPath(ctx) {
    ctx.beginPath();
    ctx.moveTo(78, 196);
    ctx.quadraticCurveTo(120, 184, 162, 196);
    ctx.quadraticCurveTo(184, 230, 182, 270);
    ctx.quadraticCurveTo(182, 286, 166, 286);
    ctx.lineTo(74, 286);
    ctx.quadraticCurveTo(58, 286, 58, 270);
    ctx.quadraticCurveTo(56, 230, 78, 196);
    ctx.closePath();
}

function drawArms(ctx, sleeve, hand) {
    // left arm
    ell(ctx, 60, 238, 17, 34, 0.28); fillOut(ctx, sleeve, 4);
    ell(ctx, 52, 270, 14, 14); fillOut(ctx, hand, 4);
    // right arm
    ell(ctx, 180, 238, 17, 34, -0.28); fillOut(ctx, sleeve, 4);
    ell(ctx, 188, 270, 14, 14); fillOut(ctx, hand, 4);
}

/* ================================================================
 * Faces
 * ================================================================ */

function drawEyes(ctx, expr, blink, eyeColor, browColor, opts = {}) {
    const eyes = [[96, 138], [144, 138]];
    ctx.lineCap = 'round';
    // Eyebrows
    ctx.strokeStyle = browColor;
    ctx.lineWidth = 5;
    eyes.forEach(([x, y], i) => {
        const dir = i === 0 ? 1 : -1;
        ctx.beginPath();
        if (expr === 'sad') {
            ctx.moveTo(x - 10 * dir, y - 18);
            ctx.lineTo(x + 8 * dir, y - 25);
        } else if (expr === 'wow' || expr === 'excited') {
            ctx.arc(x, y - 18, 11, Math.PI * 1.15, Math.PI * 1.85);
        } else {
            ctx.arc(x, y - 14, 11, Math.PI * 1.2, Math.PI * 1.8);
        }
        ctx.stroke();
    });

    const closed = blink || expr === 'excited' || expr === 'chew';
    eyes.forEach(([x, y]) => {
        if (closed) {
            ctx.strokeStyle = OUTLINE;
            ctx.lineWidth = 5;
            ctx.beginPath();
            if (expr === 'excited' && !blink) ctx.arc(x, y + 6, 10, Math.PI * 1.15, Math.PI * 1.85); // ^ ^
            else ctx.arc(x, y - 4, 10, Math.PI * 0.15, Math.PI * 0.85); // relaxed closed
            ctx.stroke();
            return;
        }
        const big = expr === 'wow' ? 1.15 : 1;
        ell(ctx, x, y, 10.5 * big, 13.5 * big); ctx.fillStyle = '#24140C'; ctx.fill();
        ell(ctx, x, y + 3, 7 * big, 8.5 * big); ctx.fillStyle = eyeColor; ctx.fill();
        ell(ctx, x - 3.5, y - 5, 4, 4.5); ctx.fillStyle = '#FFFFFF'; ctx.fill();
        ell(ctx, x + 3.5, y + 4, 2, 2); ctx.fillStyle = '#FFFFFF'; ctx.fill();
        if (opts.patch) {
            // panda eye ring highlight
            ctx.strokeStyle = 'rgba(255,255,255,0.0)';
        }
    });
}

function drawMouth(ctx, expr, y = 168) {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    switch (expr) {
        case 'excited': {
            ctx.beginPath();
            ctx.moveTo(101, y - 4);
            ctx.quadraticCurveTo(120, y + 30, 139, y - 4);
            ctx.closePath();
            ctx.fillStyle = '#7A2E22'; ctx.fill(); ctx.stroke();
            ctx.save(); ctx.clip();
            ell(ctx, 120, y + 16, 12, 8); ctx.fillStyle = '#FF7A8A'; ctx.fill();
            ctx.restore();
            break;
        }
        case 'wow':
            ell(ctx, 120, y + 4, 8, 10); ctx.fillStyle = '#7A2E22'; ctx.fill(); ctx.stroke();
            break;
        case 'sad':
            ctx.beginPath(); ctx.arc(120, y + 14, 13, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
            break;
        case 'neutral':
            ctx.beginPath(); ctx.moveTo(109, y + 2); ctx.quadraticCurveTo(120, y + 5, 131, y + 2); ctx.stroke();
            break;
        case 'chew':
            ctx.beginPath(); ctx.moveTo(106, y + 2);
            ctx.quadraticCurveTo(113, y + 9, 120, y + 2); ctx.quadraticCurveTo(127, y + 9, 134, y + 2);
            ctx.stroke();
            break;
        default: // happy
            ctx.beginPath(); ctx.arc(120, y - 6, 15, Math.PI * 0.18, Math.PI * 0.82); ctx.stroke();
    }
}

function drawCheeks(ctx, expr, color = '#FF7E8E') {
    ctx.save();
    ctx.globalAlpha = expr === 'chew' ? 0.6 : 0.38;
    const r = expr === 'chew' ? 15 : 12;
    ell(ctx, 76, 160, r, r * 0.7); ctx.fillStyle = color; ctx.fill();
    ell(ctx, 164, 160, r, r * 0.7); ctx.fill();
    ctx.restore();
}

/* ================================================================
 * Human chef
 * ================================================================ */

function headPath(ctx) { ell(ctx, HEAD.x, HEAD.y, HEAD.rx, HEAD.ry); }

/** Hair that sits BEHIND the head (long hair, ponytail, buns). */
function drawBackHair(ctx, look) {
    const c = look.hairColor;
    if (look.hairStyle === 'long') {
        rrect(ctx, 46, 96, 148, 150, 40); fillOut(ctx, shade(c, -0.08), 4);
    } else if (look.hairStyle === 'ponytail') {
        ctx.beginPath();
        ctx.moveTo(180, 110);
        ctx.bezierCurveTo(232, 120, 236, 200, 206, 232);
        ctx.bezierCurveTo(200, 200, 196, 160, 172, 140);
        ctx.closePath();
        fillOut(ctx, shade(c, -0.05), 4);
        ell(ctx, 186, 118, 9, 9); fillOut(ctx, look.outfit, 3);
    } else if (look.hairStyle === 'buns') {
        ell(ctx, 50, 112, 26, 26); fillOut(ctx, c, 4);
        ell(ctx, 190, 112, 26, 26); fillOut(ctx, c, 4);
    }
}

/** Fringe / visible hair under the chef hat, clipped to the head. */
function drawFrontHair(ctx, look) {
    const c = look.hairColor;
    const style = look.hairStyle;

    ctx.save();
    ell(ctx, HEAD.x, HEAD.y, HEAD.rx + 2, HEAD.ry + 2);
    ctx.clip();
    ctx.beginPath();
    ctx.moveTo(30, 40); ctx.lineTo(210, 40);
    if (style === 'spiky') {
        ctx.lineTo(210, 118);
        const pts = [[192, 104], [180, 120], [166, 100], [150, 118], [134, 98], [118, 116], [102, 98], [86, 116], [72, 100], [58, 118], [44, 104], [30, 118]];
        pts.forEach(([x, y]) => ctx.lineTo(x, y));
    } else if (style === 'ponytail') {
        ctx.lineTo(210, 100);
        ctx.bezierCurveTo(170, 96, 120, 104, 96, 122);
        ctx.bezierCurveTo(80, 112, 60, 126, 30, 132);
    } else if (style === 'long' || style === 'buns') {
        ctx.lineTo(210, 150);
        ctx.quadraticCurveTo(196, 108, 124, 100);
        ctx.quadraticCurveTo(118, 112, 116, 100);
        ctx.quadraticCurveTo(44, 108, 30, 150);
    } else if (style === 'curly') {
        ctx.lineTo(210, 112);
        for (let x = 200; x >= 40; x -= 20) {
            ctx.quadraticCurveTo(x - 10, 128, x - 20, 110);
        }
    } else { // short
        ctx.lineTo(210, 128);
        ctx.quadraticCurveTo(196, 102, 168, 108);
        ctx.quadraticCurveTo(150, 116, 136, 104);
        ctx.quadraticCurveTo(116, 116, 100, 104);
        ctx.quadraticCurveTo(80, 116, 66, 106);
        ctx.quadraticCurveTo(44, 104, 30, 128);
    }
    ctx.closePath();
    ctx.fillStyle = c;
    ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = OUTLINE; ctx.lineJoin = 'round';
    ctx.stroke();
    // hair shine
    ctx.globalAlpha = 0.25;
    ell(ctx, 150, 96, 22, 5, -0.15); ctx.fillStyle = '#FFFFFF'; ctx.fill();
    ctx.restore();

    if (style === 'curly') {
        // little curls bulging out at the sides
        [[50, 96], [46, 120], [190, 96], [194, 120]].forEach(([x, y]) => {
            ell(ctx, x, y, 14, 14); fillOut(ctx, c, 4);
        });
    }
}

/** The classic puffy chef toque. */
function drawChefHat(ctx, accent) {
    const puffs = [[84, 54, 28], [156, 54, 28], [120, 38, 34], [102, 44, 26], [138, 44, 26]];
    // Outline pass (thick stroke under everything gives one merged outline)
    ctx.lineWidth = 9; ctx.strokeStyle = OUTLINE;
    puffs.forEach(([x, y, r]) => { ell(ctx, x, y, r, r); ctx.stroke(); });
    // Fill pass
    puffs.forEach(([x, y, r]) => {
        ell(ctx, x, y, r, r);
        ctx.fillStyle = softGrad(ctx, x, y, r, '#FFFFFF');
        ctx.fill();
    });
    // Subtle puff shading lines
    ctx.strokeStyle = 'rgba(74,44,29,0.18)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(102, 58, 18, 0.2, 1.6); ctx.stroke();
    ctx.beginPath(); ctx.arc(138, 58, 18, 1.5, 2.9); ctx.stroke();
    // Band
    rrect(ctx, 62, 62, 116, 30, 10);
    fillOut(ctx, '#FFFFFF', 4);
    ctx.strokeStyle = 'rgba(74,44,29,0.2)'; ctx.lineWidth = 3;
    [84, 102, 120, 138, 156].forEach((x) => {
        ctx.beginPath(); ctx.moveTo(x, 68); ctx.lineTo(x, 86); ctx.stroke();
    });
    // coloured stripe matching the outfit
    ctx.fillStyle = accent; ctx.globalAlpha = 0.9;
    ctx.fillRect(64, 84, 112, 5);
    ctx.globalAlpha = 1;
}

function drawChefBody(ctx, look) {
    const jacket = '#FFFDF8';
    const pants = shade(look.outfit, -0.35);
    drawLegs(ctx, pants);
    // Jacket
    torsoPath(ctx);
    const g = ctx.createLinearGradient(60, 0, 180, 0);
    g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#EDE3D6');
    fillOut(ctx, g, 4);
    // Apron (outfit colour) over lower body
    ctx.save();
    torsoPath(ctx); ctx.clip();
    rrect(ctx, 78, 238, 84, 60, 10);
    fillOut(ctx, look.outfit, 4);
    rrect(ctx, 104, 250, 32, 18, 6); fillOut(ctx, shade(look.outfit, 0.25), 3); // pocket
    ctx.restore();
    // Double-breasted buttons
    ctx.fillStyle = OUTLINE;
    [210, 226].forEach((y) => {
        ell(ctx, 106, y, 3.5, 3.5); ctx.fill();
        ell(ctx, 134, y, 3.5, 3.5); ctx.fill();
    });
    drawArms(ctx, '#FFFFFF', look.skin);
    // Neckerchief
    ctx.beginPath();
    ctx.moveTo(94, 194); ctx.lineTo(146, 194); ctx.lineTo(120, 222); ctx.closePath();
    fillOut(ctx, look.outfit, 4);
    ell(ctx, 120, 198, 9, 7); fillOut(ctx, shade(look.outfit, -0.15), 3);
}

function drawAccessory(ctx, look, phase) {
    const a = look.accessory;
    if (phase === 'face') {
        if (a === 'freckles') {
            ctx.fillStyle = shade(look.skin, -0.35);
            [[80, 152], [88, 158], [74, 160], [160, 152], [152, 158], [166, 160]].forEach(([x, y]) => {
                ell(ctx, x, y, 2.4, 2.4); ctx.fill();
            });
        }
        if (a === 'mustache') {
            ctx.fillStyle = look.hairColor;
            ctx.beginPath();
            ctx.moveTo(120, 158);
            ctx.bezierCurveTo(110, 150, 92, 152, 90, 166);
            ctx.bezierCurveTo(100, 160, 110, 166, 120, 162);
            ctx.bezierCurveTo(130, 166, 140, 160, 150, 166);
            ctx.bezierCurveTo(148, 152, 130, 150, 120, 158);
            ctx.closePath();
            fillOut(ctx, look.hairColor, 3);
        }
        if (a === 'glasses') {
            ctx.lineWidth = 4.5; ctx.strokeStyle = OUTLINE;
            [[96, 138], [144, 138]].forEach(([x, y]) => {
                ell(ctx, x, y, 19, 18);
                ctx.fillStyle = 'rgba(200,235,255,0.25)'; ctx.fill(); ctx.stroke();
            });
            ctx.beginPath(); ctx.moveTo(115, 136); ctx.quadraticCurveTo(120, 130, 125, 136); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(77, 134); ctx.lineTo(52, 130); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(163, 134); ctx.lineTo(188, 130); ctx.stroke();
        }
    }
    if (phase === 'top') {
        if (a === 'bow') {
            const c = '#FF5C8A';
            ctx.beginPath(); ctx.moveTo(166, 74); ctx.lineTo(190, 58); ctx.lineTo(194, 88); ctx.closePath(); fillOut(ctx, c, 4);
            ctx.beginPath(); ctx.moveTo(166, 74); ctx.lineTo(144, 58); ctx.lineTo(142, 88); ctx.closePath(); fillOut(ctx, c, 4);
            ell(ctx, 166, 74, 8, 8); fillOut(ctx, shade(c, -0.15), 3);
        }
        if (a === 'star') {
            starPath(ctx, 94, 238, 13, 6);
            fillOut(ctx, '#FFC93C', 3.5);
        }
    }
}

/**
 * Draws a human chef.
 * @param {CanvasRenderingContext2D} ctx 240×320 canvas context
 * @param {object} look  { skin, hairStyle, hairColor, outfit, accessory, eyes }
 */
export function drawChef(ctx, look, expr = 'happy', blink = false) {
    ctx.clearRect(0, 0, CHAR_W, CHAR_H);
    groundShadow(ctx, 120, 308, 74, 12);
    drawBackHair(ctx, look);
    drawChefBody(ctx, look);
    // Neck
    rrect(ctx, 106, 180, 28, 22, 8); fillOut(ctx, shade(look.skin, -0.08), 0);
    // Ears
    ell(ctx, 48, 142, 14, 16); fillOut(ctx, look.skin, 4);
    ell(ctx, 192, 142, 14, 16); fillOut(ctx, look.skin, 4);
    // Head
    headPath(ctx);
    ctx.fillStyle = softGrad(ctx, HEAD.x, HEAD.y, HEAD.rx, look.skin);
    ctx.fill();
    ctx.lineWidth = 4.5; ctx.strokeStyle = OUTLINE; ctx.stroke();

    drawCheeks(ctx, expr);
    drawEyes(ctx, expr, blink, look.eyes || '#3B2416', shade(look.hairColor, -0.25));
    // Nose
    ctx.strokeStyle = shade(look.skin, -0.3); ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(120, 150, 5, 0.2, Math.PI - 0.2); ctx.stroke();
    drawMouth(ctx, expr);
    drawAccessory(ctx, look, 'face');
    drawFrontHair(ctx, look);
    drawChefHat(ctx, look.outfit);
    drawAccessory(ctx, look, 'top');
}

/* ================================================================
 * Animal customers
 * ================================================================ */

function drawAnimalEars(ctx, c, front) {
    const fur = c.fur, acc = c.accent;
    switch (c.species) {
        case 'bunny':
            if (front) return;
            [[92, -0.18], [148, 0.18]].forEach(([x, rot]) => {
                ell(ctx, x, 46, 18, 50, rot); fillOut(ctx, fur, 4.5);
                ell(ctx, x, 52, 8, 34, rot); ctx.fillStyle = acc; ctx.fill();
            });
            break;
        case 'bear':
            if (front) return;
            [[62, 80], [178, 80]].forEach(([x, y]) => {
                ell(ctx, x, y, 24, 24); fillOut(ctx, fur, 4.5);
                ell(ctx, x, y + 2, 12, 12); ctx.fillStyle = acc; ctx.fill();
            });
            break;
        case 'panda':
            if (front) return;
            [[64, 78], [176, 78]].forEach(([x, y]) => { ell(ctx, x, y, 24, 24); fillOut(ctx, '#2B2B2B', 4.5); });
            break;
        case 'cat':
        case 'fox': {
            if (front) return;
            const tall = c.species === 'fox' ? 70 : 56;
            [[1, 64], [-1, 176]].forEach(([d, x]) => {
                ctx.beginPath();
                ctx.moveTo(x - 26 * d, 108);
                ctx.lineTo(x - 6 * d, 108 - tall);
                ctx.lineTo(x + 30 * d, 92);
                ctx.closePath();
                fillOut(ctx, fur, 4.5);
                ctx.beginPath();
                ctx.moveTo(x - 14 * d, 100);
                ctx.lineTo(x - 4 * d, 108 - tall + 18);
                ctx.lineTo(x + 16 * d, 94);
                ctx.closePath();
                ctx.fillStyle = c.species === 'fox' ? '#3A2A22' : '#FFB8C8';
                ctx.fill();
            });
            break;
        }
        case 'puppy':
            if (!front) return;
            [[1, 56], [-1, 184]].forEach(([d, x]) => {
                ctx.beginPath();
                ctx.moveTo(x + 18 * d, 82);
                ctx.bezierCurveTo(x - 30 * d, 78, x - 26 * d, 170, x + 2 * d, 176);
                ctx.bezierCurveTo(x + 18 * d, 170, x + 22 * d, 120, x + 30 * d, 100);
                ctx.closePath();
                fillOut(ctx, acc, 4.5);
            });
            break;
        default:
    }
}

/**
 * Draws a customer (cute animal in a coloured shirt).
 * @param {object} c customer data from data/customers.js
 */
export function drawCustomer(ctx, c, expr = 'happy', blink = false) {
    ctx.clearRect(0, 0, CHAR_W, CHAR_H);
    groundShadow(ctx, 120, 308, 74, 12);
    drawAnimalEars(ctx, c, false);

    // Body: t-shirt
    drawLegs(ctx, '#5B6B8C');
    torsoPath(ctx);
    fillOut(ctx, softGrad(ctx, 120, 230, 70, c.shirt), 4);
    // shirt print: a little heart
    ctx.beginPath();
    ctx.moveTo(120, 252);
    ctx.bezierCurveTo(100, 236, 108, 222, 120, 232);
    ctx.bezierCurveTo(132, 222, 140, 236, 120, 252);
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fill();
    drawArms(ctx, c.shirt, c.fur);
    // collar
    ctx.beginPath(); ctx.arc(120, 190, 20, 0.1, Math.PI - 0.1);
    ctx.lineWidth = 6; ctx.strokeStyle = shade(c.shirt, -0.2); ctx.stroke();

    // Head
    headPath(ctx);
    ctx.fillStyle = softGrad(ctx, HEAD.x, HEAD.y, HEAD.rx, c.fur);
    ctx.fill();
    ctx.lineWidth = 4.5; ctx.strokeStyle = OUTLINE; ctx.stroke();

    // Species face details
    ctx.save();
    headPath(ctx); ctx.clip();
    if (c.species === 'fox') {
        ctx.fillStyle = c.accent;
        ctx.beginPath();
        ctx.moveTo(48, 140); ctx.quadraticCurveTo(90, 136, 120, 186); ctx.quadraticCurveTo(150, 136, 192, 140);
        ctx.lineTo(192, 220); ctx.lineTo(48, 220); ctx.closePath(); ctx.fill();
    }
    if (c.species === 'bear' || c.species === 'puppy') {
        ell(ctx, 120, 164, 34, 24); ctx.fillStyle = shade(c.fur, 0.45); ctx.fill();
    }
    if (c.species === 'panda') {
        ctx.fillStyle = '#2B2B2B';
        ell(ctx, 94, 140, 19, 23, 0.5); ctx.fill();
        ell(ctx, 146, 140, 19, 23, -0.5); ctx.fill();
    }
    ctx.restore();

    drawCheeks(ctx, expr);
    const eyeColor = c.species === 'cat' ? '#5BAF5B' : '#3B2416';
    // Panda eyes sit on dark patches, draw white eye-whites for contrast
    if (c.species === 'panda' && !(blink || expr === 'excited' || expr === 'chew')) {
        [[96, 138], [144, 138]].forEach(([x, y]) => { ell(ctx, x, y, 13, 16); ctx.fillStyle = '#FFFFFF'; ctx.fill(); });
    }
    drawEyes(ctx, expr, blink, eyeColor, c.species === 'panda' ? '#2B2B2B' : shade(c.fur, -0.45));

    // Nose
    if (c.species === 'bunny') {
        ell(ctx, 120, 152, 7, 5); fillOut(ctx, '#FF7E9B', 3);
    } else {
        ctx.beginPath();
        ctx.moveTo(110, 148); ctx.quadraticCurveTo(120, 144, 130, 148); ctx.quadraticCurveTo(120, 162, 110, 148);
        fillOut(ctx, '#3A2A22', 2.5);
        gloss(ctx, 116, 149, 3, 1.6, 0.6, 0);
    }
    drawMouth(ctx, expr, 172);

    // Whiskers for cat and fox
    if (c.species === 'cat' || c.species === 'fox') {
        ctx.strokeStyle = 'rgba(74,44,29,0.6)'; ctx.lineWidth = 2.5;
        [[-1, 70], [1, 170]].forEach(([d, x]) => {
            [-4, 6].forEach((dy) => {
                ctx.beginPath(); ctx.moveTo(x - 4 * d, 160 + dy); ctx.lineTo(x + 26 * d, 156 + dy * 1.6); ctx.stroke();
            });
        });
    }
    drawAnimalEars(ctx, c, true);
    // Bunny: tiny tooth when smiling
    if (c.species === 'bunny' && (expr === 'happy')) {
        rrect(ctx, 115, 172, 10, 9, 2); fillOut(ctx, '#FFFFFF', 2.5);
    }
}
