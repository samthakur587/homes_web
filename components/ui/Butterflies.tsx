"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { createWingTextures } from "@/lib/animations/butterfly-wings";
import { onVelocity } from "@/lib/animations/lenis";
import { prefersReducedMotion } from "@/lib/utils";

const WING_VERT = /* glsl */ `
  uniform float uFlapAngle;
  uniform float uFlapVelocity;
  uniform float uSide;
  uniform float uWingWidth;
  uniform float uTime;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying float vSpan;

  void main() {
    vUv = uv;

    float span = clamp(abs(position.x) / max(uWingWidth, 0.001), 0.0, 1.0);
    float trail = 1.0 - uv.y;
    vSpan = span;

    float lag = -uFlapVelocity * (0.16 * span * span + 0.06 * trail * span);
    float gentleCamber = sin(span * 3.14159) * 0.055;
    float flutterMicro = sin(uTime * 11.0 - span * 4.0) * 0.012 * span * abs(uFlapVelocity);
    float angle = uFlapAngle + lag + flutterMicro;

    float radius = abs(position.x);
    float c = cos(angle);
    float s = sin(angle);

    vec3 bentPos = vec3(
      uSide * radius * c,
      position.y,
      position.z + radius * s + gentleCamber * (1.0 - 0.35 * abs(sin(angle)))
    );

    vec3 localNormal = normalize(vec3(-uSide * s, 0.0, c));

    vec4 worldPos = modelMatrix * vec4(bentPos, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * localNormal);

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const WING_FRAG = /* glsl */ `
  uniform sampler2D uColorMap;
  uniform sampler2D uDetailMap;
  uniform vec3 uKeyLightDir;
  uniform vec3 uWarmGlow;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying float vSpan;

  void main() {
    vec4 detail = texture(uDetailMap, vUv);
    float alpha = smoothstep(0.08, 0.42, detail.r);
    if (alpha < 0.02) discard;

    vec3 albedo = texture(uColorMap, vUv).rgb;
    float veinHeight = detail.g;
    float translucency = detail.b;

    vec3 N = normalize(gl_FrontFacing ? vWorldNormal : -vWorldNormal);
    float dHx = dFdx(veinHeight);
    float dHy = dFdy(veinHeight);
    N = normalize(N + vec3(-dHx * 1.4, -dHy * 1.4, 0.0));

    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uKeyLightDir);
    vec3 H = normalize(L + V);

    float ndl = max(dot(N, L), 0.0);
    float diffuse = 0.48 + 0.58 * ndl;

    float spec = pow(max(dot(N, H), 0.0), 22.0) * (0.28 + 0.35 * veinHeight);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.8);

    float backLight = pow(clamp(dot(-L, V) * 0.5 + 0.5, 0.0, 1.0), 1.6);
    float sss = translucency * (0.22 + 0.35 * backLight) * (0.35 + 0.65 * vSpan);

    vec3 color = albedo * diffuse;
    color += albedo * uWarmGlow * sss;
    color += uWarmGlow * (spec * 0.28 + fresnel * 0.16);

    color *= mix(0.84, 1.0, smoothstep(0.0, 0.18, vSpan));

    gl_FragColor = vec4(color, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

// Outer-corner zig-zag diagonal flight cycle:
// Top-Left -> Bottom-Right -> Bottom-Left -> Top-Right -> Bottom-Left -> Bottom-Right
const ZIGZAG_CORNERS: [number, number, number][] = [
  [0.07, 0.16, 0.72], // Top-left corner
  [0.92, 0.82, 0.32], // Bottom-right corner
  [0.07, 0.80, 0.78], // Bottom-left corner
  [0.92, 0.18, 0.36], // Top-right corner
  [0.08, 0.76, 0.72], // Lower-left corner
  [0.92, 0.82, 0.30], // Bottom-right corner
];

export function Butterflies() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();
  const enabled = !pathname?.startsWith("/studio");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!enabled || !canvas || prefersReducedMotion()) return;

    let cancelled = false;
    let cleanup: (() => void) | undefined;

    (async () => {
      const THREE = await import("three");
      if (cancelled || !canvas) return;

      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        });
      } catch {
        return;
      }

      if (cancelled) {
        renderer.dispose();
        return;
      }

      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

      const scene = new THREE.Scene();
      const fov = 36;
      const cameraZ = 10;
      const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 40);
      camera.position.set(0, 0, cameraZ);

      const hemiLight = new THREE.HemisphereLight(0xf7f3ea, 0x3f281f, 1.35);
      const dirLight = new THREE.DirectionalLight(0xfffaf0, 1.8);
      dirLight.position.set(-4, 6, 8);
      scene.add(hemiLight, dirLight);

      const { colorMap, detailMap } = createWingTextures(
        THREE,
        renderer.capabilities.getMaxAnisotropy(),
      );

      // 3D Butterfly Rig (head +Y, tail -Y, dorsal +Z, wings ±X)
      const butterflyRoot = new THREE.Group();
      scene.add(butterflyRoot);

      const bodyProfile = [
        new THREE.Vector2(0.0, -0.58),
        new THREE.Vector2(0.032, -0.46),
        new THREE.Vector2(0.048, -0.24),
        new THREE.Vector2(0.038, -0.06),
        new THREE.Vector2(0.068, 0.08),
        new THREE.Vector2(0.072, 0.22),
        new THREE.Vector2(0.048, 0.34),
        new THREE.Vector2(0.056, 0.42),
        new THREE.Vector2(0.0, 0.48),
      ];
      const bodyGeo = new THREE.LatheGeometry(bodyProfile, 16);
      const bodyMat = new THREE.MeshStandardMaterial({
        color: 0x261914,
        roughness: 0.72,
        metalness: 0.08,
      });
      butterflyRoot.add(new THREE.Mesh(bodyGeo, bodyMat));

      const antennaGeos: InstanceType<typeof THREE.BufferGeometry>[] = [];
      for (const side of [-1, 1]) {
        const antCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.025, 0.44, 0.02),
          new THREE.Vector3(side * 0.11, 0.68, 0.12),
          new THREE.Vector3(side * 0.24, 0.88, 0.18),
          new THREE.Vector3(side * 0.31, 0.94, 0.14),
        ]);
        const tubeGeo = new THREE.TubeGeometry(antCurve, 14, 0.0085, 6, false);
        antennaGeos.push(tubeGeo);
        butterflyRoot.add(new THREE.Mesh(tubeGeo, bodyMat));

        const tipGeo = new THREE.SphereGeometry(0.019, 8, 8);
        antennaGeos.push(tipGeo);
        const tip = new THREE.Mesh(tipGeo, bodyMat);
        tip.position.set(side * 0.31, 0.94, 0.14);
        butterflyRoot.add(tip);
      }

      const wingWidth = 1.08;
      const wingHeight = 1.56;

      const rightWingGeo = new THREE.PlaneGeometry(wingWidth, wingHeight, 24, 28);
      rightWingGeo.translate(wingWidth * 0.5, -0.02, 0.02);

      const leftWingGeo = new THREE.PlaneGeometry(wingWidth, wingHeight, 24, 28);
      const leftUvs = leftWingGeo.attributes.uv;
      for (let i = 0; i < leftUvs.count; i += 1) {
        leftUvs.setX(i, 1 - leftUvs.getX(i));
      }
      leftUvs.needsUpdate = true;
      leftWingGeo.translate(-wingWidth * 0.5, -0.02, 0.02);

      const createWingMaterial = (side: number) =>
        new THREE.ShaderMaterial({
          uniforms: {
            uColorMap: { value: colorMap },
            uDetailMap: { value: detailMap },
            uFlapAngle: { value: 0.35 },
            uFlapVelocity: { value: 0 },
            uSide: { value: side },
            uWingWidth: { value: wingWidth },
            uTime: { value: 0 },
            uKeyLightDir: { value: new THREE.Vector3(-0.45, 0.55, 0.82).normalize() },
            uWarmGlow: { value: new THREE.Color(0xf7f3ea) },
          },
          vertexShader: WING_VERT,
          fragmentShader: WING_FRAG,
          side: THREE.DoubleSide,
          transparent: true,
          depthWrite: false,
        });

      const rightWingMat = createWingMaterial(1);
      const leftWingMat = createWingMaterial(-1);
      const rightWingMesh = new THREE.Mesh(rightWingGeo, rightWingMat);
      const leftWingMesh = new THREE.Mesh(leftWingGeo, leftWingMat);
      rightWingMesh.frustumCulled = false;
      leftWingMesh.frustumCulled = false;
      butterflyRoot.add(rightWingMesh, leftWingMesh);

      let viewWidth = window.innerWidth;
      let viewHeight = window.innerHeight;
      let worldHeightAtZero = 2 * Math.tan(THREE.MathUtils.degToRad(fov * 0.5)) * cameraZ;
      let worldWidthAtZero = worldHeightAtZero * (viewWidth / Math.max(viewHeight, 1));

      const normalizedToWorld = (
        nx: number,
        ny: number,
        z: number,
        out: InstanceType<typeof THREE.Vector3>,
      ) => {
        const depthScale = (cameraZ - z) / cameraZ;
        const w = worldWidthAtZero * depthScale;
        const h = worldHeightAtZero * depthScale;
        const ndcX = nx * 2 - 1;
        const ndcY = 1 - ny * 2;
        return out.set(ndcX * (w * 0.5), ndcY * (h * 0.5), z);
      };

      const worldToScreen = (p: InstanceType<typeof THREE.Vector3>) => {
        const depthScale = (cameraZ - p.z) / cameraZ;
        const w = worldWidthAtZero * depthScale;
        const h = worldHeightAtZero * depthScale;
        const nx = p.x / Math.max(w, 0.001) + 0.5;
        const ny = 0.5 - p.y / Math.max(h, 0.001);
        return { x: nx * viewWidth, y: ny * viewHeight };
      };

      const screenToWorld = (
        clientX: number,
        clientY: number,
        z: number,
        out: InstanceType<typeof THREE.Vector3>,
      ) =>
        normalizedToWorld(
          clientX / Math.max(viewWidth, 1),
          clientY / Math.max(viewHeight, 1),
          z,
          out,
        );

      // Build full-page corner-to-corner zig-zag flight curve
      let flightCurve = new THREE.CatmullRomCurve3(
        [new THREE.Vector3(-2, 2, 0.6), new THREE.Vector3(2, -2, 0.3)],
        false,
        "centripetal",
        0.5,
      );

      // Cached media & rack elements that the butterfly must NEVER sit on top of
      let protectedEls: Element[] = [];
      const refreshProtectedEls = () => {
        protectedEls = Array.from(
          document.querySelectorAll("[data-avoid-butterfly], .frame-media"),
        ).filter((el) => !el.closest("[data-hero]"));
      };

      const rebuildFlightCurve = () => {
        const vh = Math.max(window.innerHeight, 500);
        const scrollRange = Math.max(1, document.documentElement.scrollHeight - vh);
        const sweepCount = Math.max(3, Math.min(22, Math.round(scrollRange / (vh * 0.85)) + 1));
        const pts: InstanceType<typeof THREE.Vector3>[] = [];
        const isNarrow = viewWidth < 640;

        for (let i = 0; i < sweepCount; i += 1) {
          const [baseX, baseY, baseZ] = ZIGZAG_CORNERS[i % ZIGZAG_CORNERS.length];
          const nx = isNarrow ? (baseX < 0.5 ? 0.11 : 0.89) : baseX;
          const pt = new THREE.Vector3();
          normalizedToWorld(nx, baseY, baseZ, pt);
          pts.push(pt);
        }

        flightCurve = new THREE.CatmullRomCurve3(pts, false, "centripetal", 0.5);
        refreshProtectedEls();
      };

      const syncSize = () => {
        viewWidth = window.innerWidth;
        viewHeight = window.innerHeight;
        const aspect = viewWidth / Math.max(viewHeight, 1);
        camera.aspect = aspect;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.setSize(viewWidth, viewHeight, false);
        worldHeightAtZero = 2 * Math.tan(THREE.MathUtils.degToRad(fov * 0.5)) * cameraZ;
        worldWidthAtZero = worldHeightAtZero * aspect;

        // Delicate, refined silk-butterfly proportion
        const baseScale = viewWidth < 640 ? 0.34 : viewWidth < 1024 ? 0.40 : 0.45;
        butterflyRoot.scale.setScalar(baseScale);
        rebuildFlightCurve();
      };

      syncSize();

      try {
        await renderer.compileAsync(scene, camera);
      } catch {
        // Ignore if async compile unsupported
      }

      if (cancelled) {
        bodyGeo.dispose();
        bodyMat.dispose();
        antennaGeos.forEach((g) => g.dispose());
        rightWingGeo.dispose();
        leftWingGeo.dispose();
        rightWingMat.dispose();
        leftWingMat.dispose();
        colorMap.dispose();
        detailMap.dispose();
        renderer.dispose();
        return;
      }

      // Reusable scratch vectors (zero per-frame allocations)
      const posCurr = new THREE.Vector3();
      const posAhead = new THREE.Vector3();
      const posBehind = new THREE.Vector3();
      const heroCurr = new THREE.Vector3();
      const heroAhead = new THREE.Vector3();
      const heroBehind = new THREE.Vector3();
      const avoidedPos = new THREE.Vector3();
      const tangent = new THREE.Vector3();
      const tangentPrev = new THREE.Vector3();
      const turnVec = new THREE.Vector3();
      const upVec = new THREE.Vector3();
      const rightVec = new THREE.Vector3();
      const forwardVec = new THREE.Vector3();
      const camForward = new THREE.Vector3(0, 0, 1);
      const basisMat = new THREE.Matrix4();
      const flightQuat = new THREE.Quaternion();
      const smoothPos = new THREE.Vector3();
      const pointerScreen = { x: -9999, y: -9999 };
      const pointerWorld = new THREE.Vector3();
      const fleeOffset = new THREE.Vector3();
      const toButterfly = new THREE.Vector3();

      let scrollVelocity = 0;
      let flapPhase = 0;
      let prevFlapAngle = 0.35;
      let smoothedProgress = 0;
      let travelSign = 1;
      let introBlend = 0;
      let initializedPos = false;

      const offVelocity = onVelocity((v) => {
        scrollVelocity = Math.max(-45, Math.min(45, v));
      });

      const onPointerMove = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        pointerScreen.x = event.clientX;
        pointerScreen.y = event.clientY;
      };
      const onPointerLeave = () => {
        pointerScreen.x = -9999;
        pointerScreen.y = -9999;
      };
      const onResize = () => syncSize();

      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerleave", onPointerLeave);
      window.addEventListener("resize", onResize, { passive: true });

      const bodyObserver = new ResizeObserver(() => rebuildFlightCurve());
      bodyObserver.observe(document.body);

      const timer = new THREE.Timer();
      timer.connect(document);

      const renderFrame = () => {
        if (document.hidden) return;

        // Hide cleanly while any modal/lightbox/inspect sheet is open
        const modalOpen = Boolean(document.querySelector("[aria-modal='true']"));
        if (modalOpen) {
          canvas.style.opacity = "0";
          return;
        }

        timer.update();
        const delta = Math.min(timer.getDelta(), 0.05);
        const elapsed = timer.getElapsed();

        introBlend = THREE.MathUtils.damp(introBlend, 1, 2.3, delta);

        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const rawProgress = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1);
        const prevSmoothed = smoothedProgress;
        smoothedProgress = THREE.MathUtils.damp(smoothedProgress, rawProgress, 4.8, delta);

        const progressDelta = smoothedProgress - prevSmoothed;
        if (Math.abs(progressDelta) > 0.00012) {
          travelSign = progressDelta >= 0 ? 1 : -1;
        }

        // Sample full-page diagonal zig-zag curve (used once scrolling below Hero)
        const u = THREE.MathUtils.clamp(smoothedProgress, 0.002, 0.998);
        flightCurve.getPointAt(u, posCurr);
        flightCurve.getPointAt(Math.min(1, u + 0.018), posAhead);
        flightCurve.getPointAt(Math.max(0, u - 0.018), posBehind);

        // On the first page (Hero), let the butterfly roam freely everywhere across the viewport.
        const sampleHeroRoam = (tSec: number, out: InstanceType<typeof THREE.Vector3>) => {
          const rx = 0.5 + 0.37 * Math.sin(tSec * 0.48 + 0.4) + 0.08 * Math.cos(tSec * 1.05);
          const ry = 0.54 + 0.31 * Math.sin(tSec * 0.68 + 1.1) + 0.07 * Math.cos(tSec * 1.24);
          const rz = 0.55 + 0.35 * Math.sin(tSec * 0.52);
          return normalizedToWorld(
            THREE.MathUtils.clamp(rx, 0.09, 0.91),
            THREE.MathUtils.clamp(ry, 0.16, 0.86),
            rz,
            out,
          );
        };

        const heroRoamBlend =
          pathname === "/"
            ? 1 - THREE.MathUtils.smoothstep(window.scrollY, viewHeight * 0.15, viewHeight * 0.75)
            : 0;

        if (heroRoamBlend > 0.001) {
          sampleHeroRoam(elapsed, heroCurr);
          sampleHeroRoam(elapsed + 0.14, heroAhead);
          sampleHeroRoam(elapsed - 0.14, heroBehind);

          posCurr.lerp(heroCurr, heroRoamBlend);
          posAhead.lerp(heroAhead, heroRoamBlend);
          posBehind.lerp(heroBehind, heroRoamBlend);
        }

        // Gentle organic floating motion
        const hoverScale = 1 - heroRoamBlend * 0.5;
        const hoverX = Math.sin(elapsed * 1.45) * 0.14 * hoverScale;
        const hoverY = Math.cos(elapsed * 2.1) * 0.1 * hoverScale;
        const hoverZ = Math.sin(elapsed * 0.95) * 0.12;

        const introOffset = 1 - introBlend;
        posCurr.x += hoverX - introOffset * 2.2;
        posCurr.y += hoverY + introOffset * 1.6;
        posCurr.z += hoverZ + introOffset * 1.0;

        // Smart Photo & Wardrobe-Rack Avoidance:
        // Never allow the butterfly (including its full wingspan) to overlap any garment photo,
        // the hanging rack, or the map. Route cleanly into the open Bone whitespace outside them.
        const screenPt = worldToScreen(posCurr);
        let targetX = screenPt.x;
        let targetY = screenPt.y;
        const wingPadX = viewWidth < 640 ? 58 : 78;
        const wingPadY = viewWidth < 640 ? 54 : 74;
        const safeEdgeX = Math.max(54, viewWidth * 0.055);
        const safeEdgeY = 92;

        // Run 2 passes in case escaping one photo approaches a neighboring frame
        for (let pass = 0; pass < 2; pass += 1) {
          for (let i = 0; i < protectedEls.length; i += 1) {
            const el = protectedEls[i];
            const rect = el.getBoundingClientRect();
            if (rect.bottom < -20 || rect.top > viewHeight + 20 || rect.width < 36 || rect.height < 36) {
              continue;
            }
            if (
              targetX > rect.left - wingPadX &&
              targetX < rect.right + wingPadX &&
              targetY > rect.top - wingPadY &&
              targetY < rect.bottom + wingPadY
            ) {
              const candidates: [number, number, number][] = [];
              if (rect.left - wingPadX >= safeEdgeX) {
                candidates.push([rect.left - wingPadX, targetY, Math.abs(targetX - (rect.left - wingPadX))]);
              }
              if (rect.right + wingPadX <= viewWidth - safeEdgeX) {
                candidates.push([rect.right + wingPadX, targetY, Math.abs((rect.right + wingPadX) - targetX)]);
              }
              if (rect.top - wingPadY >= safeEdgeY) {
                candidates.push([targetX, rect.top - wingPadY, Math.abs(targetY - (rect.top - wingPadY))]);
              }
              if (rect.bottom + wingPadY <= viewHeight - 62) {
                candidates.push([targetX, rect.bottom + wingPadY, Math.abs((rect.bottom + wingPadY) - targetY)]);
              }

              if (candidates.length > 0) {
                candidates.sort((a, b) => a[2] - b[2]);
                targetX = candidates[0][0];
                targetY = candidates[0][1];
              } else {
                // Wide element (like full-width rack): glide cleanly into the open upper corner margin
                targetX = targetX < viewWidth * 0.5 ? safeEdgeX : viewWidth - safeEdgeX;
                targetY = safeEdgeY;
              }
            }
          }
        }

        targetX = THREE.MathUtils.clamp(targetX, safeEdgeX, viewWidth - safeEdgeX);
        targetY = THREE.MathUtils.clamp(targetY, safeEdgeY, viewHeight - 62);
        screenToWorld(targetX, targetY, posCurr.z, avoidedPos);
        posCurr.copy(avoidedPos);

        // Playful pointer avoidance
        if (pointerScreen.x > -5000) {
          screenToWorld(pointerScreen.x, pointerScreen.y, posCurr.z, pointerWorld);
          toButterfly.subVectors(posCurr, pointerWorld);
          const dist = toButterfly.length();
          if (dist < 1.8 && dist > 0.001) {
            const proximity = (1.8 - dist) / 1.8;
            toButterfly.normalize().multiplyScalar(proximity * 0.55);
            fleeOffset.lerp(toButterfly, Math.min(1, delta * 8));
          } else {
            fleeOffset.multiplyScalar(Math.exp(-delta * 4));
          }
        } else {
          fleeOffset.multiplyScalar(Math.exp(-delta * 4));
        }

        posCurr.add(fleeOffset);

        if (!initializedPos) {
          smoothPos.copy(posCurr);
          initializedPos = true;
        } else {
          smoothPos.x = THREE.MathUtils.damp(smoothPos.x, posCurr.x, 8.2, delta);
          smoothPos.y = THREE.MathUtils.damp(smoothPos.y, posCurr.y, 8.2, delta);
          smoothPos.z = THREE.MathUtils.damp(smoothPos.z, posCurr.z, 8.2, delta);
        }
        butterflyRoot.position.copy(smoothPos);

        // Hard visual guard: if the damped flight path transiently crosses over any garment
        // photo or the hanging rack, softly veil the canvas until it clears into Bone whitespace.
        const actualScreen = worldToScreen(smoothPos);
        let touchingMedia = false;
        const guardPad = 24;
        for (let i = 0; i < protectedEls.length; i += 1) {
          const r = protectedEls[i].getBoundingClientRect();
          if (r.bottom < 0 || r.top > viewHeight || r.width < 36 || r.height < 36) continue;
          if (
            actualScreen.x > r.left - guardPad &&
            actualScreen.x < r.right + guardPad &&
            actualScreen.y > r.top - guardPad &&
            actualScreen.y < r.bottom + guardPad
          ) {
            touchingMedia = true;
            break;
          }
        }
        canvas.style.opacity = touchingMedia ? "0" : "1";

        // Natural banking orientation along active travel direction
        const useForward = heroRoamBlend > 0.35 || travelSign >= 0;
        if (useForward) {
          tangent.subVectors(posAhead, posCurr);
          tangentPrev.subVectors(posCurr, posBehind);
        } else {
          tangent.subVectors(posBehind, posCurr);
          tangentPrev.subVectors(posCurr, posAhead);
        }

        if (tangent.lengthSq() < 0.0001) {
          tangent.set(0.65, -0.75, 0.05).normalize();
        } else {
          tangent.normalize();
        }
        if (tangentPrev.lengthSq() > 0.0001) {
          tangentPrev.normalize();
          turnVec.subVectors(tangent, tangentPrev);
        } else {
          turnVec.set(0, 0, 0);
        }

        forwardVec.copy(tangent);
        const bankRoll = THREE.MathUtils.clamp(turnVec.x * 2.2, -0.72, 0.72);
        upVec.copy(camForward);
        if (Math.abs(upVec.dot(forwardVec)) > 0.96) {
          upVec.set(0, 1, 0);
        }
        rightVec.crossVectors(forwardVec, upVec).normalize();
        upVec.crossVectors(rightVec, forwardVec).normalize();

        const cosR = Math.cos(bankRoll);
        const sinR = Math.sin(bankRoll);
        const rx = rightVec.x * cosR + upVec.x * sinR;
        const ry = rightVec.y * cosR + upVec.y * sinR;
        const rz = rightVec.z * cosR + upVec.z * sinR;
        const ux = -rightVec.x * sinR + upVec.x * cosR;
        const uy = -rightVec.y * sinR + upVec.y * cosR;
        const uz = -rightVec.z * sinR + upVec.z * cosR;
        rightVec.set(rx, ry, rz).normalize();
        upVec.set(ux, uy, uz).normalize();

        basisMat.makeBasis(rightVec, forwardVec, upVec);
        flightQuat.setFromRotationMatrix(basisMat);
        butterflyRoot.quaternion.slerp(flightQuat, Math.min(1, delta * 6.5));

        const absScroll = Math.abs(scrollVelocity) + Math.abs(progressDelta) * 650;
        scrollVelocity = THREE.MathUtils.damp(scrollVelocity, 0, 4.5, delta);

        const activeFreq = 5.4 + Math.min(absScroll * 0.16, 5.2);
        flapPhase += delta * activeFreq;

        const rawWave = Math.sin(flapPhase) + 0.18 * Math.sin(flapPhase * 2.0 - 0.6);
        const flapAngle = 0.24 + rawWave * 0.72;
        const flapVel = THREE.MathUtils.clamp((flapAngle - prevFlapAngle) / Math.max(delta, 0.008), -12, 12);
        prevFlapAngle = flapAngle;

        rightWingMat.uniforms.uFlapAngle.value = flapAngle;
        rightWingMat.uniforms.uFlapVelocity.value = flapVel;
        rightWingMat.uniforms.uTime.value = elapsed;

        leftWingMat.uniforms.uFlapAngle.value = flapAngle;
        leftWingMat.uniforms.uFlapVelocity.value = flapVel;
        leftWingMat.uniforms.uTime.value = elapsed;

        renderer.render(scene, camera);
      };

      renderer.setAnimationLoop(renderFrame);

      cleanup = () => {
        renderer.setAnimationLoop(null);
        offVelocity();
        bodyObserver.disconnect();
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerleave", onPointerLeave);
        window.removeEventListener("resize", onResize);
        timer.disconnect();
        bodyGeo.dispose();
        bodyMat.dispose();
        antennaGeos.forEach((g) => g.dispose());
        rightWingGeo.dispose();
        leftWingGeo.dispose();
        rightWingMat.dispose();
        leftWingMat.dispose();
        colorMap.dispose();
        detailMap.dispose();
        renderer.dispose();
      };
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [enabled, pathname]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      className="butterflies pointer-events-none fixed inset-0 z-30 h-full w-full transition-opacity duration-300"
      aria-hidden
    />
  );
}
