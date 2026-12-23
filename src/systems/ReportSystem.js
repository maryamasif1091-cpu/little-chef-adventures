/**
 * ReportSystem.js
 * ------------------------------------------------------------------
 * Builds the downloadable "Cooking Performance Report" PDF with jsPDF.
 * Includes the chef portrait and dish picture (taken straight from the
 * game textures), score breakdown bars, customer feedback, strengths,
 * areas for improvement and recommendations.
 */
import { jsPDF } from 'jspdf';
import { formatTime } from '../utils/helpers.js';

const C = {
    tomato: [232, 85, 61], orange: [255, 138, 61], brown: [74, 44, 29], soft: [138, 90, 59],
    cream: [255, 246, 233], peach: [255, 227, 194], teal: [47, 179, 163], yellow: [255, 201, 60],
    grey: [232, 213, 191], white: [255, 255, 255]
};

/** Draws a filled 5-point star (jsPDF has no star primitive). */
function star(doc, cx, cy, r, filled) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
        const rad = i % 2 ? r * 0.45 : r;
        const a = (Math.PI / 5) * i - Math.PI / 2;
        pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
    }
    const rel = pts.slice(1).map((p, i) => [p[0] - pts[i][0], p[1] - pts[i][1]]);
    doc.setFillColor(...(filled ? C.yellow : C.grey));
    doc.setDrawColor(...C.brown);
    doc.setLineWidth(0.4);
    doc.lines(rel, pts[0][0], pts[0][1], [1, 1], 'FD', true);
}

function sectionTitle(doc, text, x, y) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(...C.tomato);
    doc.text(text, x, y);
    doc.setDrawColor(...C.orange);
    doc.setLineWidth(0.6);
    doc.line(x, y + 1.6, x + doc.getTextWidth(text), y + 1.6);
}

/** Bulleted, word-wrapped list. Returns the new y position. */
function bulletList(doc, items, x, y, width) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(...C.brown);
    items.forEach((item) => {
        const lines = doc.splitTextToSize(item, width - 6);
        // Safety: start a new page instead of writing over the footer
        if (y + lines.length * 4.6 > 282) {
            doc.addPage();
            doc.setFillColor(...C.cream); doc.rect(0, 0, 210, 297, 'F');
            doc.setTextColor(...C.brown);
            y = 20;
        }
        doc.setFillColor(...C.orange);
        doc.circle(x + 1.5, y - 1.2, 1, 'F');
        doc.text(lines, x + 5, y);
        y += lines.length * 4.6 + 1.8;
    });
    return y;
}

/**
 * Generates and downloads the PDF.
 * @param {object} data { chefName, chefImage, dishName, dishImage, customerName,
 *                        result, reaction, insights, timeTaken, coins }
 */
export function downloadReport(data) {
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const W = 210, M = 14;
    const { result, reaction, insights } = data;

    // Page background
    doc.setFillColor(...C.cream);
    doc.rect(0, 0, W, 297, 'F');

    // Header band
    doc.setFillColor(...C.tomato);
    doc.rect(0, 0, W, 34, 'F');
    doc.setFillColor(...C.orange);
    doc.rect(0, 34, W, 3, 'F');
    doc.setTextColor(...C.white);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.text('Little Chef Adventures', M, 16);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('Cooking Performance Report', M, 25);
    doc.setFontSize(9);
    doc.text(new Date().toLocaleString(), W - M, 25, { align: 'right' });

    // Info card
    let y = 44;
    doc.setFillColor(...C.white);
    doc.setDrawColor(...C.brown);
    doc.setLineWidth(0.5);
    doc.roundedRect(M, y, W - 2 * M, 54, 4, 4, 'FD');
    if (data.chefImage) doc.addImage(data.chefImage, 'PNG', M + 3, y + 3, 36, 48);
    if (data.dishImage) doc.addImage(data.dishImage, 'PNG', W - M - 47, y + 6, 42, 42);

    doc.setTextColor(...C.brown);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    const info = [
        ['Player character', data.chefName],
        ['Selected dish', data.dishName],
        ['Customer served', data.customerName],
        ['Time taken', formatTime(data.timeTaken)],
        ['Points earned', `${data.coins} coins`]
    ];
    info.forEach(([k, v], i) => {
        doc.setFont('helvetica', 'normal'); doc.setTextColor(...C.soft); doc.setFontSize(9);
        doc.text(k.toUpperCase(), M + 44, y + 9 + i * 9.5);
        doc.setFont('helvetica', 'bold'); doc.setTextColor(...C.brown); doc.setFontSize(11);
        doc.text(String(v), M + 44, y + 13.5 + i * 9.5);
    });

    // Total score block
    const sx = M + 100;
    doc.setFillColor(...C.peach);
    doc.roundedRect(sx, y + 6, 40, 42, 3, 3, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...C.tomato);
    doc.setFontSize(28);
    doc.text(String(result.total), sx + 20, y + 22, { align: 'center' });
    doc.setFontSize(9);
    doc.setTextColor(...C.soft);
    doc.text('TOTAL / 100', sx + 20, y + 28, { align: 'center' });
    for (let i = 0; i < 3; i++) star(doc, sx + 9 + i * 11, y + 35, 4.2, i < result.stars);
    doc.setTextColor(...C.brown);
    doc.setFontSize(10);
    doc.text(`${result.grade.letter} – ${result.grade.label}`, sx + 20, y + 45, { align: 'center' });

    // Score breakdown
    y += 64;
    sectionTitle(doc, 'Score Breakdown', M, y);
    y += 5;
    // Table header
    const tw = W - 2 * M;
    doc.setFillColor(...C.tomato);
    doc.roundedRect(M, y, tw, 8, 1.5, 1.5, 'F');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(...C.white);
    doc.text('CATEGORY', M + 3, y + 5.4);
    doc.text('PROGRESS', M + 62, y + 5.4);
    doc.text('SCORE', W - M - 22, y + 5.4, { align: 'right' });
    doc.text('%', W - M - 3, y + 5.4, { align: 'right' });
    y += 8;
    // Table rows (striped)
    Object.values(result.categories).forEach((c, i) => {
        doc.setFillColor(...(i % 2 ? C.cream : C.white));
        doc.rect(M, y, tw, 8, 'F');
        doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(...C.brown);
        doc.text(c.label, M + 3, y + 5.4);
        const bx = M + 62, bw = 78;
        doc.setFillColor(...C.grey);
        doc.roundedRect(bx, y + 2.2, bw, 3.8, 1.9, 1.9, 'F');
        const col = c.fraction >= 0.85 ? C.teal : c.fraction >= 0.6 ? C.yellow : C.tomato;
        doc.setFillColor(...col);
        if (c.fraction > 0.03) doc.roundedRect(bx, y + 2.2, bw * c.fraction, 3.8, 1.9, 1.9, 'F');
        doc.text(`${c.points} / ${c.max}`, W - M - 22, y + 5.4, { align: 'right' });
        doc.setFont('helvetica', 'normal');
        doc.text(`${Math.round(c.fraction * 100)}%`, W - M - 3, y + 5.4, { align: 'right' });
        y += 8;
    });
    // Total row
    doc.setFillColor(...C.peach);
    doc.rect(M, y, tw, 9, 'F');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(...C.brown);
    doc.text('TOTAL', M + 3, y + 6);
    doc.text(`${result.total} / 100`, W - M - 22, y + 6, { align: 'right' });
    doc.setDrawColor(...C.brown); doc.setLineWidth(0.3);
    doc.rect(M, y - 48, tw, 57, 'S');
    y += 15;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...C.soft);
    doc.text(`Accuracy: ${result.accuracy}%    •    Cooked: ${Math.round(result.meta.doneness)}%    •    Time in the right heat: ${Math.round(result.categories.temperature.fraction * 100)}%`, M, y);

    // Customer feedback
    y += 10;
    sectionTitle(doc, 'Customer Feedback', M, y);
    y += 5;
    doc.setFillColor(...C.white);
    doc.setDrawColor(...C.brown);
    const quote = doc.splitTextToSize(`"${reaction.message}" ${reaction.comment}`, W - 2 * M - 50);
    const boxH = Math.max(20, quote.length * 5 + 12);
    doc.roundedRect(M, y, W - 2 * M, boxH, 3, 3, 'FD');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(...C.brown);
    doc.text(`${data.customerName} says:`, M + 4, y + 7);
    doc.setFont('helvetica', 'italic'); doc.setFontSize(10);
    doc.text(quote, M + 4, y + 13);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.setTextColor(...C.teal);
    doc.text(`${reaction.satisfaction}%`, W - M - 6, y + 11, { align: 'right' });
    doc.setFontSize(8); doc.setTextColor(...C.soft);
    doc.text('SATISFACTION', W - M - 6, y + 16, { align: 'right' });
    y += boxH + 10;

    // Strengths / improvements side by side, recommendations below
    const colW = (W - 2 * M - 8) / 2;
    sectionTitle(doc, 'Strengths', M, y);
    sectionTitle(doc, 'Things to Improve', M + colW + 8, y);
    const y1 = bulletList(doc, insights.strengths, M, y + 8, colW);
    const y2 = bulletList(doc, insights.improvements, M + colW + 8, y + 8, colW);
    y = Math.max(y1, y2) + 4;
    sectionTitle(doc, 'Tips for Next Time', M, y);
    bulletList(doc, insights.recommendations, M, y + 8, W - 2 * M);

    // Footer
    doc.setFillColor(...C.tomato);
    doc.rect(0, 287, W, 10, 'F');
    doc.setTextColor(...C.white);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text('Little Chef Adventures  •  Cooking Performance Report  •  Keep cooking, keep learning!', W / 2, 293, { align: 'center' });

    const safe = (s) => String(s).replace(/[^a-z0-9]+/gi, '-').toLowerCase();
    doc.save(`little-chef-report-${safe(data.chefName)}-${safe(data.dishName)}.pdf`);
    return doc;
}
