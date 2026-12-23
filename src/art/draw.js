/**
 * draw.js
 * ------------------------------------------------------------------
 * Low-level Canvas 2D drawing helpers used by all art modules.
 * The game draws its cartoon art in code (no image files needed):
 * each drawing is rendered once into a Phaser CanvasTexture at boot.
 */

export const OUTLINE = '#4A2C1D';

/** Lighten (amt > 0) or darken (amt < 0) a '#rrggbb' colour. */
export function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    if (amt >= 0) {
        r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt;
    } else {
        r *= 1 + amt; g *= 1 + amt; b *= 1 + amt;
    }
    return `rgb(${r | 0},${g | 0},${b | 0})`;
}

/** Path for a rounded rectangle. */
export function rrect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
}

/** Path for an ellipse. */
export function ell(ctx, cx, cy, rx, ry, rot = 0) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2);
}

/** Fill the current path and give it the cartoon outline. */
export function fillOut(ctx, fill, lw = 4, stroke = OUTLINE) {
    ctx.fillStyle = fill;
    ctx.fill();
    if (lw > 0) {
        ctx.lineWidth = lw;
        ctx.strokeStyle = stroke;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.stroke();
    }
}

/** Radial "soft 3D" gradient: light spot top-left, darker edge. */
export function softGrad(ctx, cx, cy, r, base) {
    const g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r * 1.1);
    g.addColorStop(0, shade(base, 0.35));
    g.addColorStop(0.55, base);
    g.addColorStop(1, shade(base, -0.18));
    return g;
}

/** Vertical gradient helper. */
export function vGrad(ctx, y0, y1, c0, c1) {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, c0);
    g.addColorStop(1, c1);
    return g;
}

/** Small white glossy highlight. */
export function gloss(ctx, cx, cy, rx, ry, alpha = 0.55, rot = -0.5) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ell(ctx, cx, cy, rx, ry, rot);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();
}

/** Soft drop shadow ellipse under objects. */
export function groundShadow(ctx, cx, cy, rx, ry, alpha = 0.18) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ell(ctx, cx, cy, rx, ry);
    ctx.fillStyle = '#000000';
    ctx.fill();
    ctx.restore();
}

/** Centered label text (used on jars / bottles / sacks). */
export function label(ctx, text, x, y, size = 14, color = OUTLINE) {
    ctx.save();
    ctx.font = `800 ${size}px Nunito, Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    ctx.restore();
}

/** Simple 5-point star path. */
export function starPath(ctx, cx, cy, outer, inner, points = 5) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
        const r = i % 2 === 0 ? outer : inner;
        const a = (Math.PI / points) * i - Math.PI / 2;
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.closePath();
}

/** Seeded random so procedural details (dots, sprinkles) never flicker. */
export function seeded(seed = 1) {
    let s = seed;
    return () => {
        s = (s * 16807) % 2147483647;
        return (s - 1) / 2147483646;
    };
}
