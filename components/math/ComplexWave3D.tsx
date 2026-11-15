"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { Box, Rotate3D } from "lucide-react";

type View = "perspective" | "real" | "imaginary";

function makeLine(points: THREE.Vector3[], color: number, opacity = 1, dashed = false) {
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material = dashed
    ? new THREE.LineDashedMaterial({ color, transparent: opacity < 1, opacity, dashSize: 0.12, gapSize: 0.09 })
    : new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity });
  const line = new THREE.Line(geometry, material);
  if (dashed) line.computeLineDistances();
  return line;
}

function textSprite(text: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 80;
  const context = canvas.getContext("2d")!;
  context.font = "600 30px sans-serif";
  context.fillStyle = "#5f5367";
  context.textAlign = "center";
  context.fillText(text, 128, 48);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true }));
  sprite.scale.set(1.4, 0.44, 1);
  return sprite;
}

export default function ComplexWave3D({ phase }: { phase: number }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const phaseRef = useRef(phase);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [view, setView] = useState<View>("perspective");

  useEffect(() => { phaseRef.current = phase; }, [phase]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    } catch {
      setStatus("error");
      return;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#f5f1f7");
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(7.8, 5.4, 8.2);
    cameraRef.current = camera;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.setAttribute("aria-label", "Frei drehbare 3D-Szene: Eine komplexe Schwingung als Spirale mit Cosinus- und Sinusprojektion");
    renderer.domElement.setAttribute("role", "img");
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 6;
    controls.maxDistance = 22;
    controls.target.set(0, 0, 0);
    controlsRef.current = controls;

    const floor = new THREE.GridHelper(9, 18, 0xb9adbf, 0xdad3df);
    floor.material.transparent = true;
    floor.material.opacity = 0.45;
    scene.add(floor);
    const backGrid = new THREE.GridHelper(9, 18, 0xc7bcc9, 0xe0d9e3);
    backGrid.rotation.x = Math.PI / 2;
    backGrid.material.transparent = true;
    backGrid.material.opacity = 0.35;
    scene.add(backGrid);

    scene.add(makeLine([new THREE.Vector3(-4.7, 0, 0), new THREE.Vector3(4.7, 0, 0)], 0x655b69));
    scene.add(makeLine([new THREE.Vector3(0, -2, 0), new THREE.Vector3(0, 2, 0)], 0x8d7f92));
    scene.add(makeLine([new THREE.Vector3(0, 0, -2), new THREE.Vector3(0, 0, 2)], 0x8d7f92));
    const timeLabel = textSprite("Zeit t"); timeLabel.position.set(4.7, 0.35, 0); scene.add(timeLabel);
    const realLabel = textSprite("Realteil"); realLabel.position.set(0, 2.2, 0); scene.add(realLabel);
    const imaginaryLabel = textSprite("Imaginärteil"); imaginaryLabel.position.set(0, 0.25, 2.15); scene.add(imaginaryLabel);

    const helix: THREE.Vector3[] = [];
    const realProjection: THREE.Vector3[] = [];
    const imaginaryProjection: THREE.Vector3[] = [];
    for (let i = 0; i <= 320; i++) {
      const t = (i / 320) * Math.PI * 4;
      const x = (t / (Math.PI * 4) - 0.5) * 8.6;
      const y = Math.cos(t) * 1.45;
      const z = Math.sin(t) * 1.45;
      helix.push(new THREE.Vector3(x, y, z));
      realProjection.push(new THREE.Vector3(x, y, 0));
      imaginaryProjection.push(new THREE.Vector3(x, 0, z));
    }
    scene.add(makeLine(helix, 0x76528c));
    scene.add(makeLine(realProjection, 0xe66f52, 0.85, true));
    scene.add(makeLine(imaginaryProjection, 0x4b9278, 0.85, true));

    for (let i = 0; i <= 4; i++) {
      const t = i * Math.PI;
      const x = (t / (Math.PI * 4) - 0.5) * 8.6;
      const ringPoints = Array.from({ length: 65 }, (_, j) => {
        const angle = (j / 64) * Math.PI * 2;
        return new THREE.Vector3(x, Math.cos(angle) * 1.45, Math.sin(angle) * 1.45);
      });
      scene.add(makeLine(ringPoints, 0xa792b3, 0.2));
    }

    const point = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 20), new THREE.MeshBasicMaterial({ color: 0x76528c }));
    const realPoint = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 16), new THREE.MeshBasicMaterial({ color: 0xe66f52 }));
    const imaginaryPoint = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 16), new THREE.MeshBasicMaterial({ color: 0x4b9278 }));
    scene.add(point, realPoint, imaginaryPoint);

    const realConnector = makeLine([new THREE.Vector3(), new THREE.Vector3()], 0xe66f52, 0.65, true);
    const imaginaryConnector = makeLine([new THREE.Vector3(), new THREE.Vector3()], 0x4b9278, 0.65, true);
    scene.add(realConnector, imaginaryConnector);

    const currentRing = makeLine(Array.from({ length: 65 }, (_, j) => {
      const angle = (j / 64) * Math.PI * 2;
      return new THREE.Vector3(0, Math.cos(angle) * 1.45, Math.sin(angle) * 1.45);
    }), 0x76528c, 0.5);
    scene.add(currentRing);

    const resize = () => {
      const width = mount.clientWidth;
      const height = Math.max(360, Math.min(510, width * 0.58));
      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      mount.style.height = `${height}px`;
    };
    const observer = new ResizeObserver(resize);
    observer.observe(mount);
    resize();

    let frame = 0;
    const render = () => {
      const t = phaseRef.current;
      const x = (t / (Math.PI * 4) - 0.5) * 8.6;
      const y = Math.cos(t) * 1.45;
      const z = Math.sin(t) * 1.45;
      point.position.set(x, y, z);
      realPoint.position.set(x, y, 0);
      imaginaryPoint.position.set(x, 0, z);
      currentRing.position.x = x;
      realConnector.geometry.setFromPoints([new THREE.Vector3(x, y, z), new THREE.Vector3(x, y, 0)]);
      realConnector.computeLineDistances();
      imaginaryConnector.geometry.setFromPoints([new THREE.Vector3(x, y, z), new THREE.Vector3(x, 0, z)]);
      imaginaryConnector.computeLineDistances();
      controls.update();
      renderer.render(scene, camera);
      frame = requestAnimationFrame(render);
    };
    render();
    setStatus("ready");

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      controls.dispose();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Line || object instanceof THREE.Sprite) {
          object.geometry?.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => { if (material instanceof THREE.SpriteMaterial) material.map?.dispose(); material.dispose(); });
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
      cameraRef.current = null;
      controlsRef.current = null;
    };
  }, []);

  const changeView = (next: View) => {
    setView(next);
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;
    if (next === "perspective") camera.position.set(7.8, 5.4, 8.2);
    if (next === "real") camera.position.set(0, 0.2, 11);
    if (next === "imaginary") camera.position.set(0, 11, 0.01);
    controls.target.set(0, 0, 0);
    controls.update();
  };

  return (
    <div className="complex-3d-wrap">
      <div className="view-toolbar"><span><Rotate3D size={15} /> Echte 3D-Ansicht</span><div role="group" aria-label="Kameraperspektive"><button type="button" aria-pressed={view === "perspective"} onClick={() => changeView("perspective")}>3D</button><button type="button" aria-pressed={view === "real"} onClick={() => changeView("real")}>Realteil</button><button type="button" aria-pressed={view === "imaginary"} onClick={() => changeView("imaginary")}>Imaginärteil</button></div></div>
      <div className="webgl-mount" ref={mountRef}>
        {status === "loading" && <div className="webgl-loading"><Box size={25} />3D-Szene wird aufgebaut …</div>}
        {status === "error" && <div className="webgl-loading">WebGL ist in diesem Browser nicht verfügbar. Die Formel und die Regler darunter funktionieren trotzdem.</div>}
        <div className="axis-legend"><span className="legend-helix">Spirale: z(t)</span><span className="legend-real">Cosinus: Realteil</span><span className="legend-imag">Sinus: Imaginärteil</span></div>
        <div className="orbit-hint">Ziehen zum Drehen · Zoomen mit Mausrad oder zwei Fingern</div>
      </div>
    </div>
  );
}
