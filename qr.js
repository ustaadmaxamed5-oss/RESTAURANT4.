/**
 * Pure JavaScript ISO/IEC 18004 QR Code Generator (Zero External Dependencies)
 * Supports UTF-8 Byte Mode, Versions 1-10, Error Correction Level M (15%).
 * Renders crisp HiDPI <canvas> elements and exports data URLs for printing/downloads.
 */
(function (global) {
  'use strict';

  // GF(256) with primitive polynomial 0x11D
  const GF_EXP = new Uint8Array(512);
  const GF_LOG = new Uint8Array(256);
  (function initGalois() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) {
      GF_EXP[i] = GF_EXP[i - 255];
    }
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGeneratorPoly(ecCount) {
    let poly = [1];
    for (let i = 0; i < ecCount; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = GF_EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsEncode(data, ecCount) {
    const gen = rsGeneratorPoly(ecCount);
    const res = new Uint8Array(data.length + ecCount);
    res.set(data, 0);
    for (let i = 0; i < data.length; i++) {
      const coef = res[i];
      if (coef !== 0) {
        for (let j = 0; j < gen.length; j++) {
          res[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return res.slice(data.length);
  }

  // ISO/IEC 18004 Table for Error Correction Level M (Versions 1..10)
  // Format: [totalDataCodewords, [[count, dataPerBlock, ecPerBlock], ...]]
  const LEVEL_M_SPECS = {
    1:  { totalData: 16,  blocks: [[1, 16, 10]], align: [] },
    2:  { totalData: 28,  blocks: [[1, 28, 16]], align: [6, 18] },
    3:  { totalData: 44,  blocks: [[1, 44, 26]], align: [6, 22] },
    4:  { totalData: 64,  blocks: [[2, 32, 18]], align: [6, 26] },
    5:  { totalData: 86,  blocks: [[2, 43, 24]], align: [6, 30] },
    6:  { totalData: 108, blocks: [[4, 27, 16]], align: [6, 34] },
    7:  { totalData: 124, blocks: [[4, 31, 18]], align: [6, 22, 38] },
    8:  { totalData: 154, blocks: [[2, 38, 22], [2, 39, 22]], align: [6, 24, 42] },
    9:  { totalData: 182, blocks: [[3, 36, 22], [2, 37, 22]], align: [6, 26, 46] },
    10: { totalData: 216, blocks: [[4, 43, 26], [1, 44, 26]], align: [6, 28, 50] }
  };

  function utf8Bytes(str) {
    if (typeof TextEncoder !== 'undefined') {
      return Array.from(new TextEncoder().encode(str));
    }
    const bytes = [];
    for (let i = 0; i < str.length; i++) {
      let c = str.charCodeAt(i);
      if (c < 0x80) bytes.push(c);
      else if (c < 0x800) bytes.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      else bytes.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    }
    return bytes;
  }

  function chooseVersion(byteLen) {
    for (let v = 1; v <= 10; v++) {
      const charCountBits = v <= 9 ? 8 : 16;
      const totalBitsNeeded = 4 + charCountBits + byteLen * 8;
      if (totalBitsNeeded <= LEVEL_M_SPECS[v].totalData * 8) {
        return v;
      }
    }
    return 10;
  }

  function buildDataCodewords(bytes, version) {
    const spec = LEVEL_M_SPECS[version];
    const maxBytes = spec.totalData;
    const charCountBits = version <= 9 ? 8 : 16;
    const capacityDataBytes = maxBytes - (charCountBits === 8 ? 2 : 3);
    const payload = bytes.slice(0, capacityDataBytes);

    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };

    pushBits(0b0100, 4); // Byte mode indicator
    pushBits(payload.length, charCountBits);
    for (const b of payload) pushBits(b, 8);

    const totalDataBits = maxBytes * 8;
    const terminator = Math.min(4, totalDataBits - bits.length);
    pushBits(0, terminator);
    while (bits.length % 8 !== 0) bits.push(0);

    const codewords = [];
    for (let i = 0; i < bits.length; i += 8) {
      let byte = 0;
      for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
      codewords.push(byte);
    }

    const pads = [0xec, 0x11];
    let padIdx = 0;
    while (codewords.length < maxBytes) {
      codewords.push(pads[padIdx % 2]);
      padIdx++;
    }
    return codewords;
  }

  function interleaveBlocks(codewords, version) {
    const spec = LEVEL_M_SPECS[version];
    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;

    for (const [count, dataLen, ecLen] of spec.blocks) {
      for (let b = 0; b < count; b++) {
        const slice = new Uint8Array(codewords.slice(offset, offset + dataLen));
        offset += dataLen;
        dataBlocks.push(slice);
        ecBlocks.push(rsEncode(slice, ecLen));
      }
    }

    const result = [];
    const maxDataLen = Math.max(...dataBlocks.map((b) => b.length));
    for (let i = 0; i < maxDataLen; i++) {
      for (const blk of dataBlocks) {
        if (i < blk.length) result.push(blk[i]);
      }
    }
    const maxEcLen = Math.max(...ecBlocks.map((b) => b.length));
    for (let i = 0; i < maxEcLen; i++) {
      for (const blk of ecBlocks) {
        if (i < blk.length) result.push(blk[i]);
      }
    }
    return result;
  }

  function bchFormatInfo(ecBits, maskPattern) {
    const data = (ecBits << 3) | maskPattern;
    let d = data << 10;
    const poly = 0x537;
    for (let i = 14; i >= 10; i--) {
      if ((d >> i) & 1) d ^= poly << (i - 10);
    }
    return ((data << 10) | d) ^ 0x5412;
  }

  function bchVersionInfo(version) {
    let d = version << 12;
    const poly = 0x1f25;
    for (let i = 17; i >= 12; i--) {
      if ((d >> i) & 1) d ^= poly << (i - 12);
    }
    return (version << 12) | d;
  }

  function createMatrix(version) {
    const size = version * 4 + 17;
    // -1 = empty, 0 = white, 1 = black; reserved matrix tracks function patterns
    const modules = Array.from({ length: size }, () => new Int8Array(size).fill(-1));
    const reserved = Array.from({ length: size }, () => new Uint8Array(size));

    const setModule = (r, c, dark, isReserved = true) => {
      if (r < 0 || c < 0 || r >= size || c >= size) return;
      modules[r][c] = dark ? 1 : 0;
      if (isReserved) reserved[r][c] = 1;
    };

    const drawFinder = (r0, c0) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = r0 + dr;
          const c = c0 + dc;
          if (r < 0 || c < 0 || r >= size || c >= size) continue;
          const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const isBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
          const isCenter = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
          setModule(r, c, inOuter && (isBorder || isCenter), true);
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      const dark = i % 2 === 0;
      if (!reserved[6][i]) setModule(6, i, dark, true);
      if (!reserved[i][6]) setModule(i, 6, dark, true);
    }

    // Dark module
    setModule(size - 8, 8, true, true);

    // Alignment patterns
    const alignCoords = LEVEL_M_SPECS[version].align;
    for (const ar of alignCoords) {
      for (const ac of alignCoords) {
        if (reserved[ar][ac]) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
            setModule(ar + dr, ac + dc, dark, true);
          }
        }
      }
    }

    // Reserve format info areas
    for (let i = 0; i < 9; i++) {
      if (i !== 6) {
        reserved[8][i] = 1;
        reserved[i][8] = 1;
      }
    }
    for (let i = 0; i < 8; i++) {
      reserved[8][size - 1 - i] = 1;
      if (i < 7) reserved[size - 1 - i][8] = 1;
    }

    // Version info for >= 7
    if (version >= 7) {
      const vBits = bchVersionInfo(version);
      for (let i = 0; i < 18; i++) {
        const bit = ((vBits >> i) & 1) === 1;
        const r = Math.floor(i / 3);
        const c = size - 11 + (i % 3);
        setModule(r, c, bit, true);
        setModule(c, r, bit, true);
      }
    }

    return { size, modules, reserved };
  }

  function placeData(modules, reserved, size, allCodewords) {
    const bits = [];
    for (const byte of allCodewords) {
      for (let b = 7; b >= 0; b--) bits.push((byte >> b) & 1);
    }

    let bitIdx = 0;
    let dirUp = true;
    for (let col = size - 1; col > 0; col -= 2) {
      if (col === 6) col--; // Skip vertical timing column
      for (let step = 0; step < size; step++) {
        const row = dirUp ? size - 1 - step : step;
        for (let dx = 0; dx < 2; dx++) {
          const c = col - dx;
          if (!reserved[row][c]) {
            const bit = bitIdx < bits.length ? bits[bitIdx++] : 0;
            modules[row][c] = bit;
          }
        }
      }
      dirUp = !dirUp;
    }
  }

  const MASK_FNS = [
    (r, c) => (r + c) % 2 === 0,
    (r) => r % 2 === 0,
    (r, c) => c % 3 === 0,
    (r, c) => (r + c) % 3 === 0,
    (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
    (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
    (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
    (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0
  ];

  function applyMaskAndFormat(baseModules, reserved, size, maskId) {
    const grid = baseModules.map((row) => new Int8Array(row));
    const maskFn = MASK_FNS[maskId];

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!reserved[r][c] && maskFn(r, c)) {
          grid[r][c] ^= 1;
        }
      }
    }

    // Level M = 00
    const fmt = bchFormatInfo(0b00, maskId);
    for (let i = 0; i < 15; i++) {
      const bit = (fmt >> i) & 1;
      // Vertical strip
      if (i < 6) grid[i][8] = bit;
      else if (i < 8) grid[i + 1][8] = bit;
      else grid[size - 15 + i][8] = bit;

      // Horizontal strip
      if (i < 8) grid[8][size - 1 - i] = bit;
      else if (i < 9) grid[8][15 - i] = bit;
      else grid[8][15 - i - 1] = bit;
    }
    grid[size - 8][8] = 1;
    return grid;
  }

  function penaltyScore(grid, size) {
    let score = 0;
    // Rule 1: 5+ same color in row/col
    for (let r = 0; r < size; r++) {
      let run = 1;
      for (let c = 1; c < size; c++) {
        if (grid[r][c] === grid[r][c - 1]) {
          run++;
        } else {
          if (run >= 5) score += 3 + (run - 5);
          run = 1;
        }
      }
      if (run >= 5) score += 3 + (run - 5);
    }
    for (let c = 0; c < size; c++) {
      let run = 1;
      for (let r = 1; r < size; r++) {
        if (grid[r][c] === grid[r - 1][c]) {
          run++;
        } else {
          if (run >= 5) score += 3 + (run - 5);
          run = 1;
        }
      }
      if (run >= 5) score += 3 + (run - 5);
    }
    // Rule 2: 2x2 blocks
    for (let r = 0; r < size - 1; r++) {
      for (let c = 0; c < size - 1; c++) {
        const v = grid[r][c];
        if (v === grid[r][c + 1] && v === grid[r + 1][c] && v === grid[r + 1][c + 1]) {
          score += 3;
        }
      }
    }
    // Rule 3: finder-like pattern 1:1:3:1:1
    const checkSeq = (arr) => {
      let cnt = 0;
      for (let i = 0; i <= arr.length - 11; i++) {
        const p1 = arr[i] === 1 && arr[i+1] === 0 && arr[i+2] === 1 && arr[i+3] === 1 && arr[i+4] === 1 && arr[i+5] === 0 && arr[i+6] === 1 && arr[i+7] === 0 && arr[i+8] === 0 && arr[i+9] === 0 && arr[i+10] === 0;
        const p2 = arr[i] === 0 && arr[i+1] === 0 && arr[i+2] === 0 && arr[i+3] === 0 && arr[i+4] === 1 && arr[i+5] === 0 && arr[i+6] === 1 && arr[i+7] === 1 && arr[i+8] === 1 && arr[i+9] === 0 && arr[i+10] === 1;
        if (p1 || p2) cnt += 40;
      }
      return cnt;
    };
    for (let r = 0; r < size; r++) score += checkSeq(grid[r]);
    for (let c = 0; c < size; c++) {
      const col = [];
      for (let r = 0; r < size; r++) col.push(grid[r][c]);
      score += checkSeq(col);
    }
    // Rule 4: dark ratio
    let darkCount = 0;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) if (grid[r][c] === 1) darkCount++;
    }
    const pct = (darkCount * 100) / (size * size);
    const prev5 = Math.abs(Math.floor(pct / 5) * 5 - 50) / 5;
    const next5 = Math.abs(Math.ceil(pct / 5) * 5 - 50) / 5;
    score += Math.min(prev5, next5) * 10;
    return score;
  }

  function generateMatrix(text) {
    const bytes = utf8Bytes(String(text || 'https://kulmiye-restaurant.local'));
    const version = chooseVersion(bytes.length);
    const dataCodewords = buildDataCodewords(bytes, version);
    const finalStream = interleaveBlocks(dataCodewords, version);
    const { size, modules, reserved } = createMatrix(version);
    placeData(modules, reserved, size, finalStream);

    let bestGrid = null;
    let bestScore = Infinity;
    for (let mask = 0; mask < 8; mask++) {
      const candidate = applyMaskAndFormat(modules, reserved, size, mask);
      const score = penaltyScore(candidate, size);
      if (score < bestScore) {
        bestScore = score;
        bestGrid = candidate;
      }
    }
    return { size, grid: bestGrid, version };
  }

  function renderToCanvas(canvas, text, options = {}) {
    const pixelSize = options.size || 200;
    const fg = options.fg || '#111827';
    const bg = options.bg || '#FFFFFF';
    const quiet = options.quiet !== undefined ? options.quiet : 3;

    const { size, grid } = generateMatrix(text);
    const totalModules = size + quiet * 2;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = pixelSize * dpr;
    canvas.height = pixelSize * dpr;
    canvas.style.width = pixelSize + 'px';
    canvas.style.height = pixelSize + 'px';

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, pixelSize, pixelSize);

    const cell = pixelSize / totalModules;
    ctx.fillStyle = fg;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (grid[r][c] === 1) {
          // Slight +0.35px overlap avoids hairline subpixel seams
          const x = Math.floor((c + quiet) * cell);
          const y = Math.floor((r + quiet) * cell);
          const w = Math.ceil((c + quiet + 1) * cell) - x;
          const h = Math.ceil((r + quiet + 1) * cell) - y;
          ctx.fillRect(x, y, w, h);
        }
      }
    }
    return canvas;
  }

  function toDataURL(text, options = {}) {
    const c = document.createElement('canvas');
    renderToCanvas(c, text, options);
    return c.toDataURL('image/png');
  }

  global.KulmiyeQR = {
    generateMatrix,
    renderToCanvas,
    toDataURL
  };
})(window);
