"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { prefersReducedMotion } from "@/lib/utils";

const COUNT = 1;
const SCALES = [108];
const PHASES = [0.4];

const VERT_SRC = `
attribute vec2 aPos;
attribute float aPart;
attribute vec4 aInst;
attribute float aScale;
uniform float uTime;
uniform vec2 uRes;
varying float vLift;
varying vec2 vWing;
varying float vPart;
void main() {
  float wingish = step(0.11, abs(aPos.x));
  float side = aPos.x >= 0.0 ? 1.0 : -1.0;
  float flap = sin(uTime * 1.7 + aInst.z) * 0.55;
  float ang = flap * side * wingish;
  vec2 bent = vec2(aPos.x * cos(ang), aPos.y);
  float lift = aPos.x * sin(ang);
  float c = cos(aInst.w);
  float s = sin(aInst.w);
  vec2 turned = vec2(c * bent.x - s * bent.y, s * bent.x + c * bent.y);
  float bob = sin(uTime * 1.4 + aInst.z) * 6.0;
  vec2 pixel = aInst.xy + turned * aScale + vec2(0.0, bob);
  vec2 clip = (pixel / uRes) * 2.0 - 1.0;
  clip.y = -clip.y;
  gl_Position = vec4(clip, 0.0, 1.0);
  vLift = lift;
  vWing = aPos;
  vPart = aPart;
}
`;

const FRAG = `
precision mediump float;
varying float vLift;
varying vec2 vWing;
varying float vPart;
void main() {
  vec3 cream = vec3(0.965, 0.925, 0.84);
  vec3 cocoa = vec3(0.353, 0.227, 0.180);
  vec3 deep = vec3(0.247, 0.157, 0.122);
  float ax = abs(vWing.x);
  float y = vWing.y;
  float ang = atan(y, max(ax, 0.001));
  float veins = 0.0;
  veins += smoothstep(0.045, 0.0, abs(ang - 0.95));
  veins += smoothstep(0.04, 0.0, abs(ang - 0.4));
  veins += smoothstep(0.04, 0.0, abs(ang + 0.15));
  veins += smoothstep(0.038, 0.0, abs(ang + 0.85));
  veins *= smoothstep(1.05, 0.15, ax);
  float margin = smoothstep(0.72, 1.02, ax);
  margin += smoothstep(0.55, 0.74, y);
  margin += smoothstep(-0.48, -0.7, y);
  margin = clamp(margin, 0.0, 1.0);
  float spot = smoothstep(0.12, 0.045, distance(vec2(ax, y), vec2(0.46, -0.36)));
  float spot2 = smoothstep(0.07, 0.03, distance(vec2(ax, y), vec2(0.3, -0.52)));
  vec3 wing = mix(cream, cocoa, margin * 0.95);
  wing = mix(wing, deep, veins * 0.8);
  wing = mix(wing, deep, spot);
  wing = mix(wing, cocoa, spot2 * 0.85);
  float fres = pow(clamp(abs(vLift) * 1.8, 0.0, 1.0), 0.85);
  wing = mix(wing, cream, fres * 0.28);
  vec3 body = mix(deep, cocoa, 0.35);
  vec3 col = mix(wing, body, step(0.5, vPart));
  col = mix(col, deep, step(1.5, vPart));
  gl_FragColor = vec4(col, 1.0);
}
`;

function butterflyMesh() {
  const pos: number[] = [];
  const part: number[] = [];
  const push = (x: number, y: number, kind: number) => {
    pos.push(x, y);
    part.push(kind);
  };
  const fan = (outline: Array<[number, number]>, hub: [number, number], kind: number, side: number) => {
    for (let i = 0; i < outline.length - 1; i += 1) {
      push(hub[0] * side, hub[1], kind);
      push(outline[i][0] * side, outline[i][1], kind);
      push(outline[i + 1][0] * side, outline[i + 1][1], kind);
    }
  };
  const fore: Array<[number, number]> = [
    [0.08, 0.05],
    [0.2, 0.32],
    [0.42, 0.62],
    [0.7, 0.78],
    [0.96, 0.62],
    [1.08, 0.34],
    [0.94, 0.08],
    [0.7, -0.02],
    [0.4, -0.04],
    [0.16, 0.0],
  ];
  const hind: Array<[number, number]> = [
    [0.07, -0.02],
    [0.28, -0.08],
    [0.52, -0.18],
    [0.74, -0.36],
    [0.7, -0.56],
    [0.46, -0.7],
    [0.24, -0.58],
    [0.14, -0.78],
    [0.06, -0.5],
    [0.05, -0.18],
  ];
  for (const side of [1, -1]) {
    fan(fore, [0.42, 0.28], 0, side);
    fan(hind, [0.32, -0.34], 0, side);
  }
  const oval = (cx: number, cy: number, rx: number, ry: number, kind: number) => {
    const steps = 14;
    for (let i = 0; i < steps; i += 1) {
      const a0 = (i / steps) * Math.PI * 2;
      const a1 = ((i + 1) / steps) * Math.PI * 2;
      push(cx, cy, kind);
      push(cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry, kind);
      push(cx + Math.cos(a1) * rx, cy + Math.sin(a1) * ry, kind);
    }
  };
  oval(0, 0.22, 0.07, 0.075, 1);
  oval(0, 0.06, 0.075, 0.13, 1);
  oval(0, -0.28, 0.055, 0.26, 1);
  const limb = (a: [number, number], b: [number, number], width: number, kind: number) => {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    const nx = (-dy / len) * width;
    const ny = (dx / len) * width;
    push(a[0] + nx, a[1] + ny, kind);
    push(a[0] - nx, a[1] - ny, kind);
    push(b[0] - nx, b[1] - ny, kind);
    push(a[0] + nx, a[1] + ny, kind);
    push(b[0] - nx, b[1] - ny, kind);
    push(b[0] + nx, b[1] + ny, kind);
  };
  for (const side of [1, -1]) {
    limb([0.02 * side, 0.27], [0.16 * side, 0.52], 0.02, 2);
    limb([0.16 * side, 0.52], [0.28 * side, 0.7], 0.018, 2);
    oval(0.3 * side, 0.73, 0.04, 0.04, 2);
  }
  return { pos: new Float32Array(pos), part: new Float32Array(part) };
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function center(node: Element | null, fallback: [number, number]): [number, number] {
  if (!node) return fallback;
  const rect = node.getBoundingClientRect();
  if (rect.width < 2 && rect.height < 2) return fallback;
  return [rect.left + rect.width / 2 + window.scrollX, rect.top + rect.height / 2 + window.scrollY];
}

function curve(points: Array<[number, number]>, u: number): [number, number] {
  const n = points.length - 1;
  const x = Math.min(n - 0.0001, Math.max(0, u * n));
  const i = Math.floor(x);
  const t = x - i;
  const p0 = points[Math.max(0, i - 1)];
  const p1 = points[i];
  const p2 = points[Math.min(n, i + 1)];
  const p3 = points[Math.min(n, i + 2)];
  const t2 = t * t;
  const t3 = t2 * t;
  const axis = (a: number, b: number, c: number, d: number) =>
    0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
  return [axis(p0[0], p1[0], p2[0], p3[0]), axis(p0[1], p1[1], p2[1], p3[1])];
}

export function Butterflies() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();
  const home = pathname === "/";

  useEffect(() => {
    const node = canvas.current;
    if (!home || !node || prefersReducedMotion()) return;

    const gl = node.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true });
    const ext = gl?.getExtension("ANGLE_instanced_arrays");
    if (!gl || !ext || gl.isContextLost()) return;

    const vert = compile(gl, gl.VERTEX_SHADER, VERT_SRC);
    const frag = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vert || !frag) return;
    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const built = butterflyMesh();
    const mesh = built.pos;
    const geo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, geo);
    gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.STATIC_DRAW);
    const posLoc = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
    ext.vertexAttribDivisorANGLE(posLoc, 0);

    const partBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, partBuf);
    gl.bufferData(gl.ARRAY_BUFFER, built.part, gl.STATIC_DRAW);
    const partLoc = gl.getAttribLocation(program, "aPart");
    gl.enableVertexAttribArray(partLoc);
    gl.vertexAttribPointer(partLoc, 1, gl.FLOAT, false, 0, 0);
    ext.vertexAttribDivisorANGLE(partLoc, 0);

    const instances = new Float32Array(COUNT * 4);
    const scales = new Float32Array(SCALES);
    const inst = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, inst);
    gl.bufferData(gl.ARRAY_BUFFER, instances, gl.DYNAMIC_DRAW);
    const instLoc = gl.getAttribLocation(program, "aInst");
    gl.enableVertexAttribArray(instLoc);
    gl.vertexAttribPointer(instLoc, 4, gl.FLOAT, false, 0, 0);
    ext.vertexAttribDivisorANGLE(instLoc, 1);

    const scaleBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, scaleBuf);
    gl.bufferData(gl.ARRAY_BUFFER, scales, gl.STATIC_DRAW);
    const scaleLoc = gl.getAttribLocation(program, "aScale");
    gl.enableVertexAttribArray(scaleLoc);
    gl.vertexAttribPointer(scaleLoc, 1, gl.FLOAT, false, 0, 0);
    ext.vertexAttribDivisorANGLE(scaleLoc, 1);

    const timeLoc = gl.getUniformLocation(program, "uTime");
    const resLoc = gl.getUniformLocation(program, "uRes");
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const mouse = { x: -9999, y: -9999 };
    const onMove = (event: PointerEvent) => {
      mouse.x = event.clientX;
      mouse.y = event.clientY;
    };
    window.addEventListener("pointermove", onMove);

    let dead = false;
    let raf = 0;
    const started = performance.now();
    const count = mesh.length / 2;

    const draw = (now: number) => {
      if (dead) return;
      raf = requestAnimationFrame(draw);
      if (document.hidden || !gl || document.querySelector("[aria-modal='true']")) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.round(window.innerWidth * dpr);
      const height = Math.round(window.innerHeight * dpr);
      if (node.width !== width || node.height !== height) {
        node.width = width;
        node.height = height;
      }
      gl.viewport(0, 0, width, height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      const scroll = window.scrollY;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, scroll / max));
      const hero = center(document.querySelector(".frame-media.grain"), [window.innerWidth * 0.7, 420]);
      const process = center(document.getElementById("process"), [window.innerWidth * 0.3, 1100]);
      const work = center(document.getElementById("work"), [window.innerWidth * 0.62, 1800]);
      const bookNode = document.querySelector("#book button");
      const book = center(bookNode, [window.innerWidth * 0.72, document.documentElement.scrollHeight - 240]);
      const points: Array<[number, number]> = [hero, process, work, book];
      const time = (now - started) / 1000;

      for (let i = 0; i < COUNT; i += 1) {
        const along = Math.min(1, Math.max(0, progress * 0.78 + Math.sin(time * 0.22) * 0.03));
        const here = curve(points, along);
        const ahead = curve(points, Math.min(1, along + 0.015));
        let x = here[0] - window.scrollX;
        let y = here[1] - window.scrollY;
        const dx = mouse.x - x;
        const dy = mouse.y - y;
        const dist = Math.hypot(dx, dy);
        if (dist < 160 && dist > 1) {
          const push = ((160 - dist) / 160) * 36;
          x -= (dx / dist) * push;
          y -= (dy / dist) * push;
        }
        const settle = Math.min(1, Math.max(0, (along - 0.86) / 0.14));
        const landX = book[0] - window.scrollX + Math.cos(PHASES[i]) * 34;
        const landY = book[1] - window.scrollY - 42 + Math.sin(PHASES[i]) * 14;
        x += (landX - x) * settle;
        y += (landY - y) * settle;
        const heading = Math.atan2(ahead[1] - here[1], ahead[0] - here[0]);
        instances[i * 4] = x;
        instances[i * 4 + 1] = y;
        instances[i * 4 + 2] = PHASES[i];
        instances[i * 4 + 3] = heading;
      }

      gl.bindBuffer(gl.ARRAY_BUFFER, inst);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, instances);
      gl.uniform1f(timeLoc, time);
      gl.uniform2f(resLoc, window.innerWidth, window.innerHeight);
      ext.drawArraysInstancedANGLE(gl.TRIANGLES, 0, count, COUNT);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, [home]);

  if (!home) return null;

  return (
    <canvas
      ref={canvas}
      className="butterflies pointer-events-none fixed inset-0 z-30 h-full w-full"
      aria-hidden
    />
  );
}
