#!/usr/bin/env node
/**
 * Generate PROGMEM PackBits-compressed 3-color (Black + Red) XBM bitmaps
 * for the "今日无待办" E-Paper screen from tools/no_task_scenes.js.
 *
 * Zero external dependencies (uses Node.js built-ins fs/path/zlib only).
 *
 * Usage:
 *   node tools/generate_no_task_art.js
 *   node tools/generate_no_task_art.js --sheet /path/to/contact_sheet.png
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const scenes = require('./no_task_scenes.js');

const BASE_DIR = path.join(__dirname, '..');
const OUTPUT_HEADER = path.join(BASE_DIR, 'include', 'no_task_art.h');

const ART_W = scenes.ART_W; // 192
const ART_H = scenes.ART_H; // 148
const SCALE = 2;            // 2x oversampling -> 384 x 296
const ROW_BYTES = Math.ceil(ART_W / 8); // 24
const RAW_BYTES = ROW_BYTES * ART_H;    // 3552

// ============================================================================
// Color & Gradient Helpers
// ============================================================================
function parseColor(col) {
  if (!col || typeof col !== 'string') return [0, 0, 0, 255];
  col = col.trim();
  if (col.startsWith('#')) {
    let hex = col.slice(1);
    if (hex.length === 3) {
      hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    }
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    const a = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) : 255;
    return [r, g, b, a];
  }
  const m = col.match(/^rgba?\(([^)]+)\)$/i);
  if (m) {
    const parts = m[1].split(',').map(s => parseFloat(s.trim()));
    const r = parts[0] || 0;
    const g = parts[1] || 0;
    const b = parts[2] || 0;
    const a = parts.length >= 4 ? Math.round(Math.max(0, Math.min(1, parts[3])) * 255) : 255;
    return [r, g, b, a];
  }
  return [0, 0, 0, 255];
}

class LinearGradient {
  constructor(x0, y0, x1, y1) {
    this.x0 = x0;
    this.y0 = y0;
    this.x1 = x1;
    this.y1 = y1;
    this.stops = [];
  }
  addColorStop(offset, color) {
    this.stops.push({ offset, rgba: parseColor(color) });
    this.stops.sort((a, b) => a.offset - b.offset);
  }
  sample(t) {
    if (this.stops.length === 0) return [0, 0, 0, 0];
    if (t <= this.stops[0].offset) return this.stops[0].rgba;
    const last = this.stops[this.stops.length - 1];
    if (t >= last.offset) return last.rgba;
    for (let i = 1; i < this.stops.length; i++) {
      const a = this.stops[i - 1], b = this.stops[i];
      if (t <= b.offset) {
        const span = b.offset - a.offset;
        const f = span > 1e-6 ? (t - a.offset) / span : 0;
        return [
          a.rgba[0] + (b.rgba[0] - a.rgba[0]) * f,
          a.rgba[1] + (b.rgba[1] - a.rgba[1]) * f,
          a.rgba[2] + (b.rgba[2] - a.rgba[2]) * f,
          a.rgba[3] + (b.rgba[3] - a.rgba[3]) * f,
        ];
      }
    }
    return last.rgba;
  }
}

class RadialGradient {
  constructor(x0, y0, r0, x1, y1, r1) {
    this.x0 = x0; this.y0 = y0; this.r0 = r0;
    this.x1 = x1; this.y1 = y1; this.r1 = r1;
    this.stops = [];
  }
  addColorStop(offset, color) {
    this.stops.push({ offset, rgba: parseColor(color) });
    this.stops.sort((a, b) => a.offset - b.offset);
  }
  sample(t) {
    if (this.stops.length === 0) return [0, 0, 0, 0];
    if (t <= this.stops[0].offset) return this.stops[0].rgba;
    const last = this.stops[this.stops.length - 1];
    if (t >= last.offset) return last.rgba;
    for (let i = 1; i < this.stops.length; i++) {
      const a = this.stops[i - 1], b = this.stops[i];
      if (t <= b.offset) {
        const span = b.offset - a.offset;
        const f = span > 1e-6 ? (t - a.offset) / span : 0;
        return [
          a.rgba[0] + (b.rgba[0] - a.rgba[0]) * f,
          a.rgba[1] + (b.rgba[1] - a.rgba[1]) * f,
          a.rgba[2] + (b.rgba[2] - a.rgba[2]) * f,
          a.rgba[3] + (b.rgba[3] - a.rgba[3]) * f,
        ];
      }
    }
    return last.rgba;
  }
}

// ============================================================================
// Pure-JS Canvas2D Software Rasterizer (2x2 Subpixel AA + Clip + Gradients)
// ============================================================================
class SoftCanvas2D {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    // RGB float buffer initialized to pure white #ffffff
    this.rgb = new Float32Array(width * height * 3);
    this.rgb.fill(255);

    this.matrix = [1, 0, 0, 1, 0, 0];
    this.clipMask = null; // Uint8Array(width * height) scaled 0..255
    this.fillStyle = '#000000';
    this.strokeStyle = '#000000';
    this.lineWidth = 1;
    this.lineCap = 'butt';
    this.lineJoin = 'miter';
    this.stack = [];

    this.subpaths = [];
    this.curSub = null;
  }

  save() {
    this.stack.push({
      matrix: this.matrix.slice(),
      clipMask: this.clipMask ? new Uint8Array(this.clipMask) : null,
      fillStyle: this.fillStyle,
      strokeStyle: this.strokeStyle,
      lineWidth: this.lineWidth,
      lineCap: this.lineCap,
      lineJoin: this.lineJoin,
    });
  }

  restore() {
    const st = this.stack.pop();
    if (!st) return;
    this.matrix = st.matrix;
    this.clipMask = st.clipMask;
    this.fillStyle = st.fillStyle;
    this.strokeStyle = st.strokeStyle;
    this.lineWidth = st.lineWidth;
    this.lineCap = st.lineCap;
    this.lineJoin = st.lineJoin;
  }

  translate(tx, ty) {
    const m = this.matrix;
    m[4] = m[0] * tx + m[2] * ty + m[4];
    m[5] = m[1] * tx + m[3] * ty + m[5];
  }

  scale(sx, sy) {
    const m = this.matrix;
    m[0] *= sx; m[1] *= sx;
    m[2] *= sy; m[3] *= sy;
  }

  rotate(rad) {
    const c = Math.cos(rad), s = Math.sin(rad);
    const m = this.matrix;
    const a = m[0], b = m[1], cc = m[2], d = m[3];
    m[0] = a * c + cc * s;
    m[1] = b * c + d * s;
    m[2] = cc * c - a * s;
    m[3] = d * c - b * s;
  }

  _xform(x, y) {
    const m = this.matrix;
    return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  }

  _matrixScale() {
    const m = this.matrix;
    return Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2]));
  }

  createLinearGradient(x0, y0, x1, y1) {
    return new LinearGradient(x0, y0, x1, y1);
  }

  createRadialGradient(x0, y0, r0, x1, y1, r1) {
    return new RadialGradient(x0, y0, r0, x1, y1, r1);
  }

  beginPath() {
    this.subpaths = [];
    this.curSub = null;
  }

  moveTo(x, y) {
    const pt = this._xform(x, y);
    this.curSub = { pts: [pt], closed: false };
    this.subpaths.push(this.curSub);
  }

  lineTo(x, y) {
    if (!this.curSub) {
      this.moveTo(x, y);
      return;
    }
    this.curSub.pts.push(this._xform(x, y));
  }

  closePath() {
    if (this.curSub && this.curSub.pts.length > 0) {
      this.curSub.closed = true;
      const first = this.curSub.pts[0];
      const last = this.curSub.pts[this.curSub.pts.length - 1];
      if (Math.hypot(first[0] - last[0], first[1] - last[1]) > 1e-4) {
        this.curSub.pts.push([first[0], first[1]]);
      }
    }
  }

  quadraticCurveTo(cpx, cpy, x, y) {
    if (!this.curSub) this.moveTo(cpx, cpy);
    const p0 = this.curSub.pts[this.curSub.pts.length - 1];
    const p1 = this._xform(cpx, cpy);
    const p2 = this._xform(x, y);
    const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) + Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const steps = Math.max(8, Math.min(48, Math.ceil(len / 2)));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps, mt = 1 - t;
      this.curSub.pts.push([
        mt * mt * p0[0] + 2 * mt * t * p1[0] + t * t * p2[0],
        mt * mt * p0[1] + 2 * mt * t * p1[1] + t * t * p2[1],
      ]);
    }
  }

  bezierCurveTo(cp1x, cp1y, cp2x, cp2y, x, y) {
    if (!this.curSub) this.moveTo(cp1x, cp1y);
    const p0 = this.curSub.pts[this.curSub.pts.length - 1];
    const p1 = this._xform(cp1x, cp1y);
    const p2 = this._xform(cp2x, cp2y);
    const p3 = this._xform(x, y);
    const len =
      Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) +
      Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) +
      Math.hypot(p3[0] - p2[0], p3[1] - p2[1]);
    const steps = Math.max(12, Math.min(64, Math.ceil(len / 2)));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps, mt = 1 - t;
      const mt2 = mt * mt, t2 = t * t;
      this.curSub.pts.push([
        mt2 * mt * p0[0] + 3 * mt2 * t * p1[0] + 3 * mt * t2 * p2[0] + t2 * t * p3[0],
        mt2 * mt * p0[1] + 3 * mt2 * t * p1[1] + 3 * mt * t2 * p2[1] + t2 * t * p3[1],
      ]);
    }
  }

  ellipse(cx, cy, rx, ry, rotation, startAngle, endAngle, anticlockwise) {
    let delta = endAngle - startAngle;
    if (!anticlockwise) {
      if (delta >= Math.PI * 2 - 1e-6) {
        delta = Math.PI * 2;
      } else if (endAngle !== startAngle) {
        delta = delta % (Math.PI * 2);
        if (delta <= 0) delta += Math.PI * 2;
      }
    } else {
      if (startAngle - endAngle >= Math.PI * 2 - 1e-6) {
        delta = -Math.PI * 2;
      } else if (endAngle !== startAngle) {
        delta = delta % (Math.PI * 2);
        if (delta >= 0) delta -= Math.PI * 2;
      }
    }

    const scale = this._matrixScale();
    const arcLen = Math.abs(delta) * Math.max(rx, ry) * scale;
    const steps = Math.max(12, Math.min(96, Math.ceil(arcLen / 2)));
    const cosR = Math.cos(rotation), sinR = Math.sin(rotation);

    for (let i = 0; i <= steps; i++) {
      const a = startAngle + (delta * i) / steps;
      const lx = rx * Math.cos(a);
      const ly = ry * Math.sin(a);
      const ux = cx + lx * cosR - ly * sinR;
      const uy = cy + lx * sinR + ly * cosR;
      if (i === 0) {
        if (!this.curSub) this.moveTo(ux, uy);
        else this.lineTo(ux, uy);
      } else {
        this.lineTo(ux, uy);
      }
    }
  }

  arc(cx, cy, r, startAngle, endAngle, anticlockwise) {
    this.ellipse(cx, cy, r, r, 0, startAngle, endAngle, !!anticlockwise);
  }

  rect(x, y, w, h) {
    this.moveTo(x, y);
    this.lineTo(x + w, y);
    this.lineTo(x + w, y + h);
    this.lineTo(x, y + h);
    this.closePath();
  }

  roundRect(x, y, w, h, radii) {
    let tl, tr, br, bl;
    if (Array.isArray(radii)) {
      tl = radii[0] || 0; tr = radii[1] || 0; br = radii[2] || 0; bl = radii[3] || 0;
    } else {
      tl = tr = br = bl = radii || 0;
    }
    const maxR = Math.min(Math.abs(w) / 2, Math.abs(h) / 2);
    tl = Math.min(tl, maxR); tr = Math.min(tr, maxR);
    br = Math.min(br, maxR); bl = Math.min(bl, maxR);

    this.moveTo(x + tl, y);
    this.lineTo(x + w - tr, y);
    if (tr > 0) this.arc(x + w - tr, y + tr, tr, -Math.PI / 2, 0, false);
    this.lineTo(x + w, y + h - br);
    if (br > 0) this.arc(x + w - br, y + h - br, br, 0, Math.PI / 2, false);
    this.lineTo(x + bl, y + h);
    if (bl > 0) this.arc(x + bl, y + h - bl, bl, Math.PI / 2, Math.PI, false);
    this.lineTo(x, y + tl);
    if (tl > 0) this.arc(x + tl, y + tl, tl, Math.PI, Math.PI * 1.5, false);
    this.closePath();
  }

  _buildEdges(closeAll) {
    const edges = [];
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const sub of this.subpaths) {
      const pts = sub.pts;
      if (pts.length < 2) continue;
      for (let i = 0; i < pts.length; i++) {
        if (pts[i][0] < minX) minX = pts[i][0];
        if (pts[i][0] > maxX) maxX = pts[i][0];
        if (pts[i][1] < minY) minY = pts[i][1];
        if (pts[i][1] > maxY) maxY = pts[i][1];
      }
      for (let i = 0; i < pts.length - 1; i++) {
        edges.push([pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]]);
      }
      if (closeAll && !sub.closed) {
        const first = pts[0], last = pts[pts.length - 1];
        if (Math.hypot(first[0] - last[0], first[1] - last[1]) > 1e-4) {
          edges.push([last[0], last[1], first[0], first[1]]);
        }
      }
    }
    return { edges, minX, minY, maxX, maxY };
  }

  _evalStyle(style, px, py) {
    if (typeof style === 'string') return parseColor(style);
    if (style instanceof LinearGradient) {
      const p0 = this._xform(style.x0, style.y0);
      const p1 = this._xform(style.x1, style.y1);
      const dx = p1[0] - p0[0], dy = p1[1] - p0[1];
      const len2 = dx * dx + dy * dy;
      const t = len2 > 1e-6 ? ((px - p0[0]) * dx + (py - p0[1]) * dy) / len2 : 0;
      return style.sample(t);
    }
    if (style instanceof RadialGradient) {
      const p0 = this._xform(style.x0, style.y0);
      const scale = this._matrixScale();
      const r0 = style.r0 * scale;
      const r1 = style.r1 * scale;
      const d = Math.hypot(px - p0[0], py - p0[1]);
      const span = r1 - r0;
      const t = Math.abs(span) > 1e-6 ? (d - r0) / span : 0;
      return style.sample(t);
    }
    return [0, 0, 0, 255];
  }

  _blendPixel(x, y, r, g, b, a01) {
    if (a01 <= 0) return;
    const idx = y * this.width + x;
    if (this.clipMask) {
      a01 *= this.clipMask[idx] / 255;
      if (a01 <= 0) return;
    }
    if (a01 > 1) a01 = 1;
    const inv = 1 - a01;
    const base = idx * 3;
    this.rgb[base]     = r * a01 + this.rgb[base] * inv;
    this.rgb[base + 1] = g * a01 + this.rgb[base + 1] * inv;
    this.rgb[base + 2] = b * a01 + this.rgb[base + 2] * inv;
  }

  // Non-zero winding rule point-in-polygon
  _pointInEdges(px, py, edges) {
    let winding = 0;
    for (let i = 0; i < edges.length; i++) {
      const e = edges[i];
      const x0 = e[0], y0 = e[1], x1 = e[2], y1 = e[3];
      if (y0 <= py) {
        if (y1 > py) {
          if ((x1 - x0) * (py - y0) - (px - x0) * (y1 - y0) > 0) winding++;
        }
      } else {
        if (y1 <= py) {
          if ((x1 - x0) * (py - y0) - (px - x0) * (y1 - y0) < 0) winding--;
        }
      }
    }
    return winding !== 0;
  }

  _computeFillMask() {
    const { edges, minX, minY, maxX, maxY } = this._buildEdges(true);
    if (edges.length === 0) return null;
    const x0 = Math.max(0, Math.floor(minX));
    const x1 = Math.min(this.width - 1, Math.ceil(maxX));
    const y0 = Math.max(0, Math.floor(minY));
    const y1 = Math.min(this.height - 1, Math.ceil(maxY));
    if (x0 > x1 || y0 > y1) return null;

    // Filter out pure horizontal edges for winding test speedup
    const activeEdges = edges.filter(e => Math.abs(e[1] - e[3]) > 1e-6);
    const mask = new Uint8Array(this.width * this.height);

    for (let py = y0; py <= y1; py++) {
      const syA = py + 0.25, syB = py + 0.75;
      // Pre-filter edges overlapping [py, py + 1]
      const rowEdges = [];
      for (let i = 0; i < activeEdges.length; i++) {
        const e = activeEdges[i];
        const eyMin = e[1] < e[3] ? e[1] : e[3];
        const eyMax = e[1] > e[3] ? e[1] : e[3];
        if (eyMax >= py && eyMin <= py + 1) rowEdges.push(e);
      }
      if (rowEdges.length === 0) continue;

      for (let px = x0; px <= x1; px++) {
        let hits = 0;
        if (this._pointInEdges(px + 0.25, syA, rowEdges)) hits++;
        if (this._pointInEdges(px + 0.75, syA, rowEdges)) hits++;
        if (this._pointInEdges(px + 0.25, syB, rowEdges)) hits++;
        if (this._pointInEdges(px + 0.75, syB, rowEdges)) hits++;
        if (hits > 0) {
          mask[py * this.width + px] = Math.round((hits / 4) * 255);
        }
      }
    }
    return { mask, x0, x1, y0, y1 };
  }

  clip() {
    const res = this._computeFillMask();
    if (!res) {
      this.clipMask = new Uint8Array(this.width * this.height);
      return;
    }
    if (!this.clipMask) {
      this.clipMask = res.mask;
    } else {
      for (let i = 0; i < this.clipMask.length; i++) {
        this.clipMask[i] = Math.round((this.clipMask[i] * res.mask[i]) / 255);
      }
    }
  }

  fill() {
    const res = this._computeFillMask();
    if (!res) return;
    const { mask, x0, x1, y0, y1 } = res;
    const isSolid = typeof this.fillStyle === 'string';
    const solid = isSolid ? parseColor(this.fillStyle) : null;

    for (let py = y0; py <= y1; py++) {
      for (let px = x0; px <= x1; px++) {
        const cov = mask[py * this.width + px];
        if (cov === 0) continue;
        const rgba = isSolid ? solid : this._evalStyle(this.fillStyle, px + 0.5, py + 0.5);
        const a01 = (cov / 255) * (rgba[3] / 255);
        this._blendPixel(px, py, rgba[0], rgba[1], rgba[2], a01);
      }
    }
  }

  stroke() {
    const { edges, minX, minY, maxX, maxY } = this._buildEdges(false);
    if (edges.length === 0) return;

    const halfW = (this.lineWidth * this._matrixScale()) / 2;
    const pad = Math.ceil(halfW + 1.5);
    const x0 = Math.max(0, Math.floor(minX) - pad);
    const x1 = Math.min(this.width - 1, Math.ceil(maxX) + pad);
    const y0 = Math.max(0, Math.floor(minY) - pad);
    const y1 = Math.min(this.height - 1, Math.ceil(maxY) + pad);
    if (x0 > x1 || y0 > y1) return;

    const maxDist = halfW + 0.5;
    const maxDist2 = maxDist * maxDist;
    const isSolid = typeof this.strokeStyle === 'string';
    const solid = isSolid ? parseColor(this.strokeStyle) : null;

    // Precompute segment bounding boxes
    const segBoxes = edges.map(e => ({
      x0: e[0], y0: e[1], x1: e[2], y1: e[3],
      dx: e[2] - e[0], dy: e[3] - e[1],
      len2: (e[2] - e[0]) * (e[2] - e[0]) + (e[3] - e[1]) * (e[3] - e[1]),
      minX: Math.min(e[0], e[2]) - pad,
      maxX: Math.max(e[0], e[2]) + pad,
      minY: Math.min(e[1], e[3]) - pad,
      maxY: Math.max(e[1], e[3]) + pad,
    }));

    for (let py = y0; py <= y1; py++) {
      const cy = py + 0.5;
      const rowSegs = [];
      for (let i = 0; i < segBoxes.length; i++) {
        if (cy >= segBoxes[i].minY && cy <= segBoxes[i].maxY) rowSegs.push(segBoxes[i]);
      }
      if (rowSegs.length === 0) continue;

      for (let px = x0; px <= x1; px++) {
        const cx = px + 0.5;
        let bestD2 = maxDist2;
        for (let i = 0; i < rowSegs.length; i++) {
          const s = rowSegs[i];
          if (cx < s.minX || cx > s.maxX) continue;
          let d2;
          if (s.len2 < 1e-8) {
            const vx = cx - s.x0, vy = cy - s.y0;
            d2 = vx * vx + vy * vy;
          } else {
            let t = ((cx - s.x0) * s.dx + (cy - s.y0) * s.dy) / s.len2;
            if (t < 0) t = 0; else if (t > 1) t = 1;
            const pxClosest = s.x0 + t * s.dx;
            const pyClosest = s.y0 + t * s.dy;
            const vx = cx - pxClosest, vy = cy - pyClosest;
            d2 = vx * vx + vy * vy;
          }
          if (d2 < bestD2) bestD2 = d2;
        }
        if (bestD2 < maxDist2) {
          const cov = Math.max(0, Math.min(1, maxDist - Math.sqrt(bestD2)));
          if (cov > 0) {
            const rgba = isSolid ? solid : this._evalStyle(this.strokeStyle, cx, cy);
            this._blendPixel(px, py, rgba[0], rgba[1], rgba[2], cov * (rgba[3] / 255));
          }
        }
      }
    }
  }

  fillRect(x, y, w, h) {
    this.beginPath();
    this.rect(x, y, w, h);
    this.fill();
  }

  strokeRect(x, y, w, h) {
    this.beginPath();
    this.rect(x, y, w, h);
    this.stroke();
  }
}

// ============================================================================
// Downsample, 3-Color Floyd-Steinberg Dithering & XBM Packing
// ============================================================================
function renderSceneToXbm(styleId, weatherId) {
  const hiW = ART_W * SCALE;
  const hiH = ART_H * SCALE;
  const c = new SoftCanvas2D(hiW, hiH);
  c.scale(SCALE, SCALE);
  scenes.drawSceneArt(c, styleId, weatherId);

  // Box downsample 2x2 -> ART_W x ART_H
  const gray = new Float32Array(ART_W * ART_H);
  const redStrength = new Float32Array(ART_W * ART_H);
  const isBg = new Uint8Array(ART_W * ART_H);

  for (let y = 0; y < ART_H; y++) {
    for (let x = 0; x < ART_W; x++) {
      let rSum = 0, gSum = 0, bSum = 0;
      for (let sy = 0; sy < SCALE; sy++) {
        for (let sx = 0; sx < SCALE; sx++) {
          const base = ((y * SCALE + sy) * hiW + (x * SCALE + sx)) * 3;
          rSum += c.rgb[base];
          gSum += c.rgb[base + 1];
          bSum += c.rgb[base + 2];
        }
      }
      const denom = SCALE * SCALE;
      const r = rSum / denom;
      const g = gSum / denom;
      const b = bSum / denom;
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const redDiff = r - Math.max(g, b);

      const i = y * ART_W + x;
      if (r > 135 && redDiff > 42 && r > g * 1.25 && r > b * 1.25) {
        redStrength[i] = Math.min(1, (redDiff - 30) / 110);
        gray[i] = 255;
      } else if (lum > 243) {
        isBg[i] = 1;
        gray[i] = 255;
      } else {
        gray[i] = lum;
      }
    }
  }

  const blackBytes = Buffer.alloc(RAW_BYTES, 0);
  const redBytes = Buffer.alloc(RAW_BYTES, 0);
  const redErrBuf = new Float32Array(redStrength);

  for (let y = 0; y < ART_H; y++) {
    for (let x = 0; x < ART_W; x++) {
      const i = y * ART_W + x;
      const byteIdx = y * ROW_BYTES + Math.floor(x / 8);
      const bitIdx = x % 8;

      if (redStrength[i] > 0) {
        const rv = redErrBuf[i];
        const chosen = rv > 0.45 ? 1 : 0;
        const rerr = rv - chosen;
        if (chosen === 1) {
          redBytes[byteIdx] |= (1 << bitIdx);
        }
        if (x + 1 < ART_W && redStrength[i + 1] > 0) redErrBuf[i + 1] += rerr * 7 / 16;
        if (y + 1 < ART_H) {
          if (x > 0 && redStrength[i + ART_W - 1] > 0) redErrBuf[i + ART_W - 1] += rerr * 3 / 16;
          if (redStrength[i + ART_W] > 0) redErrBuf[i + ART_W] += rerr * 5 / 16;
          if (x + 1 < ART_W && redStrength[i + ART_W + 1] > 0) redErrBuf[i + ART_W + 1] += rerr * 1 / 16;
        }
        continue;
      }

      if (isBg[i]) continue;

      const oldVal = gray[i];
      const newVal = oldVal < 158 ? 0 : 255;
      if (newVal === 0) {
        blackBytes[byteIdx] |= (1 << bitIdx);
      }
      const err = oldVal - newVal;
      if (x + 1 < ART_W && !isBg[i + 1] && redStrength[i + 1] === 0) gray[i + 1] += err * 7 / 16;
      if (y + 1 < ART_H) {
        if (x > 0 && !isBg[i + ART_W - 1] && redStrength[i + ART_W - 1] === 0) gray[i + ART_W - 1] += err * 3 / 16;
        if (!isBg[i + ART_W] && redStrength[i + ART_W] === 0) gray[i + ART_W] += err * 5 / 16;
        if (x + 1 < ART_W && !isBg[i + ART_W + 1] && redStrength[i + ART_W + 1] === 0) gray[i + ART_W + 1] += err * 1 / 16;
      }
    }
  }

  return { blackBytes, redBytes };
}

// ============================================================================
// PackBits RLE Compression + Round-Trip Verification
// ============================================================================
function packBitsEncode(src) {
  const out = [];
  let i = 0;
  const n = src.length;
  while (i < n) {
    // Check run of identical bytes (min length 2, or 3 inside literal)
    let runLen = 1;
    while (i + runLen < n && runLen < 128 && src[i + runLen] === src[i]) {
      runLen++;
    }
    if (runLen >= 3) {
      out.push((257 - runLen) & 0xff);
      out.push(src[i]);
      i += runLen;
    } else {
      const litStart = i;
      let litLen = 0;
      while (i < n && litLen < 128) {
        // Peek for a run >= 3 ahead
        let ahead = 1;
        while (i + ahead < n && ahead < 3 && src[i + ahead] === src[i]) ahead++;
        if (ahead >= 3 && litLen > 0) break;
        i++;
        litLen++;
      }
      out.push((litLen - 1) & 0xff);
      for (let k = 0; k < litLen; k++) {
        out.push(src[litStart + k]);
      }
    }
  }
  return Buffer.from(out);
}

function packBitsDecode(enc, expectedLen) {
  const out = Buffer.alloc(expectedLen);
  let sp = 0, dp = 0;
  while (sp < enc.length && dp < expectedLen) {
    const ctrl = enc[sp++];
    if (ctrl <= 127) {
      const count = ctrl + 1;
      for (let k = 0; k < count && sp < enc.length && dp < expectedLen; k++) {
        out[dp++] = enc[sp++];
      }
    } else if (ctrl >= 129) {
      const count = 257 - ctrl;
      const val = sp < enc.length ? enc[sp++] : 0;
      for (let k = 0; k < count && dp < expectedLen; k++) {
        out[dp++] = val;
      }
    }
  }
  if (sp !== enc.length || dp !== expectedLen) {
    throw new Error(`PackBits decode mismatch: sp=${sp}/${enc.length}, dp=${dp}/${expectedLen}`);
  }
  return out;
}

// ============================================================================
// Pure-Node PNG Encoder (for --sheet visual inspection)
// ============================================================================
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function writeRgbPng(outPath, width, height, rgbBuf) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type RGB
  ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;

  const stride = width * 3 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    raw[y * stride] = 0; // filter None
    rgbBuf.copy(raw, y * stride + 1, y * width * 3, (y + 1) * width * 3);
  }
  const idat = zlib.deflateSync(raw, { level: 6 });
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const png = Buffer.concat([sig, pngChunk('IHDR', ihdr), pngChunk('IDAT', idat), pngChunk('IEND', Buffer.alloc(0))]);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, png);
}

// ============================================================================
// Header Generation
// ============================================================================
function formatByteArray(varName, buf) {
  let s = `const uint8_t ${varName}[] PROGMEM = {\n`;
  for (let i = 0; i < buf.length; i += 16) {
    s += '  ';
    const end = Math.min(i + 16, buf.length);
    for (let j = i; j < end; j++) {
      s += '0x' + buf[j].toString(16).padStart(2, '0');
      if (j + 1 < buf.length) s += ', ';
    }
    s += '\n';
  }
  s += '};\n';
  return s;
}

function main() {
  const sheetIdx = process.argv.indexOf('--sheet');
  const sheetPath = sheetIdx !== -1 ? process.argv[sheetIdx + 1] : null;

  const t0 = Date.now();
  const entries = [];
  let totalRaw = 0;
  let totalComp = 0;

  // Optional contact sheet buffer (4 rows x 9 cols)
  const PAD = 6;
  const CELL_W = ART_W + PAD * 2;
  const CELL_H = ART_H + PAD * 2;
  const SHEET_W = CELL_W * scenes.WEATHERS.length;
  const SHEET_H = CELL_H * scenes.STYLES.length;
  const sheetRgb = sheetPath ? Buffer.alloc(SHEET_W * SHEET_H * 3, 232) : null;

  for (let sIdx = 0; sIdx < scenes.STYLES.length; sIdx++) {
    const style = scenes.STYLES[sIdx];
    const rowEntries = [];
    for (let wIdx = 0; wIdx < scenes.WEATHERS.length; wIdx++) {
      const weather = scenes.WEATHERS[wIdx];
      const { blackBytes, redBytes } = renderSceneToXbm(style.id, weather.id);

      const blackEnc = packBitsEncode(blackBytes);
      const redEnc = packBitsEncode(redBytes);

      // Strict round-trip verification
      const blackDec = packBitsDecode(blackEnc, RAW_BYTES);
      const redDec = packBitsDecode(redEnc, RAW_BYTES);
      if (!blackDec.equals(blackBytes) || !redDec.equals(redBytes)) {
        throw new Error(`Round-trip mismatch on ${style.id}/${weather.id}`);
      }

      totalRaw += RAW_BYTES * 2;
      totalComp += blackEnc.length + redEnc.length;

      rowEntries.push({
        style,
        weather,
        blackVar: `no_task_${style.id}_${weather.id}_black`,
        redVar: `no_task_${style.id}_${weather.id}_red`,
        blackEnc,
        redEnc,
        blackDec,
        redDec,
      });

      if (sheetRgb) {
        const ox = wIdx * CELL_W + PAD;
        const oy = sIdx * CELL_H + PAD;
        for (let y = 0; y < ART_H; y++) {
          for (let x = 0; x < ART_W; x++) {
            const byteIdx = y * ROW_BYTES + Math.floor(x / 8);
            const bitMask = 1 << (x % 8);
            const isRed = (redDec[byteIdx] & bitMask) !== 0;
            const isBlk = (blackDec[byteIdx] & bitMask) !== 0;
            let r = 246, g = 243, b = 236; // E-paper paper off-white
            if (isRed) {
              r = 200; g = 40; b = 36;
            } else if (isBlk) {
              r = 24; g = 24; b = 24;
            }
            const idx = ((oy + y) * SHEET_W + (ox + x)) * 3;
            sheetRgb[idx] = r;
            sheetRgb[idx + 1] = g;
            sheetRgb[idx + 2] = b;
          }
        }
      }
    }
    entries.push(rowEntries);
  }

  let hdr = '';
  hdr += '/**\n';
  hdr += ' * Auto-generated 3-color (Black + Red) PackBits-compressed XBM bitmaps\n';
  hdr += ' * for the "今日无待办" E-Paper screen.\n';
  hdr += ' * Generated by tools/generate_no_task_art.js from tools/no_task_scenes.js.\n';
  hdr += ' */\n\n';
  hdr += '#ifndef __NO_TASK_ART_H__\n';
  hdr += '#define __NO_TASK_ART_H__\n\n';
  hdr += '#ifdef ARDUINO\n';
  hdr += '#include <Arduino.h>\n';
  hdr += '#include <pgmspace.h>\n';
  hdr += '#else\n';
  hdr += '#include <stdint.h>\n';
  hdr += '#ifndef PROGMEM\n';
  hdr += '#define PROGMEM\n';
  hdr += '#endif\n';
  hdr += '#endif\n\n';
  hdr += `#define NO_TASK_ART_W ${ART_W}\n`;
  hdr += `#define NO_TASK_ART_H ${ART_H}\n`;
  hdr += `#define NO_TASK_ART_ROW_BYTES ${ROW_BYTES}\n`;
  hdr += `#define NO_TASK_ART_RAW_BYTES ${RAW_BYTES}\n`;
  hdr += `#define NO_TASK_STYLE_COUNT ${scenes.STYLES.length}\n`;
  hdr += `#define NO_TASK_WEATHER_COUNT ${scenes.WEATHERS.length}\n\n`;
  hdr += 'struct NoTaskArtEntry {\n';
  hdr += '  const uint8_t *blackData;\n';
  hdr += '  uint16_t blackLen;\n';
  hdr += '  const uint8_t *redData;\n';
  hdr += '  uint16_t redLen;\n';
  hdr += '};\n\n';

  for (const row of entries) {
    for (const item of row) {
      hdr += `// ${item.style.id} / ${item.weather.id} (${item.weather.name})\n`;
      hdr += formatByteArray(item.blackVar, item.blackEnc);
      hdr += formatByteArray(item.redVar, item.redEnc);
      hdr += '\n';
    }
  }

  hdr += 'const NoTaskArtEntry no_task_art[NO_TASK_STYLE_COUNT][NO_TASK_WEATHER_COUNT] = {\n';
  for (let sIdx = 0; sIdx < entries.length; sIdx++) {
    hdr += `  { // ${scenes.STYLES[sIdx].id}\n`;
    for (let wIdx = 0; wIdx < entries[sIdx].length; wIdx++) {
      const it = entries[sIdx][wIdx];
      hdr += `    { ${it.blackVar}, ${it.blackEnc.length}, ${it.redVar}, ${it.redEnc.length} }`;
      hdr += wIdx + 1 < entries[sIdx].length ? ',\n' : '\n';
    }
    hdr += sIdx + 1 < entries.length ? '  },\n' : '  }\n';
  }
  hdr += '};\n\n';
  hdr += '#endif // __NO_TASK_ART_H__\n';

  fs.writeFileSync(OUTPUT_HEADER, hdr);
  const elapsed = Date.now() - t0;
  console.log(
    `Generated ${OUTPUT_HEADER}: ${scenes.STYLES.length * scenes.WEATHERS.length} scenes ` +
    `(${(totalRaw / 1024).toFixed(1)} KB raw -> ${(totalComp / 1024).toFixed(1)} KB PackBits) in ${elapsed} ms`
  );

  if (sheetPath) {
    writeRgbPng(sheetPath, SHEET_W, SHEET_H, sheetRgb);
    console.log(`Wrote contact sheet PNG: ${sheetPath} (${SHEET_W}x${SHEET_H})`);
  }
}

main();
