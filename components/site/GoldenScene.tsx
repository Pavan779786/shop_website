"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export function GoldenScene() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
    } catch {
      setFailed(true);
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 0.3, 7.2);

    const ambient = new THREE.AmbientLight(0xffe6b0, 0.55);
    scene.add(ambient);
    const key = new THREE.PointLight(0xffd27a, 65, 30);
    key.position.set(4, 4, 6);
    scene.add(key);
    const rim = new THREE.PointLight(0xd4af37, 45, 25);
    rim.position.set(-5, -2, 3);
    scene.add(rim);
    const cool = new THREE.DirectionalLight(0x8a5a2b, 0.9);
    cool.position.set(-3, 4, -2);
    scene.add(cool);

    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    const root = new THREE.Group();
    scene.add(root);

    const goldMaterial = track(
      new THREE.MeshStandardMaterial({
        color: 0xd4af37,
        metalness: 0.95,
        roughness: 0.22,
        emissive: 0x4a3208,
        emissiveIntensity: 0.6,
      }),
    );
    const paleGold = track(
      new THREE.MeshStandardMaterial({ color: 0xffe08a, metalness: 0.85, roughness: 0.28, emissive: 0x3a2606, emissiveIntensity: 0.5 }),
    );
    const almondMaterial = track(new THREE.MeshStandardMaterial({ color: 0xb9783e, metalness: 0.35, roughness: 0.42 }));
    const cashewMaterial = track(new THREE.MeshStandardMaterial({ color: 0xf0d8a4, metalness: 0.25, roughness: 0.45 }));
    const pistachioMaterial = track(new THREE.MeshStandardMaterial({ color: 0xa8b970, metalness: 0.15, roughness: 0.5 }));

    const ringGeo = track(new THREE.TorusGeometry(2.25, 0.045, 12, 96));
    const ringA = new THREE.Mesh(ringGeo, goldMaterial);
    ringA.rotation.x = Math.PI / 2.35;
    root.add(ringA);
    const ringB = new THREE.Mesh(ringGeo, paleGold);
    ringB.scale.setScalar(0.8);
    ringB.rotation.x = Math.PI / 2.9;
    ringB.rotation.y = 0.5;
    root.add(ringB);

    const coreGeo = track(new THREE.IcosahedronGeometry(0.62, 1));
    const core = new THREE.Mesh(coreGeo, goldMaterial);
    core.position.y = -0.25;
    root.add(core);

    const almondGeo = track(new THREE.SphereGeometry(0.28, 22, 16));
    const cashewGeo = track(new THREE.TorusGeometry(0.24, 0.11, 10, 22, Math.PI * 1.35));
    const pistachioGeo = track(new THREE.SphereGeometry(0.23, 18, 12));

    type Floater = { mesh: THREE.Mesh; radius: number; angle: number; speed: number; y: number; bob: number; phase: number };
    const floaters: Floater[] = [];
    const materials = [almondMaterial, cashewMaterial, pistachioMaterial, goldMaterial];

    for (let i = 0; i < 11; i += 1) {
      const kind = i % 3;
      const geometry = kind === 0 ? almondGeo : kind === 1 ? cashewGeo : pistachioGeo;
      const mesh = new THREE.Mesh(geometry, materials[i % materials.length]);
      if (kind === 0) mesh.scale.set(1.35, 0.82, 0.78);
      if (kind === 2) mesh.scale.set(1.0, 0.9, 0.85);
      const angle = (i / 11) * Math.PI * 2;
      const radius = 2.15 + (i % 3) * 0.32;
      const y = -0.9 + ((i * 0.47) % 1) * 2.1;
      mesh.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
      mesh.rotation.set(angle, angle * 0.7, angle * 0.4);
      root.add(mesh);
      floaters.push({ mesh, radius, angle, speed: 0.12 + (i % 4) * 0.025, y, bob: 0.14 + (i % 3) * 0.04, phase: i * 1.3 });
    }

    const particleCount = 110;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
      const radius = 2.6 + Math.random() * 2.4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.cos(phi) * 0.75;
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
    }
    const particleGeo = track(new THREE.BufferGeometry());
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particleMat = track(
      new THREE.PointsMaterial({ color: 0xffdf80, size: 0.045, transparent: true, opacity: 0.8, depthWrite: false }),
    );
    const stars = new THREE.Points(particleGeo, particleMat);
    scene.add(stars);

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    let visible = true;
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        if (visible && !reduced) start();
      },
      { threshold: 0.05 },
    );
    intersectionObserver.observe(container);

    let raf = 0;
    let running = false;
    const clock = new THREE.Clock();

    const renderFrame = (elapsed: number) => {
      root.rotation.y = elapsed * 0.16;
      ringA.rotation.z = elapsed * 0.12;
      ringB.rotation.z = -elapsed * 0.18;
      core.rotation.y = elapsed * 0.35;
      core.rotation.x = Math.sin(elapsed * 0.6) * 0.15;
      for (const f of floaters) {
        const a = f.angle + elapsed * f.speed;
        f.mesh.position.x = Math.cos(a) * f.radius;
        f.mesh.position.z = Math.sin(a) * f.radius;
        f.mesh.position.y = f.y + Math.sin(elapsed * 0.9 + f.phase) * f.bob;
        f.mesh.rotation.x += 0.0025;
        f.mesh.rotation.z += 0.0015;
      }
      stars.rotation.y = -elapsed * 0.03;
      renderer.render(scene, camera);
    };

    const loop = () => {
      if (!running) return;
      renderFrame(clock.getElapsedTime());
      raf = window.requestAnimationFrame(loop);
    };

    const start = () => {
      if (running || reduced) return;
      running = true;
      clock.start();
      raf = window.requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      window.cancelAnimationFrame(raf);
    };

    const onVisibility = () => {
      if (document.hidden) stop();
      else if (visible) start();
    };
    document.addEventListener("visibilitychange", onVisibility);

    renderFrame(0);
    if (!reduced) start();

    return () => {
      stop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      for (const item of disposables) item.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) container.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div className="showcase-canvas-wrap" aria-hidden="true">
      {failed ? <div className="showcase-fallback">A Royal Collection</div> : null}
      <div ref={containerRef} style={{ position: "absolute", inset: 0 }} />
    </div>
  );
}
