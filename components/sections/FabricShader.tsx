"use client";

import { useEffect, useRef, useState } from "react";
import { onVelocity } from "@/lib/animations/lenis";
import { prefersReducedMotion } from "@/lib/utils";

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uScrollImpulse;
  uniform vec2 uPointer;
  uniform vec2 uPointerVel;
  uniform float uPointerStrength;
  uniform vec2 uPlaneSize;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vNormalDir;
  varying float vElevation;
  varying float vCrest;
  varying float vWake;

  // Smooth 2D value noise for organic handloom silk billowing
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float clothHeight(
    vec2 p,
    vec2 uvCoord,
    float t,
    float scrollWave,
    vec2 ptr,
    vec2 ptrVel,
    float ptrStr
  ) {
    // Domain-warped coordinates so silk folds bend fluidly like unfurling saree pleats
    vec2 warp = vec2(
      sin(p.y * 1.45 - t * 0.55) * 0.28 + cos(p.x * 1.15 + t * 0.42) * 0.18,
      cos(p.x * 1.35 - t * 0.48) * 0.26 + sin(p.y * 1.25 + t * 0.36) * 0.16
    );
    vec2 wp = p + warp;

    // Sweeping sculptural diagonal saree-pleat waves
    float diag1 = wp.x * 2.15 + wp.y * 1.35;
    float diag2 = wp.x * 1.65 - wp.y * 2.30;

    float wave1 = sin(diag1 * 1.85 - t * 0.95) * 0.105;
    float wave2 = sin(diag2 * 2.40 + t * 0.72 + sin(diag1 * 1.1 - t * 0.5) * 0.85) * 0.068;
    float wave3 = cos(wp.x * 4.1 + wp.y * 2.8 - t * 1.35) * 0.028;

    // Soft organic billow from layered value noise
    float n1 = (vnoise(wp * 1.35 + vec2(t * 0.22, -t * 0.18)) - 0.5) * 0.11;
    float n2 = (vnoise(wp * 2.90 - vec2(t * 0.34, t * 0.24)) - 0.5) * 0.045;

    // Scroll-driven vertical breeze sweeping down the cloth
    float wind = sin(p.y * 4.4 - t * 3.4 + p.x * 1.35) * scrollWave * 0.11;

    // Fluid directional pointer wake (pulls a silky wave trail along cursor motion)
    vec2 diff = uvCoord - ptr;
    diff.x *= uPlaneSize.x / max(uPlaneSize.y, 0.001);
    float dist = length(diff);

    float velMag = min(length(ptrVel), 1.5);
    vec2 dir = velMag > 0.001 ? ptrVel / velMag : vec2(1.0, 0.0);
    float directional = dot(diff, dir);

    // Sweeping wake crest + trailing silk ripples instead of a harsh pinhole dent
    float wakeEnvelope = exp(-dist * 3.6);
    float wakeWave = sin(dist * 18.0 - t * 6.2 - directional * 5.0) * exp(-dist * 2.9) * 0.055 * ptrStr;
    float silkLift = -wakeEnvelope * 0.045 * ptrStr + directional * wakeEnvelope * 0.14 * velMag * ptrStr;

    return wave1 + wave2 + wave3 + n1 + n2 + wind + wakeWave + silkLift;
  }

  void main() {
    vUv = uv;

    float h = clothHeight(
      position.xy,
      uv,
      uTime,
      uScrollImpulse,
      uPointer,
      uPointerVel,
      uPointerStrength
    );

    // Analytical finite-difference normals for sculpted 3D silk fold shading
    float eps = 0.016;
    vec2 epsUvX = vec2(eps / max(uPlaneSize.x, 0.001), 0.0);
    vec2 epsUvY = vec2(0.0, eps / max(uPlaneSize.y, 0.001));

    float hx = clothHeight(
      position.xy + vec2(eps, 0.0),
      uv + epsUvX,
      uTime,
      uScrollImpulse,
      uPointer,
      uPointerVel,
      uPointerStrength
    );
    float hy = clothHeight(
      position.xy + vec2(0.0, eps),
      uv + epsUvY,
      uTime,
      uScrollImpulse,
      uPointer,
      uPointerVel,
      uPointerStrength
    );

    vec3 tangentX = normalize(vec3(eps, 0.0, hx - h));
    vec3 tangentY = normalize(vec3(0.0, eps, hy - h));
    vec3 displacedNormal = normalize(cross(tangentX, tangentY));

    vec3 displaced = position;
    displaced.z += h;

    vec4 worldPosition = modelMatrix * vec4(displaced, 1.0);
    vWorldPos = worldPosition.xyz;
    vNormalDir = normalize(mat3(modelMatrix) * displacedNormal);
    vElevation = h;
    vCrest = smoothstep(-0.12, 0.14, h);

    vec2 ptrDiff = uv - uPointer;
    ptrDiff.x *= uPlaneSize.x / max(uPlaneSize.y, 0.001);
    vWake = exp(-length(ptrDiff) * 3.4) * uPointerStrength;

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uTime;
  uniform float uPlaneAspect;
  uniform float uImageAspect;
  uniform vec3 uBoneColor;
  uniform vec3 uCocoaColor;
  uniform vec3 uZariColor;
  uniform vec3 uSandColor;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vNormalDir;
  varying float vElevation;
  varying float vCrest;
  varying float vWake;

  vec2 coverUv(vec2 uvCoord, float planeAspect, float imageAspect) {
    vec2 outUv = uvCoord;
    if (planeAspect > imageAspect) {
      float scale = imageAspect / planeAspect;
      outUv.y = (outUv.y - 0.5) * scale + 0.5;
    } else {
      float scale = planeAspect / imageAspect;
      outUv.x = (outUv.x - 0.5) * scale + 0.5;
    }
    return outUv;
  }

  void main() {
    vec2 baseUv = coverUv(vUv, uPlaneAspect, uImageAspect);

    // Sculpted cloth distortion refracting the real silk texture over 3D wave slopes
    vec2 slope = vNormalDir.xy;
    vec2 clothUv = clamp(baseUv - slope * 0.055, vec2(0.002), vec2(0.998));

    // Real photographed cream silk base texture (linearized by Three.js)
    vec3 texColor = texture(uMap, clothUv).rgb;

    // Fine directional handloom warp & weft thread micro-relief
    vec2 loomCoord = (vUv - slope * 0.03) * vec2(uPlaneAspect * 340.0, 340.0);
    float warp = sin(loomCoord.x + sin(loomCoord.y * 0.08) * 2.0);
    float weft = sin(loomCoord.y - cos(loomCoord.x * 0.08) * 2.0);
    float weaveRelief = (warp * 0.55 + weft * 0.45);

    vec3 N = normalize(vNormalDir + vec3(warp * 0.015, weft * 0.015, 0.0));
    vec3 V = normalize(cameraPosition - vWorldPos);

    // Sweeping raking studio lights that glide slowly over the rolling silk waves
    vec3 L1 = normalize(vec3(-0.62 + sin(uTime * 0.42) * 0.24, 0.52 + cos(uTime * 0.31) * 0.16, 0.68));
    vec3 L2 = normalize(vec3(0.68, -0.35 + sin(uTime * 0.27) * 0.15, 0.64));
    vec3 H1 = normalize(L1 + V);
    vec3 H2 = normalize(L2 + V);

    float ndl1 = max(dot(N, L1), 0.0);
    float ndl2 = max(dot(N, L2), 0.0);

    // Anisotropic-style dual-lobe silk specular highlights
    float broadSheen = pow(max(dot(N, H1), 0.0), 9.0);
    float sharpSilk = pow(max(dot(N, H1), 0.0), 32.0);
    float rimSpec = pow(max(dot(N, H2), 0.0), 14.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.5);

    // Dhoop-Chhaon (two-tone Indian shot-silk) color shift across wave valleys & crests
    // Deep valleys pull warm cocoa-sandalwood; crests gleam luminous ivory silk & champagne zari
    float valleyMask = smoothstep(0.03, -0.15, vElevation);
    float midMask = smoothstep(-0.08, 0.08, vElevation);

    vec3 deepSilk = mix(texColor * 0.72, uCocoaColor * 1.15, 0.48);
    vec3 warmSilk = mix(texColor, uSandColor, 0.24);
    vec3 brightSilk = mix(texColor * 1.09, uBoneColor, 0.38);

    vec3 color = mix(warmSilk, deepSilk, valleyMask * 0.80);
    color = mix(color, brightSilk, vCrest * 0.50);

    // Sculpted 3D wave light & shadow contrast so every rolling wave stands out clearly
    float shade = 0.76 + ndl1 * 0.36 + ndl2 * 0.13 + midMask * 0.09;
    color *= shade;

    // Iridescent champagne-gold zari sheen catching the crests and pointer wake
    float zariSheen = (broadSheen * 0.28 + sharpSilk * 0.42 + rimSpec * 0.18 + fresnel * 0.24)
                    * (1.0 + vWake * 0.9);
    color += mix(uZariColor, uBoneColor, 0.40) * zariSheen;

    // Soft bright silk veil behind right-hand display headline so dark typography stays razor sharp
    float textZone = smoothstep(0.48, 0.78, vUv.x) * smoothstep(0.40, 0.74, vUv.y);
    color = mix(color, mix(color, uBoneColor, 0.30), textZone);

    // Subtle handloom silk weave micro-contrast
    color *= 1.0 + weaveRelief * 0.010;

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function FabricShader({
  src,
  imageWidth,
  imageHeight,
}: {
  src: string;
  imageWidth: number;
  imageHeight: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || prefersReducedMotion()) return;

    let cancelled = false;
    let cleanup: (() => void) | undefined;

    (async () => {
      const THREE = await import("three");
      if (cancelled || !container) return;

      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({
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
      renderer.toneMappingExposure = 1.04;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.domElement.className = "silk block h-full w-full";
      renderer.domElement.setAttribute("aria-hidden", "true");
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const fov = 32;
      const cameraZ = 2.6;
      const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 20);
      camera.position.set(0, 0, cameraZ);

      const textureLoader = new THREE.TextureLoader();
      let texture: InstanceType<typeof THREE.Texture>;
      try {
        texture = await textureLoader.loadAsync(src);
      } catch {
        renderer.dispose();
        renderer.domElement.remove();
        return;
      }

      if (cancelled) {
        texture.dispose();
        renderer.dispose();
        renderer.domElement.remove();
        return;
      }

      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
      texture.wrapS = THREE.ClampToEdgeWrapping;
      texture.wrapT = THREE.ClampToEdgeWrapping;
      texture.minFilter = THREE.LinearMipmapLinearFilter;
      texture.magFilter = THREE.LinearFilter;

      const planeHeight =
        2 * Math.tan(THREE.MathUtils.degToRad(fov * 0.5)) * cameraZ;
      const geometry = new THREE.PlaneGeometry(1, planeHeight, 112, 84);

      const imageAspect = imageWidth / Math.max(imageHeight, 1);
      const pointerTarget = new THREE.Vector2(0.36, 0.5);
      const pointerCurrent = new THREE.Vector2(0.36, 0.5);
      const pointerPrev = new THREE.Vector2(0.36, 0.5);
      const pointerVel = new THREE.Vector2(0, 0);
      const planeSize = new THREE.Vector2(planeHeight, planeHeight);

      const material = new THREE.ShaderMaterial({
        uniforms: {
          uMap: { value: texture },
          uTime: { value: 0 },
          uScrollImpulse: { value: 0 },
          uPointer: { value: pointerCurrent },
          uPointerVel: { value: pointerVel },
          uPointerStrength: { value: 0 },
          uPlaneAspect: { value: 1 },
          uImageAspect: { value: imageAspect },
          uPlaneSize: { value: planeSize },
          uBoneColor: { value: new THREE.Color(0xf7f3ec) },
          uCocoaColor: { value: new THREE.Color(0x5a3a2e) },
          uZariColor: { value: new THREE.Color(0xcfa968) },
          uSandColor: { value: new THREE.Color(0xe6d8c5) },
        },
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
      });

      const mesh = new THREE.Mesh(geometry, material);
      mesh.frustumCulled = false;
      scene.add(mesh);

      const syncSize = () => {
        const width = container.clientWidth;
        const height = container.clientHeight;
        if (width < 2 || height < 2) return;
        const aspect = width / height;
        camera.aspect = aspect;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.setSize(width, height, false);
        const targetWidth = planeHeight * aspect;
        // Overscan (1.14x) keeps deep 3D wave troughs 100% seamless edge-to-edge
        mesh.scale.set(targetWidth * 1.14, 1.14, 1);
        planeSize.set(targetWidth * 1.14, planeHeight * 1.14);
        material.uniforms.uPlaneAspect.value = aspect;
      };

      syncSize();

      try {
        await renderer.compileAsync(scene, camera);
      } catch {
        // Fallback cleanly if parallel compile is unavailable
      }

      if (cancelled) {
        geometry.dispose();
        material.dispose();
        texture.dispose();
        renderer.dispose();
        renderer.domElement.remove();
        return;
      }

      const timer = new THREE.Timer();
      timer.connect(document);

      let targetPointerStrength = 0;
      let currentPointerStrength = 0;
      let targetScrollImpulse = 0;
      let currentScrollImpulse = 0;
      let visible = true;

      const onPointerMove = (event: PointerEvent) => {
        if (event.pointerType !== "mouse" && event.pointerType !== "touch") return;
        const rect = container.getBoundingClientRect();
        if (rect.width < 2 || rect.height < 2) return;
        const nx = (event.clientX - rect.left) / rect.width;
        const ny = 1 - (event.clientY - rect.top) / rect.height;
        if (nx >= 0 && nx <= 1 && ny >= 0 && ny <= 1) {
          pointerTarget.set(nx, ny);
          targetPointerStrength = 1;
        } else {
          targetPointerStrength = 0;
        }
      };

      const onPointerLeave = () => {
        targetPointerStrength = 0;
      };

      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerdown", onPointerMove, { passive: true });
      container.addEventListener("pointerleave", onPointerLeave);

      const offVelocity = onVelocity((velocity) => {
        const clamped = Math.max(-1.6, Math.min(1.6, velocity * 0.055));
        targetScrollImpulse = Math.max(targetScrollImpulse, Math.abs(clamped));
      });

      const resizeObserver = new ResizeObserver(syncSize);
      resizeObserver.observe(container);

      const renderFrame = () => {
        if (!visible || document.hidden) return;
        timer.update();
        const delta = Math.min(timer.getDelta(), 0.05);
        const elapsed = timer.getElapsed();

        pointerPrev.copy(pointerCurrent);
        pointerCurrent.x = THREE.MathUtils.damp(
          pointerCurrent.x,
          pointerTarget.x,
          6.0,
          delta,
        );
        pointerCurrent.y = THREE.MathUtils.damp(
          pointerCurrent.y,
          pointerTarget.y,
          6.0,
          delta,
        );

        const invDt = delta > 0.0001 ? 1 / delta : 60;
        const rawVx = THREE.MathUtils.clamp(
          (pointerCurrent.x - pointerPrev.x) * invDt * 0.35,
          -1.5,
          1.5,
        );
        const rawVy = THREE.MathUtils.clamp(
          (pointerCurrent.y - pointerPrev.y) * invDt * 0.35,
          -1.5,
          1.5,
        );
        pointerVel.x = THREE.MathUtils.damp(pointerVel.x, rawVx, 5.5, delta);
        pointerVel.y = THREE.MathUtils.damp(pointerVel.y, rawVy, 5.5, delta);

        currentPointerStrength = THREE.MathUtils.damp(
          currentPointerStrength,
          targetPointerStrength,
          4.2,
          delta,
        );
        targetPointerStrength = THREE.MathUtils.damp(
          targetPointerStrength,
          0,
          0.95,
          delta,
        );

        currentScrollImpulse = THREE.MathUtils.damp(
          currentScrollImpulse,
          targetScrollImpulse,
          5.0,
          delta,
        );
        targetScrollImpulse = THREE.MathUtils.damp(
          targetScrollImpulse,
          0,
          3.0,
          delta,
        );

        material.uniforms.uTime.value = elapsed;
        material.uniforms.uPointerStrength.value = currentPointerStrength;
        material.uniforms.uScrollImpulse.value = currentScrollImpulse;

        renderer.render(scene, camera);
      };

      const intersectionObserver = new IntersectionObserver(
        ([entry]) => {
          visible = Boolean(entry?.isIntersecting);
          if (visible) {
            renderer.setAnimationLoop(renderFrame);
          } else {
            renderer.setAnimationLoop(null);
          }
        },
        { rootMargin: "120px 0px" },
      );
      intersectionObserver.observe(container);

      renderer.render(scene, camera);
      renderer.setAnimationLoop(renderFrame);
      setReady(true);

      cleanup = () => {
        renderer.setAnimationLoop(null);
        intersectionObserver.disconnect();
        resizeObserver.disconnect();
        offVelocity();
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerdown", onPointerMove);
        container.removeEventListener("pointerleave", onPointerLeave);
        timer.disconnect();
        geometry.dispose();
        material.dispose();
        texture.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [src, imageWidth, imageHeight]);

  return (
    <div
      ref={containerRef}
      aria-hidden
      className={`silk pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-700 ${
        ready ? "opacity-100" : "opacity-0"
      }`}
    />
  );
}
