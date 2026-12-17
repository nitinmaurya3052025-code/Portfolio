import * as THREE from 'three';

function createSeededRandom(seed = 42) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

/**
 * Generates high-detail antique dark-mahogany leather diffuse and bump textures
 * with gold-embossed double borders, corner filigree, and a subtle central crest.
 */
export function createLeatherCoverTextures() {
  const width = 1024;
  const height = 1340;
  const rand = createSeededRandom(17);

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d');

  // Rich dark brown-burgundy leather gradient
  const baseGrad = ctx.createRadialGradient(
    width * 0.48,
    height * 0.46,
    80,
    width * 0.5,
    height * 0.5,
    height * 0.72
  );
  baseGrad.addColorStop(0, '#442318');
  baseGrad.addColorStop(0.55, '#2d150e');
  baseGrad.addColorStop(1, '#1b0c08');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, width, height);

  bCtx.fillStyle = '#7a7a7a';
  bCtx.fillRect(0, 0, width, height);

  // Subtle leather pebble grain
  for (let i = 0; i < 16000; i += 1) {
    const x = rand() * width;
    const y = rand() * height;
    const r = 0.8 + rand() * 2.2;
    const shade = rand() > 0.5 ? 'rgba(92, 48, 34, 0.14)' : 'rgba(12, 5, 3, 0.22)';
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    bCtx.fillStyle = rand() > 0.5 ? 'rgba(165, 165, 165, 0.18)' : 'rgba(70, 70, 70, 0.18)';
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();
  }

  // Spine-side blind-tooled vertical crease
  const creaseGrad = ctx.createLinearGradient(0, 0, 110, 0);
  creaseGrad.addColorStop(0, 'rgba(10, 4, 2, 0.65)');
  creaseGrad.addColorStop(0.45, 'rgba(20, 8, 5, 0.35)');
  creaseGrad.addColorStop(0.68, 'rgba(214, 166, 92, 0.18)');
  creaseGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = creaseGrad;
  ctx.fillRect(0, 0, 110, height);

  // Gold foil gradient for embossed borders & filigree
  const goldGrad = ctx.createLinearGradient(90, 90, width - 90, height - 90);
  goldGrad.addColorStop(0, '#dfb86c');
  goldGrad.addColorStop(0.32, '#f5d996');
  goldGrad.addColorStop(0.65, '#b8893c');
  goldGrad.addColorStop(1, '#e2bc71');

  // Outer & inner embossed borders
  const drawBorder = (pad, lineW, alpha = 1) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = goldGrad;
    ctx.lineWidth = lineW;
    ctx.strokeRect(pad, pad, width - pad * 2, height - pad * 2);
    ctx.restore();

    bCtx.save();
    bCtx.strokeStyle = '#d4d4d4';
    bCtx.lineWidth = lineW + 2;
    bCtx.strokeRect(pad, pad, width - pad * 2, height - pad * 2);
    bCtx.restore();
  };

  drawBorder(74, 6, 0.92);
  drawBorder(96, 2.5, 0.72);
  drawBorder(124, 1.8, 0.48);

  // Ornate corner brackets
  const drawCornerOrnament = (cx, cy, sx, sy) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sx, sy);
    ctx.strokeStyle = goldGrad;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(118, 0);
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 118);
    ctx.moveTo(18, 18);
    ctx.quadraticCurveTo(58, 16, 74, 42);
    ctx.quadraticCurveTo(42, 58, 18, 18);
    ctx.moveTo(14, 72);
    ctx.quadraticCurveTo(40, 68, 52, 92);
    ctx.moveTo(72, 14);
    ctx.quadraticCurveTo(68, 40, 92, 52);
    ctx.stroke();

    ctx.fillStyle = goldGrad;
    ctx.beginPath();
    ctx.arc(26, 26, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawCornerOrnament(74, 74, 1, 1);
  drawCornerOrnament(width - 74, 74, -1, 1);
  drawCornerOrnament(74, height - 74, 1, -1);
  drawCornerOrnament(width - 74, height - 74, -1, -1);

  // Central ornamental compass / diamond filigree emblem
  const cx = width * 0.52;
  const cy = height * 0.48;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = 4.5;

  // Outer scalloped ring
  ctx.beginPath();
  ctx.arc(0, 0, 148, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 128, 0, Math.PI * 2);
  ctx.stroke();

  // Four-point filigree star
  for (let i = 0; i < 8; i += 1) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 4);
    ctx.lineWidth = i % 2 === 0 ? 3.5 : 2;
    const outerR = i % 2 === 0 ? 172 : 112;
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.quadraticCurveTo(22, -74, 0, -outerR);
    ctx.quadraticCurveTo(-22, -74, 0, -34);
    ctx.stroke();
    ctx.restore();
  }

  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.fillStyle = '#25100a';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.restore();

  // Mirror emblem onto bump map for tactile depth
  bCtx.save();
  bCtx.translate(cx, cy);
  bCtx.strokeStyle = '#e6e6e6';
  bCtx.lineWidth = 5;
  bCtx.beginPath();
  bCtx.arc(0, 0, 148, 0, Math.PI * 2);
  bCtx.stroke();
  bCtx.restore();

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = 8;

  return { colorMap, bumpMap };
}

/**
 * Generates aged ivory stacked-page edge texture with subtle paper striations.
 */
export function createPageEdgeTexture() {
  const width = 512;
  const height = 256;
  const rand = createSeededRandom(91);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#dfd0b0';
  ctx.fillRect(0, 0, width, height);

  // Subtle horizontal page leaf lines
  for (let y = 0; y < height; y += 2) {
    const tone = Math.floor(188 + rand() * 38);
    const warmR = Math.min(255, tone + 28);
    const warmG = Math.min(255, tone + 16);
    const warmB = Math.max(120, tone - 22);
    ctx.fillStyle = `rgb(${warmR}, ${warmG}, ${warmB})`;
    ctx.fillRect(0, y, width, 1 + (rand() > 0.65 ? 1 : 0));
  }

  // Soft aging vignette near outer borders
  const edgeShade = ctx.createLinearGradient(0, 0, 0, height);
  edgeShade.addColorStop(0, 'rgba(72, 50, 26, 0.24)');
  edgeShade.addColorStop(0.15, 'rgba(72, 50, 26, 0.04)');
  edgeShade.addColorStop(0.85, 'rgba(72, 50, 26, 0.04)');
  edgeShade.addColorStop(1, 'rgba(56, 38, 20, 0.3)');
  ctx.fillStyle = edgeShade;
  ctx.fillRect(0, 0, width, height);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Generates an aged ivory inner book page texture with subtle spine gutter shadow
 * and delicate double-rule framing (blank for Stage 5; ready for Stage 6 content).
 */
export function createInnerPageTexture({ side = 'right' } = {}) {
  const width = 768;
  const height = 1024;
  const rand = createSeededRandom(side === 'left' ? 31 : 53);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const base = ctx.createRadialGradient(
    width * 0.5,
    height * 0.48,
    90,
    width * 0.5,
    height * 0.5,
    height * 0.72
  );
  base.addColorStop(0, '#f3ead3');
  base.addColorStop(0.75, '#e8dac0');
  base.addColorStop(1, '#d3be98');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, width, height);

  // Subtle paper fiber flecks
  for (let i = 0; i < 4000; i += 1) {
    const x = rand() * width;
    const y = rand() * height;
    ctx.fillStyle =
      rand() > 0.5 ? 'rgba(130, 96, 56, 0.04)' : 'rgba(255, 250, 236, 0.06)';
    ctx.fillRect(x, y, 1.5, 1.5);
  }

  // Faint antique manuscript margin frame
  ctx.strokeStyle = 'rgba(138, 104, 62, 0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 68, width - 112, height - 136);

  // Subtle ruled lines
  ctx.strokeStyle = 'rgba(148, 114, 72, 0.09)';
  ctx.lineWidth = 1;
  for (let y = 160; y <= height - 140; y += 44) {
    ctx.beginPath();
    ctx.moveTo(96, y);
    ctx.lineTo(width - 96, y);
    ctx.stroke();
  }

  // Spine gutter shadow on the bound edge
  const gutter =
    side === 'right'
      ? ctx.createLinearGradient(0, 0, 110, 0)
      : ctx.createLinearGradient(width - 110, 0, width, 0);

  if (side === 'right') {
    gutter.addColorStop(0, 'rgba(34, 22, 12, 0.44)');
    gutter.addColorStop(0.42, 'rgba(54, 36, 20, 0.14)');
    gutter.addColorStop(1, 'rgba(54, 36, 20, 0)');
    ctx.fillStyle = gutter;
    ctx.fillRect(0, 0, 110, height);
  } else {
    gutter.addColorStop(0, 'rgba(54, 36, 20, 0)');
    gutter.addColorStop(0.58, 'rgba(54, 36, 20, 0.14)');
    gutter.addColorStop(1, 'rgba(34, 22, 12, 0.44)');
    ctx.fillStyle = gutter;
    ctx.fillRect(width - 110, 0, 110, height);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Creates a reusable aged parchment canvas buffer and handwriting renderer
 * so progressive pen strokes can reveal calligraphic text smoothly.
 */
export function createParchmentWritingSurface({ line1, line2 }) {
  const width = 1024;
  const height = 640;
  const rand = createSeededRandom(205);

  const baseCanvas = document.createElement('canvas');
  baseCanvas.width = width;
  baseCanvas.height = height;
  const bCtx = baseCanvas.getContext('2d');

  // Aged parchment sheet
  const bg = bCtx.createRadialGradient(
    width * 0.48,
    height * 0.48,
    80,
    width * 0.5,
    height * 0.5,
    width * 0.65
  );
  bg.addColorStop(0, '#f4ebd6');
  bg.addColorStop(0.75, '#e7d7b8');
  bg.addColorStop(1, '#cdb790');
  bCtx.fillStyle = bg;
  bCtx.fillRect(0, 0, width, height);

  for (let i = 0; i < 3200; i += 1) {
    bCtx.fillStyle =
      rand() > 0.5 ? 'rgba(118, 86, 48, 0.05)' : 'rgba(255, 250, 238, 0.07)';
    bCtx.fillRect(rand() * width, rand() * height, 1.5, 1.5);
  }

  // Subtle parchment border & writing guidelines
  bCtx.strokeStyle = 'rgba(136, 98, 56, 0.28)';
  bCtx.lineWidth = 2.5;
  bCtx.strokeRect(32, 32, width - 64, height - 64);

  bCtx.strokeStyle = 'rgba(146, 110, 68, 0.14)';
  bCtx.lineWidth = 1.5;
  [272, 412].forEach((ruleY) => {
    bCtx.beginPath();
    bCtx.moveTo(86, ruleY);
    bCtx.lineTo(width - 86, ruleY);
    bCtx.stroke();
  });

  // Pre-render calligraphic handwriting onto a dedicated text layer
  const textCanvas = document.createElement('canvas');
  textCanvas.width = width;
  textCanvas.height = height;
  const tCtx = textCanvas.getContext('2d');

  const fontStack =
    'italic 60px "Snell Roundhand", "Apple Chancery", "Brush Script MT", Georgia, cursive';
  tCtx.font = fontStack;
  tCtx.fillStyle = '#24170f';
  tCtx.textBaseline = 'alphabetic';
  tCtx.shadowColor = 'rgba(36, 23, 15, 0.16)';
  tCtx.shadowBlur = 1.5;

  const line1StartX = 116;
  const line1Y = 258;
  const line2StartX = 116;
  const line2Y = 398;

  const line1Width = Math.min(width - 210, tCtx.measureText(line1).width + 18);
  const line2Width = Math.min(width - 210, tCtx.measureText(line2).width + 18);

  tCtx.fillText(line1, line1StartX, line1Y, width - 210);
  tCtx.fillText(line2, line2StartX, line2Y, width - 210);

  // Live texture canvas composited from base + clipped text
  const liveCanvas = document.createElement('canvas');
  liveCanvas.width = width;
  liveCanvas.height = height;
  const lCtx = liveCanvas.getContext('2d');
  lCtx.drawImage(baseCanvas, 0, 0);

  const texture = new THREE.CanvasTexture(liveCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  let lastProgress = -1;

  const renderProgress = (line1Progress, line2Progress) => {
    const key = Math.round(line1Progress * 1000) + Math.round(line2Progress * 1000) * 1001;
    if (key === lastProgress) return;
    lastProgress = key;

    lCtx.clearRect(0, 0, width, height);
    lCtx.drawImage(baseCanvas, 0, 0);

    if (line1Progress > 0) {
      const clipW1 = line1Width * Math.min(1, line1Progress);
      lCtx.save();
      lCtx.beginPath();
      lCtx.rect(line1StartX - 10, 140, clipW1 + 14, 155);
      lCtx.clip();
      lCtx.drawImage(textCanvas, 0, 0);
      lCtx.restore();
    }

    if (line2Progress > 0) {
      const clipW2 = line2Width * Math.min(1, line2Progress);
      lCtx.save();
      lCtx.beginPath();
      lCtx.rect(line2StartX - 10, 295, clipW2 + 14, 165);
      lCtx.clip();
      lCtx.drawImage(textCanvas, 0, 0);
      lCtx.restore();
    }

    texture.needsUpdate = true;
  };

  return {
    texture,
    renderProgress,
    metrics: {
      width,
      height,
      line1NormStartX: line1StartX / width,
      line1NormEndX: (line1StartX + line1Width) / width,
      line1NormY: (line1Y - 14) / height,
      line2NormStartX: line2StartX / width,
      line2NormEndX: (line2StartX + line2Width) / width,
      line2NormY: (line2Y - 14) / height,
    },
  };
}
