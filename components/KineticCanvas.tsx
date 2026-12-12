'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { vertexShader, fragmentShader } from '@/lib/shaders';
import { soundEngine } from '@/lib/audio';
import FallbackCanvas from './FallbackCanvas';

interface KineticCanvasProps {
  activeWireframeMode?: boolean;
  shapeType?: 'icosahedron' | 'torus' | 'octahedron' | 'tetrahedron';
  isDarkTheme?: boolean;
  impulseNonce?: number;
}

export default function KineticCanvas({
  activeWireframeMode = true,
  shapeType = 'icosahedron',
  isDarkTheme = false,
  impulseNonce = 0,
}: KineticCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglSupported, setWebglSupported] = useState<boolean | null>(null);

  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  const meshRef = useRef<THREE.Mesh | null>(null);
  const wireframeMeshRef = useRef<THREE.LineSegments | null>(null);
  const particlesRef = useRef<THREE.Points | null>(null);
  const animFrameIdRef = useRef<number | null>(null);
  const isVisibleRef = useRef<boolean>(true);
  const wireframeModeRef = useRef<boolean>(activeWireframeMode);
  wireframeModeRef.current = activeWireframeMode;

  const pointerRef = useRef({
    currentX: 0,
    currentY: 0,
    targetX: 0,
    targetY: 0,
    prevX: 0,
    prevY: 0,
    velocity: 0,
    isDragging: false,
    dragStart: { x: 0, y: 0 },
    rotation: { x: 0.25, y: 0.35 },
    targetRotation: { x: 0.25, y: 0.35 },
  });

  const createGeometryForShape = useCallback((shape: string) => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    switch (shape) {
      case 'torus':
        return isMobile
          ? new THREE.TorusGeometry(1.15, 0.42, 16, 32)
          : new THREE.TorusGeometry(1.15, 0.42, 24, 48);
      case 'octahedron':
        return isMobile
          ? new THREE.OctahedronGeometry(1.5, 2)
          : new THREE.OctahedronGeometry(1.5, 3);
      case 'tetrahedron':
        return isMobile
          ? new THREE.TetrahedronGeometry(1.6, 2)
          : new THREE.TetrahedronGeometry(1.6, 3);
      case 'icosahedron':
      default:
        return isMobile
          ? new THREE.IcosahedronGeometry(1.45, 3)
          : new THREE.IcosahedronGeometry(1.45, 4);
    }
  }, []);

  useEffect(() => {
    if (meshRef.current) {
      const nextGeom = createGeometryForShape(shapeType);
      meshRef.current.geometry.dispose();
      meshRef.current.geometry = nextGeom;

      if (wireframeMeshRef.current) {
        wireframeMeshRef.current.geometry.dispose();
        wireframeMeshRef.current.geometry = new THREE.WireframeGeometry(nextGeom);
      }

      pointerRef.current.targetRotation.y += Math.PI * 0.35;
      pointerRef.current.velocity = Math.min(2.2, pointerRef.current.velocity + 0.9);
    }
  }, [shapeType, createGeometryForShape]);

  useEffect(() => {
    if (impulseNonce > 0) {
      pointerRef.current.velocity = 2.4;
      pointerRef.current.targetRotation.y += 0.9;
      pointerRef.current.targetRotation.x += 0.3;
    }
  }, [impulseNonce]);

  useEffect(() => {
    if (materialRef.current) {
      if (isDarkTheme) {
        materialRef.current.uniforms.uBaseColor.value.set('#222a3d');
        materialRef.current.uniforms.uAccentColor.value.set('#5e8bff');
        materialRef.current.uniforms.uDeepColor.value.set('#141720');
      } else {
        materialRef.current.uniforms.uBaseColor.value.set('#cbd4e6');
        materialRef.current.uniforms.uAccentColor.value.set('#2544d6');
        materialRef.current.uniforms.uDeepColor.value.set('#e8edf6');
      }
    }
    if (wireframeMeshRef.current) {
      const mat = wireframeMeshRef.current.material as THREE.LineBasicMaterial;
      mat.color.set(isDarkTheme ? 0x5e8bff : 0x2544d6);
      mat.opacity = isDarkTheme ? 0.28 : 0.35;
    }
    if (particlesRef.current) {
      const mat = particlesRef.current.material as THREE.PointsMaterial;
      mat.color.set(isDarkTheme ? 0x7da2ff : 0x2544d6);
      mat.opacity = isDarkTheme ? 0.55 : 0.35;
    }
  }, [isDarkTheme]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const testCanvas = document.createElement('canvas');
    const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
    if (!gl) {
      setWebglSupported(false);
      return;
    }
    setWebglSupported(true);

    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 320);
    const isMobile = width < 640;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
    camera.position.set(0, 0, 5.2);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglSupported(false);
      return;
    }

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75));
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const uniforms = {
      uTime: { value: 0 },
      uVelocity: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uScroll: { value: 0 },
      uMorph: { value: 0 },
      uWireframeMode: { value: wireframeModeRef.current ? 1 : 0 },
      uBaseColor: { value: new THREE.Color(isDarkTheme ? '#222a3d' : '#cbd4e6') },
      uAccentColor: { value: new THREE.Color(isDarkTheme ? '#5e8bff' : '#2544d6') },
      uDeepColor: { value: new THREE.Color(isDarkTheme ? '#141720' : '#e8edf6') },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
      transparent: true,
      side: THREE.DoubleSide,
    });
    materialRef.current = material;

    const initialGeom = createGeometryForShape(shapeType);
    const mesh = new THREE.Mesh(initialGeom, material);
    scene.add(mesh);
    meshRef.current = mesh;

    const wireframeGeom = new THREE.WireframeGeometry(initialGeom);
    const wireframeMat = new THREE.LineBasicMaterial({
      color: isDarkTheme ? 0x5e8bff : 0x2544d6,
      transparent: true,
      opacity: isDarkTheme ? 0.28 : 0.35,
    });
    const wireframeMesh = new THREE.LineSegments(wireframeGeom, wireframeMat);
    scene.add(wireframeMesh);
    wireframeMeshRef.current = wireframeMesh;

    const nodeCount = isMobile ? 220 : 480;
    const nodePositions = new Float32Array(nodeCount * 3);
    for (let i = 0; i < nodeCount; i += 1) {
      const r = 2.1 + Math.random() * 2.2;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      nodePositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      nodePositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      nodePositions[i * 3 + 2] = r * Math.cos(phi);
    }

    const particleGeom = new THREE.BufferGeometry();
    particleGeom.setAttribute('position', new THREE.BufferAttribute(nodePositions, 3));
    const particleMat = new THREE.PointsMaterial({
      size: 0.04,
      color: isDarkTheme ? 0x7da2ff : 0x2544d6,
      transparent: true,
      opacity: isDarkTheme ? 0.55 : 0.35,
    });
    const particles = new THREE.Points(particleGeom, particleMat);
    scene.add(particles);
    particlesRef.current = particles;

    const observer = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      pointerRef.current.targetX = nx;
      pointerRef.current.targetY = ny;

      if (pointerRef.current.isDragging) {
        const dx = e.clientX - pointerRef.current.dragStart.x;
        const dy = e.clientY - pointerRef.current.dragStart.y;
        pointerRef.current.targetRotation.y += dx * 0.008;
        pointerRef.current.targetRotation.x += dy * 0.008;
        pointerRef.current.dragStart = { x: e.clientX, y: e.clientY };
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      soundEngine.registerUserGesture();
      pointerRef.current.isDragging = true;
      pointerRef.current.dragStart = { x: e.clientX, y: e.clientY };
      soundEngine.playHoverBlip(580);
    };

    const handlePointerUp = () => {
      pointerRef.current.isDragging = false;
    };

    const handleResize = () => {
      if (!containerRef.current || !rendererRef.current || !cameraRef.current) return;
      const nextW = Math.max(containerRef.current.clientWidth, 280);
      const nextH = Math.max(containerRef.current.clientHeight, 320);
      cameraRef.current.aspect = nextW / nextH;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(nextW, nextH);
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointermove', handlePointerMove, { passive: true });
    domEl.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('resize', handleResize, { passive: true });

    let lastTimestamp = performance.now();
    let totalTime = 0;

    const renderFrame = (timestamp: number) => {
      animFrameIdRef.current = requestAnimationFrame(renderFrame);
      if (!isVisibleRef.current || document.hidden) return;

      const delta = Math.min((timestamp - lastTimestamp) / 1000, 0.1);
      lastTimestamp = timestamp;
      totalTime += prefersReduced ? 0 : delta;

      const p = pointerRef.current;
      p.currentX += (p.targetX - p.currentX) * 0.1;
      p.currentY += (p.targetY - p.currentY) * 0.1;

      const vx = p.targetX - p.prevX;
      const vy = p.targetY - p.prevY;
      const instantVel = Math.sqrt(vx * vx + vy * vy) * 28;
      p.velocity += (instantVel - p.velocity) * 0.1;
      p.velocity *= 0.96;
      p.prevX = p.targetX;
      p.prevY = p.targetY;

      p.rotation.x += (p.targetRotation.x - p.rotation.x) * 0.1;
      p.rotation.y += (p.targetRotation.y - p.rotation.y) * 0.1;

      const u = material.uniforms;
      u.uTime.value = totalTime;
      u.uVelocity.value = prefersReduced ? 0 : p.velocity;
      u.uPointer.value.set(p.currentX, p.currentY);
      u.uWireframeMode.value = THREE.MathUtils.lerp(
        u.uWireframeMode.value,
        wireframeModeRef.current ? 1.0 : 0.0,
        0.12
      );

      if (meshRef.current && wireframeMeshRef.current) {
        const autoSpin = prefersReduced ? 0 : totalTime * 0.22;
        meshRef.current.rotation.x = p.rotation.x;
        meshRef.current.rotation.y = autoSpin + p.rotation.y;
        wireframeMeshRef.current.visible = wireframeModeRef.current;
        wireframeMeshRef.current.rotation.copy(meshRef.current.rotation);
      }

      if (particlesRef.current && !prefersReduced) {
        particlesRef.current.rotation.y = totalTime * 0.04;
      }

      renderer.render(scene, camera);
    };

    animFrameIdRef.current = requestAnimationFrame(renderFrame);

    return () => {
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
      observer.disconnect();
      domEl.removeEventListener('pointermove', handlePointerMove);
      domEl.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('resize', handleResize);

      if (meshRef.current) meshRef.current.geometry.dispose();
      if (wireframeMeshRef.current) wireframeMeshRef.current.geometry.dispose();
      particleGeom.dispose();
      particleMat.dispose();
      wireframeMat.dispose();
      material.dispose();
      renderer.dispose();
      if (container.contains(domEl)) {
        container.removeChild(domEl);
      }
    };
  }, [createGeometryForShape, shapeType, isDarkTheme]);

  if (webglSupported === false) {
    return <FallbackCanvas />;
  }

  return (
    <div
      ref={containerRef}
      className="w-full h-full min-h-[340px] sm:min-h-[400px] cursor-grab active:cursor-grabbing bg-paper-2 border border-rule"
      role="region"
      aria-label="Interactive WebGL2 geometry and shader viewport (drag to rotate)"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') pointerRef.current.targetRotation.y += 0.25;
        if (e.key === 'ArrowLeft') pointerRef.current.targetRotation.y -= 0.25;
        if (e.key === 'ArrowUp') pointerRef.current.targetRotation.x -= 0.25;
        if (e.key === 'ArrowDown') pointerRef.current.targetRotation.x += 0.25;
      }}
    />
  );
}
