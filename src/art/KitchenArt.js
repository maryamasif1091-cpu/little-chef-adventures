/**
 * KitchenArt.js
 * ------------------------------------------------------------------
 * Backgrounds (kitchen, counter, dining room, menu), cooking tools,
 * appliances and particle textures — all drawn with Canvas 2D.
 */
import { OUTLINE, shade, rrect, ell, fillOut, softGrad, gloss, groundShadow, vGrad, starPath, seeded, label } from './draw.js';

/* ================================================================
 * Shared background pieces
 * ================================================================ */

function windowScene(c, x, y, w, h) {
    // sky
    rrect(c, x, y, w, h, 14); c.fillStyle = vGrad(c, y, y + h, '#8FD3FF', '#E3F6FF'); c.fill();
    c.save(); rrect(c, x, y, w, h, 14); c.clip();
    // sun
    c.fillStyle = 'rgba(255,236,150,0.9)'; ell(c, x + w * 0.78, y + h * 0.24, 30, 30); c.fill();
    // clouds
    c.fillStyle = 'rgba(255,255,255,0.95)';
    [[0.25, 0.25], [0.55, 0.15]].forEach(([fx, fy]) => {
        const cx = x + w * fx, cy = y + h * fy;
        [[0, 0, 22], [22, -8, 26], [46, 0, 20]].forEach(([dx, dy, r]) => { ell(c, cx + dx, cy + dy, r, r * 0.8); c.fill(); });
    });
    // hills + trees
    c.fillStyle = '#8FD694'; ell(c, x + w * 0.3, y + h, w * 0.5, h * 0.35); c.fill();
    c.fillStyle = '#6CC17A'; ell(c, x + w * 0.85, y + h * 1.05, w * 0.5, h * 0.4); c.fill();
    [[0.18, 0.66], [0.7, 0.7]].forEach(([fx, fy]) => {
        c.fillStyle = '#8A5A3B'; c.fillRect(x + w * fx - 3, y + h * fy, 6, 22);
        c.fillStyle = '#3FA34D'; ell(c, x + w * fx, y + h * fy - 4, 18, 22); c.fill();
    });
    c.restore();
    // frame & cross bars
    c.lineWidth = 14; c.strokeStyle = '#FFFFFF'; rrect(c, x, y, w, h, 14); c.stroke();
    c.lineWidth = 10; c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.moveTo(x, y + h * 0.5); c.lineTo(x + w, y + h * 0.5); c.stroke();
    c.lineWidth = 4; c.strokeStyle = OUTLINE; rrect(c, x - 7, y - 7, w + 14, h + 14, 18); c.stroke();
    // sill
    rrect(c, x - 26, y + h + 4, w + 52, 18, 6); fillOut(c, '#FFFFFF', 4);
}

function curtains(c, x, y, w, h, color) {
    [[x - 40, 1], [x + w + 40, -1]].forEach(([cx, d]) => {
        c.beginPath();
        c.moveTo(cx - 50 * d, y - 30);
        c.lineTo(cx + 60 * d, y - 30);
        c.quadraticCurveTo(cx + 20 * d, y + h * 0.4, cx + 46 * d, y + h * 0.62);
        c.quadraticCurveTo(cx + 10 * d, y + h * 0.9, cx - 50 * d, y + h + 10);
        c.closePath();
        fillOut(c, vGrad(c, y, y + h, color, shade(color, -0.12)), 4);
        c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 6;
        c.beginPath(); c.moveTo(cx - 10 * d, y - 26); c.quadraticCurveTo(cx - 20 * d, y + h * 0.5, cx - 30 * d, y + h); c.stroke();
    });
    rrect(c, x - 110, y - 40, w + 220, 16, 8); fillOut(c, '#C98A4B', 4);
}

function tiles(c, x0, y0, w, h, size, colA, colB) {
    for (let y = y0; y < y0 + h; y += size) {
        for (let x = x0; x < x0 + w; x += size) {
            c.fillStyle = ((x - x0) / size + (y - y0) / size) % 2 ? colA : colB;
            c.fillRect(x, y, size, size);
        }
    }
    c.strokeStyle = 'rgba(74,44,29,0.10)'; c.lineWidth = 2;
    for (let y = y0; y <= y0 + h; y += size) { c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 + w, y); c.stroke(); }
    for (let x = x0; x <= x0 + w; x += size) { c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y0 + h); c.stroke(); }
}

function jarOnShelf(c, x, y, color, lid) {
    rrect(c, x, y - 46, 38, 46, 9); fillOut(c, softGrad(c, x + 19, y - 23, 24, color), 3.5);
    rrect(c, x + 3, y - 54, 32, 10, 4); fillOut(c, lid, 3.5);
    gloss(c, x + 10, y - 30, 3, 8, 0.5, 0);
}

function hangingPan(c, x, y, r, color) {
    c.strokeStyle = OUTLINE; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y - 20); c.lineTo(x, y - r - 40); c.stroke();
    rrect(c, x - 6, y - r - 44, 12, 48, 6); fillOut(c, '#6B4A2A', 3.5);
    ell(c, x, y, r, r); fillOut(c, softGrad(c, x, y, r, color), 4);
    ell(c, x, y, r * 0.72, r * 0.72); c.fillStyle = 'rgba(0,0,0,0.12)'; c.fill();
}

function vignette(c, W, H, a = 0.28) {
    const g = c.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, `rgba(74,44,29,${a})`);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
}

/* ================================================================
 * Backgrounds (1280 × 720)
 * ================================================================ */

export function drawKitchenBg(c, W = 1280, H = 720) {
    c.fillStyle = vGrad(c, 0, H, '#FFE9CC', '#FFD3A0'); c.fillRect(0, 0, W, H);
    // wallpaper stripes
    c.fillStyle = 'rgba(255,255,255,0.18)';
    for (let x = 0; x < W; x += 56) c.fillRect(x, 0, 24, 380);
    // window
    curtains(c, 870, 90, 300, 240, '#FF8A6B');
    windowScene(c, 870, 90, 300, 240);
    // plant on the sill
    rrect(c, 1100, 290, 46, 46, 8); fillOut(c, '#E8553D', 4);
    [[1110, 270, -0.5], [1124, 258, 0], [1138, 270, 0.5]].forEach(([x, y, r]) => { ell(c, x, y, 10, 24, r); fillOut(c, '#4CB050', 3.5); });
    // shelf with jars
    rrect(c, 60, 214, 420, 18, 6); fillOut(c, '#C98A4B', 4);
    [[80, '#FF8FA3', '#E8553D'], [134, '#FFE27A', '#2FB3A3'], [188, '#8FD694', '#8A5A3B'], [242, '#B5E3FF', '#FF8A3D'], [296, '#E8B56A', '#4A2C1D']].forEach(([x, col, lid]) => jarOnShelf(c, x, 214, col, lid));
    // cookbooks
    [['#E8553D', 360], ['#2FB3A3', 384], ['#FFC93C', 408]].forEach(([col, x], i) => { rrect(c, x, 214 - 64 + i * 6, 22, 64 - i * 6, 4); fillOut(c, col, 3.5); });
    // utensil rail
    rrect(c, 540, 84, 260, 10, 5); fillOut(c, '#9AA4B2', 3.5);
    hangingPan(c, 590, 190, 44, '#E8553D');
    hangingPan(c, 700, 172, 34, '#2FB3A3');
    // ladle
    c.strokeStyle = OUTLINE; c.lineWidth = 3; c.beginPath(); c.moveTo(770, 94); c.lineTo(770, 110); c.stroke();
    rrect(c, 765, 108, 10, 90, 5); fillOut(c, '#C0C8D4', 3.5); ell(c, 770, 210, 20, 16); fillOut(c, '#C0C8D4', 3.5);
    // tiled backsplash
    tiles(c, 0, 380, W, 150, 50, '#FFF6E9', '#FFEAD2');
    // counter top
    rrect(c, -10, 520, W + 20, 46, 8); fillOut(c, vGrad(c, 520, 566, '#E6A96A', '#C98A4B'), 4);
    c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(0, 526, W, 6);
    // cabinets
    c.fillStyle = vGrad(c, 566, H, '#FFB36B', '#F08F45'); c.fillRect(0, 566, W, H - 566);
    for (let x = 20; x < W; x += 210) {
        rrect(c, x, 590, 190, 140, 12); fillOut(c, '#FFC27F', 4);
        rrect(c, x + 14, 604, 162, 112, 8); c.strokeStyle = 'rgba(74,44,29,0.25)'; c.lineWidth = 3; c.stroke();
        ell(c, x + 95, 620, 7, 7); fillOut(c, '#FFF6E9', 3);
    }
    // warm sunlight beam
    c.save(); c.globalAlpha = 0.12; c.fillStyle = '#FFFFFF';
    c.beginPath(); c.moveTo(880, 90); c.lineTo(1160, 90); c.lineTo(760, 720); c.lineTo(420, 720); c.closePath(); c.fill(); c.restore();
    vignette(c, W, H, 0.22);
}

/** Top-down countertop used during cooking. */
export function drawCounterBg(c, W = 1280, H = 720) {
    // backsplash strip
    tiles(c, 0, 0, W, 120, 40, '#FFF6E9', '#FFEAD2');
    c.fillStyle = 'rgba(74,44,29,0.18)'; c.fillRect(0, 112, W, 12);
    // wooden butcher block counter
    c.fillStyle = vGrad(c, 120, H, '#F2C08A', '#E3A869'); c.fillRect(0, 120, W, H - 120);
    const r = seeded(31);
    for (let y = 124; y < H; y += 44) {
        c.fillStyle = `rgba(160,90,40,${0.06 + r() * 0.06})`; c.fillRect(0, y, W, 44);
        c.strokeStyle = 'rgba(120,70,30,0.18)'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke();
        let x = r() * 300;
        while (x < W) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 44); c.stroke(); x += 260 + r() * 260; }
        // grain
        c.strokeStyle = 'rgba(120,70,30,0.08)'; c.lineWidth = 1.5;
        for (let k = 0; k < 3; k++) {
            const gy = y + 8 + r() * 28;
            c.beginPath(); c.moveTo(0, gy);
            for (let gx = 0; gx < W; gx += 80) c.quadraticCurveTo(gx + 40, gy + (r() - 0.5) * 8, gx + 80, gy);
            c.stroke();
        }
    }
    vignette(c, W, H, 0.3);
}

export function drawDiningBg(c, W = 1280, H = 720) {
    c.fillStyle = vGrad(c, 0, H, '#FFE3C2', '#FFD0A0'); c.fillRect(0, 0, W, H);
    // wallpaper pattern (tiny hearts / dots)
    c.fillStyle = 'rgba(232,85,61,0.08)';
    for (let y = 30; y < 430; y += 50) for (let x = (y / 50) % 2 ? 25 : 0; x < W; x += 50) { ell(c, x, y, 6, 6); c.fill(); }
    // wainscot
    c.fillStyle = vGrad(c, 430, 560, '#2FB3A3', '#1E8478'); c.fillRect(0, 430, W, 130);
    c.fillStyle = 'rgba(255,255,255,0.15)';
    for (let x = 20; x < W; x += 120) { rrect(c, x, 450, 100, 90, 10); c.fill(); }
    rrect(c, -10, 420, W + 20, 16, 6); fillOut(c, '#FFF6E9', 4);
    // floor
    c.fillStyle = vGrad(c, 560, H, '#C98A4B', '#A56A35'); c.fillRect(0, 560, W, H - 560);
    c.strokeStyle = 'rgba(74,44,29,0.2)'; c.lineWidth = 2;
    for (let y = 580; y < H; y += 36) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    // window
    curtains(c, 120, 90, 260, 220, '#FFC93C');
    windowScene(c, 120, 90, 260, 220);
    // framed pictures
    [[620, 120, '#FF8FA3'], [800, 150, '#8ED1FC'], [960, 110, '#8FD694']].forEach(([x, y, col], i) => {
        rrect(c, x, y, 120, 96, 8); fillOut(c, '#C98A4B', 4);
        rrect(c, x + 12, y + 12, 96, 72, 4); fillOut(c, col, 3);
        if (i === 0) { ell(c, x + 60, y + 50, 24, 24); fillOut(c, '#FFC93C', 3); }
        if (i === 1) { starPath(c, x + 60, y + 48, 24, 11); fillOut(c, '#FFFFFF', 3); }
        if (i === 2) { ell(c, x + 50, y + 54, 16, 22); fillOut(c, '#E8443A', 3); }
    });
    // pendant lamps
    [[540], [1140]].forEach(([x]) => {
        c.strokeStyle = OUTLINE; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 60); c.stroke();
        c.beginPath(); c.moveTo(x - 46, 100); c.quadraticCurveTo(x, 30, x + 46, 100); c.closePath(); fillOut(c, '#E8553D', 4);
        c.save(); c.globalAlpha = 0.18; c.fillStyle = '#FFF4C0';
        c.beginPath(); c.moveTo(x - 40, 100); c.lineTo(x + 40, 100); c.lineTo(x + 160, 420); c.lineTo(x - 160, 420); c.closePath(); c.fill();
        c.restore();
        ell(c, x, 102, 14, 8); fillOut(c, '#FFF4C0', 3);
    });
    vignette(c, W, H, 0.25);
}

/** Sunburst menu background for selection screens. */
export function drawMenuBg(c, W = 1280, H = 720) {
    c.fillStyle = vGrad(c, 0, H, '#FFEBD2', '#FFD3A0'); c.fillRect(0, 0, W, H);
    c.save(); c.translate(W / 2, H * 0.42);
    for (let i = 0; i < 24; i++) {
        c.rotate(Math.PI / 12);
        c.fillStyle = i % 2 ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.0)';
        c.beginPath(); c.moveTo(0, 0); c.lineTo(1400, -150); c.lineTo(1400, 150); c.closePath(); c.fill();
    }
    c.restore();
    // gingham bottom band (like a tablecloth)
    const y0 = H - 90;
    c.fillStyle = '#FFF6E9'; c.fillRect(0, y0, W, 90);
    c.fillStyle = 'rgba(232,85,61,0.35)';
    for (let x = 0; x < W; x += 30) c.fillRect(x, y0, 15, 90);
    for (let y = y0; y < H; y += 30) c.fillRect(0, y, W, 15);
    c.fillStyle = 'rgba(74,44,29,0.2)'; c.fillRect(0, y0, W, 5);
    vignette(c, W, H, 0.2);
}

/* ================================================================
 * Tools & appliances
 * ================================================================ */

export const TOOL_SIZES = {
    oven: [400, 360], 'oven-glass': [400, 360], burner: [320, 320], pan: [380, 270], grill: [400, 300], pot: [330, 300],
    flame: [50, 70], board: [560, 330], knife: [90, 260], bowl: [380, 380], spoon: [90, 230],
    basket: [300, 190], table: [820, 230], cloche: [230, 160], 'plate-top': [300, 300]
};

export const TOOL_DRAWERS = {
    oven: (c, W, H) => {
        groundShadow(c, W / 2, H - 10, W / 2 - 10, 12, 0.25);
        rrect(c, 10, 10, W - 20, H - 26, 24); fillOut(c, vGrad(c, 10, H, '#FFF6E9', '#F0DCC2'), 5);
        // control strip
        rrect(c, 24, 22, W - 48, 64, 14); fillOut(c, '#E8553D', 4);
        [[70], [130], [W - 70]].forEach(([x]) => { ell(c, x, 54, 18, 18); fillOut(c, '#FFF6E9', 4); c.strokeStyle = OUTLINE; c.lineWidth = 4; c.beginPath(); c.moveTo(x, 54); c.lineTo(x, 40); c.stroke(); });
        rrect(c, 170, 36, 130, 36, 8); fillOut(c, '#2B1B14', 3.5);
        // door window (dark interior)
        rrect(c, 44, 116, W - 88, H - 160, 20); fillOut(c, '#3A2418', 5);
        // rack lines
        c.strokeStyle = 'rgba(255,200,140,0.25)'; c.lineWidth = 3;
        for (let x = 64; x < W - 60; x += 22) { c.beginPath(); c.moveTo(x, H - 90); c.lineTo(x, H - 70); c.stroke(); }
        // handle
        rrect(c, 80, 96, W - 160, 14, 7); fillOut(c, '#9AA4B2', 4);
    },
    'oven-glass': (c, W, H) => {
        c.save(); rrect(c, 44, 116, W - 88, H - 160, 20); c.clip();
        c.fillStyle = 'rgba(255,255,255,0.10)'; c.fillRect(0, 0, W, H);
        c.fillStyle = 'rgba(255,255,255,0.22)';
        c.beginPath(); c.moveTo(60, H - 50); c.lineTo(130, 116); c.lineTo(170, 116); c.lineTo(100, H - 50); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(150, H - 50); c.lineTo(220, 116); c.lineTo(236, 116); c.lineTo(166, H - 50); c.closePath(); c.fill();
        c.restore();
        c.lineWidth = 5; c.strokeStyle = OUTLINE; rrect(c, 44, 116, W - 88, H - 160, 20); c.stroke();
    },
    burner: (c, W) => {
        const r = W / 2 - 10;
        ell(c, W / 2, W / 2, r, r); fillOut(c, softGrad(c, W / 2, W / 2, r, '#3D3D46'), 5);
        ell(c, W / 2, W / 2, r * 0.42, r * 0.42); fillOut(c, '#26262C', 4);
        c.strokeStyle = '#6B6B78'; c.lineWidth = 10; c.lineCap = 'round';
        for (let i = 0; i < 4; i++) {
            const a = i * Math.PI / 2 + Math.PI / 4;
            c.beginPath(); c.moveTo(W / 2 + Math.cos(a) * r * 0.5, W / 2 + Math.sin(a) * r * 0.5);
            c.lineTo(W / 2 + Math.cos(a) * r * 0.95, W / 2 + Math.sin(a) * r * 0.95); c.stroke();
        }
    },
    pan: (c) => {
        rrect(c, 230, 118, 146, 34, 16); fillOut(c, '#6B4A2A', 4);
        ell(c, 130, 135, 122, 122); fillOut(c, softGrad(c, 130, 135, 122, '#55555F'), 5);
        ell(c, 130, 135, 100, 100); fillOut(c, softGrad(c, 130, 135, 100, '#3B3B44'), 3);
        gloss(c, 90, 90, 30, 8, 0.15, -0.7);
    },
    grill: (c) => {
        rrect(c, 260, 132, 136, 34, 16); fillOut(c, '#6B4A2A', 4);
        rrect(c, 16, 16, 260, 268, 26); fillOut(c, '#45454E', 5);
        rrect(c, 34, 34, 224, 232, 18); fillOut(c, '#33333A', 3);
        c.strokeStyle = '#55555F'; c.lineWidth = 8;
        for (let x = 54; x < 250; x += 28) { c.beginPath(); c.moveTo(x, 44); c.lineTo(x, 256); c.stroke(); }
    },
    pot: (c, W, H) => {
        [[18, H / 2], [W - 18, H / 2]].forEach(([x, y]) => { rrect(c, x - 18, y - 16, 36, 32, 10); fillOut(c, '#3D3D46', 4); });
        ell(c, W / 2, H / 2, 140, 140); fillOut(c, softGrad(c, W / 2, H / 2, 140, '#C9D1DC'), 5);
        ell(c, W / 2, H / 2, 122, 122); fillOut(c, vGrad(c, 20, H, '#9FDBFF', '#5DB3E8'), 4);
        gloss(c, W / 2 - 50, H / 2 - 60, 26, 8, 0.35, -0.6);
    },
    flame: (c, W, H) => {
        const g = c.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, '#FFE14A'); g.addColorStop(0.6, '#FF8A3D'); g.addColorStop(1, '#E8553D');
        c.beginPath(); c.moveTo(W / 2, 2);
        c.bezierCurveTo(W, H * 0.45, W - 4, H - 2, W / 2, H - 2);
        c.bezierCurveTo(4, H - 2, 0, H * 0.45, W / 2, 2); c.closePath();
        c.fillStyle = g; c.fill();
        c.beginPath(); c.moveTo(W / 2, H * 0.4);
        c.bezierCurveTo(W * 0.8, H * 0.65, W * 0.7, H - 8, W / 2, H - 8);
        c.bezierCurveTo(W * 0.3, H - 8, W * 0.2, H * 0.65, W / 2, H * 0.4);
        c.fillStyle = '#FFF4B0'; c.fill();
    },
    board: (c, W, H) => {
        groundShadow(c, W / 2, H / 2 + 14, W / 2 - 6, H / 2 - 10, 0.22);
        rrect(c, 8, 8, W - 16, H - 24, 34); fillOut(c, vGrad(c, 0, H, '#E8B57A', '#C98A4B'), 5);
        c.strokeStyle = 'rgba(120,70,30,0.22)'; c.lineWidth = 2;
        const r = seeded(41);
        for (let i = 0; i < 9; i++) {
            const y = 30 + i * 30 + r() * 10; c.beginPath(); c.moveTo(30, y);
            c.bezierCurveTo(W * 0.3, y + 8 * (r() - 0.5), W * 0.7, y + 10 * (r() - 0.5), W - 30, y); c.stroke();
        }
        ell(c, W - 50, H / 2 - 8, 16, 10); fillOut(c, '#A56A35', 4);
    },
    knife: (c, W, H) => {
        rrect(c, W / 2 - 15, 6, 30, 86, 12); fillOut(c, vGrad(c, 0, 90, '#8A5A3B', '#5A3424'), 4);
        [[30], [56]].forEach(([y]) => { ell(c, W / 2, y, 4, 4); c.fillStyle = '#D8DEE6'; c.fill(); });
        rrect(c, W / 2 - 18, 88, 36, 14, 4); fillOut(c, '#9AA4B2', 4);
        c.beginPath(); c.moveTo(W / 2 - 22, 100); c.lineTo(W / 2 + 24, 100); c.lineTo(W / 2 + 22, H - 40);
        c.quadraticCurveTo(W / 2 + 10, H - 6, W / 2 - 22, H - 8); c.closePath();
        fillOut(c, vGrad(c, 0, H, '#F4F7FB', '#C3CBD6'), 4);
        c.fillStyle = 'rgba(255,255,255,0.7)'; c.fillRect(W / 2 - 16, 106, 6, H - 130);
    },
    bowl: (c, W) => {
        groundShadow(c, W / 2, W / 2 + 12, W / 2 - 14, W / 2 - 18, 0.22);
        ell(c, W / 2, W / 2, W / 2 - 10, W / 2 - 10); fillOut(c, softGrad(c, W / 2, W / 2, W / 2, '#2FB3A3'), 5);
        ell(c, W / 2, W / 2, W / 2 - 34, W / 2 - 34); fillOut(c, vGrad(c, 30, W, '#FFFFFF', '#E3E8EE'), 4);
        gloss(c, W / 2 - 90, W / 2 - 110, 40, 10, 0.4, -0.6);
    },
    spoon: (c, W, H) => {
        rrect(c, W / 2 - 9, 70, 18, H - 80, 9); fillOut(c, vGrad(c, 0, H, '#E8B57A', '#C98A4B'), 4);
        ell(c, W / 2, 46, 30, 40); fillOut(c, softGrad(c, W / 2, 46, 34, '#E8B57A'), 4);
        ell(c, W / 2, 46, 18, 26); c.fillStyle = 'rgba(120,70,30,0.2)'; c.fill();
    },
    basket: (c, W, H) => {
        c.lineWidth = 12; c.strokeStyle = OUTLINE; c.beginPath(); c.arc(W / 2, 80, 100, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
        c.lineWidth = 7; c.strokeStyle = '#C98A4B'; c.beginPath(); c.arc(W / 2, 80, 100, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
        c.beginPath(); c.moveTo(14, 70); c.lineTo(W - 14, 70); c.lineTo(W - 40, H - 8); c.lineTo(40, H - 8); c.closePath();
        fillOut(c, vGrad(c, 70, H, '#E8B06A', '#C27A3A'), 5);
        c.strokeStyle = 'rgba(74,44,29,0.35)'; c.lineWidth = 3;
        for (let y = 90; y < H - 10; y += 20) { c.beginPath(); c.moveTo(20 + (y - 70) * 0.25, y); c.lineTo(W - 20 - (y - 70) * 0.25, y); c.stroke(); }
        for (let x = 40; x < W - 30; x += 26) { c.beginPath(); c.moveTo(x, 72); c.lineTo(x + (W / 2 - x) * 0.2, H - 10); c.stroke(); }
        rrect(c, 6, 62, W - 12, 18, 9); fillOut(c, '#D99A55', 4);
    },
    table: (c, W, H) => {
        rrect(c, 6, 10, W - 12, H - 10, 20); fillOut(c, '#FFFFFF', 5);
        c.save(); rrect(c, 6, 10, W - 12, H - 10, 20); c.clip();
        c.fillStyle = 'rgba(232,85,61,0.55)';
        for (let x = 0; x < W; x += 40) c.fillRect(x, 0, 20, H);
        c.fillStyle = 'rgba(232,85,61,0.35)';
        for (let y = 10; y < H; y += 40) c.fillRect(0, y, W, 20);
        c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(0, 10, W, 36);
        c.restore();
        // scalloped hem
        c.fillStyle = '#FFFFFF'; c.strokeStyle = OUTLINE; c.lineWidth = 4;
        rrect(c, 6, 6, W - 12, 40, 16); c.fill(); c.stroke();
    },
    cloche: (c, W, H) => {
        rrect(c, 6, H - 30, W - 12, 22, 10); fillOut(c, '#C9D1DC', 4);
        c.beginPath(); c.moveTo(20, H - 30); c.quadraticCurveTo(20, 18, W / 2, 18); c.quadraticCurveTo(W - 20, 18, W - 20, H - 30); c.closePath();
        fillOut(c, softGrad(c, W / 2, H / 2, W / 2, '#E3E8EE'), 5);
        ell(c, W / 2, 16, 16, 12); fillOut(c, '#9AA4B2', 4);
        gloss(c, W / 2 - 50, 60, 16, 30, 0.6, 0.5);
    },
    'plate-top': (c, W) => {
        groundShadow(c, W / 2, W / 2 + 10, W / 2 - 14, W / 2 - 22, 0.2);
        ell(c, W / 2, W / 2, W / 2 - 14, W / 2 - 18); fillOut(c, softGrad(c, W / 2, W / 2, W / 2, '#FFFFFF'), 4);
        ell(c, W / 2, W / 2, W / 2 - 50, W / 2 - 54); c.strokeStyle = 'rgba(74,44,29,0.12)'; c.lineWidth = 4; c.stroke();
    }
};

/* ================================================================
 * Mixing bowl contents (260 × 260)
 * ================================================================ */

export function drawMixContents(c, mix, mixed) {
    const W = 260, cx = W / 2;
    c.save(); ell(c, cx, cx, 118, 118); c.clip();
    if (!mixed) {
        c.fillStyle = mix.mixed; c.globalAlpha = 0.35; c.fillRect(0, 0, W, W); c.globalAlpha = 1;
        const spots = [[80, 90, 62], [176, 104, 58], [126, 178, 64], [150, 60, 36], [70, 168, 38]];
        spots.forEach(([x, y, r], i) => {
            ell(c, x, y, r, r * 0.9); c.fillStyle = softGrad(c, x, y, r, mix.blobs[i % mix.blobs.length]); c.fill();
        });
    } else {
        c.fillStyle = softGrad(c, cx, cx, 120, mix.mixed); c.fillRect(0, 0, W, W);
        c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 5; c.lineCap = 'round';
        for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(cx, cx, 26 + i * 22, i, i + 2.4); c.stroke(); }
        c.strokeStyle = 'rgba(74,44,29,0.12)';
        for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(cx, cx, 36 + i * 24, i + 3, i + 4.6); c.stroke(); }
    }
    c.restore();
}

/* ================================================================
 * Particle / FX textures
 * ================================================================ */

export const FX = {
    'fx-sparkle': [48, (c) => {
        c.fillStyle = '#FFFFFF';
        c.beginPath(); c.moveTo(24, 0); c.quadraticCurveTo(27, 21, 48, 24); c.quadraticCurveTo(27, 27, 24, 48);
        c.quadraticCurveTo(21, 27, 0, 24); c.quadraticCurveTo(21, 21, 24, 0); c.fill();
    }],
    'fx-circle': [64, (c) => {
        const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
        g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    }],
    'fx-steam': [96, (c) => {
        const g = c.createRadialGradient(48, 48, 4, 48, 48, 46);
        g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = g; c.fillRect(0, 0, 96, 96);
    }],
    'fx-heart': [56, (c) => {
        c.beginPath(); c.moveTo(28, 50);
        c.bezierCurveTo(-6, 26, 10, -2, 28, 14); c.bezierCurveTo(46, -2, 62, 26, 28, 50); c.closePath();
        fillOut(c, '#FF5C8A', 3.5); gloss(c, 18, 18, 5, 3, 0.6, -0.6);
    }],
    'fx-star': [60, (c) => { starPath(c, 30, 31, 27, 12); fillOut(c, '#FFC93C', 3.5); gloss(c, 22, 22, 4, 6, 0.6, -0.5); }],
    'fx-star-empty': [60, (c) => { starPath(c, 30, 31, 27, 12); fillOut(c, '#E8D5BF', 3.5); }],
    'fx-coin': [52, (c) => {
        ell(c, 26, 26, 22, 22); fillOut(c, softGrad(c, 26, 26, 22, '#FFC93C'), 3.5);
        ell(c, 26, 26, 14, 14); c.strokeStyle = '#E0A100'; c.lineWidth = 3; c.stroke();
        label(c, '¢', 26, 27, 16, '#B07A00');
    }],
    'fx-confetti': [20, (c) => { c.fillStyle = '#FFFFFF'; c.fillRect(2, 6, 16, 8); }],
    'fx-drop': [24, (c) => {
        c.fillStyle = '#FFFFFF';
        c.beginPath(); c.moveTo(12, 0); c.quadraticCurveTo(24, 16, 12, 24); c.quadraticCurveTo(0, 16, 12, 0); c.fill();
    }],
    'fx-smoke': [96, (c) => {
        const g = c.createRadialGradient(48, 48, 4, 48, 48, 46);
        g.addColorStop(0, 'rgba(90,80,80,0.75)'); g.addColorStop(1, 'rgba(90,80,80,0)');
        c.fillStyle = g; c.fillRect(0, 0, 96, 96);
    }],
    'fx-bubble': [32, (c) => {
        ell(c, 16, 16, 13, 13); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fill();
        c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 2.5; c.stroke();
        gloss(c, 11, 11, 3, 2, 0.9, -0.6);
    }],
    'fx-crumb': [16, (c) => { ell(c, 8, 8, 6, 5); c.fillStyle = '#FFFFFF'; c.fill(); }]
};
