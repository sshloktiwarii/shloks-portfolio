'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ArrowUpRight, SlidersHorizontal } from '@phosphor-icons/react';
import { ProjectItem } from '@/lib/types';
import { activeNodeIndexFromProgress } from '@/lib/validation';
import { drive } from '@/lib/scroll-engine';
import { soundEngine } from '@/lib/audio';
import ExecutionCircuit from './ExecutionCircuit';
import ProjectVisualStage from './ProjectVisualStage';

interface World3DStageProps {
  projects: ProjectItem[];
  highlightedProjectId?: string;
  isDarkTheme: boolean;
  onInspectBlueprint: (project: ProjectItem) => void;
  onJumpToLab: (mode: 'ast' | 'cli', projectId?: string) => void;
}

const TUBULAR_SEGMENTS = 224;
const RADIAL_SEGMENTS = 8;

const STATION_POSITIONS = [
  new THREE.Vector3(-3.8, 0, 0),
  new THREE.Vector3(3.8, 0, -10),
  new THREE.Vector3(-3.8, 0, -20),
  new THREE.Vector3(3.8, 0, -30),
  new THREE.Vector3(-3.8, 0, -40),
  new THREE.Vector3(3.8, 0, -50),
  new THREE.Vector3(-3.8, 0, -60),
  new THREE.Vector3(3.8, 0, -70),
];

function computeStationRatios(curve: THREE.CatmullRomCurve3): number[] {
  const samples = 400;
  const pts = curve.getPoints(samples);
  const cum: number[] = [0];
  for (let i = 1; i < pts.length; i += 1) {
    const prev = pts[i - 1];
    const curr = pts[i];
    if (!prev || !curr) continue;
    cum.push((cum[i - 1] ?? 0) + prev.distanceTo(curr));
  }
  const total = cum[cum.length - 1] || 1;

  return STATION_POSITIONS.map((stationPos) => {
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < pts.length; i += 1) {
      const pt = pts[i];
      if (!pt) continue;
      const d = pt.distanceTo(stationPos);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    return (cum[bestIdx] ?? 0) / total;
  });
}

function makeLabelTexture(
  text: string,
  sub: string,
  dark: boolean,
  active: boolean
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 148;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const bg = dark ? '#1c2128' : '#ffffff';
    const border = active ? (dark ? '#e86a62' : '#b82924') : (dark ? '#39424e' : '#c6cfd6');
    const ink = dark ? '#f0f3f6' : '#182028';
    const muted = dark ? '#9da8b5' : '#53606e';
    const accent = dark ? '#e86a62' : '#b82924';

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = border;
    ctx.lineWidth = active ? 8 : 4;
    ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);

    if (active) {
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, 14, canvas.height);
    }

    ctx.fillStyle = ink;
    ctx.font = '700 40px ui-sans-serif, system-ui, -apple-system, sans-serif';
    ctx.fillText(text, 34, 68);
    ctx.fillStyle = active ? accent : muted;
    ctx.font = '600 24px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(sub, 34, 114);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function buildStationSilhouette(
  idx: number,
  bodyMat: THREE.Material,
  accentMat: THREE.Material,
  geometries: THREE.BufferGeometry[]
): THREE.Group {
  const g = new THREE.Group();
  const track = <T extends THREE.BufferGeometry>(geo: T): T => {
    geometries.push(geo);
    return geo;
  };

  // Shared plinth slab
  const plinth = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 0.36, 3.0)), bodyMat);
  plinth.position.y = 0.18;
  g.add(plinth);

  if (idx === 0) {
    // VouchProxy: twin shield slabs with a pass-through isolation gap
    const left = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 2.3, 2.0)), bodyMat);
    left.position.set(-0.55, 1.5, 0);
    const right = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 2.3, 2.0)), bodyMat);
    right.position.set(0.55, 1.5, 0);
    const gate = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 1.5, 1.2)), accentMat);
    gate.position.set(0, 1.4, 0);
    g.add(left, right, gate);
  } else if (idx === 1) {
    // SemCache: stacked sorted cache tiers
    for (let i = 0; i < 4; i += 1) {
      const w = 2.4 - i * 0.25;
      const tier = new THREE.Mesh(
        track(new THREE.BoxGeometry(w, 0.34, 1.8 - i * 0.15)),
        i === 3 ? accentMat : bodyMat
      );
      tier.position.y = 0.65 + i * 0.52;
      g.add(tier);
    }
  } else if (idx === 2) {
    // AgentVault: stepped snapshot plates
    for (let i = 0; i < 4; i += 1) {
      const plate = new THREE.Mesh(
        track(new THREE.BoxGeometry(2.1, 1.9 + i * 0.15, 0.24)),
        i === 3 ? accentMat : bodyMat
      );
      plate.position.set(-0.3 + i * 0.22, 1.35 + i * 0.08, -0.7 + i * 0.45);
      g.add(plate);
    }
  } else if (idx === 3) {
    // Sentinel-AI: tall monitor tower + SIGSTOP horizontal brake bar
    const tower = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 3.1, 1.1)), bodyMat);
    tower.position.y = 1.9;
    const bar = new THREE.Mesh(track(new THREE.BoxGeometry(2.5, 0.28, 1.5)), accentMat);
    bar.position.y = 2.45;
    g.add(tower, bar);
  } else if (idx === 4) {
    // VerciLumn: angled overlay plane over audio-bar base
    const base = new THREE.Mesh(track(new THREE.BoxGeometry(2.4, 0.22, 0.6)), bodyMat);
    base.position.set(0, 0.6, 0.65);
    const screen = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 1.75, 0.14)), bodyMat);
    screen.position.set(0, 1.7, -0.15);
    screen.rotation.x = -0.18;
    const strip = new THREE.Mesh(track(new THREE.BoxGeometry(2.1, 0.12, 0.18)), accentMat);
    strip.position.set(0, 1.7, -0.06);
    strip.rotation.x = -0.18;
    g.add(base, screen, strip);
  } else if (idx === 5) {
    // Optics Lab: core cylinder inside outer collar ring (representation of project, no slider toy)
    const collar = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.95, 0.16, 12, 32)),
      bodyMat
    );
    collar.position.y = 1.75;
    const core = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.32, 0.32, 2.5, 24)),
      accentMat
    );
    core.rotation.x = Math.PI / 2;
    core.position.y = 1.75;
    g.add(collar, core);
  } else if (idx === 6) {
    // Horizon: twin mirrored folio slabs
    const a = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 2.35, 1.75)), bodyMat);
    a.position.set(-0.78, 1.55, 0);
    a.rotation.y = 0.22;
    const b = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 2.35, 1.75)), bodyMat);
    b.position.set(0.78, 1.55, 0);
    b.rotation.y = -0.22;
    const link = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 0.12, 0.18)), accentMat);
    link.position.set(0, 1.55, 0);
    g.add(a, b, link);
  } else {
    // SIH 2026 PWA: interlocking offline sync cubes
    const offsets = [
      [-0.65, 0.9, -0.35],
      [0.65, 0.9, -0.35],
      [-0.65, 0.9, 0.45],
      [0, 1.8, 0.05],
    ];
    offsets.forEach(([x, y, z], k) => {
      const cube = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.95, 0.85, 0.72)),
        k === 3 ? accentMat : bodyMat
      );
      cube.position.set(x ?? 0, y ?? 1, z ?? 0);
      g.add(cube);
    });
  }

  return g;
}

export default function World3DStage({
  projects,
  highlightedProjectId,
  isDarkTheme,
  onInspectBlueprint,
  onJumpToLab,
}: World3DStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const activeIdxRef = useRef<number>(0);
  const progressRef = useRef<number>(0);
  const darkRef = useRef<boolean>(isDarkTheme);
  const ratiosRef = useRef<number[]>([]);
  const mountedRef = useRef<boolean>(false);
  const renderRef = useRef<((p: number) => void) | null>(null);
  const themeSyncRef = useRef<((dark: boolean) => void) | null>(null);

  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [showQuickCheck, setShowQuickCheck] = useState<boolean>(false);
  const [fallback2D, setFallback2D] = useState<boolean>(false);

  const activeProject = projects[activeIdx] ?? projects[0];

  useEffect(() => {
    darkRef.current = isDarkTheme;
    themeSyncRef.current?.(isDarkTheme);
    renderRef.current?.(progressRef.current);
  }, [isDarkTheme]);

  useEffect(() => {
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mqMotion.matches) {
      const raf = window.requestAnimationFrame(() => setFallback2D(true));
      return () => window.cancelAnimationFrame(raf);
    }

    const host = canvasHostRef.current;
    const stage = stageRef.current;
    if (!host || !stage) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      const raf = window.requestAnimationFrame(() => setFallback2D(true));
      return () => window.cancelAnimationFrame(raf);
    }

    const isTouch = Boolean(window.matchMedia('(pointer: coarse)').matches);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isTouch ? 1.5 : 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.replaceChildren(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.pointerEvents = 'none';

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.5, 220);

    const hemi = new THREE.HemisphereLight(0xffffff, 0xcad3dc, 1.3);
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
    keyLight.position.set(14, 24, 18);
    const rimLight = new THREE.DirectionalLight(0xdce6f2, 0.55);
    rimLight.position.set(-16, 12, -20);
    scene.add(hemi, keyLight, rimLight);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };

    const bodyInactiveMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xdfe5ea, roughness: 0.72, metalness: 0.08 })
    );
    const bodyActiveMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x26313c, roughness: 0.58, metalness: 0.14 })
    );
    const accentInactiveMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x8b98a5, roughness: 0.55, metalness: 0.15 })
    );
    const accentActiveMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xb82924, roughness: 0.36, metalness: 0.22 })
    );
    const baseRailMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xb8c2cc, roughness: 0.7, metalness: 0.1 })
    );
    const activeRailMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xb82924, roughness: 0.32, metalness: 0.2 })
    );
    const beaconMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xb82924, roughness: 0.25, metalness: 0.25 })
    );

    // Drafting-grid architectural floor
    let grid = new THREE.GridHelper(160, 48, 0xc4cdd6, 0xd8dfe6);
    grid.position.set(0, 0, -34);
    scene.add(grid);

    // Continuous serpentine CatmullRomCurve3 rail
    const curve = new THREE.CatmullRomCurve3(STATION_POSITIONS, false, 'catmullrom', 0.32);
    const ratios = computeStationRatios(curve);
    ratiosRef.current = ratios;

    const baseRailGeo = new THREE.TubeGeometry(curve, TUBULAR_SEGMENTS, 0.12, RADIAL_SEGMENTS, false);
    const activeRailGeo = new THREE.TubeGeometry(curve, TUBULAR_SEGMENTS, 0.21, RADIAL_SEGMENTS, false);
    geometries.push(baseRailGeo, activeRailGeo);

    const baseRailMesh = new THREE.Mesh(baseRailGeo, baseRailMat);
    baseRailMesh.position.y = 0.08;
    const activeRailMesh = new THREE.Mesh(activeRailGeo, activeRailMat);
    activeRailMesh.position.y = 0.09;
    activeRailGeo.setDrawRange(0, 0);
    scene.add(baseRailMesh, activeRailMesh);

    const beaconGeo = new THREE.SphereGeometry(0.46, 20, 20);
    geometries.push(beaconGeo);
    const beacon = new THREE.Mesh(beaconGeo, beaconMat);
    scene.add(beacon);

    // 8 unique machined station silhouettes + diegetic canvas labels
    const stationGroups: THREE.Group[] = [];
    const labelMeshes: THREE.Mesh[] = [];
    const labelPlaneGeo = new THREE.PlaneGeometry(4.4, 1.26);
    geometries.push(labelPlaneGeo);

    projects.slice(0, 8).forEach((proj, idx) => {
      const pos = STATION_POSITIONS[idx];
      if (!pos) return;
      const station = buildStationSilhouette(
        idx,
        idx === 0 ? bodyActiveMat : bodyInactiveMat,
        idx === 0 ? accentActiveMat : accentInactiveMat,
        geometries
      );
      station.position.copy(pos);
      scene.add(station);
      stationGroups.push(station);

      const tex = makeLabelTexture(
        `${String(idx + 1).padStart(2, '0')}  ${proj.shortName}`,
        proj.metrics[0]?.value ?? proj.year,
        darkRef.current,
        idx === 0
      );
      textures.push(tex);
      const labelMat = trackMat(new THREE.MeshBasicMaterial({ map: tex }));
      const labelMesh = new THREE.Mesh(labelPlaneGeo, labelMat);
      labelMesh.position.set(pos.x, 3.85, pos.z + 0.35);
      scene.add(labelMesh);
      labelMeshes.push(labelMesh);
    });

    const rebuildLabels = (active: number, dark: boolean) => {
      projects.slice(0, 8).forEach((proj, idx) => {
        const mesh = labelMeshes[idx];
        if (!mesh) return;
        const mat = mesh.material as THREE.MeshBasicMaterial;
        const old = mat.map;
        const next = makeLabelTexture(
          `${String(idx + 1).padStart(2, '0')}  ${proj.shortName}`,
          proj.metrics[0]?.value ?? proj.year,
          dark,
          idx === active
        );
        mat.map = next;
        mat.needsUpdate = true;
        if (old) {
          old.dispose();
          const i = textures.indexOf(old);
          if (i >= 0) textures[i] = next;
        }
      });
    };

    const recolorStations = (active: number) => {
      stationGroups.forEach((group, idx) => {
        const isAct = idx === active;
        const isReached = idx <= active;
        group.children.forEach((child, ci) => {
          if (!(child instanceof THREE.Mesh)) return;
          const usesAccent =
            (idx === 0 && ci === 3) ||
            (idx === 1 && ci === 4) ||
            (idx === 2 && ci === 4) ||
            (idx === 3 && ci === 2) ||
            (idx === 4 && ci === 3) ||
            (idx === 5 && ci === 2) ||
            (idx === 6 && ci === 3) ||
            (idx === 7 && ci === 4);
          if (usesAccent) {
            child.material = isAct ? accentActiveMat : isReached ? accentActiveMat : accentInactiveMat;
          } else {
            child.material = isAct ? bodyActiveMat : bodyInactiveMat;
          }
        });
      });
    };

    const applyTheme = (dark: boolean) => {
      const bgHex = dark ? 0x13161b : 0xf1f4f6;
      scene.background = new THREE.Color(bgHex);
      scene.fog = new THREE.Fog(bgHex, 44, 145);

      bodyInactiveMat.color.setHex(dark ? 0x262d36 : 0xdce3e9);
      bodyActiveMat.color.setHex(dark ? 0x414d5c : 0x222c37);
      accentInactiveMat.color.setHex(dark ? 0x5c6776 : 0x8b98a5);
      accentActiveMat.color.setHex(dark ? 0xe05b52 : 0xb82924);
      baseRailMat.color.setHex(dark ? 0x353e4a : 0xb6c1cb);
      activeRailMat.color.setHex(dark ? 0xe05b52 : 0xb82924);
      beaconMat.color.setHex(dark ? 0xe05b52 : 0xb82924);
      hemi.color.setHex(dark ? 0xdbe4ee : 0xffffff);
      hemi.groundColor.setHex(dark ? 0x14181f : 0xcad3dc);

      scene.remove(grid);
      grid.geometry.dispose();
      (grid.material as THREE.Material).dispose();
      grid = new THREE.GridHelper(
        160,
        48,
        dark ? 0x2a313b : 0xc4cdd6,
        dark ? 0x1f252d : 0xd9e0e7
      );
      grid.position.set(0, 0, -34);
      scene.add(grid);

      rebuildLabels(activeIdxRef.current, dark);
    };

    const resize = () => {
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      const aspect = w / h;
      const landscapeShort = h < 420 && aspect > 1.2;
      camera.aspect = aspect;
      camera.fov = aspect < 0.7 ? 58 : aspect < 1.05 ? 48 : landscapeShort ? 38 : 42;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };

    const targetLook = new THREE.Vector3();
    const renderAtProgress = (pRaw: number) => {
      const p = Math.max(0, Math.min(1, pRaw));
      progressRef.current = p;

      const segCount = Math.floor(p * TUBULAR_SEGMENTS);
      activeRailGeo.setDrawRange(0, segCount * RADIAL_SEGMENTS * 6);

      const pt = curve.getPointAt(p);
      beacon.position.set(pt.x, 0.48, pt.z);

      const aspect = camera.aspect;
      const portrait = aspect < 1.0;
      const landscapeShort = host.clientHeight < 420 && aspect > 1.2;
      const vTan = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
      const hTan = Math.max(0.18, vTan * aspect);
      const desiredHalfWidth = portrait ? 7.6 : landscapeShort ? 8.2 : 7.8;
      const camZOffset = THREE.MathUtils.clamp(
        desiredHalfWidth / hTan + (portrait ? 3.5 : 4.5),
        landscapeShort ? 23.0 : 21.0,
        40.0
      );
      const camYOffset = portrait
        ? THREE.MathUtils.clamp(camZOffset * 0.36, 8.6, 13.8)
        : landscapeShort
          ? 7.8
          : 8.8;
      const camXOffset = pt.x * (portrait ? 0.55 : 0.22);

      camera.position.set(camXOffset, camYOffset, pt.z + camZOffset);
      targetLook.set(
        pt.x * (portrait ? 0.68 : 0.4),
        portrait ? (host.clientHeight < 660 ? -2.4 : -1.65) : landscapeShort ? -1.4 : -0.85,
        pt.z + (portrait ? 1.5 : -1.5)
      );
      camera.lookAt(targetLook);

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p})`;
      }

      const nextIdx = activeNodeIndexFromProgress(p, ratios);
      const labelScale = portrait ? 0.8 : landscapeShort ? 0.72 : 0.84;
      labelMeshes.forEach((mesh, idx) => {
        mesh.visible = idx >= nextIdx;
        mesh.scale.setScalar(labelScale);
        mesh.quaternion.copy(camera.quaternion);
      });

      if (nextIdx !== activeIdxRef.current) {
        activeIdxRef.current = nextIdx;
        recolorStations(nextIdx);
        rebuildLabels(nextIdx, darkRef.current);
        setActiveIdx(nextIdx);
      }

      renderer.render(scene, camera);
    };

    themeSyncRef.current = applyTheme;
    renderRef.current = renderAtProgress;

    applyTheme(darkRef.current);
    recolorStations(0);
    resize();

    const stopDrive = drive(stage, (p) => {
      resize();
      renderAtProgress(p);
    });

    const onMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches) setFallback2D(true);
    };
    mqMotion.addEventListener('change', onMotionChange);

    return () => {
      stopDrive();
      mqMotion.removeEventListener('change', onMotionChange);
      renderRef.current = null;
      themeSyncRef.current = null;
      grid.geometry.dispose();
      (grid.material as THREE.Material).dispose();
      geometries.forEach((geo) => geo.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();
    };
  }, [projects]);

  const jumpToStation = (idx: number, smooth = false) => {
    const clampedIdx = Math.max(0, Math.min(projects.length - 1, idx));
    const ratio = ratiosRef.current[clampedIdx] ?? clampedIdx / Math.max(1, projects.length - 1);
    activeIdxRef.current = clampedIdx;
    setActiveIdx(clampedIdx);
    soundEngine.playMechanicalClick();

    renderRef.current?.(ratio);

    if (stageRef.current) {
      const stage = stageRef.current;
      const top = stage.getBoundingClientRect().top + window.scrollY;
      const span = Math.max(1, stage.offsetHeight - window.innerHeight);
      window.scrollTo({
        top: top + ratio * span,
        behavior: smooth ? 'smooth' : 'instant',
      });
    }
  };

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    if (!highlightedProjectId || fallback2D) return;
    const idx = projects.findIndex((p) => p.id === highlightedProjectId);
    if (idx < 0) return;
    const raf = window.requestAnimationFrame(() => jumpToStation(idx, true));
    return () => window.cancelAnimationFrame(raf);
  }, [highlightedProjectId, fallback2D]); // eslint-disable-line react-hooks/exhaustive-deps

  if (fallback2D) {
    return (
      <ExecutionCircuit
        projects={projects}
        highlightedProjectId={highlightedProjectId}
        onInspectBlueprint={onInspectBlueprint}
        onJumpToLab={onJumpToLab}
      />
    );
  }

  return (
    <section
      id="projects"
      className="border-b border-rule bg-paper scroll-mt-[64px]"
      aria-label="Scrollable 3D walkthrough of 8 projects"
    >
      <div ref={stageRef} className="relative h-[360svh] sm:h-[420svh]">
        <div className="sticky top-[64px] h-[calc(100svh-64px)] [@media(max-height:460px)]:top-[48px] [@media(max-height:460px)]:h-[calc(100svh-48px)] overflow-hidden bg-paper">
          {/* Full-bleed WebGL2 canvas (pointer-events-none keeps native phone touch scrolling flawless) */}
          <div
            ref={canvasHostRef}
            className="absolute inset-0 pointer-events-none"
            aria-hidden="true"
          />

          {/* Compact top HUD */}
          <div className="relative z-10 arch-shell pt-2.5 sm:pt-5 [@media(max-height:460px)]:pt-1.5 flex items-start justify-between gap-2 sm:gap-3 pointer-events-none">
            <div className="bg-paper-2 border border-rule px-2.5 py-1.5 sm:px-3 sm:py-2 [@media(max-height:460px)]:py-1 pointer-events-auto min-w-0">
              <h2 className="font-display text-sm sm:text-xl [@media(max-height:460px)]:text-sm font-bold text-ink leading-tight">
                Projects ({projects.length}) · 3D rail
              </h2>
              <p className="text-[11px] sm:text-xs text-muted mt-0.5 [@media(max-height:700px)]:hidden">
                Scroll to fly past each build, or tap a number below.
              </p>
            </div>
            <div className="bg-paper-2 border border-rule px-2.5 py-1.5 sm:px-3 sm:py-2 [@media(max-height:460px)]:py-1 font-mono text-xs font-bold text-accent tabular whitespace-nowrap shrink-0">
              {String(activeIdx + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
            </div>
          </div>

          {/* Pinned bottom HUD bar + 8-column chapter rail */}
          <div className="absolute inset-x-0 bottom-0 z-10 arch-shell pb-2.5 sm:pb-4 [@media(max-height:460px)]:pb-1.5 flex flex-col gap-1.5 sm:gap-2 [@media(max-height:460px)]:gap-1 pointer-events-none">
            {activeProject && (
              <div className="w-full bg-paper-2 border border-rule pointer-events-auto overflow-hidden">
                <div className="p-2.5 sm:px-5 sm:py-3.5 [@media(max-height:460px)]:py-1 [@media(max-height:460px)]:px-3 flex flex-col md:flex-row [@media(max-height:460px)]:flex-row md:items-center [@media(max-height:460px)]:items-center md:justify-between [@media(max-height:460px)]:justify-between gap-2 md:gap-5 [@media(max-height:460px)]:gap-3">
                  <div className="min-w-0 flex-1 space-y-0.5 sm:space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 [@media(max-height:460px)]:hidden">
                      <span className="font-mono text-[11px] sm:text-xs text-accent font-bold">
                        {activeProject.category} · {activeProject.year}
                      </span>
                      {activeProject.latencyLabel && (
                        <span className="font-mono text-[11px] sm:text-xs font-bold px-1.5 sm:px-2 py-0.5 bg-accent text-accent-ink whitespace-nowrap shrink-0 tabular">
                          {activeProject.latencyLabel}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-col md:flex-row md:items-baseline gap-0.5 md:gap-3 min-w-0">
                      <h3 className="font-display text-base sm:text-xl [@media(max-height:460px)]:text-sm font-bold text-ink shrink-0">
                        {activeProject.shortName}
                      </h3>
                      <p className="text-xs sm:text-sm text-ink-2 line-clamp-1 min-w-0 [@media(max-height:460px)]:hidden">
                        {activeProject.outcome}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 sm:flex-wrap sm:gap-1.5 shrink-0">
                    <button
                      type="button"
                      aria-label={`Proof and Blueprint for ${activeProject.shortName}`}
                      onClick={() => {
                        soundEngine.playDockSwoosh();
                        onInspectBlueprint(activeProject);
                      }}
                      className="arch-btn arch-btn-compact flex-1 sm:flex-none px-1.5 sm:px-3 text-[11px] sm:text-xs tracking-normal sm:tracking-[0.04em]"
                    >
                      Blueprint
                    </button>
                    <button
                      type="button"
                      aria-label={`Open ${activeProject.shortName} in Workbench`}
                      onClick={() => {
                        soundEngine.playMechanicalClick();
                        onJumpToLab(activeProject.id === 'proj-02' ? 'ast' : 'cli', activeProject.id);
                      }}
                      className="arch-btn arch-btn-secondary arch-btn-compact flex-auto sm:flex-none px-1.5 sm:px-3 text-[11px] sm:text-xs tracking-normal sm:tracking-[0.04em]"
                    >
                      Lab
                    </button>
                    <button
                      type="button"
                      aria-expanded={showQuickCheck}
                      aria-label={`Toggle quick check for ${activeProject.shortName}`}
                      onClick={() => {
                        soundEngine.playMechanicalClick();
                        setShowQuickCheck((v) => !v);
                      }}
                      className="arch-btn arch-btn-secondary arch-btn-compact flex-1 sm:flex-none px-1.5 sm:px-3 text-[11px] sm:text-xs tracking-normal sm:tracking-[0.04em]"
                    >
                      <SlidersHorizontal size={14} className="hidden sm:inline" aria-hidden="true" />
                      <span>{showQuickCheck ? 'Hide' : 'Check'}</span>
                    </button>
                    {activeProject.githubUrl ? (
                      <a
                        href={activeProject.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${activeProject.shortName} GitHub repository`}
                        className="arch-btn arch-btn-secondary arch-btn-compact flex-1 sm:flex-none px-1.5 sm:px-3 text-[11px] sm:text-xs tracking-normal sm:tracking-[0.04em]"
                      >
                        <span>GitHub</span>
                        <ArrowUpRight size={13} className="hidden sm:inline" aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                </div>

                {showQuickCheck && (
                  <div className="border-t border-rule max-h-[38svh] overflow-y-auto bg-paper">
                    <ProjectVisualStage
                      project={activeProject}
                      onJumpToLab={(mode) => onJumpToLab(mode, activeProject.id)}
                    />
                  </div>
                )}
              </div>
            )}

            <div className="bg-paper-2 border border-rule px-1 sm:px-2 pt-1.5 sm:pt-2 [@media(max-height:460px)]:pt-1 pb-0.5 sm:pb-1 [@media(max-height:460px)]:pb-0 pointer-events-auto">
              <div className="h-[2px] w-full bg-rule overflow-hidden mb-1 [@media(max-height:460px)]:mb-0.5">
                <div
                  ref={progressBarRef}
                  className="h-full w-full bg-accent origin-left"
                  style={{ transform: 'scaleX(0)' }}
                />
              </div>
              <div className="grid grid-cols-8 gap-0.5 sm:gap-1">
                {projects.map((proj, idx) => {
                  const active = idx === activeIdx;
                  return (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => jumpToStation(idx, false)}
                      aria-pressed={active}
                      aria-label={`Fly to station ${idx + 1}: ${proj.shortName}`}
                      className={`min-w-0 min-h-[44px] [@media(max-height:460px)]:min-h-[36px] px-0 sm:px-2 flex flex-col items-center justify-center gap-1 [@media(max-height:460px)]:gap-0.5 font-mono text-[11px] sm:text-xs transition-colors ${
                        active ? 'text-accent font-bold' : 'text-muted hover:text-ink'
                      }`}
                    >
                      <span
                        className={`block h-[3px] w-4 sm:w-6 ${active ? 'bg-accent' : 'bg-rule-2'}`}
                        aria-hidden="true"
                      />
                      <span className="tabular">{String(idx + 1).padStart(2, '0')}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
