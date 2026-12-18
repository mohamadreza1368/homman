import { Html, OrbitControls, useGLTF } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

import { enhanceOrganGeometry } from "@/features/viewer/meshQualityEngine";
import { useInterfaceLanguage } from "@/stores/interfaceLanguage";

export type MicroSceneKind = "nephron" | "hepatic_lobule" | "alveolus" | "dental";

export interface MicroAnatomy3DModalProps {
  initialScene?: MicroSceneKind;
  onClose: () => void;
}

function MicroStudioEnvironment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();
    const room = new RoomEnvironment();
    const target = pmrem.fromScene(room, 0.04);
    const prev = scene.environment;
    scene.environment = target.texture;
    scene.environmentIntensity = 0.58;
    room.dispose();
    pmrem.dispose();
    return () => {
      if (scene.environment === target.texture) scene.environment = prev;
      target.dispose();
    };
  }, [gl, scene]);
  return null;
}

function Nephron3DScene({ fa }: { fa: boolean }) {
  const pctCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.68, 0.45, 0),
        new THREE.Vector3(-0.35, 0.64, 0.14),
        new THREE.Vector3(-0.1, 0.34, -0.11),
        new THREE.Vector3(0.06, 0.56, 0.09),
        new THREE.Vector3(0.16, 0.16, 0),
        new THREE.Vector3(0.16, -0.84, 0),
        new THREE.Vector3(0.32, -0.96, 0),
        new THREE.Vector3(0.46, -0.84, 0),
        new THREE.Vector3(0.46, 0.25, 0),
        new THREE.Vector3(0.65, 0.52, 0.1),
        new THREE.Vector3(0.85, 0.35, -0.06),
        new THREE.Vector3(1.05, 0.42, 0),
      ]),
    [],
  );

  const collectingDuctCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.05, 0.72, 0),
        new THREE.Vector3(1.05, 0.0, 0),
        new THREE.Vector3(1.05, -1.04, 0),
      ]),
    [],
  );

  return (
    <group>
      {/* Bowman's Capsule (physically transmissive hydrated outer cup) */}
      <mesh position={[-0.85, 0.45, 0]}>
        <sphereGeometry args={[0.25, 64, 48, 0, Math.PI * 1.65]} />
        <meshPhysicalMaterial
          color="#fcd34d"
          transparent
          opacity={0.42}
          roughness={0.14}
          clearcoat={0.9}
          clearcoatRoughness={0.08}
          ior={1.4}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* High-Resolution Glomerular Capillary Tuft */}
      <mesh position={[-0.85, 0.45, 0]}>
        <torusKnotGeometry args={[0.115, 0.028, 160, 28, 2, 3]} />
        <meshPhysicalMaterial
          color="#e11d48"
          roughness={0.22}
          clearcoat={0.85}
          clearcoatRoughness={0.12}
        />
      </mesh>
      {/* Afferent & Efferent Arterioles */}
      <mesh position={[-1.18, 0.52, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.033, 0.033, 0.46, 32]} />
        <meshPhysicalMaterial color="#dc2626" roughness={0.24} clearcoat={0.8} />
      </mesh>
      <mesh position={[-1.15, 0.36, 0.05]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.023, 0.023, 0.43, 32]} />
        <meshPhysicalMaterial color="#ef4444" roughness={0.24} clearcoat={0.8} />
      </mesh>

      {/* Nephron Tubule (PCT -> Loop of Henle -> DCT) */}
      <mesh>
        <tubeGeometry args={[pctCurve, 180, 0.044, 28, false]} />
        <meshPhysicalMaterial
          color="#f59e0b"
          roughness={0.28}
          clearcoat={0.72}
          clearcoatRoughness={0.16}
        />
      </mesh>

      {/* Collecting Duct */}
      <mesh>
        <tubeGeometry args={[collectingDuctCurve, 64, 0.072, 32, false]} />
        <meshPhysicalMaterial
          color="#38bdf8"
          roughness={0.24}
          clearcoat={0.78}
          clearcoatRoughness={0.14}
        />
      </mesh>

      <Html position={[-0.85, 0.78, 0]} center>
        <span className="whitespace-nowrap rounded-full border border-rose-500/40 bg-slate-950/90 px-2 py-0.5 text-[10px] text-rose-200">
          {fa ? "گلومرول و کپسول بومن" : "Glomerulus & Bowman"}
        </span>
      </Html>
      <Html position={[0.3, -1.1, 0]} center>
        <span className="whitespace-nowrap rounded-full border border-amber-500/40 bg-slate-950/90 px-2 py-0.5 text-[10px] text-amber-200">
          {fa ? "قوس هنله (Loop of Henle)" : "Loop of Henle"}
        </span>
      </Html>
      <Html position={[1.05, 0.82, 0]} center>
        <span className="whitespace-nowrap rounded-full border border-sky-500/40 bg-slate-950/90 px-2 py-0.5 text-[10px] text-sky-200">
          {fa ? "مجرای جمع‌کننده" : "Collecting Duct"}
        </span>
      </Html>
    </group>
  );
}

function HepaticLobule3DScene({ fa }: { fa: boolean }) {
  const { corners, lobuleGeometry } = useMemo(() => {
    const arr: [number, number][] = [];
    const hexShape = new THREE.Shape();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const x = Math.cos(a) * 0.88;
      const z = Math.sin(a) * 0.88;
      arr.push([x, z]);
      if (i === 0) hexShape.moveTo(x * 0.96, z * 0.96);
      else hexShape.lineTo(x * 0.96, z * 0.96);
    }
    hexShape.closePath();

    const extrude = new THREE.ExtrudeGeometry(hexShape, {
      depth: 0.44,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.045,
      bevelSegments: 8,
      curveSegments: 24,
    });
    extrude.rotateX(Math.PI / 2);
    extrude.center();
    return { corners: arr, lobuleGeometry: extrude };
  }, []);

  return (
    <group rotation={[0.42, 0.32, 0]}>
      {/* Smooth Beveled Hexagonal Hepatocyte Parenchyma */}
      <mesh geometry={lobuleGeometry}>
        <meshPhysicalMaterial
          color="#8c4a32"
          transparent
          opacity={0.58}
          roughness={0.32}
          clearcoat={0.68}
          clearcoatRoughness={0.18}
        />
      </mesh>
      {/* Central Vein */}
      <mesh>
        <cylinderGeometry args={[0.105, 0.105, 0.68, 36]} />
        <meshPhysicalMaterial color="#2563eb" roughness={0.22} clearcoat={0.82} />
      </mesh>
      {/* Radiating Hepatic Sinusoids + 6 Portal Triads */}
      {corners.map(([x, z], idx) => {
        const angle = Math.atan2(z, x);
        return (
          <group key={idx}>
            <mesh
              position={[x * 0.48, 0, z * 0.48]}
              rotation={[0, -angle, Math.PI / 2]}
            >
              <cylinderGeometry args={[0.018, 0.024, 0.78, 18]} />
              <meshPhysicalMaterial
                color="#7c3aed"
                transparent
                opacity={0.75}
                roughness={0.26}
                clearcoat={0.7}
              />
            </mesh>
            <group position={[x, 0, z]}>
              <mesh position={[0.04, 0, 0]}>
                <cylinderGeometry args={[0.046, 0.046, 0.64, 24]} />
                <meshPhysicalMaterial color="#3b82f6" roughness={0.22} clearcoat={0.8} />
              </mesh>
              <mesh position={[-0.04, 0, 0.03]}>
                <cylinderGeometry args={[0.026, 0.026, 0.64, 24]} />
                <meshPhysicalMaterial color="#dc2626" roughness={0.22} clearcoat={0.8} />
              </mesh>
              <mesh position={[-0.02, 0, -0.04]}>
                <cylinderGeometry args={[0.023, 0.023, 0.64, 24]} />
                <meshPhysicalMaterial color="#16a34a" roughness={0.24} clearcoat={0.8} />
              </mesh>
            </group>
          </group>
        );
      })}
      <Html position={[0, 0.48, 0]} center>
        <span className="whitespace-nowrap rounded-full border border-sky-500/40 bg-slate-950/90 px-2 py-0.5 text-[10px] text-sky-200">
          {fa ? "ورید مرکزی و سینوزوئیدها (Zone 3)" : "Central Vein & Sinusoids (Zone 3)"}
        </span>
      </Html>
      <Html position={[0.95, 0.38, 0]} center>
        <span className="whitespace-nowrap rounded-full border border-emerald-500/40 bg-slate-950/90 px-2 py-0.5 text-[10px] text-emerald-200">
          {fa ? "تریاد پورتال (ورید پورت، شریان، صفرا)" : "Portal Triad (Zone 1)"}
        </span>
      </Html>
    </group>
  );
}

function Alveolus3DScene({ fa }: { fa: boolean }) {
  const sacs: [number, number, number, number][] = [
    [0, -0.08, 0, 0.27],
    [0.31, -0.2, 0.15, 0.24],
    [-0.31, -0.2, 0.13, 0.25],
    [0.2, -0.35, -0.21, 0.25],
    [-0.21, -0.35, -0.2, 0.24],
    [0, -0.46, 0.14, 0.27],
    [0.22, -0.48, 0.12, 0.21],
    [-0.22, -0.46, 0.14, 0.21],
  ];

  return (
    <group>
      {/* Terminal Respiratory Bronchiole */}
      <mesh position={[0, 0.48, 0]}>
        <cylinderGeometry args={[0.14, 0.165, 0.72, 36]} />
        <meshPhysicalMaterial
          color="#e2b4bd"
          roughness={0.3}
          clearcoat={0.72}
          clearcoatRoughness={0.16}
        />
      </mesh>
      {/* High-Resolution Surfactant-Coated Alveolar Sacs */}
      {sacs.map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]}>
          <sphereGeometry args={[r, 44, 44]} />
          <meshPhysicalMaterial
            color="#fda4af"
            transparent
            opacity={0.82}
            roughness={0.22}
            clearcoat={0.85}
            clearcoatRoughness={0.12}
          />
        </mesh>
      ))}
      {/* Dense Pulmonary Capillary Basket */}
      <mesh position={[0, -0.29, 0]}>
        <torusKnotGeometry args={[0.38, 0.02, 160, 24, 3, 4]} />
        <meshPhysicalMaterial color="#dc2626" roughness={0.22} clearcoat={0.84} />
      </mesh>
      <Html position={[0, 0.92, 0]} center>
        <span className="whitespace-nowrap rounded-full border border-pink-500/40 bg-slate-950/90 px-2 py-0.5 text-[10px] text-pink-200">
          {fa ? "برونشیول تنفسی" : "Respiratory Bronchiole"}
        </span>
      </Html>
      <Html position={[0, -0.84, 0]} center>
        <span className="whitespace-nowrap rounded-full border border-rose-500/40 bg-slate-950/90 px-2 py-0.5 text-[10px] text-rose-200">
          {fa ? "کیسه‌های آلوئولی و شبکهٔ مویرگی" : "Alveolar Sacs & Capillary Bed"}
        </span>
      </Html>
    </group>
  );
}

function Dental3DScene() {
  const core = useGLTF("/anatomy/dental/core.glb", "/draco/") as unknown as {
    scene: THREE.Group;
  };
  const nv = useGLTF("/anatomy/dental/neurovascular.glb", "/draco/") as unknown as {
    scene: THREE.Group;
  };

  useEffect(() => {
    for (const root of [core.scene, nv.scene]) {
      root.traverse((obj) => {
        if (obj instanceof THREE.Mesh && obj.geometry instanceof THREE.BufferGeometry) {
          obj.geometry = enhanceOrganGeometry(obj.geometry, "skeletal");
          if (obj.material instanceof THREE.MeshStandardMaterial) {
            obj.material.envMapIntensity = 0.85;
            obj.material.roughness = Math.min(obj.material.roughness, 0.35);
          }
        }
      });
    }
  }, [core.scene, nv.scene]);

  return (
    <group scale={0.015} position={[0, -0.3, 0]}>
      <primitive object={core.scene} />
      <primitive object={nv.scene} />
    </group>
  );
}

export function MicroAnatomy3DModal({
  initialScene = "nephron",
  onClose,
}: MicroAnatomy3DModalProps) {
  const fa = useInterfaceLanguage((s) => s.language === "fa");
  const [scene, setScene] = useState<MicroSceneKind>(initialScene);

  const tabs: { id: MicroSceneKind; labelFa: string; labelEn: string }[] = [
    { id: "nephron", labelFa: "نفرون کلیه", labelEn: "Renal Nephron" },
    { id: "hepatic_lobule", labelFa: "لوبول کبد", labelEn: "Hepatic Lobule" },
    { id: "alveolus", labelFa: "آلوئول ریه", labelEn: "Lung Alveolus" },
    { id: "dental", labelFa: "دندان و عصب فک", labelEn: "Dental Micro-View" },
  ];

  return (
    <div
      dir={fa ? "rtl" : "ltr"}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md"
    >
      <div className="flex h-[580px] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-teal-500/40 bg-slate-950 shadow-2xl ring-1 ring-white/10">
        <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
          <div>
            <h2 className="text-sm font-bold text-teal-300">
              {fa
                ? "نمایشگر سه‌بعدی میکروآناتومی و بافت‌شناسی"
                : "3D Micro-Anatomy & Histology Sub-Viewer"}
            </h2>
            <p className="text-[11px] text-slate-400">
              {fa ? "با کشیدن ماوس بچرخانید و اسکرول کنید" : "Drag to orbit, scroll to zoom"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-slate-700 px-3 py-1 text-xs text-slate-300 transition hover:border-teal-400/50 hover:bg-slate-800 hover:text-white"
          >
            {fa ? "بستن ✕" : "Close ✕"}
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 border-b border-slate-800 bg-slate-950/60 px-4 py-2">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setScene(t.id)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                scene === t.id
                  ? "bg-teal-400 text-slate-950 font-semibold shadow-sm"
                  : "bg-slate-900 text-slate-300 hover:text-white"
              }`}
            >
              {fa ? t.labelFa : t.labelEn}
            </button>
          ))}
        </div>

        <div className="relative flex-1 bg-[#070d12]">
          <Canvas
            camera={{ position: [0, -0.05, 3.15], fov: 42 }}
            dpr={[1, 2.5]}
            gl={{
              antialias: true,
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.08,
            }}
          >
            <MicroStudioEnvironment />
            <ambientLight intensity={0.55} />
            <hemisphereLight args={["#dbeafe", "#1f1916", 0.32]} />
            <directionalLight position={[3, 4, 5]} intensity={1.45} />
            <directionalLight position={[-3, -2, -4]} intensity={0.5} color="#a8cfe8" />
            <Suspense fallback={null}>
              {scene === "nephron" && <Nephron3DScene fa={fa} />}
              {scene === "hepatic_lobule" && <HepaticLobule3DScene fa={fa} />}
              {scene === "alveolus" && <Alveolus3DScene fa={fa} />}
              {scene === "dental" && <Dental3DScene />}
            </Suspense>
            <OrbitControls enableDamping />
          </Canvas>
        </div>
      </div>
    </div>
  );
}
