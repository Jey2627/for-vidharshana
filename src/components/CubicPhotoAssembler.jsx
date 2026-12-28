import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import * as THREE from 'three';

function easeOutQuint(t) {
  return 1 - Math.pow(1 - t, 5);
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function canUseWebGL() {
  if (typeof window === 'undefined' || !window.WebGLRenderingContext) {
    return false;
  }
  try {
    const testCanvas = document.createElement('canvas');
    return Boolean(
      testCanvas.getContext('webgl2') ||
        testCanvas.getContext('webgl') ||
        testCanvas.getContext('experimental-webgl'),
    );
  } catch {
    return false;
  }
}

function TileFallback({ src, width, height, reducedMotion, onAssembled }) {
  const cols = 6;
  const rows = 10;
  const [assembled, setAssembled] = useState(Boolean(reducedMotion));

  useEffect(() => {
    if (reducedMotion) {
      const done = window.setTimeout(() => {
        setAssembled(true);
        onAssembled?.();
      }, 80);
      return () => window.clearTimeout(done);
    }

    const startTimer = window.setTimeout(() => {
      setAssembled(true);
    }, 60);

    const completeTimer = window.setTimeout(() => {
      onAssembled?.();
    }, 1500);

    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(completeTimer);
    };
  }, [onAssembled, reducedMotion]);

  const tiles = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const idx = r * cols + c;
      const offsetX = ((idx % 5) - 2) * 34;
      const offsetY = (((idx * 3) % 5) - 2) * 34;
      const rot = ((idx % 7) - 3) * 16;
      const delayMs = ((r + c) / (rows + cols)) * 520;

      tiles.push({
        key: `${r}-${c}`,
        bgPosX: cols > 1 ? `${(c / (cols - 1)) * 100}%` : '0%',
        bgPosY: rows > 1 ? `${(r / (rows - 1)) * 100}%` : '0%',
        offsetX,
        offsetY,
        rot,
        delayMs,
      });
    }
  }

  return (
    <div
      className="cubic-fallback-grid"
      style={{ aspectRatio: `${width} / ${height}` }}
      aria-hidden="true"
    >
      {tiles.map((tile) => (
        <span
          key={tile.key}
          className="cubic-fallback-tile"
          style={{
            backgroundImage: `url(${src})`,
            backgroundSize: `${cols * 100}% ${rows * 100}%`,
            backgroundPosition: `${tile.bgPosX} ${tile.bgPosY}`,
            opacity: assembled ? 1 : 0.15,
            transform: assembled
              ? 'translate3d(0, 0, 0) rotate(0deg) scale(1)'
              : `translate3d(${tile.offsetX}px, ${tile.offsetY}px, 0) rotate(${tile.rot}deg) scale(0.76)`,
            transitionDelay: reducedMotion ? '0ms' : `${Math.round(tile.delayMs)}ms`,
          }}
        />
      ))}
    </div>
  );
}

const VERTEX_SHADER = `
  attribute vec4 aUvRect;
  varying vec2 vTileUv;
  varying vec3 vLocalNormal;
  varying vec4 vUvRect;

  void main() {
    vTileUv = uv;
    vLocalNormal = normal;
    vUvRect = aUvRect;
    vec4 worldPosition = instanceMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * modelViewMatrix * worldPosition;
  }
`;

const FRAGMENT_SHADER = `
  uniform sampler2D uPhotoTex;
  uniform float uEdgeGlow;
  varying vec2 vTileUv;
  varying vec3 vLocalNormal;
  varying vec4 vUvRect;

  void main() {
    if (abs(vLocalNormal.z) > 0.5) {
      float ux = vLocalNormal.z > 0.0 ? vTileUv.x : (1.0 - vTileUv.x);
      vec2 sampleUv = vUvRect.xy + vec2(ux, vTileUv.y) * vUvRect.zw;
      vec4 texColor = texture2D(uPhotoTex, sampleUv);

      float borderDist = min(min(vTileUv.x, 1.0 - vTileUv.x), min(vTileUv.y, 1.0 - vTileUv.y));
      float bevelMask = (1.0 - smoothstep(0.0, 0.09, borderDist)) * uEdgeGlow;
      vec3 goldTint = vec3(0.839, 0.718, 0.478);
      vec3 finalRgb = mix(texColor.rgb, goldTint, bevelMask * 0.42);
      gl_FragColor = vec4(finalRgb, 1.0);
    } else {
      float sideShade = abs(vLocalNormal.y) > 0.5 ? 0.12 : 0.07;
      vec3 baseDark = vec3(0.090, 0.071, 0.078);
      vec3 goldAccent = vec3(0.839, 0.718, 0.478);
      vec3 sideColor = mix(baseDark, goldAccent, sideShade + uEdgeGlow * 0.28);
      gl_FragColor = vec4(sideColor, 1.0);
    }
  }
`;

export function CubicPhotoAssembler({ src, width, height, onAssembled }) {
  const prefersReducedMotion = useReducedMotion();
  const stageRef = useRef(null);
  const onAssembledRef = useRef(onAssembled);

  useEffect(() => {
    onAssembledRef.current = onAssembled;
  }, [onAssembled]);

  // Keep the 3D cube reveal enabled whenever WebGL is available.
  // Reduced-motion preference shortens the reveal; it must not remove the cube effect.
  const [useFallback, setUseFallback] = useState(() => !canUseWebGL());

  useEffect(() => {
    if (useFallback) return undefined;

    const container = stageRef.current;
    if (!container) return undefined;

    let disposed = false;
    let frameId = null;
    let renderer = null;
    let geometry = null;
    let material = null;
    let texture = null;
    let resizeObserver = null;
    let resizeRafId = null;
    let settleTimer = null;

    const disposeResources = () => {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
        frameId = null;
      }
      if (resizeRafId !== null) {
        window.cancelAnimationFrame(resizeRafId);
        resizeRafId = null;
      }
      if (settleTimer !== null) {
        window.clearTimeout(settleTimer);
        settleTimer = null;
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
        resizeObserver = null;
      }
      if (geometry) {
        geometry.dispose();
        geometry = null;
      }
      if (material) {
        material.dispose();
        material = null;
      }
      if (texture) {
        texture.dispose();
        texture = null;
      }
      if (renderer) {
        renderer.dispose();
        const domEl = renderer.domElement;
        if (domEl && domEl.parentNode === container) {
          container.removeChild(domEl);
        }
        renderer = null;
      }
    };

    try {
      const stageW = Math.max(container.clientWidth || 320, 240);
      const stageH = Math.max(container.clientHeight || 420, 280);

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(stageW, stageH, false);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.domElement.className = 'cubic-webgl-canvas';
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, stageW / stageH, 0.1, 40);

      const imgRatio = width / height;
      const isLowCore =
        typeof navigator !== 'undefined' &&
        typeof navigator.hardwareConcurrency === 'number' &&
        navigator.hardwareConcurrency <= 2;

      const cols = isLowCore ? 14 : 16;
      const rows = isLowCore ? 24 : 28;
      const count = cols * rows; // 336 to 448 3D cubes

      // World size of the assembled photograph centered at origin
      const photoWorldH = 4.2;
      const photoWorldW = photoWorldH * imgRatio;
      const tileW = photoWorldW / cols;
      const tileH = photoWorldH / rows;
      const tileDepth = Math.min(tileW, tileH) * 0.9;

      const fitCamera = (cw, ch) => {
        const aspect = cw / ch;
        camera.aspect = aspect;
        const vFovRad = (camera.fov * Math.PI) / 180;
        const targetFillH = photoWorldH / 0.84;
        const targetFillW = photoWorldW / (0.86 * aspect);
        const fitSpan = Math.max(targetFillH, targetFillW);
        camera.position.set(0, 0, fitSpan / (2 * Math.tan(vFovRad / 2)));
        camera.lookAt(0, 0, 0);
        camera.updateProjectionMatrix();
      };

      fitCamera(stageW, stageH);

      let lastW = Math.round(stageW);
      let lastH = Math.round(stageH);

      resizeObserver = new window.ResizeObserver((entries) => {
        if (disposed || !renderer) return;
        const rect = entries[0]?.contentRect;
        if (!rect) return;
        const nextW = Math.round(rect.width);
        const nextH = Math.round(rect.height);
        if (nextW < 10 || nextH < 10 || (nextW === lastW && nextH === lastH)) {
          return;
        }
        if (resizeRafId !== null) {
          window.cancelAnimationFrame(resizeRafId);
        }
        resizeRafId = window.requestAnimationFrame(() => {
          resizeRafId = null;
          if (disposed || !renderer) return;
          lastW = nextW;
          lastH = nextH;
          renderer.setSize(nextW, nextH, false);
          fitCamera(nextW, nextH);
        });
      });
      resizeObserver.observe(container);

      const img = new window.Image();
      img.onload = () => {
        if (disposed || !renderer) return;

        texture = new THREE.Texture(img);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.minFilter = THREE.LinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.generateMipmaps = false;
        texture.needsUpdate = true;

        geometry = new THREE.BoxGeometry(tileW, tileH, tileDepth);
        const uvRects = new Float32Array(count * 4);

        const targetPos = new Float32Array(count * 3);
        const startPos = new Float32Array(count * 3);
        const startRot = new Float32Array(count * 3);
        const delays = new Float32Array(count);

        const maxRadius = Math.hypot((cols - 1) / 2, (rows - 1) / 2);

        for (let r = 0; r < rows; r += 1) {
          for (let c = 0; c < cols; c += 1) {
            const idx = r * cols + c;

            // Deterministic pseudo-random scatter per cube
            const seed1 = Math.sin(idx * 12.9898 + 1.23) * 43758.5453;
            const rand1 = seed1 - Math.floor(seed1);
            const seed2 = Math.sin(idx * 78.233 + 4.56) * 24634.6345;
            const rand2 = seed2 - Math.floor(seed2);
            const seed3 = Math.sin(idx * 39.425 + 7.89) * 19532.4231;
            const rand3 = seed3 - Math.floor(seed3);

            const uvBase = idx * 4;
            uvRects[uvBase] = c / cols;
            uvRects[uvBase + 1] = r / rows;
            uvRects[uvBase + 2] = 1 / cols;
            uvRects[uvBase + 3] = 1 / rows;

            const tx = (c - (cols - 1) / 2) * tileW;
            const ty = (r - (rows - 1) / 2) * tileH;
            const pBase = idx * 3;

            targetPos[pBase] = tx;
            targetPos[pBase + 1] = ty;
            targetPos[pBase + 2] = 0;

            const angle = rand1 * Math.PI * 2;
            const spreadR = 1.6 + rand2 * 2.9;
            startPos[pBase] = tx * 1.35 + Math.cos(angle) * spreadR;
            startPos[pBase + 1] = ty * 1.2 + Math.sin(angle) * (spreadR * 0.85);
            startPos[pBase + 2] = -3.8 + rand3 * 5.8;

            startRot[pBase] = (rand1 - 0.5) * Math.PI * 4.2;
            startRot[pBase + 1] = (rand2 - 0.5) * Math.PI * 4.5;
            startRot[pBase + 2] = (rand3 - 0.5) * Math.PI * 3.0;

            const radial = Math.hypot(c - (cols - 1) / 2, r - (rows - 1) / 2) / maxRadius;
            delays[idx] = radial * 0.95 + rand2 * 0.42;
          }
        }

        geometry.setAttribute('aUvRect', new THREE.InstancedBufferAttribute(uvRects, 4));

        material = new THREE.ShaderMaterial({
          vertexShader: VERTEX_SHADER,
          fragmentShader: FRAGMENT_SHADER,
          uniforms: {
            uPhotoTex: { value: texture },
            uEdgeGlow: { value: 0.72 },
          },
        });

        const mesh = new THREE.InstancedMesh(geometry, material, count);
        scene.add(mesh);

        const dummy = new THREE.Object3D();
        const travelSeconds = prefersReducedMotion ? 1.25 : 2.65;
        const maxDelay = prefersReducedMotion ? 0.35 : 1.37;
        const totalSeconds = travelSeconds + maxDelay;
        let startTime = null;

        const renderFrame = (now) => {
          if (disposed || !renderer) return;
          if (startTime === null) {
            startTime = now;
          }

          const elapsedSec = (now - startTime) / 1000;
          const globalProgress = Math.min(1, elapsedSec / totalSeconds);

          // Tiny seam gap smoothly closes to 0 as cubes reach their assembled grid
          const gapSpread =
            globalProgress < 0.82
              ? 1 + 0.065 * (1 - easeOutQuint(globalProgress / 0.82))
              : 1.0;
          material.uniforms.uEdgeGlow.value =
            globalProgress < 0.85
              ? 0.72 * (1 - globalProgress * 0.65)
              : 0.25 * (1 - (globalProgress - 0.85) / 0.15);

          for (let i = 0; i < count; i += 1) {
            const localT = Math.max(0, Math.min(1, (elapsedSec - delays[i]) / travelSeconds));
            const moveEase = easeInOutCubic(localT);
            const rotEase = easeOutQuint(localT);

            const pBase = i * 3;
            const tx = targetPos[pBase] * gapSpread;
            const ty = targetPos[pBase + 1] * gapSpread;
            const tz = targetPos[pBase + 2];

            dummy.position.set(
              startPos[pBase] + (tx - startPos[pBase]) * moveEase,
              startPos[pBase + 1] + (ty - startPos[pBase + 1]) * moveEase,
              startPos[pBase + 2] + (tz - startPos[pBase + 2]) * moveEase,
            );

            const invRot = 1 - rotEase;
            dummy.rotation.set(
              startRot[pBase] * invRot,
              startRot[pBase + 1] * invRot,
              startRot[pBase + 2] * invRot,
            );

            const scale = 0.68 + 0.32 * rotEase;
            dummy.scale.set(scale, scale, scale);
            dummy.updateMatrix();
            mesh.setMatrixAt(i, dummy.matrix);
          }

          mesh.instanceMatrix.needsUpdate = true;
          renderer.render(scene, camera);

          if (elapsedSec < totalSeconds) {
            frameId = window.requestAnimationFrame(renderFrame);
          } else {
            frameId = null;
            settleTimer = window.setTimeout(() => {
              if (!disposed) {
                onAssembledRef.current?.();
              }
            }, 220);
          }
        };

        frameId = window.requestAnimationFrame(renderFrame);
      };

      img.onerror = () => {
        if (!disposed) {
          disposeResources();
          setUseFallback(true);
        }
      };

      img.src = src;
    } catch {
      disposeResources();
      window.setTimeout(() => {
        if (!disposed) {
          setUseFallback(true);
        }
      }, 0);
    }

    return () => {
      disposed = true;
      disposeResources();
    };
  }, [height, src, useFallback, width]);

  if (useFallback) {
    return (
      <TileFallback
        src={src}
        width={width}
        height={height}
        reducedMotion={Boolean(prefersReducedMotion)}
        onAssembled={onAssembled}
      />
    );
  }

  return <div ref={stageRef} className="cubic-webgl-stage" aria-hidden="true" />;
}
