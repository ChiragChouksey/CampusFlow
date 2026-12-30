"use client";

import { useRef, useMemo, useEffect, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  Line,
  RoundedBox,
} from "@react-three/drei";
import * as THREE from "three";

interface SceneState {
  pos: [number, number, number];
  target: [number, number, number];
  sunPos: [number, number, number];
  sunColor: string;
  sunIntensity: number;
  ambientIntensity: number;
  skyTop: string;
  skyHorizon: string;
  fogColor: string;
  interiorGlow: number;
  networkOpacity: number;
  exposure: number;
}

// Architectural photography camera framing (32mm equivalent lens feel)
const SCENE_STATES: SceneState[] = [
  // 01: THE CAMPUS — Classic 3/4 architectural hero across reflecting pool & atrium
  {
    pos: [17.5, 5.2, 19.5],
    target: [-0.8, 2.0, 0.2],
    sunPos: [26, 15, 18],
    sunColor: "#fff2d8",
    sunIntensity: 2.55,
    ambientIntensity: 0.55,
    skyTop: "#9fb5c8",
    skyHorizon: "#f2ece1",
    fogColor: "#eee8dd",
    interiorGlow: 0.42,
    networkOpacity: 0.0,
    exposure: 1.0,
  },
  // 02: THE ARCHITECTURE OF EDUCATION — Elevated courtyard & wings overview
  {
    pos: [15.0, 9.6, 11.2],
    target: [0.4, 1.8, -1.6],
    sunPos: [16, 26, 12],
    sunColor: "#ffffff",
    sunIntensity: 2.25,
    ambientIntensity: 0.62,
    skyTop: "#8ea8c2",
    skyHorizon: "#eef0ec",
    fogColor: "#eaece8",
    interiorGlow: 0.3,
    networkOpacity: 0.14,
    exposure: 0.98,
  },
  // 03: INTELLIGENT ADMINISTRATION — West Wing architectural elevation & skybridge
  {
    pos: [-13.2, 3.3, 10.6],
    target: [-6.4, 1.9, 0.4],
    sunPos: [-16, 17, 15],
    sunColor: "#fffaf0",
    sunIntensity: 2.2,
    ambientIntensity: 0.58,
    skyTop: "#9ab0c4",
    skyHorizon: "#f0eee7",
    fogColor: "#eceae3",
    interiorGlow: 0.5,
    networkOpacity: 0.1,
    exposure: 1.0,
  },
  // 04: ACADEMIC EXCELLENCE — Intimate eye-level approach to double-height atrium & louvers
  {
    pos: [4.2, 2.55, 9.6],
    target: [0.1, 2.1, -0.1],
    sunPos: [20, 11, 14],
    sunColor: "#ffe8c2",
    sunIntensity: 2.45,
    ambientIntensity: 0.52,
    skyTop: "#8fa4b8",
    skyHorizon: "#f3e8d7",
    fogColor: "#efe4d4",
    interiorGlow: 0.78,
    networkOpacity: 0.12,
    exposure: 1.02,
  },
  // 05: CONNECTED COMMUNICATION — Serene architectural twilight with warm illuminated interiors
  {
    pos: [2.2, 7.6, 15.8],
    target: [0, 2.0, -0.4],
    sunPos: [-18, 7, 10],
    sunColor: "#8fb0d4",
    sunIntensity: 0.95,
    ambientIntensity: 0.3,
    skyTop: "#0e151e",
    skyHorizon: "#243240",
    fogColor: "#1b2631",
    interiorGlow: 1.65,
    networkOpacity: 0.72,
    exposure: 1.08,
  },
  // 06: FINANCIAL INTELLIGENCE — Deep slate blue hour grazing concrete & reflecting pool
  {
    pos: [-9.8, 4.1, 13.4],
    target: [-0.6, 1.6, -0.4],
    sunPos: [-12, 9, -8],
    sunColor: "#7f9bb5",
    sunIntensity: 0.85,
    ambientIntensity: 0.28,
    skyTop: "#0b1015",
    skyHorizon: "#1c252e",
    fogColor: "#151c23",
    interiorGlow: 1.5,
    networkOpacity: 0.38,
    exposure: 1.06,
  },
  // 07: ONE CONNECTED ECOSYSTEM — Panoramic pullback across the entire illuminated campus
  {
    pos: [0.8, 12.2, 24.5],
    target: [0, 1.3, -1.0],
    sunPos: [16, 10, 12],
    sunColor: "#bdd0de",
    sunIntensity: 1.15,
    ambientIntensity: 0.38,
    skyTop: "#131d27",
    skyHorizon: "#334452",
    fogColor: "#24323d",
    interiorGlow: 1.6,
    networkOpacity: 0.8,
    exposure: 1.06,
  },
  // 08: FINAL CONVERSION — Cinematic golden-hour hero shot
  {
    pos: [15.5, 4.6, 18.2],
    target: [-0.6, 1.9, 0.2],
    sunPos: [-24, 6.5, 13],
    sunColor: "#ffc98b",
    sunIntensity: 2.8,
    ambientIntensity: 0.45,
    skyTop: "#5e7590",
    skyHorizon: "#ebd0ad",
    fogColor: "#e4ccb0",
    interiorGlow: 1.25,
    networkOpacity: 0.14,
    exposure: 1.02,
  },
];

// High-craft procedural PBR texture sets (color + bump + roughness)
function usePBRMaterials() {
  return useMemo(() => {
    const createCanvas = (w = 512, h = 512) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      return c;
    };

    const configure = (tex: THREE.CanvasTexture, rx: number, ry: number, srgb = false) => {
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(rx, ry);
      tex.anisotropy = 4;
      if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    };

    // 1. Architectural board-formed cast concrete with tie holes
    const cCol = createCanvas();
    const cBump = createCanvas();
    const cRough = createCanvas();
    const cc = cCol.getContext("2d")!;
    const cb = cBump.getContext("2d")!;
    const cr = cRough.getContext("2d")!;
    cc.fillStyle = "#d9d6ce";
    cc.fillRect(0, 0, 512, 512);
    cb.fillStyle = "#888888";
    cb.fillRect(0, 0, 512, 512);
    cr.fillStyle = "#c8c8c8";
    cr.fillRect(0, 0, 512, 512);

    // Subtle panel tonal variation
    for (let y = 0; y < 512; y += 64) {
      for (let x = 0; x < 512; x += 128) {
        const shift = Math.floor(Math.random() * 14) - 7;
        cc.fillStyle = `rgb(${216 + shift},${213 + shift},${205 + shift})`;
        cc.fillRect(x, y, 128, 64);
        const rshift = 190 + Math.floor(Math.random() * 32);
        cr.fillStyle = `rgb(${rshift},${rshift},${rshift})`;
        cr.fillRect(x, y, 128, 64);
      }
    }
    // Micro-aggregate grain
    for (let i = 0; i < 12000; i++) {
      const px = Math.random() * 512;
      const py = Math.random() * 512;
      const v = 190 + Math.floor(Math.random() * 44);
      cc.fillStyle = `rgba(${v},${v - 2},${v - 6},0.22)`;
      cc.fillRect(px, py, 2, 2);
      const bv = 100 + Math.floor(Math.random() * 70);
      cb.fillStyle = `rgba(${bv},${bv},${bv},0.3)`;
      cb.fillRect(px, py, 2, 2);
    }
    // Formwork seams & tie holes
    cc.strokeStyle = "rgba(95,92,86,0.28)";
    cb.strokeStyle = "#222222";
    cc.lineWidth = 2;
    cb.lineWidth = 3;
    for (let y = 0; y < 512; y += 64) {
      cc.beginPath(); cc.moveTo(0, y); cc.lineTo(512, y); cc.stroke();
      cb.beginPath(); cb.moveTo(0, y); cb.lineTo(512, y); cb.stroke();
    }
    for (let x = 0; x < 512; x += 128) {
      cc.beginPath(); cc.moveTo(x, 0); cc.lineTo(x, 512); cc.stroke();
      cb.beginPath(); cb.moveTo(x, 0); cb.lineTo(x, 512); cb.stroke();
    }
    cc.fillStyle = "rgba(70,68,64,0.45)";
    cb.fillStyle = "#111111";
    for (let y = 32; y < 512; y += 64) {
      for (let x = 24; x < 512; x += 128) {
        [x, x + 80].forEach((tx) => {
          cc.beginPath(); cc.arc(tx, y, 2.2, 0, Math.PI * 2); cc.fill();
          cb.beginPath(); cb.arc(tx, y, 2.6, 0, Math.PI * 2); cb.fill();
        });
      }
    }

    // 2. Warm vertical cedar timber slats
    const wCol = createCanvas();
    const wBump = createCanvas();
    const wc = wCol.getContext("2d")!;
    const wb = wBump.getContext("2d")!;
    for (let x = 0; x < 512; x += 8) {
      const tone = Math.floor(Math.sin(x * 0.15) * 10 + Math.random() * 14);
      wc.fillStyle = `rgb(${156 + tone},${112 + tone},${76 + tone})`;
      wc.fillRect(x, 0, 7, 512);
      wc.fillStyle = "rgba(45,28,16,0.42)";
      wc.fillRect(x + 7, 0, 1, 512);
      wb.fillStyle = "#b8b8b8";
      wb.fillRect(x, 0, 7, 512);
      wb.fillStyle = "#202020";
      wb.fillRect(x + 7, 0, 1, 512);
    }

    // 3. Travertine limestone plaza pavers
    const pCol = createCanvas();
    const pBump = createCanvas();
    const pc = pCol.getContext("2d")!;
    const pb = pBump.getContext("2d")!;
    pc.fillStyle = "#c9c4b9";
    pc.fillRect(0, 0, 512, 512);
    pb.fillStyle = "#303030";
    pb.fillRect(0, 0, 512, 512);
    for (let row = 0; row < 8; row++) {
      const offset = row % 2 === 0 ? 0 : 64;
      for (let col = -1; col < 5; col++) {
        const x = col * 128 + offset;
        const y = row * 64;
        const d = Math.floor(Math.random() * 16) - 8;
        pc.fillStyle = `rgb(${224 + d},${219 + d},${209 + d})`;
        pc.fillRect(x + 2, y + 2, 124, 60);
        pb.fillStyle = `rgb(${165 + d},${165 + d},${165 + d})`;
        pb.fillRect(x + 2, y + 2, 124, 60);
      }
    }

    // 4. Natural manicured campus lawn
    const gCol = createCanvas();
    const gBump = createCanvas();
    const gc = gCol.getContext("2d")!;
    const gb = gBump.getContext("2d")!;
    gc.fillStyle = "#536647";
    gc.fillRect(0, 0, 512, 512);
    gb.fillStyle = "#808080";
    gb.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 16000; i++) {
      const g = 84 + Math.floor(Math.random() * 34);
      gc.fillStyle = `rgba(${g - 18},${g + 10},${g - 32},0.32)`;
      const px = Math.random() * 512;
      const py = Math.random() * 512;
      gc.fillRect(px, py, 3, 2);
      const bv = 90 + Math.floor(Math.random() * 80);
      gb.fillStyle = `rgba(${bv},${bv},${bv},0.3)`;
      gb.fillRect(px, py, 2, 2);
    }

    return {
      concrete: new THREE.MeshStandardMaterial({
        map: configure(new THREE.CanvasTexture(cCol), 2, 1, true),
        bumpMap: configure(new THREE.CanvasTexture(cBump), 2, 1),
        bumpScale: 0.035,
        roughnessMap: configure(new THREE.CanvasTexture(cRough), 2, 1),
        roughness: 0.85,
        metalness: 0.04,
      }),
      wood: new THREE.MeshStandardMaterial({
        map: configure(new THREE.CanvasTexture(wCol), 2, 1, true),
        bumpMap: configure(new THREE.CanvasTexture(wBump), 2, 1),
        bumpScale: 0.04,
        roughness: 0.68,
        metalness: 0.05,
      }),
      paver: new THREE.MeshStandardMaterial({
        map: configure(new THREE.CanvasTexture(pCol), 7, 5, true),
        bumpMap: configure(new THREE.CanvasTexture(pBump), 7, 5),
        bumpScale: 0.03,
        roughness: 0.82,
        metalness: 0.02,
      }),
      grass: new THREE.MeshStandardMaterial({
        map: configure(new THREE.CanvasTexture(gCol), 12, 12, true),
        bumpMap: configure(new THREE.CanvasTexture(gBump), 12, 12),
        bumpScale: 0.04,
        roughness: 0.96,
      }),
      darkMetal: new THREE.MeshStandardMaterial({
        color: "#1b1f23",
        metalness: 0.82,
        roughness: 0.3,
      }),
      bronzeMetal: new THREE.MeshStandardMaterial({
        color: "#4a3f35",
        metalness: 0.72,
        roughness: 0.34,
      }),
      offWhitePlaster: new THREE.MeshStandardMaterial({
        color: "#ebe7df",
        roughness: 0.78,
        metalness: 0.02,
      }),
      glass: new THREE.MeshPhysicalMaterial({
        color: "#22313b",
        metalness: 0.14,
        roughness: 0.05,
        transparent: true,
        opacity: 0.52,
        reflectivity: 1.0,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
      }),
      hedge: new THREE.MeshStandardMaterial({
        color: "#3f5236",
        roughness: 0.92,
      }),
      water: new THREE.MeshPhysicalMaterial({
        color: "#2a3c47",
        roughness: 0.04,
        metalness: 0.35,
        reflectivity: 1.0,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03,
      }),
    };
  }, []);
}

// Smooth Sky Gradient Dome Shader
function SkyDome({
  topColorRef,
  horizonColorRef,
}: {
  topColorRef: React.MutableRefObject<THREE.Color>;
  horizonColorRef: React.MutableRefObject<THREE.Color>;
}) {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTopColor: { value: new THREE.Color("#9fb5c8") },
      uHorizonColor: { value: new THREE.Color("#f2ece1") },
    }),
    []
  );

  useFrame(() => {
    if (matRef.current) {
      matRef.current.uniforms.uTopColor.value.copy(topColorRef.current);
      matRef.current.uniforms.uHorizonColor.value.copy(horizonColorRef.current);
    }
  });

  return (
    <mesh scale={[-1, 1, 1]}>
      <sphereGeometry args={[75, 32, 20]} />
      <shaderMaterial
        ref={matRef}
        side={THREE.BackSide}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={`
          varying vec3 vWorldPosition;
          void main() {
            vec4 worldPosition = modelMatrix * vec4(position, 1.0);
            vWorldPosition = worldPosition.xyz;
            gl_Position = projectionMatrix * viewMatrix * worldPosition;
          }
        `}
        fragmentShader={`
          uniform vec3 uTopColor;
          uniform vec3 uHorizonColor;
          varying vec3 vWorldPosition;
          void main() {
            float h = normalize(vWorldPosition).y;
            float t = pow(max(h, 0.0), 0.58);
            vec3 col = mix(uHorizonColor, uTopColor, t);
            gl_FragColor = vec4(col, 1.0);
          }
        `}
      />
    </mesh>
  );
}

// Realistic branching architectural tree with smooth organic canopy clusters
function ArchitecturalTree({
  position,
  scale = 1,
  tone = 0,
}: {
  position: [number, number, number];
  scale?: number;
  tone?: number;
}) {
  const colors = [
    ["#3f5438", "#4e6645", "#5f7754"],
    ["#47593d", "#586d4c", "#394a31"],
    ["#4f6349", "#3c4d37", "#607358"],
  ][tone % 3];

  const clusters: { p: [number, number, number]; s: [number, number, number]; c: string }[] = [
    { p: [0, 2.55, 0], s: [1.05, 0.72, 0.98], c: colors[0] },
    { p: [0.58, 2.28, 0.28], s: [0.78, 0.58, 0.72], c: colors[1] },
    { p: [-0.55, 2.34, -0.25], s: [0.82, 0.62, 0.78], c: colors[2] },
    { p: [0.18, 2.15, -0.58], s: [0.68, 0.52, 0.68], c: colors[1] },
    { p: [-0.22, 2.75, 0.35], s: [0.62, 0.48, 0.62], c: colors[2] },
  ];

  return (
    <group position={position} scale={scale}>
      {/* Tapered main trunk */}
      <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.075, 0.14, 2.1, 10]} />
        <meshStandardMaterial color="#4a3e33" roughness={0.94} />
      </mesh>
      {/* Secondary branches */}
      <mesh position={[0.24, 1.75, 0.1]} rotation={[0.15, 0, -0.55]} castShadow>
        <cylinderGeometry args={[0.032, 0.06, 0.95, 8]} />
        <meshStandardMaterial color="#4a3e33" roughness={0.94} />
      </mesh>
      <mesh position={[-0.22, 1.82, -0.12]} rotation={[-0.2, 0, 0.5]} castShadow>
        <cylinderGeometry args={[0.032, 0.055, 0.88, 8]} />
        <meshStandardMaterial color="#4a3e33" roughness={0.94} />
      </mesh>
      {/* Smooth multi-cluster foliage crown */}
      {clusters.map((cl, i) => (
        <mesh key={i} position={cl.p} scale={cl.s} castShadow receiveShadow>
          <sphereGeometry args={[0.85, 18, 14]} />
          <meshStandardMaterial color={cl.c} roughness={0.88} metalness={0.02} />
        </mesh>
      ))}
    </group>
  );
}

// Recessed Curtain Wall with visible interior architectural depth & warm lighting
function RecessedCurtainWall({
  width,
  height,
  position,
  mullionCount = 8,
  mats,
  interiorMatsRef,
  withLouvers = false,
}: {
  width: number;
  height: number;
  position: [number, number, number];
  mullionCount?: number;
  mats: ReturnType<typeof usePBRMaterials>;
  interiorMatsRef: React.MutableRefObject<THREE.MeshStandardMaterial[]>;
  withLouvers?: boolean;
}) {
  const mullions = useMemo(() => {
    const arr: number[] = [];
    for (let i = 0; i <= mullionCount; i++) {
      arr.push(-width / 2 + (width / mullionCount) * i);
    }
    return arr;
  }, [width, mullionCount]);

  return (
    <group position={position}>
      {/* Deep recessed interior back wall with warm indirect light */}
      <mesh position={[0, 0, -0.52]}>
        <planeGeometry args={[width - 0.08, height - 0.08]} />
        <meshStandardMaterial
          ref={(m) => {
            if (m && !interiorMatsRef.current.includes(m)) interiorMatsRef.current.push(m);
          }}
          color="#f2e6cf"
          emissive="#f4c77b"
          emissiveIntensity={0.4}
          roughness={0.85}
        />
      </mesh>
      {/* Interior ceiling acoustic light bar */}
      <mesh position={[0, height / 2 - 0.14, -0.26]}>
        <boxGeometry args={[width - 0.3, 0.05, 0.08]} />
        <meshStandardMaterial color="#fff3d6" emissive="#ffd996" emissiveIntensity={0.9} />
      </mesh>
      {/* Subtle interior structural columns visible behind glass */}
      {[-width * 0.28, width * 0.28].map((ix) => (
        <mesh key={ix} position={[ix, 0, -0.28]}>
          <cylinderGeometry args={[0.055, 0.055, height, 10]} />
          <meshStandardMaterial color="#2a2e32" roughness={0.5} />
        </mesh>
      ))}
      {/* Low-iron reflective glass pane */}
      <mesh position={[0, 0, 0]}>
        <planeGeometry args={[width, height]} />
        <primitive object={mats.glass} attach="material" />
      </mesh>
      {/* Perimeter reveal frame */}
      <mesh position={[0, height / 2, 0.06]} material={mats.darkMetal}>
        <boxGeometry args={[width + 0.12, 0.08, 0.18]} />
      </mesh>
      <mesh position={[0, -height / 2, 0.06]} material={mats.darkMetal}>
        <boxGeometry args={[width + 0.12, 0.08, 0.18]} />
      </mesh>
      {/* Vertical mullions */}
      {mullions.map((mx, i) => (
        <mesh key={i} position={[mx, 0, 0.04]} material={mats.darkMetal}>
          <boxGeometry args={[0.048, height, 0.1]} />
        </mesh>
      ))}
      {/* Horizontal transom */}
      <mesh position={[0, height * 0.08, 0.04]} material={mats.darkMetal}>
        <boxGeometry args={[width, 0.045, 0.09]} />
      </mesh>
      {/* Optional vertical cedar brise-soleil shading louvers */}
      {withLouvers &&
        mullions.slice(1, -1).map((mx, i) => (
          <mesh key={`lv-${i}`} position={[mx, 0, 0.18]} rotation={[0, 0.32, 0]} castShadow material={mats.wood}>
            <boxGeometry args={[0.04, height - 0.06, 0.22]} />
          </mesh>
        ))}
    </group>
  );
}

function interpolateScene(progress: number) {
  const clamped = Math.max(0, Math.min(1, progress));
  const segs = SCENE_STATES.length - 1;
  const scaled = clamped * segs;
  const idx = Math.min(Math.floor(scaled), segs - 1);
  const t = scaled - idx;
  const ease = t * t * (3 - 2 * t);
  const a = SCENE_STATES[idx];
  const b = SCENE_STATES[idx + 1];

  return {
    pos: new THREE.Vector3(...a.pos).lerp(new THREE.Vector3(...b.pos), ease),
    target: new THREE.Vector3(...a.target).lerp(new THREE.Vector3(...b.target), ease),
    sunPos: new THREE.Vector3(...a.sunPos).lerp(new THREE.Vector3(...b.sunPos), ease),
    sunColor: new THREE.Color(a.sunColor).lerp(new THREE.Color(b.sunColor), ease),
    sunIntensity: THREE.MathUtils.lerp(a.sunIntensity, b.sunIntensity, ease),
    ambientIntensity: THREE.MathUtils.lerp(a.ambientIntensity, b.ambientIntensity, ease),
    skyTop: new THREE.Color(a.skyTop).lerp(new THREE.Color(b.skyTop), ease),
    skyHorizon: new THREE.Color(a.skyHorizon).lerp(new THREE.Color(b.skyHorizon), ease),
    fogColor: new THREE.Color(a.fogColor).lerp(new THREE.Color(b.fogColor), ease),
    interiorGlow: THREE.MathUtils.lerp(a.interiorGlow, b.interiorGlow, ease),
    networkOpacity: THREE.MathUtils.lerp(a.networkOpacity, b.networkOpacity, ease),
    exposure: THREE.MathUtils.lerp(a.exposure, b.exposure, ease),
  };
}

function CampusEnvironment({
  scrollProgressRef,
  reducedMotion,
  isCompact,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  isCompact: boolean;
}) {
  const { camera, scene, gl } = useThree();
  const mats = usePBRMaterials();
  const sunRef = useRef<THREE.DirectionalLight>(null);
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const lookAtVec = useRef(new THREE.Vector3(-0.8, 2.0, 0.2));
  const mouseRef = useRef({ x: 0, y: 0 });
  const interiorMatsRef = useRef<THREE.MeshStandardMaterial[]>([]);
  const networkGroupRef = useRef<THREE.Group>(null);
  const topColorRef = useRef(new THREE.Color("#9fb5c8"));
  const horizonColorRef = useRef(new THREE.Color("#f2ece1"));

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  useFrame(({ clock }, delta) => {
    const st = interpolateScene(scrollProgressRef.current);
    const px = reducedMotion || isCompact ? 0 : mouseRef.current.x * 0.36;
    const py = reducedMotion || isCompact ? 0 : mouseRef.current.y * 0.18;
    const drift = reducedMotion ? 0 : Math.sin(clock.getElapsedTime() * 0.3) * 0.1;

    const damp = 1 - Math.exp(-3.4 * delta);
    camera.position.lerp(st.pos.clone().add(new THREE.Vector3(px + drift, py, 0)), damp);
    lookAtVec.current.lerp(st.target, damp);
    camera.lookAt(lookAtVec.current);

    if (sunRef.current) {
      sunRef.current.position.lerp(st.sunPos, damp);
      sunRef.current.color.lerp(st.sunColor, damp);
      sunRef.current.intensity = THREE.MathUtils.lerp(sunRef.current.intensity, st.sunIntensity, damp);
    }
    if (ambientRef.current) {
      ambientRef.current.intensity = THREE.MathUtils.lerp(ambientRef.current.intensity, st.ambientIntensity, damp);
    }
    topColorRef.current.lerp(st.skyTop, damp);
    horizonColorRef.current.lerp(st.skyHorizon, damp);
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.lerp(st.fogColor, damp);
    }
    gl.toneMappingExposure = THREE.MathUtils.lerp(gl.toneMappingExposure, st.exposure, damp);

    for (const m of interiorMatsRef.current) {
      m.emissiveIntensity = THREE.MathUtils.lerp(m.emissiveIntensity, st.interiorGlow, damp);
    }
    if (networkGroupRef.current) {
      networkGroupRef.current.children.forEach((child) => {
        if ((child as any).material && "opacity" in (child as any).material) {
          (child as any).material.opacity = THREE.MathUtils.lerp(
            (child as any).material.opacity,
            st.networkOpacity,
            damp
          );
        }
      });
    }
  });

  const arcCurves = useMemo(() => {
    const anchors: [number, number, number][] = [
      [0, 4.4, 0],        // Central Atrium
      [-6.4, 2.9, 0.4],   // West Admin
      [6.5, 3.0, 0.2],    // East Library
      [5.8, 2.5, -4.6],   // Science Lab
      [-5.6, 2.7, -4.5],  // Auditorium
      [0, 1.0, 5.2],      // Arrival Plaza
    ];
    return [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 4], [2, 3]].map(([a, b]) => {
      const s = new THREE.Vector3(...anchors[a]);
      const e = new THREE.Vector3(...anchors[b]);
      const mid = s.clone().lerp(e, 0.5);
      mid.y += 2.3;
      return new THREE.QuadraticBezierCurve3(s, mid, e).getPoints(32);
    });
  }, []);

  const trees = useMemo(
    () => [
      { pos: [-11.8, 0, 5.2] as [number, number, number], scale: 1.05, tone: 0 },
      { pos: [-12.4, 0, -1.2] as [number, number, number], scale: 1.28, tone: 1 },
      { pos: [-10.0, 0, -7.8] as [number, number, number], scale: 1.15, tone: 2 },
      { pos: [11.4, 0, 4.8] as [number, number, number], scale: 1.12, tone: 1 },
      { pos: [11.8, 0, -1.8] as [number, number, number], scale: 1.0, tone: 0 },
      { pos: [9.8, 0, -8.0] as [number, number, number], scale: 1.22, tone: 2 },
      { pos: [-4.8, 0, 7.8] as [number, number, number], scale: 0.88, tone: 0 },
      { pos: [4.9, 0, 7.6] as [number, number, number], scale: 0.92, tone: 1 },
      { pos: [0.4, 0, -9.2] as [number, number, number], scale: 1.25, tone: 0 },
      { pos: [-15.2, 0, 2.2] as [number, number, number], scale: 1.32, tone: 2 },
      { pos: [15.0, 0, 1.5] as [number, number, number], scale: 1.26, tone: 0 },
    ],
    []
  );

  return (
    <>
      <SkyDome topColorRef={topColorRef} horizonColorRef={horizonColorRef} />
      <fog attach="fog" args={["#eee8dd", 26, 62]} />

      <ambientLight ref={ambientRef} intensity={0.55} color="#f7f5ee" />
      <directionalLight
        ref={sunRef}
        position={[26, 15, 18]}
        intensity={2.55}
        color="#fff2d8"
        castShadow
        shadow-mapSize={isCompact ? [1024, 1024] : [2048, 2048]}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={18}
        shadow-camera-bottom={-16}
        shadow-bias={-0.0003}
        shadow-normalBias={0.04}
      />
      <hemisphereLight args={["#dfe8f0", "#6f7d64", 0.48]} />

      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.0} position={[0, 16, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[36, 36, 1]} color="#eef2f6" />
        <Lightformer form="rect" intensity={1.8} position={[18, 6, 12]} rotation={[0, -Math.PI / 3, 0]} scale={[14, 7, 1]} color="#ffecc9" />
        <Lightformer form="rect" intensity={1.0} position={[-16, 5, -8]} rotation={[0, Math.PI / 2, 0]} scale={[16, 9, 1]} color="#c8dcf0" />
      </Environment>

      {/* EXPANSIVE GROUNDS & LANDSCAPE */}
      <group>
        {/* Continuous Horizon Lawn */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow material={mats.grass}>
          <planeGeometry args={[140, 140]} />
        </mesh>

        {/* Main Travertine Limestone Campus Podium */}
        <RoundedBox args={[25, 0.28, 19]} radius={0.06} smoothness={2} position={[0, 0.12, -0.6]} receiveShadow material={mats.paver} />

        {/* Grand Stepped Arrival Staircase */}
        {[0, 1, 2].map((step) => (
          <mesh key={step} position={[0, 0.04 + step * 0.08, 9.2 - step * 0.42]} receiveShadow material={mats.offWhitePlaster}>
            <boxGeometry args={[6.4 - step * 0.3, 0.08, 0.44]} />
          </mesh>
        ))}

        {/* Reflecting Pool with Stone Coping & Stepping Stones */}
        <group position={[0, 0.26, 4.1]}>
          <mesh receiveShadow material={mats.darkMetal}>
            <boxGeometry args={[8.4, 0.08, 2.5]} />
          </mesh>
          <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.water}>
            <planeGeometry args={[8.0, 2.15]} />
          </mesh>
          {/* Floating Travertine Stepping Stones across pool */}
          {[-0.95, 0, 0.95].map((sx) => (
            <mesh key={sx} position={[sx, 0.06, 0]} receiveShadow material={mats.offWhitePlaster}>
              <boxGeometry args={[0.72, 0.06, 1.55]} />
            </mesh>
          ))}
        </group>

        {/* Stepped Outdoor Amphitheater / Learning Courtyard */}
        <group position={[-9.2, 0.26, 5.2]}>
          {[0, 1, 2].map((s) => (
            <mesh key={s} position={[0, s * 0.16, -s * 0.55]} castShadow receiveShadow material={mats.wood}>
              <boxGeometry args={[3.4, 0.14, 0.52]} />
            </mesh>
          ))}
        </group>

        {/* Minimalist Teak & Steel Campus Benches */}
        {[-3.4, 3.4].map((bx) => (
          <group key={bx} position={[bx, 0.26, 6.2]}>
            <mesh position={[0, 0.22, 0]} castShadow material={mats.wood}>
              <boxGeometry args={[1.4, 0.08, 0.42]} />
            </mesh>
            <mesh position={[-0.55, 0.11, 0]} material={mats.darkMetal}>
              <boxGeometry args={[0.06, 0.22, 0.36]} />
            </mesh>
            <mesh position={[0.55, 0.11, 0]} material={mats.darkMetal}>
              <boxGeometry args={[0.06, 0.22, 0.36]} />
            </mesh>
          </group>
        ))}

        {/* Manicured Courtyard Hedges */}
        {[-5.6, 5.6].map((hx) => (
          <RoundedBox key={hx} args={[3.2, 0.46, 0.62]} radius={0.14} position={[hx, 0.48, 4.4]} castShadow receiveShadow material={mats.hedge} />
        ))}

        {/* Architectural Bollard Path Lights */}
        {[-2.8, 2.8].map((bx) =>
          [5.8, 7.6].map((bz) => (
            <group key={`${bx}-${bz}`} position={[bx, 0.26, bz]}>
              <mesh position={[0, 0.3, 0]} castShadow material={mats.darkMetal}>
                <boxGeometry args={[0.08, 0.6, 0.08]} />
              </mesh>
              <mesh position={[0, 0.54, 0]}>
                <boxGeometry args={[0.06, 0.05, 0.06]} />
                <meshStandardMaterial color="#ffe4a8" emissive="#ffc866" emissiveIntensity={1.6} />
              </mesh>
            </group>
          ))
        )}
      </group>

      {/* ============================================================ */}
      {/* 1. CENTRAL ACADEMIC PAVILION (Double-Height Atrium)          */}
      {/* ============================================================ */}
      <group position={[0, 0.26, 0]}>
        {/* Solid Concrete Core Volume */}
        <mesh position={[0, 1.05, -0.45]} castShadow receiveShadow material={mats.concrete}>
          <boxGeometry args={[8.2, 2.1, 3.3]} />
        </mesh>
        {/* Ground-Floor Recessed Glazed Curtain Wall */}
        <RecessedCurtainWall width={7.2} height={1.82} position={[0, 0.96, 1.68]} mullionCount={10} mats={mats} interiorMatsRef={interiorMatsRef} />
        <RecessedCurtainWall width={7.0} height={1.75} position={[0, 0.96, -2.14]} mullionCount={8} mats={mats} interiorMatsRef={interiorMatsRef} />

        {/* Projecting Entrance Timber-Soffit Canopy */}
        <mesh position={[0, 2.18, 0.68]} castShadow receiveShadow material={mats.wood}>
          <boxGeometry args={[9.4, 0.22, 5.8]} />
        </mesh>
        {/* Crisp Architectural Slab Fascia */}
        <mesh position={[0, 2.24, 0.68]} castShadow material={mats.offWhitePlaster}>
          <boxGeometry args={[9.52, 0.12, 5.92]} />
        </mesh>

        {/* Slender Structural Steel Pilotis supporting canopy */}
        {[-3.9, -1.3, 1.3, 3.9].map((cx) => (
          <mesh key={cx} position={[cx, 1.05, 3.05]} castShadow material={mats.darkMetal}>
            <cylinderGeometry args={[0.055, 0.055, 2.1, 14]} />
          </mesh>
        ))}

        {/* Upper-Level Cantilevered Studio Block */}
        <mesh position={[0.55, 3.25, 0.05]} castShadow receiveShadow material={mats.concrete}>
          <boxGeometry args={[8.6, 1.9, 4.1]} />
        </mesh>
        <RecessedCurtainWall width={7.8} height={1.6} position={[0.55, 3.25, 2.14]} mullionCount={11} mats={mats} interiorMatsRef={interiorMatsRef} withLouvers />

        {/* Rooftop Parapet Wall & Aluminum Coping */}
        <mesh position={[0.55, 4.3, 0.05]} castShadow receiveShadow material={mats.offWhitePlaster}>
          <boxGeometry args={[9.0, 0.22, 4.5]} />
        </mesh>
        <mesh position={[0.55, 4.44, 0.05]} material={mats.darkMetal}>
          <boxGeometry args={[9.08, 0.06, 4.58]} />
        </mesh>

        {/* Atrium Skylight Clerestory Monitor */}
        <mesh position={[0.4, 4.65, -0.2]} castShadow material={mats.darkMetal}>
          <boxGeometry args={[4.2, 0.36, 1.8]} />
        </mesh>
        <mesh position={[0.4, 4.84, -0.2]} material={mats.glass}>
          <boxGeometry args={[4.0, 0.04, 1.6]} />
        </mesh>

        {/* Rooftop Landscaped Planter */}
        <RoundedBox args={[2.8, 0.24, 1.0]} radius={0.06} position={[-2.1, 4.56, 1.35]} castShadow material={mats.hedge} />
      </group>

      {/* ============================================================ */}
      {/* 2. WEST ADMINISTRATION WING + GLASS SKYBRIDGE                */}
      {/* ============================================================ */}
      <group position={[-6.8, 0.26, 0.4]}>
        <mesh position={[0, 1.25, 0]} castShadow receiveShadow material={mats.concrete}>
          <boxGeometry args={[4.0, 2.5, 3.6]} />
        </mesh>
        <RecessedCurtainWall width={3.3} height={1.9} position={[0, 1.18, 1.84]} mullionCount={5} mats={mats} interiorMatsRef={interiorMatsRef} />
        <mesh position={[0, 2.6, 0.2]} castShadow material={mats.wood}>
          <boxGeometry args={[4.5, 0.2, 4.2]} />
        </mesh>
        <mesh position={[0, 2.72, 0.2]} material={mats.darkMetal}>
          <boxGeometry args={[4.58, 0.06, 4.28]} />
        </mesh>
        {/* Monumental Bronze Architectural Shear Wall */}
        <mesh position={[-2.04, 1.35, 0]} castShadow material={mats.bronzeMetal}>
          <boxGeometry args={[0.14, 2.7, 3.9]} />
        </mesh>
      </group>

      {/* Elevated Glass Skybridge */}
      <group position={[-4.55, 1.9, 0.1]}>
        <mesh castShadow material={mats.glass}>
          <boxGeometry args={[1.55, 1.05, 1.35]} />
        </mesh>
        <mesh position={[0, -0.55, 0]} material={mats.darkMetal}>
          <boxGeometry args={[1.65, 0.12, 1.45]} />
        </mesh>
        <mesh position={[0, 0.55, 0]} material={mats.darkMetal}>
          <boxGeometry args={[1.65, 0.1, 1.45]} />
        </mesh>
      </group>

      {/* ============================================================ */}
      {/* 3. EAST LIBRARY & MEDIA COMMONS                              */}
      {/* ============================================================ */}
      <group position={[6.8, 0.26, 0.2]}>
        <mesh position={[0, 1.38, 0]} castShadow receiveShadow material={mats.wood}>
          <boxGeometry args={[4.0, 2.76, 3.8]} />
        </mesh>
        <RecessedCurtainWall width={3.4} height={2.15} position={[0, 1.32, 1.94]} mullionCount={6} mats={mats} interiorMatsRef={interiorMatsRef} withLouvers />
        <mesh position={[0, 2.86, 0]} castShadow material={mats.darkMetal}>
          <boxGeometry args={[4.45, 0.2, 4.25]} />
        </mesh>
      </group>

      {/* ============================================================ */}
      {/* 4. SCIENCE & INNOVATION LABORATORY                           */}
      {/* ============================================================ */}
      <group position={[5.8, 0.26, -4.6]}>
        <mesh position={[0, 1.12, 0]} castShadow receiveShadow material={mats.offWhitePlaster}>
          <boxGeometry args={[4.8, 2.24, 3.0]} />
        </mesh>
        <RecessedCurtainWall width={4.2} height={1.65} position={[0, 1.1, 1.54]} mullionCount={7} mats={mats} interiorMatsRef={interiorMatsRef} />
        <mesh position={[0, 2.32, 0]} castShadow material={mats.darkMetal}>
          <boxGeometry args={[5.15, 0.18, 3.35]} />
        </mesh>
      </group>

      {/* ============================================================ */}
      {/* 5. AUDITORIUM & ACOUSTIC HALL                                */}
      {/* ============================================================ */}
      <group position={[-5.6, 0.26, -4.5]}>
        <mesh position={[0, 1.35, 0]} castShadow receiveShadow material={mats.concrete}>
          <boxGeometry args={[4.9, 2.7, 3.3]} />
        </mesh>
        <mesh position={[0, 1.25, 1.66]} material={mats.wood}>
          <boxGeometry args={[2.5, 2.0, 0.1]} />
        </mesh>
        <mesh position={[0, 2.78, 0]} castShadow material={mats.darkMetal}>
          <boxGeometry args={[5.25, 0.2, 3.65]} />
        </mesh>
      </group>

      {/* Multi-Sport Turf Court */}
      <group position={[0.2, 0.27, -4.9]}>
        <mesh receiveShadow>
          <boxGeometry args={[4.9, 0.04, 3.3]} />
          <meshStandardMaterial color="#42594e" roughness={0.92} />
        </mesh>
        <mesh position={[0, 0.025, 0]}>
          <boxGeometry args={[4.2, 0.01, 2.6]} />
          <meshStandardMaterial color="#516c5e" roughness={0.9} />
        </mesh>
      </group>

      {/* Natural Branching Trees */}
      {(isCompact ? trees.slice(0, 6) : trees).map((t, i) => (
        <ArchitecturalTree key={i} position={t.pos} scale={t.scale} tone={t.tone} />
      ))}

      {/* Subtle Ecosystem Connection Arcs (Scenes 05 & 07) */}
      <group ref={networkGroupRef}>
        {arcCurves.map((pts, i) => (
          <Line key={i} points={pts} color="#34d399" lineWidth={1.25} transparent opacity={0} />
        ))}
      </group>

      <ContactShadows position={[0, 0.27, 0]} opacity={0.36} scale={34} blur={2.4} far={10} />
    </>
  );
}

export function SchoolUniverseScene({
  scrollProgressRef,
  reducedMotion = false,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  reducedMotion?: boolean;
}) {
  const [webglAvailable, setWebglAvailable] = useState(true);
  const [isCompact, setIsCompact] = useState(false);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
      if (!gl) setWebglAvailable(false);
    } catch {
      setWebglAvailable(false);
    }
    const onResize = () => setIsCompact(window.innerWidth < 768);
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  if (!webglAvailable) {
    return (
      <div className="fixed inset-0 -z-10 bg-gradient-to-br from-[#F2ECE1] via-[#E9E4D9] to-[#CED8D1]" />
    );
  }

  return (
    <div className="fixed inset-0 -z-10 pointer-events-none">
      <Canvas
        shadows
        dpr={isCompact ? [1, 1.25] : [1, 2]}
        camera={{ position: [17.5, 5.2, 19.5], fov: 32, near: 0.1, far: 160 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
          powerPreference: "high-performance",
        }}
      >
        <CampusEnvironment
          scrollProgressRef={scrollProgressRef}
          reducedMotion={reducedMotion}
          isCompact={isCompact}
        />
      </Canvas>
    </div>
  );
}
