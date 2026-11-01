#!/usr/bin/env node
/**
 * Convert Chinese-named artwork images in assets/ to:
 * 1. 3-color separated (Black + Red) 1-bit XBM bitmaps
 * 2. C header include/cal_art.h with PROGMEM arrays
 *
 * Automatically removes background, extracts tight subject bounding boxes,
 * and dithers ink-wash details while keeping the white background 100% clean.
 */

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const BASE_DIR = path.join(__dirname, '..');
const ASSETS_DIR = path.join(BASE_DIR, 'assets');
const OUTPUT_HEADER = path.join(BASE_DIR, 'include', 'cal_art.h');

// Width and height of the art bitmap centered in each calendar cell (68x48 or 68x58)
const W = 48, H = 40;
const bytesPerRow = Math.ceil(W / 8);

// Preferred canonical order for Chinese traditional subjects
const CANONICAL_ORDER = ['梅', '兰', '竹', '菊', '莲'];

function getChinesePngs() {
    const files = fs.readdirSync(ASSETS_DIR).filter(f => {
        return f.endsWith('.png') && /[\u4e00-\u9fa5]/.test(f);
    });

    files.sort((a, b) => {
        const nameA = path.basename(a, '.png');
        const nameB = path.basename(b, '.png');
        const idxA = CANONICAL_ORDER.indexOf(nameA);
        const idxB = CANONICAL_ORDER.indexOf(nameB);
        if (idxA !== -1 && idxB !== -1) return idxA - idxB;
        if (idxA !== -1) return -1;
        if (idxB !== -1) return 1;
        return nameA.localeCompare(nameB);
    });

    return files.map((file, i) => {
        const baseName = path.basename(file, '.png');
        // Generate valid C identifier: pinyin or safe ASCII name
        const pinyinMap = {
            '梅': 'mei',
            '兰': 'lan',
            '竹': 'zhu',
            '菊': 'ju',
            '莲': 'lian',
            '未命名': 'other'
        };
        const safeVar = pinyinMap[baseName] || `art_${i}`;
        return {
            file,
            baseName,
            varName: safeVar,
            label: `${baseName} (${safeVar})`
        };
    });
}

async function generate() {
    const items = getChinesePngs();
    console.log(`Discovered ${items.length} Chinese-named artworks:`, items.map(it => it.file).join(', '));

    let out = '';
    out += '/**\n';
    out += ' * Auto-generated calendar art bitmaps (Ink-wash illustrations)\n';
    out += ' * Extracted from assets/ (Chinese-named images), background removed, 3-color separated.\n';
    out += ' */\n\n';
    out += '#ifndef __CAL_ART_H__\n';
    out += '#define __CAL_ART_H__\n\n';
    out += '#ifdef ARDUINO\n';
    out += '#include <Arduino.h>\n';
    out += '#include <pgmspace.h>\n';
    out += '#else\n';
    out += '#include <stdint.h>\n';
    out += '#ifndef PROGMEM\n';
    out += '#define PROGMEM\n';
    out += '#endif\n';
    out += '#endif\n\n';
    out += `#define CAL_ART_W ${W}\n`;
    out += `#define CAL_ART_H ${H}\n`;
    out += `#define CAL_ART_COUNT ${items.length}\n\n`;

    const blackVarNames = [];
    const redVarNames = [];

    for (const item of items) {
        const inputPath = path.join(ASSETS_DIR, item.file);
        const { data: origData, info: origInfo } = await sharp(inputPath).raw().toBuffer({ resolveWithObject: true });
        
        // Find subject bounding box (ignore 5px scanner/border margin)
        let minX = origInfo.width, maxX = 0, minY = origInfo.height, maxY = 0;
        for (let y = 5; y < origInfo.height - 5; y++) {
            for (let x = 5; x < origInfo.width - 5; x++) {
                const idx = (y * origInfo.width + x) * 3;
                const r = origData[idx], g = origData[idx+1], b = origData[idx+2];
                const lum = 0.299 * r + 0.587 * g + 0.114 * b;
                const isRed = (r > 120 && r > g * 1.25 && r > b * 1.25);
                const isBlack = (lum < 200 && !isRed);
                if (isRed || isBlack) {
                    if (x < minX) minX = x;
                    if (x > maxX) maxX = x;
                    if (y < minY) minY = y;
                    if (y > maxY) maxY = y;
                }
            }
        }
        
        const cropW = maxX - minX + 1, cropH = maxY - minY + 1;
        const resized = await sharp(inputPath)
            .extract({ left: minX, top: minY, width: cropW, height: cropH })
            .resize(W, H, { fit: 'contain', background: { r: 255, g: 255, b: 255 } })
            .raw().toBuffer({ resolveWithObject: true });

        // 1. Separate colors: red mask, clean background mask (lum > 215), and ink luminance
        const gray = new Float32Array(W * H);
        const isRedMask = new Uint8Array(W * H);
        const isBgMask = new Uint8Array(W * H);

        for (let i = 0; i < W * H; i++) {
            const r = resized.data[i*3], g = resized.data[i*3+1], b = resized.data[i*3+2];
            const lum = 0.299 * r + 0.587 * g + 0.114 * b;
            if (r > 120 && r > g * 1.25 && r > b * 1.25) {
                isRedMask[i] = 1;
                gray[i] = 255;
            } else if (lum > 215) {
                isBgMask[i] = 1;
                gray[i] = 255;
            } else {
                gray[i] = lum;
            }
        }

        // 2. Floyd-Steinberg dithering for rich ink-wash gradients (with 100% clean background protection)
        const blackBytes = Buffer.alloc(bytesPerRow * H, 0);
        const redBytes = Buffer.alloc(bytesPerRow * H, 0);

        for (let y = 0; y < H; y++) {
            for (let x = 0; x < W; x++) {
                const i = y * W + x;
                const byteIdx = y * bytesPerRow + Math.floor(x / 8);
                const bitIdx = x % 8;

                if (isRedMask[i]) {
                    redBytes[byteIdx] |= (1 << bitIdx); // XBM: LSB first
                    continue;
                }
                if (isBgMask[i]) {
                    continue;
                }
                const oldVal = gray[i];
                const newVal = oldVal < 170 ? 0 : 255;
                if (newVal === 0) {
                    blackBytes[byteIdx] |= (1 << bitIdx);
                }
                const err = oldVal - newVal;
                if (x + 1 < W && !isBgMask[y * W + (x + 1)]) gray[y * W + (x + 1)] += err * 7 / 16;
                if (y + 1 < H) {
                    if (x - 1 >= 0 && !isBgMask[(y + 1) * W + (x - 1)]) gray[(y + 1) * W + (x - 1)] += err * 3 / 16;
                    if (!isBgMask[(y + 1) * W + x]) gray[(y + 1) * W + x] += err * 5 / 16;
                    if (x + 1 < W && !isBgMask[(y + 1) * W + (x + 1)]) gray[(y + 1) * W + (x + 1)] += err * 1 / 16;
                }
            }
        }

        const bVar = `cal_art_${item.varName}_black`;
        const rVar = `cal_art_${item.varName}_red`;
        blackVarNames.push(bVar);
        redVarNames.push(rVar);

        function formatBytes(buf, varName, comment) {
            let res = `// ${comment}\nconst uint8_t ${varName}[] PROGMEM = {\n`;
            for (let r = 0; r < H; r++) {
                res += '  ';
                for (let c = 0; c < bytesPerRow; c++) {
                    const b = buf[r * bytesPerRow + c];
                    res += '0x' + b.toString(16).padStart(2, '0') + ', ';
                }
                res += '\n';
            }
            res = res.trimEnd().replace(/,$/, '') + '\n};\n\n';
            return res;
        }

        out += formatBytes(blackBytes, bVar, `${item.label} - Black Channel (${W}x${H})`);
        out += formatBytes(redBytes, rVar, `${item.label} - Red Channel (${W}x${H})`);
    }

    out += '// Array pointers for indexed access\n';
    out += 'const uint8_t *const cal_art_black[CAL_ART_COUNT] = {\n';
    for (const v of blackVarNames) out += `    ${v},\n`;
    out += '};\n\n';

    out += 'const uint8_t *const cal_art_red[CAL_ART_COUNT] = {\n';
    for (const v of redVarNames) out += `    ${v},\n`;
    out += '};\n\n';

    out += '#endif // __CAL_ART_H__\n';

    fs.writeFileSync(OUTPUT_HEADER, out);
    console.log(`Successfully generated ${OUTPUT_HEADER} (${items.length} artworks)`);
}

generate().catch(err => {
    console.error('Generation failed:', err);
    process.exit(1);
});
