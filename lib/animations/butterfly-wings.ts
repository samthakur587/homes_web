import type * as THREE from "three";

export interface WingTexturePair {
  colorMap: THREE.CanvasTexture;
  detailMap: THREE.CanvasTexture;
}

/**
 * Draws the right-side botanical butterfly wing silhouette (forewing + tailed hindwing)
 * anchored along x = 0 (body hinge) extending toward x = size (wingtip).
 */
function traceWingPath(ctx: CanvasRenderingContext2D, s: number) {
  ctx.beginPath();
  // Thorax attachment at top of forewing root
  ctx.moveTo(s * 0.015, s * 0.34);

  // Leading costal margin sweeping strongly up and out to rounded forewing apex
  ctx.bezierCurveTo(s * 0.24, s * 0.14, s * 0.56, s * 0.04, s * 0.87, s * 0.08);
  ctx.bezierCurveTo(s * 0.96, s * 0.10, s * 0.98, s * 0.18, s * 0.93, s * 0.27);

  // Gently scalloped outer forewing margin descending toward inner notch
  ctx.bezierCurveTo(s * 0.86, s * 0.36, s * 0.78, s * 0.43, s * 0.67, s * 0.48);
  ctx.bezierCurveTo(s * 0.58, s * 0.51, s * 0.46, s * 0.53, s * 0.34, s * 0.54);

  // Forewing-hindwing waist indent, then sweeping into rounded scalloped hindwing
  ctx.bezierCurveTo(s * 0.48, s * 0.57, s * 0.66, s * 0.61, s * 0.72, s * 0.70);
  ctx.bezierCurveTo(s * 0.75, s * 0.76, s * 0.67, s * 0.82, s * 0.56, s * 0.84);

  // Elegant swallowtail extension
  ctx.bezierCurveTo(s * 0.52, s * 0.89, s * 0.55, s * 0.95, s * 0.48, s * 0.965);
  ctx.bezierCurveTo(s * 0.42, s * 0.96, s * 0.41, s * 0.88, s * 0.36, s * 0.86);

  // Inner hindwing scalloped lobe back to abdomen base
  ctx.bezierCurveTo(s * 0.24, s * 0.90, s * 0.12, s * 0.84, s * 0.06, s * 0.72);
  ctx.bezierCurveTo(s * 0.02, s * 0.63, s * 0.015, s * 0.52, s * 0.015, s * 0.34);
  ctx.closePath();
}

function drawVeinNetwork(
  ctx: CanvasRenderingContext2D,
  s: number,
  color: string,
  widthScale: number,
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const stroke = (
    points: Array<[number, number]>,
    lineWidth: number,
    alpha = 1,
  ) => {
    ctx.globalAlpha = alpha;
    ctx.lineWidth = lineWidth * widthScale;
    ctx.beginPath();
    ctx.moveTo(points[0][0] * s, points[0][1] * s);
    if (points.length === 3) {
      ctx.quadraticCurveTo(
        points[1][0] * s,
        points[1][1] * s,
        points[2][0] * s,
        points[2][1] * s,
      );
    } else if (points.length === 4) {
      ctx.bezierCurveTo(
        points[1][0] * s,
        points[1][1] * s,
        points[2][0] * s,
        points[2][1] * s,
        points[3][0] * s,
        points[3][1] * s,
      );
    }
    ctx.stroke();
  };

  // Forewing discal cell + radiating primary veins
  stroke([[0.02, 0.36], [0.28, 0.16], [0.58, 0.09], [0.89, 0.10]], 3.6, 0.95);
  stroke([[0.02, 0.38], [0.24, 0.25], [0.46, 0.21]], 3.0, 0.9);
  stroke([[0.02, 0.41], [0.22, 0.37], [0.43, 0.33]], 2.8, 0.9);
  stroke([[0.46, 0.21], [0.49, 0.27], [0.43, 0.33]], 2.1, 0.85);

  // Forewing outer veins fanning from discal cell to margin
  stroke([[0.46, 0.21], [0.68, 0.14], [0.92, 0.16]], 2.2, 0.85);
  stroke([[0.48, 0.24], [0.71, 0.23], [0.91, 0.26]], 2.0, 0.82);
  stroke([[0.47, 0.28], [0.68, 0.31], [0.84, 0.36]], 1.9, 0.8);
  stroke([[0.44, 0.32], [0.61, 0.39], [0.74, 0.45]], 1.8, 0.78);
  stroke([[0.34, 0.37], [0.49, 0.45], [0.60, 0.49]], 1.7, 0.75);
  stroke([[0.04, 0.45], [0.22, 0.49], [0.44, 0.52]], 1.9, 0.75);

  // Hindwing discal cell + radiating veins into lobes & tail
  stroke([[0.03, 0.54], [0.20, 0.58], [0.32, 0.65]], 2.5, 0.88);
  stroke([[0.03, 0.58], [0.16, 0.67], [0.28, 0.73]], 2.3, 0.85);
  stroke([[0.32, 0.65], [0.33, 0.69], [0.28, 0.73]], 1.8, 0.8);

  stroke([[0.28, 0.61], [0.51, 0.61], [0.69, 0.67]], 1.9, 0.8);
  stroke([[0.32, 0.66], [0.52, 0.71], [0.67, 0.77]], 1.9, 0.8);
  stroke([[0.30, 0.71], [0.46, 0.80], [0.48, 0.94]], 2.1, 0.85);
  stroke([[0.24, 0.73], [0.31, 0.81], [0.34, 0.85]], 1.7, 0.76);
  stroke([[0.15, 0.69], [0.18, 0.79], [0.20, 0.86]], 1.6, 0.74);
  stroke([[0.07, 0.63], [0.09, 0.73], [0.10, 0.79]], 1.5, 0.72);

  ctx.restore();
}

/**
 * Generates paired 512x512 CanvasTextures for the butterfly wing shader:
 * - colorMap (SRGBColorSpace): Editorial bone, warm parchment, cocoa, espresso & ink botanical markings
 * - detailMap (NoColorSpace): R = crisp alpha silhouette, G = raised vein height, B = membrane translucency
 */
export function createWingTextures(
  THREEModule: typeof import("three"),
  maxAnisotropy: number,
): WingTexturePair {
  const size = 512;

  // 1. Color texture (sRGB)
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext("2d")!;

  ctx.clearRect(0, 0, size, size);
  ctx.save();
  traceWingPath(ctx, size);
  ctx.clip();

  // Warm parchment-bone base gradient from luminous inner cells to toasted cocoa outer rim
  const baseGrad = ctx.createRadialGradient(
    size * 0.22,
    size * 0.44,
    size * 0.04,
    size * 0.36,
    size * 0.44,
    size * 0.78,
  );
  baseGrad.addColorStop(0.0, "#F7F3EA");
  baseGrad.addColorStop(0.42, "#EFE6D6");
  baseGrad.addColorStop(0.72, "#C9AE94");
  baseGrad.addColorStop(0.88, "#5A3A2E");
  baseGrad.addColorStop(1.0, "#311E17");
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, size, size);

  // Dark cocoa apical band across forewing tip
  const apexGrad = ctx.createLinearGradient(size * 0.48, size * 0.04, size * 0.96, size * 0.38);
  apexGrad.addColorStop(0.0, "rgba(63, 40, 31, 0)");
  apexGrad.addColorStop(0.48, "rgba(90, 58, 46, 0.72)");
  apexGrad.addColorStop(0.82, "rgba(42, 26, 20, 0.95)");
  apexGrad.addColorStop(1.0, "rgba(22, 14, 11, 0.98)");
  ctx.fillStyle = apexGrad;
  ctx.fillRect(0, 0, size, size * 0.56);

  // Rich cocoa hindwing border & swallowtail dark glaze
  const hindGrad = ctx.createRadialGradient(
    size * 0.26,
    size * 0.64,
    size * 0.08,
    size * 0.34,
    size * 0.70,
    size * 0.46,
  );
  hindGrad.addColorStop(0.0, "rgba(247, 243, 234, 0.25)");
  hindGrad.addColorStop(0.55, "rgba(90, 58, 46, 0.35)");
  hindGrad.addColorStop(0.82, "rgba(63, 40, 31, 0.92)");
  hindGrad.addColorStop(1.0, "rgba(26, 16, 13, 0.98)");
  ctx.fillStyle = hindGrad;
  ctx.fillRect(0, size * 0.5, size, size * 0.5);

  // Warm cocoa costal shading near thorax root
  const rootGrad = ctx.createRadialGradient(
    size * 0.02,
    size * 0.44,
    size * 0.01,
    size * 0.08,
    size * 0.44,
    size * 0.24,
  );
  rootGrad.addColorStop(0.0, "rgba(42, 26, 20, 0.88)");
  rootGrad.addColorStop(0.55, "rgba(90, 58, 46, 0.35)");
  rootGrad.addColorStop(1.0, "rgba(90, 58, 46, 0)");
  ctx.fillStyle = rootGrad;
  ctx.fillRect(0, 0, size, size);

  // Delicate bone sub-marginal lunules (scalloped border pearls)
  ctx.fillStyle = "#F5F0E6";
  const pearls: Array<[number, number, number, number, number]> = [
    [0.86, 0.14, 0.032, 0.016, -0.35],
    [0.83, 0.22, 0.030, 0.015, -0.25],
    [0.77, 0.30, 0.028, 0.014, -0.2],
    [0.70, 0.38, 0.024, 0.013, -0.15],
    [0.62, 0.45, 0.020, 0.011, -0.1],
    [0.64, 0.68, 0.026, 0.014, 0.5],
    [0.58, 0.77, 0.024, 0.013, 0.7],
    [0.45, 0.82, 0.022, 0.012, 0.9],
    [0.29, 0.82, 0.022, 0.012, 1.2],
    [0.16, 0.77, 0.020, 0.011, 1.4],
  ];
  for (const [px, py, rx, ry, rot] of pearls) {
    ctx.save();
    ctx.translate(px * size, py * size);
    ctx.rotate(rot);
    ctx.globalAlpha = 0.88;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * size, ry * size, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Subtle botanical ocellus (eyespot) on hindwing in deep cocoa & cream
  const eyeX = size * 0.44;
  const eyeY = size * 0.71;
  ctx.save();
  ctx.beginPath();
  ctx.arc(eyeX, eyeY, size * 0.056, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(90, 58, 46, 0.55)";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(eyeX, eyeY, size * 0.036, 0, Math.PI * 2);
  ctx.fillStyle = "#2A1B16";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(eyeX - size * 0.01, eyeY - size * 0.01, size * 0.011, 0, Math.PI * 2);
  ctx.fillStyle = "#F7F3EA";
  ctx.fill();
  ctx.restore();

  // Fine powdered scale shimmer grain (deterministic pseudo-random so SSR/CSR match cleanly)
  ctx.save();
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 1600; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const light = rand() > 0.45;
    ctx.fillStyle = light ? "rgba(247, 243, 234, 0.14)" : "rgba(63, 40, 31, 0.14)";
    ctx.fillRect(x, y, 2.2, 1.4);
  }
  ctx.restore();

  // Hand-drawn anatomical wing veins
  drawVeinNetwork(ctx, size, "#261813", 1.0);

  // Subtle dark outer trim along perimeter
  traceWingPath(ctx, size);
  ctx.lineWidth = 8;
  ctx.strokeStyle = "rgba(24, 16, 13, 0.85)";
  ctx.stroke();

  ctx.restore();

  // 2. Detail data texture (NoColorSpace): R = alpha, G = vein height, B = translucency
  const detailCanvas = document.createElement("canvas");
  detailCanvas.width = size;
  detailCanvas.height = size;
  const dctx = detailCanvas.getContext("2d")!;

  // Start black (alpha=0, height=0, translucency=0)
  dctx.fillStyle = "rgb(0, 0, 0)";
  dctx.fillRect(0, 0, size, size);

  // Paint alpha (R) + inner translucency (B) inside silhouette
  dctx.save();
  traceWingPath(dctx, size);
  dctx.clip();

  const dataGrad = dctx.createRadialGradient(
    size * 0.25,
    size * 0.45,
    size * 0.04,
    size * 0.34,
    size * 0.46,
    size * 0.72,
  );
  // R = 255 (opaque), G = 24 (membrane baseline), B = 235 (thin glowing inner cells) -> 60 (thicker outer margins)
  dataGrad.addColorStop(0.0, "rgb(255, 30, 230)");
  dataGrad.addColorStop(0.58, "rgb(255, 24, 215)");
  dataGrad.addColorStop(0.84, "rgb(255, 35, 95)");
  dataGrad.addColorStop(1.0, "rgb(255, 45, 40)");
  dctx.fillStyle = dataGrad;
  dctx.fillRect(0, 0, size, size);

  // Raised chitin veins in G channel (keeping R=255 so alpha stays full)
  drawVeinNetwork(dctx, size, "rgb(255, 235, 50)", 1.35);
  dctx.restore();

  const colorMap = new THREEModule.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREEModule.SRGBColorSpace;
  colorMap.anisotropy = Math.min(maxAnisotropy, 4);
  colorMap.wrapS = THREEModule.ClampToEdgeWrapping;
  colorMap.wrapT = THREEModule.ClampToEdgeWrapping;
  colorMap.needsUpdate = true;

  const detailMap = new THREEModule.CanvasTexture(detailCanvas);
  detailMap.colorSpace = THREEModule.NoColorSpace;
  detailMap.anisotropy = Math.min(maxAnisotropy, 4);
  detailMap.wrapS = THREEModule.ClampToEdgeWrapping;
  detailMap.wrapT = THREEModule.ClampToEdgeWrapping;
  detailMap.needsUpdate = true;

  return { colorMap, detailMap };
}
