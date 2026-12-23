/**
 * FoodArt.js
 * ------------------------------------------------------------------
 * Cartoon drawings for every ingredient, chopped slice, plating layer
 * and finished dish. All functions draw in a fixed coordinate space;
 * ArtFactory scales the canvas so textures stay crisp.
 *
 *   drawIngredient(ctx, id)   → 120×120 space (pantry icons)
 *   drawSlice(ctx, id)        → 70×70  space (chopped pieces / toppings)
 *   drawLayer(ctx, id)        → LAYERS[id].w × LAYERS[id].h (stack plating)
 *   drawDish(ctx, id)         → 300×300 space (finished dishes)
 */
import { OUTLINE, shade, rrect, ell, fillOut, softGrad, gloss, groundShadow, label, seeded, vGrad } from './draw.js';

const SPRINKLE_COLORS = ['#FF5C8A', '#4AA3F0', '#FFC93C', '#8FD694', '#B388FF', '#FFFFFF'];

/* ================================================================
 * Container shapes (jar, bottle, sack, carton...)
 * ================================================================ */

function jar(ctx, content, lid, text, textColor = OUTLINE) {
    groundShadow(ctx, 60, 108, 36, 6);
    rrect(ctx, 26, 32, 68, 76, 16);
    fillOut(ctx, softGrad(ctx, 60, 70, 40, content), 4);
    gloss(ctx, 40, 56, 5, 14, 0.5, 0);
    rrect(ctx, 30, 18, 60, 18, 7); fillOut(ctx, lid, 4);
    rrect(ctx, 32, 60, 56, 26, 7); fillOut(ctx, '#FFF6E9', 3);
    label(ctx, text, 60, 74, text.length > 5 ? 11 : 13, textColor);
}

function bottle(ctx, color, cap, text) {
    groundShadow(ctx, 60, 110, 30, 6);
    rrect(ctx, 50, 8, 20, 14, 4); fillOut(ctx, cap, 4);
    ctx.beginPath();
    ctx.moveTo(48, 22); ctx.lineTo(72, 22); ctx.lineTo(74, 36);
    ctx.quadraticCurveTo(90, 42, 90, 58); ctx.lineTo(90, 100);
    ctx.quadraticCurveTo(90, 110, 80, 110); ctx.lineTo(40, 110);
    ctx.quadraticCurveTo(30, 110, 30, 100); ctx.lineTo(30, 58);
    ctx.quadraticCurveTo(30, 42, 46, 36); ctx.closePath();
    fillOut(ctx, softGrad(ctx, 60, 70, 40, color), 4);
    gloss(ctx, 40, 66, 4, 16, 0.55, 0);
    rrect(ctx, 34, 66, 52, 24, 6); fillOut(ctx, '#FFF6E9', 3);
    label(ctx, text, 60, 79, text.length > 5 ? 10 : 12);
}

function sack(ctx, color, text) {
    groundShadow(ctx, 60, 110, 40, 7);
    ctx.beginPath();
    ctx.moveTo(40, 30);
    ctx.quadraticCurveTo(60, 38, 80, 30);
    ctx.quadraticCurveTo(104, 60, 98, 98);
    ctx.quadraticCurveTo(96, 110, 82, 110);
    ctx.lineTo(38, 110);
    ctx.quadraticCurveTo(24, 110, 22, 98);
    ctx.quadraticCurveTo(16, 60, 40, 30);
    ctx.closePath();
    fillOut(ctx, softGrad(ctx, 60, 72, 44, color), 4);
    // tied top
    ctx.beginPath(); ctx.moveTo(38, 30); ctx.lineTo(44, 12); ctx.lineTo(60, 22); ctx.lineTo(76, 12); ctx.lineTo(82, 30);
    fillOut(ctx, shade(color, -0.06), 4);
    rrect(ctx, 44, 26, 32, 8, 4); fillOut(ctx, '#C9803F', 3);
    rrect(ctx, 32, 62, 56, 26, 8); fillOut(ctx, '#FFFFFF', 3);
    label(ctx, text, 60, 76, 12);
}

/* ================================================================
 * Ingredients (120 × 120)
 * ================================================================ */

const INGREDIENT_DRAWERS = {
    flour: (c) => sack(c, '#F4EBDD', 'FLOUR'),
    sugar: (c) => sack(c, '#E9F3FF', 'SUGAR'),
    water: (c) => bottle(c, '#7CC8FF', '#2E7BD6', 'WATER'),
    oliveOil: (c) => bottle(c, '#C9C23A', '#5A7A2A', 'OIL'),
    yeast: (c) => {
        groundShadow(c, 60, 104, 34, 6);
        rrect(c, 28, 30, 64, 74, 8); fillOut(c, softGrad(c, 60, 66, 40, '#E5B86A'), 4);
        c.strokeStyle = OUTLINE; c.lineWidth = 3;
        for (let x = 32; x < 92; x += 8) { c.beginPath(); c.moveTo(x, 30); c.lineTo(x + 4, 36); c.lineTo(x + 8, 30); c.stroke(); }
        ell(c, 60, 72, 20, 16); fillOut(c, '#FFF6E9', 3);
        label(c, 'YEAST', 60, 72, 11);
    },
    tomatoSauce: (c) => jar(c, '#E8553D', '#2FB3A3', 'SAUCE'),
    honey: (c) => jar(c, '#F5A623', '#8A5A3B', 'HONEY'),
    sprinkles: (c) => {
        jar(c, '#FFF6E9', '#FF8FA3', 'SPRINKLE');
        const r = seeded(7);
        for (let i = 0; i < 18; i++) {
            c.save(); c.translate(34 + r() * 52, 38 + r() * 18); c.rotate(r() * 3);
            c.fillStyle = SPRINKLE_COLORS[i % 5]; c.fillRect(-4, -1.5, 8, 3); c.restore();
            c.save(); c.translate(34 + r() * 52, 90 + r() * 14); c.rotate(r() * 3);
            c.fillStyle = SPRINKLE_COLORS[(i + 2) % 5]; c.fillRect(-4, -1.5, 8, 3); c.restore();
        }
    },
    cocoa: (c) => {
        groundShadow(c, 60, 108, 36, 6);
        rrect(c, 28, 28, 64, 80, 10); fillOut(c, softGrad(c, 60, 66, 40, '#7A4A2A'), 4);
        ell(c, 60, 28, 32, 8); fillOut(c, '#C9A27A', 4);
        rrect(c, 32, 56, 56, 26, 6); fillOut(c, '#FFE3C2', 3);
        label(c, 'COCOA', 60, 69, 12);
    },
    salt: (c) => {
        groundShadow(c, 60, 108, 28, 6);
        rrect(c, 36, 40, 48, 68, 12); fillOut(c, softGrad(c, 60, 72, 30, '#FFFFFF'), 4);
        ctx_dome(c, 60, 40, 24, '#B8C4D6');
        c.fillStyle = OUTLINE;
        [[52, 30], [60, 26], [68, 30]].forEach(([x, y]) => { ell(c, x, y, 2, 2); c.fill(); });
        label(c, 'SALT', 60, 78, 13);
    },
    milk: (c) => {
        groundShadow(c, 60, 110, 34, 6);
        c.beginPath(); c.moveTo(32, 44); c.lineTo(60, 18); c.lineTo(88, 44); c.closePath(); fillOut(c, '#DCEBFF', 4);
        rrect(c, 54, 8, 12, 14, 3); fillOut(c, '#4AA3F0', 3);
        rrect(c, 32, 44, 56, 66, 6); fillOut(c, softGrad(c, 60, 76, 40, '#FFFFFF'), 4);
        rrect(c, 32, 60, 56, 26, 0); fillOut(c, '#4AA3F0', 3);
        label(c, 'MILK', 60, 73, 13, '#FFFFFF');
    },
    egg: (c) => {
        groundShadow(c, 60, 104, 40, 7);
        ell(c, 46, 70, 22, 28, -0.15); fillOut(c, softGrad(c, 46, 70, 26, '#FFF3E0'), 4);
        ell(c, 78, 76, 22, 28, 0.15); fillOut(c, softGrad(c, 78, 76, 26, '#F6DDB8'), 4);
        gloss(c, 40, 58, 5, 9); gloss(c, 72, 64, 5, 9);
    },
    butter: (c) => {
        groundShadow(c, 60, 98, 44, 7);
        rrect(c, 14, 70, 92, 24, 6); fillOut(c, '#FFFFFF', 3); // paper
        c.beginPath(); c.moveTo(24, 74); c.lineTo(36, 46); c.lineTo(98, 46); c.lineTo(96, 78); c.lineTo(28, 84); c.closePath();
        fillOut(c, '#FFE27A', 4);
        c.beginPath(); c.moveTo(36, 46); c.lineTo(98, 46); c.lineTo(86, 56); c.lineTo(30, 58); c.closePath();
        fillOut(c, '#FFF1B0', 3);
    },
    cheese: (c) => {
        groundShadow(c, 60, 100, 46, 7);
        c.beginPath(); c.moveTo(14, 94); c.lineTo(106, 94); c.lineTo(106, 56); c.lineTo(14, 74); c.closePath();
        fillOut(c, softGrad(c, 60, 80, 50, '#FFC93C'), 4);
        c.beginPath(); c.moveTo(14, 74); c.lineTo(106, 56); c.lineTo(80, 38); c.closePath();
        fillOut(c, '#FFE07A', 4);
        c.fillStyle = '#E0A100';
        [[40, 84, 7], [72, 78, 9], [94, 86, 5], [60, 54, 5]].forEach(([x, y, r]) => { ell(c, x, y, r, r * 0.8); c.fill(); });
    },
    mushroom: (c) => {
        groundShadow(c, 60, 104, 36, 6);
        rrect(c, 46, 58, 28, 46, 12); fillOut(c, '#F7EBDD', 4);
        c.beginPath(); c.moveTo(16, 66); c.quadraticCurveTo(18, 18, 60, 18); c.quadraticCurveTo(102, 18, 104, 66);
        c.quadraticCurveTo(60, 76, 16, 66); c.closePath();
        fillOut(c, softGrad(c, 60, 44, 44, '#C88A5A'), 4);
        c.fillStyle = '#F3D9BC';
        [[42, 40, 7], [70, 34, 6], [84, 52, 5]].forEach(([x, y, r]) => { ell(c, x, y, r, r); c.fill(); });
    },
    bellPepper: (c) => {
        groundShadow(c, 60, 108, 38, 6);
        c.beginPath();
        c.moveTo(60, 30);
        c.bezierCurveTo(100, 18, 108, 70, 94, 96);
        c.quadraticCurveTo(84, 110, 70, 102); c.quadraticCurveTo(60, 110, 50, 102);
        c.quadraticCurveTo(36, 110, 26, 96);
        c.bezierCurveTo(12, 70, 20, 18, 60, 30);
        c.closePath();
        fillOut(c, softGrad(c, 60, 66, 46, '#4CB050'), 4);
        c.strokeStyle = 'rgba(0,0,0,0.15)'; c.lineWidth = 3;
        c.beginPath(); c.moveTo(60, 40); c.quadraticCurveTo(56, 70, 60, 100); c.stroke();
        rrect(c, 54, 14, 12, 22, 5); fillOut(c, '#3B7A2A', 3.5);
        gloss(c, 40, 54, 6, 14, 0.5, 0.1);
    },
    olive: (c) => {
        [[46, 64], [74, 72], [58, 88]].forEach(([x, y]) => {
            ell(c, x, y, 18, 15); fillOut(c, softGrad(c, x, y, 18, '#3A3A40'), 4);
            ell(c, x, y, 6, 5); c.fillStyle = '#C0392B'; c.fill();
        });
    },
    basil: (c) => {
        groundShadow(c, 60, 104, 34, 6);
        c.strokeStyle = '#2E6B2A'; c.lineWidth = 5;
        c.beginPath(); c.moveTo(60, 104); c.lineTo(60, 60); c.stroke();
        [[-0.7, 40, 54], [0.7, 80, 54], [0, 60, 30], [-1.2, 38, 84], [1.2, 82, 84]].forEach(([rot, x, y]) => {
            leaf(c, x, y, 16, 26, rot, '#4CB050');
        });
    },
    bun: (c) => {
        groundShadow(c, 60, 104, 46, 7);
        rrect(c, 16, 74, 88, 26, 12); fillOut(c, '#E8A955', 4);
        c.beginPath(); c.moveTo(12, 76); c.quadraticCurveTo(14, 24, 60, 24); c.quadraticCurveTo(106, 24, 108, 76); c.closePath();
        fillOut(c, softGrad(c, 60, 50, 48, '#F0B45E'), 4);
        sesame(c, [[40, 44], [60, 36], [80, 46], [50, 58], [72, 58]]);
    },
    patty: (c) => {
        groundShadow(c, 60, 96, 46, 7);
        ell(c, 60, 80, 46, 16); fillOut(c, '#C2575C', 4);
        ell(c, 60, 70, 46, 18); fillOut(c, softGrad(c, 60, 70, 46, '#E07A80'), 4);
        c.fillStyle = 'rgba(255,255,255,0.45)';
        [[44, 66], [66, 72], [78, 64], [52, 76]].forEach(([x, y]) => { ell(c, x, y, 4, 2.5); c.fill(); });
    },
    lettuce: (c) => {
        groundShadow(c, 60, 104, 44, 7);
        for (let i = 0; i < 3; i++) {
            c.beginPath();
            const cx = 60, cy = 66 - i * 6, r = 44 - i * 10;
            for (let a = 0; a <= Math.PI * 2 + 0.01; a += Math.PI / 10) {
                const rr = r + (Math.round(a * 10 / Math.PI) % 2 ? 6 : -2);
                const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr * 0.8;
                a === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
            }
            c.closePath();
            fillOut(c, ['#7BC74D', '#94D867', '#B4E68C'][i], 3.5);
        }
    },
    tomato: (c) => {
        groundShadow(c, 60, 106, 40, 7);
        ell(c, 60, 66, 42, 38); fillOut(c, softGrad(c, 60, 66, 42, '#E8443A'), 4);
        gloss(c, 42, 52, 9, 6, 0.55, -0.6);
        star(c, 60, 32, '#3B9A3B');
    },
    onion: (c) => {
        groundShadow(c, 60, 108, 38, 6);
        c.beginPath();
        c.moveTo(60, 24);
        c.bezierCurveTo(70, 40, 104, 50, 98, 82);
        c.quadraticCurveTo(92, 106, 60, 106);
        c.quadraticCurveTo(28, 106, 22, 82);
        c.bezierCurveTo(16, 50, 50, 40, 60, 24);
        c.closePath();
        fillOut(c, softGrad(c, 60, 72, 44, '#B5648A'), 4);
        c.strokeStyle = 'rgba(74,44,29,0.3)'; c.lineWidth = 2.5;
        [[-14], [0], [14]].forEach(([d]) => { c.beginPath(); c.moveTo(60 + d * 0.3, 34); c.quadraticCurveTo(60 + d * 2.2, 70, 60 + d, 102); c.stroke(); });
        c.strokeStyle = '#6FA84A'; c.lineWidth = 4;
        c.beginPath(); c.moveTo(60, 26); c.lineTo(56, 10); c.moveTo(60, 26); c.lineTo(66, 12); c.stroke();
    },
    spaghetti: (c) => {
        groundShadow(c, 60, 108, 30, 6);
        c.save(); c.translate(60, 62); c.rotate(-0.25);
        c.strokeStyle = OUTLINE; c.lineWidth = 3;
        rrect(c, -22, -48, 44, 96, 8); c.fillStyle = '#F5D77A'; c.fill(); c.stroke();
        c.strokeStyle = '#D9B24A'; c.lineWidth = 2;
        for (let x = -16; x <= 16; x += 6) { c.beginPath(); c.moveTo(x, -46); c.lineTo(x, 46); c.stroke(); }
        rrect(c, -26, -8, 52, 18, 5); fillOut(c, '#E8553D', 3); label(c, 'PASTA', 0, 1, 10, '#FFFFFF');
        c.restore();
    },
    garlic: (c) => {
        groundShadow(c, 60, 104, 36, 6);
        [[44, 72, 18, -0.3], [76, 72, 18, 0.3], [60, 68, 22, 0]].forEach(([x, y, r, rot]) => {
            ell(c, x, y, r, r * 1.3, rot); fillOut(c, softGrad(c, x, y, r, '#FBF4E8'), 4);
        });
        c.beginPath(); c.moveTo(54, 40); c.quadraticCurveTo(60, 20, 66, 40); fillOut(c, '#EADBC4', 3.5);
        c.strokeStyle = 'rgba(74,44,29,0.25)'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(60, 46); c.lineTo(60, 92); c.stroke();
    },
    strawberry: (c) => {
        groundShadow(c, 60, 108, 34, 6);
        c.beginPath();
        c.moveTo(60, 106);
        c.bezierCurveTo(20, 80, 18, 36, 60, 36);
        c.bezierCurveTo(102, 36, 100, 80, 60, 106);
        c.closePath();
        fillOut(c, softGrad(c, 60, 66, 40, '#F2414F'), 4);
        c.fillStyle = '#FFE07A';
        const r = seeded(3);
        for (let i = 0; i < 12; i++) { ell(c, 38 + r() * 44, 50 + r() * 40, 2, 3); c.fill(); }
        star(c, 60, 36, '#3B9A3B');
        gloss(c, 44, 54, 6, 10, 0.4);
    },
    banana: (c) => {
        groundShadow(c, 60, 100, 44, 6);
        c.beginPath();
        c.moveTo(16, 46);
        c.quadraticCurveTo(40, 100, 104, 70);
        c.quadraticCurveTo(98, 62, 92, 64);
        c.quadraticCurveTo(44, 80, 26, 40);
        c.closePath();
        fillOut(c, softGrad(c, 60, 66, 46, '#FFD84A'), 4);
        rrect(c, 12, 36, 12, 12, 3); fillOut(c, '#6B4A2A', 3);
    },
    fish: (c) => {
        groundShadow(c, 60, 98, 46, 6);
        c.beginPath(); c.moveTo(86, 64); c.lineTo(110, 44); c.lineTo(110, 84); c.closePath(); fillOut(c, '#3E8ED0', 4);
        ell(c, 54, 64, 40, 24); fillOut(c, softGrad(c, 54, 64, 40, '#6EC1F5'), 4);
        ell(c, 32, 60, 5, 5); c.fillStyle = OUTLINE; c.fill();
        c.strokeStyle = 'rgba(74,44,29,0.35)'; c.lineWidth = 3;
        c.beginPath(); c.arc(50, 64, 14, -1, 1); c.stroke();
    },
    carrot: (c) => {
        groundShadow(c, 60, 104, 30, 6);
        c.beginPath(); c.moveTo(40, 40); c.quadraticCurveTo(60, 30, 80, 40); c.lineTo(62, 110); c.lineTo(58, 110); c.closePath();
        fillOut(c, softGrad(c, 60, 66, 40, '#FF8A3D'), 4);
        c.strokeStyle = 'rgba(74,44,29,0.3)'; c.lineWidth = 2.5;
        [[52, 60], [66, 74], [56, 88]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 8, y); c.stroke(); });
        leaf(c, 52, 24, 7, 18, -0.4, '#4CB050'); leaf(c, 68, 24, 7, 18, 0.4, '#4CB050'); leaf(c, 60, 20, 7, 20, 0, '#5CC060');
    },
    broccoli: (c) => {
        groundShadow(c, 60, 106, 34, 6);
        rrect(c, 50, 64, 20, 42, 8); fillOut(c, '#8BC34A', 4);
        [[38, 54, 20], [82, 54, 20], [60, 40, 24], [48, 66, 16], [74, 66, 16]].forEach(([x, y, r]) => {
            ell(c, x, y, r, r); fillOut(c, softGrad(c, x, y, r, '#3FA34D'), 4);
        });
    },
    chili: (c) => {
        groundShadow(c, 60, 100, 40, 6);
        c.beginPath(); c.moveTo(24, 40);
        c.quadraticCurveTo(30, 96, 104, 92); c.quadraticCurveTo(50, 82, 40, 34); c.closePath();
        fillOut(c, softGrad(c, 60, 66, 40, '#E5302A'), 4);
        rrect(c, 26, 26, 18, 14, 5); fillOut(c, '#3B9A3B', 3.5);
    },
    lemon: (c) => {
        groundShadow(c, 60, 100, 40, 6);
        ell(c, 60, 66, 42, 32); fillOut(c, softGrad(c, 60, 66, 42, '#FFE14A'), 4);
        ell(c, 16, 66, 6, 6); fillOut(c, '#F2C200', 3); ell(c, 104, 66, 6, 6); fillOut(c, '#F2C200', 3);
        gloss(c, 46, 52, 10, 5, 0.5, -0.3);
    },
    icecream: (c) => {
        groundShadow(c, 60, 112, 20, 5);
        c.beginPath(); c.moveTo(36, 56); c.lineTo(84, 56); c.lineTo(60, 112); c.closePath(); fillOut(c, '#E8B56A', 4);
        c.strokeStyle = 'rgba(74,44,29,0.35)'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(44, 64); c.lineTo(70, 96); c.moveTo(76, 64); c.lineTo(50, 96); c.stroke();
        ell(c, 60, 46, 30, 26); fillOut(c, softGrad(c, 60, 46, 30, '#FF9FB8'), 4);
        ell(c, 60, 18, 7, 7); fillOut(c, '#E5302A', 3);
    },
    // --- Biryani ingredients ---
    rice: (c) => sack(c, '#FFFDF5', 'RICE'),
    yogurt: (c) => jar(c, '#FFFFFF', '#4AA3F0', 'YOGURT'),
    spices: (c) => jar(c, '#E8833A', '#8A5A3B', 'SPICE'),
    chicken: (c) => {
        groundShadow(c, 60, 104, 40, 7);
        // bone
        c.save(); c.translate(84, 34); c.rotate(0.7);
        rrect(c, -6, -26, 12, 40, 6); fillOut(c, '#FFF6E9', 3.5);
        ell(c, -7, -26, 8, 8); fillOut(c, '#FFF6E9', 3.5); ell(c, 7, -26, 8, 8); fillOut(c, '#FFF6E9', 3.5);
        c.restore();
        // meat
        ell(c, 52, 74, 36, 28, 0.6); fillOut(c, softGrad(c, 52, 74, 36, '#F2B48A'), 4);
        gloss(c, 40, 64, 10, 5, 0.45, -0.4);
    },
    mint: (c) => {
        groundShadow(c, 60, 104, 34, 6);
        c.strokeStyle = '#2E6B2A'; c.lineWidth = 5;
        c.beginPath(); c.moveTo(60, 106); c.lineTo(60, 56); c.stroke();
        [[-0.8, 40, 58], [0.8, 80, 58], [0, 60, 36], [-1.1, 42, 86], [1.1, 78, 86]].forEach(([rot, x, y]) => {
            leaf(c, x, y, 15, 22, rot, '#6FD08C');
        });
    },
    corn: (c) => {
        groundShadow(c, 60, 106, 34, 6);
        ell(c, 60, 62, 22, 44, 0.3); fillOut(c, softGrad(c, 60, 62, 30, '#FFD23F'), 4);
        c.fillStyle = 'rgba(224,161,0,0.6)';
        for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { ell(c, 50 + j * 9 + i * 3, 30 + i * 12, 3, 3); c.fill(); }
        leaf(c, 46, 84, 12, 34, 0.9, '#7BC74D'); leaf(c, 78, 88, 12, 32, -0.4, '#5CB050');
    }
};

/* --- tiny shared helpers for ingredients --- */
function ctx_dome(c, cx, cy, r, color) {
    c.beginPath(); c.moveTo(cx - r, cy); c.quadraticCurveTo(cx - r, cy - r * 1.1, cx, cy - r * 1.1);
    c.quadraticCurveTo(cx + r, cy - r * 1.1, cx + r, cy); c.closePath(); fillOut(c, color, 4);
}
function leaf(c, x, y, rx, ry, rot, color) {
    ell(c, x, y, rx, ry, rot); fillOut(c, softGrad(c, x, y, ry, color), 3.5);
    c.save(); c.translate(x, y); c.rotate(rot);
    c.strokeStyle = 'rgba(0,0,0,0.2)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(0, -ry * 0.8); c.lineTo(0, ry * 0.8); c.stroke(); c.restore();
}
function star(c, x, y, color) {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
        const r = i % 2 ? 6 : 16, a = (Math.PI / 5) * i - Math.PI / 2;
        i ? c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.6) : c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.6);
    }
    c.closePath(); fillOut(c, color, 3);
}
function sesame(c, pts) {
    pts.forEach(([x, y], i) => { ell(c, x, y, 4, 2.4, i * 0.6); c.fillStyle = '#FFF6E0'; c.fill(); });
}

export function drawIngredient(ctx, id) {
    const fn = INGREDIENT_DRAWERS[id];
    if (fn) fn(ctx);
    else { ell(ctx, 60, 60, 40, 40); fillOut(ctx, '#CCCCCC', 4); }
}
export const INGREDIENT_IDS = Object.keys(INGREDIENT_DRAWERS);

/* ================================================================
 * Slices / toppings (70 × 70)
 * ================================================================ */

const SLICE_DRAWERS = {
    bellPepper: (c) => {
        c.beginPath(); c.arc(35, 35, 22, 0, Math.PI * 2); c.arc(35, 35, 13, Math.PI * 2, 0, true);
        fillOut(c, '#4CB050', 3.5);
    },
    mushroom: (c) => {
        c.beginPath(); c.moveTo(12, 38); c.quadraticCurveTo(14, 10, 35, 10); c.quadraticCurveTo(56, 10, 58, 38); c.closePath();
        fillOut(c, '#F3E3D0', 3.5);
        rrect(c, 28, 36, 14, 24, 5); fillOut(c, '#F7EBDD', 3.5);
        c.strokeStyle = '#B07A50'; c.lineWidth = 3; c.beginPath(); c.moveTo(14, 36); c.quadraticCurveTo(16, 13, 35, 13); c.quadraticCurveTo(54, 13, 56, 36); c.stroke();
    },
    tomato: (c) => {
        ell(c, 35, 35, 26, 26); fillOut(c, '#E8443A', 3.5);
        ell(c, 35, 35, 20, 20); c.fillStyle = '#FF7A6A'; c.fill();
        c.fillStyle = '#FFE07A';
        for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ell(c, 35 + Math.cos(a) * 11, 35 + Math.sin(a) * 11, 2.5, 4, a); c.fill(); }
    },
    onion: (c) => {
        [24, 17, 10].forEach((r, i) => {
            c.beginPath(); c.arc(35, 35, r, 0, Math.PI * 2); c.arc(35, 35, r - 4, Math.PI * 2, 0, true);
            fillOut(c, i % 2 ? '#E9D3E2' : '#B5648A', 2.5);
        });
    },
    garlic: (c) => {
        [[24, 32], [44, 30], [34, 46]].forEach(([x, y]) => { ell(c, x, y, 10, 8); fillOut(c, '#FBF4E8', 3); });
    },
    strawberry: (c) => {
        c.beginPath(); c.moveTo(35, 62); c.bezierCurveTo(8, 44, 10, 10, 35, 12); c.bezierCurveTo(60, 10, 62, 44, 35, 62); c.closePath();
        fillOut(c, '#F2414F', 3.5);
        c.beginPath(); c.moveTo(35, 54); c.bezierCurveTo(18, 42, 20, 20, 35, 20); c.bezierCurveTo(50, 20, 52, 42, 35, 54);
        c.fillStyle = '#FFB3B8'; c.fill();
    },
    banana: (c) => {
        ell(c, 35, 35, 22, 22); fillOut(c, '#FFF3C4', 3.5);
        c.fillStyle = '#E8D48A'; [[35, 30], [30, 40], [40, 40]].forEach(([x, y]) => { ell(c, x, y, 2.5, 2.5); c.fill(); });
    },
    butter: (c) => {
        rrect(c, 16, 16, 38, 38, 6); fillOut(c, '#FFE27A', 3.5);
        rrect(c, 20, 18, 30, 10, 4); c.fillStyle = '#FFF1B0'; c.fill();
    },
    basil: (c) => leaf(c, 35, 35, 14, 26, 0.6, '#4CB050'),
    friedOnion: (c) => {
        // crispy brown onion rings
        [[26, 30, 15], [44, 40, 13], [32, 48, 11]].forEach(([x, y, r]) => {
            c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.arc(x, y, r - 5, Math.PI * 2, 0, true);
            fillOut(c, '#B5652E', 2.5);
        });
    },
    mint: (c) => leaf(c, 35, 35, 13, 24, -0.5, '#6FD08C'),
    lemon: (c) => {
        // lemon wedge
        c.beginPath(); c.moveTo(10, 46); c.quadraticCurveTo(35, 0, 60, 46); c.closePath();
        fillOut(c, '#FFE14A', 3.5);
        c.beginPath(); c.moveTo(16, 42); c.quadraticCurveTo(35, 10, 54, 42); c.closePath();
        c.fillStyle = '#FFF3A8'; c.fill();
        c.strokeStyle = '#F2C200'; c.lineWidth = 2;
        [[35, 14], [24, 24], [46, 24]].forEach(([x, y]) => { c.beginPath(); c.moveTo(35, 42); c.lineTo(x, y); c.stroke(); });
    },
    parmesan: (c) => {
        const r = seeded(11);
        for (let i = 0; i < 9; i++) {
            c.save(); c.translate(18 + r() * 34, 18 + r() * 34); c.rotate(r() * 3);
            rrect(c, -9, -3, 18, 6, 2); fillOut(c, '#FFF3B8', 2); c.restore();
        }
    }
};
export function drawSlice(ctx, id) { (SLICE_DRAWERS[id] || SLICE_DRAWERS.tomato)(ctx); }
export const SLICE_IDS = Object.keys(SLICE_DRAWERS);

/* ================================================================
 * Stack layers (side view)
 *   w,h  : canvas size     step : how much the stack grows
 *   overlap : how far this layer sinks into the one below
 * ================================================================ */

export const LAYERS = {
    bunBottom: { w: 230, h: 60, step: 30, overlap: 0, name: 'Bottom Bun' },
    patty: { w: 236, h: 54, step: 30, overlap: 10, name: 'Patty' },
    cheese: { w: 240, h: 50, step: 10, overlap: 18, name: 'Cheese' },
    lettuce: { w: 250, h: 46, step: 14, overlap: 16, name: 'Lettuce' },
    tomato: { w: 220, h: 36, step: 16, overlap: 10, name: 'Tomato' },
    bunTop: { w: 232, h: 100, step: 60, overlap: 14, name: 'Top Bun' },
    pancake: { w: 230, h: 50, step: 26, overlap: 12, name: 'Pancake' },
    butter: { w: 80, h: 42, step: 14, overlap: 12, name: 'Butter' },
    honey: { w: 230, h: 80, step: 0, overlap: 56, name: 'Honey' },
    berries: { w: 150, h: 70, step: 0, overlap: 22, name: 'Fruit' },
    cupBase: { w: 170, h: 140, step: 70, overlap: 0, name: 'Cupcake' },
    frosting: { w: 180, h: 120, step: 40, overlap: 36, name: 'Frosting' },
    sprinkles: { w: 160, h: 90, step: 0, overlap: 82, name: 'Sprinkles' },
    cherry: { w: 70, h: 70, step: 0, overlap: 26, name: 'Strawberry' }
};

const LAYER_DRAWERS = {
    bunBottom: (c, w, h) => {
        rrect(c, 8, 8, w - 16, h - 16, 18); fillOut(c, vGrad(c, 8, h, '#F4C27A', '#D48E3E'), 4);
        rrect(c, 12, 10, w - 24, 12, 6); c.fillStyle = '#FFE3B0'; c.fill();
    },
    patty: (c, w, h) => {
        rrect(c, 6, 8, w - 12, h - 16, 18); fillOut(c, vGrad(c, 8, h, '#8A4A2A', '#5A2E1A'), 4);
        c.fillStyle = 'rgba(255,255,255,0.12)';
        const r = seeded(5); for (let i = 0; i < 14; i++) { ell(c, 20 + r() * (w - 40), 16 + r() * (h - 30), 4, 2); c.fill(); }
    },
    cheese: (c, w) => {
        c.beginPath(); c.moveTo(10, 10); c.lineTo(w - 10, 10); c.lineTo(w - 16, 22);
        c.quadraticCurveTo(w - 40, 24, w - 46, 44); c.quadraticCurveTo(w - 54, 24, w / 2 + 20, 24);
        c.quadraticCurveTo(w / 2, 26, w / 2 - 6, 40); c.quadraticCurveTo(w / 2 - 14, 24, 50, 24);
        c.quadraticCurveTo(36, 26, 30, 38); c.quadraticCurveTo(24, 22, 14, 22); c.closePath();
        fillOut(c, '#FFC93C', 4);
    },
    lettuce: (c, w, h) => {
        c.beginPath(); c.moveTo(6, h / 2);
        for (let x = 6; x <= w - 6; x += 16) c.quadraticCurveTo(x + 8, x % 32 ? 4 : h - 4, x + 16, h / 2);
        c.lineTo(w - 6, h / 2 + 6);
        for (let x = w - 6; x >= 6; x -= 16) c.quadraticCurveTo(x - 8, h - 2, x - 16, h / 2 + 6);
        c.closePath(); fillOut(c, '#7BC74D', 3.5);
    },
    tomato: (c, w, h) => {
        [[50], [w / 2], [w - 50]].forEach(([x]) => {
            ell(c, x, h / 2, 46, h / 2 - 5); fillOut(c, '#E8443A', 3.5);
            ell(c, x, h / 2 - 2, 34, h / 2 - 11); c.fillStyle = '#FF7A6A'; c.fill();
        });
    },
    bunTop: (c, w, h) => {
        c.beginPath(); c.moveTo(10, h - 12); c.quadraticCurveTo(12, 6, w / 2, 6); c.quadraticCurveTo(w - 12, 6, w - 10, h - 12);
        c.quadraticCurveTo(w / 2, h - 2, 10, h - 12); c.closePath();
        fillOut(c, softGrad(c, w / 2, h / 2, w / 2, '#F0B45E'), 4);
        gloss(c, w / 2 - 40, 28, 30, 8, 0.35, -0.1);
        sesame(c, [[60, 40], [100, 26], [140, 30], [176, 46], [90, 54], [130, 50], [160, 66], [70, 66]]);
    },
    pancake: (c, w, h) => {
        rrect(c, 8, 8, w - 16, h - 16, 18); fillOut(c, vGrad(c, 8, h, '#F7C56A', '#C98A3A'), 4);
        rrect(c, 14, 12, w - 28, 8, 4); c.fillStyle = '#FFE3A8'; c.fill();
    },
    butter: (c, w, h) => {
        rrect(c, 8, 6, w - 16, h - 12, 6); fillOut(c, '#FFE27A', 3.5);
        rrect(c, 12, 8, w - 24, 8, 4); c.fillStyle = '#FFF4C0'; c.fill();
    },
    honey: (c, w) => {
        // glossy honey pool on top + drips running down the stack
        c.globalAlpha = 0.9;
        [[34, 46], [62, 30], [w - 66, 40], [w - 38, 58], [w / 2 + 14, 26]].forEach(([x, len]) => {
            rrect(c, x - 7, 14, 14, len, 7); fillOut(c, '#F5A623', 3);
        });
        ell(c, w / 2, 18, w / 2 - 24, 13); fillOut(c, '#F5A623', 3);
        c.globalAlpha = 1;
        gloss(c, w / 2 - 30, 15, 24, 4, 0.55, 0);
    },
    berries: (c) => {
        SLICE_DRAWERS_AT(c, 'strawberry', 10, 4, 0.9);
        SLICE_DRAWERS_AT(c, 'banana', 52, 14, 0.75);
        SLICE_DRAWERS_AT(c, 'strawberry', 84, 2, 0.9);
    },
    cupBase: (c, w, h) => {
        // wrapper
        c.beginPath(); c.moveTo(18, 54); c.lineTo(w - 18, 54); c.lineTo(w - 36, h - 8); c.lineTo(36, h - 8); c.closePath();
        fillOut(c, '#FF8FA3', 4);
        c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 5;
        for (let x = 30; x < w - 20; x += 18) { c.beginPath(); c.moveTo(x, 58); c.lineTo(x + (x - w / 2) * -0.15, h - 12); c.stroke(); }
        // cake top
        c.beginPath(); c.moveTo(12, 58); c.quadraticCurveTo(w / 2, 6, w - 12, 58); c.closePath();
        fillOut(c, '#8A5234', 4);
    },
    frosting: (c, w, h) => {
        const fill = softGrad(c, w / 2, h / 2, w / 2, '#FFB3C6');
        ell(c, w / 2, h - 34, w / 2 - 6, 26); fillOut(c, fill, 4);
        ell(c, w / 2, h - 58, w / 2 - 26, 24); fillOut(c, fill, 4);
        ell(c, w / 2, h - 80, w / 2 - 50, 20); fillOut(c, fill, 4);
        c.beginPath(); c.moveTo(w / 2 - 16, 26); c.quadraticCurveTo(w / 2, -4, w / 2 + 10, 22); fillOut(c, fill, 4);
        gloss(c, w / 2 - 30, h - 64, 14, 6, 0.5, -0.2);
    },
    sprinkles: (c, w, h) => {
        const r = seeded(21);
        for (let i = 0; i < 26; i++) {
            const t = r();
            const y = 18 + t * (h - 30);
            const half = 24 + t * (w / 2 - 34);
            c.save(); c.translate(w / 2 + (r() * 2 - 1) * half, y); c.rotate(r() * 3);
            rrect(c, -5, -2, 10, 4, 2); fillOut(c, SPRINKLE_COLORS[i % 5], 1.2); c.restore();
        }
    },
    cherry: (c) => SLICE_DRAWERS_AT(c, 'strawberry', 0, 0, 1)
};

function SLICE_DRAWERS_AT(c, id, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); SLICE_DRAWERS[id](c); c.restore();
}

export function drawLayer(ctx, id) {
    const L = LAYERS[id];
    LAYER_DRAWERS[id](ctx, L.w, L.h);
}

/* ================================================================
 * Finished dishes (300 × 300) + bases for scatter plating
 * ================================================================ */

function plateTop(c, cx = 150, cy = 158, r = 132) {
    groundShadow(c, cx, cy + 10, r, r * 0.92, 0.2);
    ell(c, cx, cy, r, r * 0.92); fillOut(c, softGrad(c, cx, cy, r, '#FFFFFF'), 4);
    ell(c, cx, cy, r * 0.74, r * 0.68); c.strokeStyle = 'rgba(74,44,29,0.12)'; c.lineWidth = 4; c.stroke();
}

/** Plate seen from the front (used under stacked dishes). */
export function drawPlateSide(c) {
    groundShadow(c, 160, 70, 150, 18, 0.2);
    ell(c, 160, 52, 150, 30); fillOut(c, '#FFFFFF', 4);
    ell(c, 160, 48, 104, 18); c.fillStyle = '#EEF1F5'; c.fill();
    c.strokeStyle = '#4AA3F0'; c.lineWidth = 3; ell(c, 160, 52, 136, 24); c.stroke();
}

export function drawPizzaBase(c, withToppings = false) {
    // wooden board
    groundShadow(c, 150, 160, 140, 128, 0.2);
    ell(c, 150, 150, 140, 132); fillOut(c, vGrad(c, 20, 280, '#D9A066', '#B67A45'), 4);
    // crust
    ell(c, 150, 150, 120, 112); fillOut(c, softGrad(c, 150, 150, 120, '#EBB66A'), 4);
    // sauce
    ell(c, 150, 150, 102, 95); c.fillStyle = '#D9402E'; c.fill();
    // cheese blobs
    const r = seeded(13);
    c.fillStyle = '#FFD35A';
    for (let i = 0; i < 22; i++) {
        const a = r() * Math.PI * 2, d = r() * 80;
        ell(c, 150 + Math.cos(a) * d, 150 + Math.sin(a) * d * 0.93, 14 + r() * 12, 10 + r() * 8, r() * 3); c.fill();
    }
    c.fillStyle = 'rgba(201,120,40,0.45)';
    for (let i = 0; i < 14; i++) { const a = r() * 6.28, d = r() * 85; ell(c, 150 + Math.cos(a) * d, 150 + Math.sin(a) * d, 4, 3); c.fill(); }
    if (withToppings) {
        [[88, 110], [208, 98], [150, 212], [140, 148], [220, 172], [84, 184]].forEach(([x, y], i) => {
            SLICE_DRAWERS_AT(c, i % 2 ? 'mushroom' : 'bellPepper', x - 22, y - 22, 0.65);
        });
        leaf(c, 118, 92, 8, 14, 0.5, '#3FA34D'); leaf(c, 186, 206, 8, 14, -0.6, '#3FA34D');
    }
}

export function drawPastaBase(c, withToppings = false) {
    plateTop(c);
    // spaghetti nest
    const r = seeded(17);
    c.lineCap = 'round';
    for (let i = 0; i < 34; i++) {
        const a = r() * Math.PI * 2, rad = 30 + r() * 52;
        c.strokeStyle = i % 3 ? '#F5D77A' : '#E9C25C'; c.lineWidth = 6;
        c.beginPath(); c.arc(150, 152, rad, a, a + 1.6 + r()); c.stroke();
    }
    c.strokeStyle = 'rgba(74,44,29,0.35)'; c.lineWidth = 2;
    for (let i = 0; i < 10; i++) { const a = r() * 6.28; c.beginPath(); c.arc(150, 152, 40 + r() * 40, a, a + 1); c.stroke(); }
    // sauce
    c.fillStyle = '#D9402E';
    ell(c, 150, 146, 50, 40); c.fill();
    c.fillStyle = '#B83226'; [[132, 136], [162, 156], [150, 130], [170, 136]].forEach(([x, y]) => { ell(c, x, y, 8, 6); c.fill(); });
    gloss(c, 136, 132, 14, 5, 0.35, -0.3);
    if (withToppings) {
        [[102, 116], [202, 122], [154, 206]].forEach(([x, y]) => leaf(c, x, y, 10, 18, 0.6, '#3FA34D'));
        SLICE_DRAWERS_AT(c, 'parmesan', 120, 120, 0.9); SLICE_DRAWERS_AT(c, 'parmesan', 178, 150, 0.8);
    }
}

/** Plate of biryani: yellow and white rice with chicken pieces. */
export function drawBiryaniBase(c, withToppings = false) {
    plateTop(c);
    const r = seeded(23);
    // rice mound
    ell(c, 150, 152, 96, 82); c.fillStyle = '#FFF3D6'; c.fill();
    for (let i = 0; i < 420; i++) {
        const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 90;
        const x = 150 + Math.cos(a) * d, y = 152 + Math.sin(a) * d * 0.86;
        const col = r() < 0.38 ? '#F6B93B' : r() < 0.15 ? '#E8833A' : '#FFFDF5';
        ell(c, x, y, 4.5, 2, r() * 3); c.fillStyle = col; c.fill();
    }
    // chicken pieces
    [[112, 128], [186, 146], [140, 192], [168, 106]].forEach(([x, y], i) => {
        ell(c, x, y, 20, 15, i); fillOut(c, softGrad(c, x, y, 20, '#C9783F'), 3);
    });
    if (withToppings) {
        [[96, 168], [196, 190], [150, 96]].forEach(([x, y]) => SLICE_DRAWERS_AT(c, 'friedOnion', x - 22, y - 22, 0.6));
        [[128, 150], [176, 124]].forEach(([x, y]) => leaf(c, x, y, 8, 15, 0.5, '#6FD08C'));
        SLICE_DRAWERS_AT(c, 'lemon', 196, 92, 0.7);
    }
}

/** Draw a completed stack-plated dish (burger / pancakes / cupcake). */
function drawStackDish(c, layers, baseY = 262, plate = true) {
    if (plate) { c.save(); c.translate(-10, baseY - 58); c.scale(1, 1); drawPlateSide(c); c.restore(); }
    let top = baseY - 4;
    layers.forEach((id) => {
        const L = LAYERS[id];
        const y = top + L.overlap - L.h;
        c.save(); c.translate(150 - L.w / 2, y); drawLayer(c, id); c.restore();
        top = top - L.step;
    });
}

export function drawDish(c, id) {
    switch (id) {
        case 'pizza': drawPizzaBase(c, true); break;
        case 'pasta': drawPastaBase(c, true); break;
        case 'biryani': drawBiryaniBase(c, true); break;
        case 'burger': drawStackDish(c, ['bunBottom', 'patty', 'cheese', 'lettuce', 'tomato', 'bunTop'], 250); break;
        case 'pancakes': drawStackDish(c, ['pancake', 'pancake', 'pancake', 'butter', 'honey', 'berries'], 262); break;
        case 'cupcakes': drawStackDish(c, ['cupBase', 'frosting', 'sprinkles', 'cherry'], 262); break;
        default:
    }
}

/* ================================================================
 * Raw food shown during the cooking stage (tinted as it cooks)
 * ================================================================ */

export function drawCookItem(c, id) {
    // 240 × 240 space
    switch (id) {
        case 'pizza': {
            ell(c, 120, 120, 106, 98); fillOut(c, '#F6E1B8', 4);
            ell(c, 120, 120, 88, 82); c.fillStyle = '#E86A55'; c.fill();
            const r = seeded(4); c.fillStyle = '#FFF2C8';
            for (let i = 0; i < 18; i++) { const a = r() * 6.28, d = r() * 66; ell(c, 120 + Math.cos(a) * d, 120 + Math.sin(a) * d, 12, 9, a); c.fill(); }
            [[80, 90], [160, 86], [120, 168], [120, 120], [168, 140], [76, 150]].forEach(([x, y], i) => {
                SLICE_DRAWERS_AT(c, i % 2 ? 'mushroom' : 'bellPepper', x - 18, y - 18, 0.52);
            });
            break;
        }
        case 'burger':
            ell(c, 120, 126, 92, 84); fillOut(c, softGrad(c, 120, 120, 90, '#F09AA0'), 4);
            c.fillStyle = 'rgba(255,255,255,0.4)';
            [[90, 100], [140, 110], [110, 150], [150, 150], [96, 130]].forEach(([x, y]) => { ell(c, x, y, 8, 4, 0.4); c.fill(); });
            break;
        case 'pasta': {
            c.lineCap = 'round';
            const r = seeded(9);
            for (let i = 0; i < 26; i++) {
                c.strokeStyle = i % 2 ? '#FFF0B8' : '#F6E08E'; c.lineWidth = 7;
                const a = r() * 6.28; c.beginPath(); c.arc(120, 120, 20 + r() * 70, a, a + 1.3); c.stroke();
            }
            break;
        }
        case 'pancakes':
            ell(c, 120, 120, 88, 80); fillOut(c, softGrad(c, 120, 120, 90, '#FFF0C8'), 4);
            c.fillStyle = 'rgba(255,255,255,0.6)';
            [[96, 100], [140, 96], [118, 140], [150, 136], [88, 136]].forEach(([x, y]) => { ell(c, x, y, 5, 5); c.fill(); });
            break;
        case 'biryani': {
            const r = seeded(29);
            for (let i = 0; i < 300; i++) {
                const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 96;
                ell(c, 120 + Math.cos(a) * d, 120 + Math.sin(a) * d, 5, 2.2, r() * 3);
                c.fillStyle = r() < 0.3 ? '#FFE08A' : '#FFFFFF'; c.fill();
            }
            [[90, 100], [150, 110], [120, 150]].forEach(([x, y]) => { ell(c, x, y, 18, 13); fillOut(c, '#F2B48A', 3); });
            break;
        }
        case 'cupcakes':
            rrect(c, 14, 70, 212, 110, 18); fillOut(c, '#9AA4B2', 4);
            [50, 120, 190].forEach((x) => {
                ell(c, x, 118, 30, 30); fillOut(c, '#FF8FA3', 3.5);
                ell(c, x, 112, 24, 22); c.fillStyle = '#C99A7A'; c.fill();
            });
            break;
        default:
    }
}
