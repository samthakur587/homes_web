"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/utils";

const VERT = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG = `
precision mediump float;
uniform float uTime;
uniform vec2 uRes;
void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float travel = fract(uTime * 0.045);
  float band = uv.x * 0.72 + uv.y * 0.28;
  float d = abs(band - travel);
  d = min(d, 1.0 - d);
  float sheen = 1.0 - smoothstep(0.0, 0.09, d);
  float weave = 0.72 + 0.28 * sin(uv.y * 38.0 + uTime * 0.35);
  sheen *= weave;
  float thread = 1.0 - smoothstep(0.0, 0.012, d);
  vec3 bone = vec3(1.0, 0.976, 0.94);
  vec3 cocoa = vec3(0.353, 0.227, 0.180);
  vec3 col = mix(bone, cocoa, thread);
  float alpha = sheen * 0.62;
  gl_FragColor = vec4(col * alpha, alpha);
}
`;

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

export function FabricShader() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const node = canvas.current;
    if (!node || prefersReducedMotion()) return;

    const frame = node.parentElement;
    const photo = frame?.querySelector("img");
    let started = false;
    let dead = false;
    let raf = 0;
    let visible = true;
    let gl: WebGLRenderingContext | null = null;

    const begin = () => {
      if (started || dead || !node) return;
      started = true;
      gl = node.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
      if (!gl || gl.isContextLost()) return;
      const vert = compile(gl, gl.VERTEX_SHADER, VERT);
      const frag = compile(gl, gl.FRAGMENT_SHADER, FRAG);
      if (!vert || !frag) return;
      const program = gl.createProgram();
      if (!program) return;
      gl.attachShader(program, vert);
      gl.attachShader(program, frag);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
      gl.useProgram(program);

      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(program, "aPos");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const timeLoc = gl.getUniformLocation(program, "uTime");
      const resLoc = gl.getUniformLocation(program, "uRes");
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      const resize = () => {
        if (!gl || !node) return;
        const width = node.clientWidth;
        const height = node.clientHeight;
        if (width < 2 || height < 2) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        const w = Math.round(width * dpr);
        const h = Math.round(height * dpr);
        if (node.width !== w || node.height !== h) {
          node.width = w;
          node.height = h;
        }
        gl.viewport(0, 0, w, h);
      };

      const startedAt = performance.now();
      const draw = (now: number) => {
        if (dead) return;
        raf = requestAnimationFrame(draw);
        if (!visible || document.hidden || !gl) return;
        resize();
        gl.uniform1f(timeLoc, (now - startedAt) / 1000);
        gl.uniform2f(resLoc, node.width, node.height);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
      raf = requestAnimationFrame(draw);
    };

    if (!photo || photo.complete) begin();
    else photo.addEventListener("load", begin, { once: true });

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    observer.observe(node);

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      photo?.removeEventListener("load", begin);
      observer.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvas}
      className="silk pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden
    />
  );
}
