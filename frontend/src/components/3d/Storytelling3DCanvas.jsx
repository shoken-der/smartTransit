import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Stars } from '@react-three/drei';
import * as THREE from 'three';
import FuturisticBusModel from './FuturisticBusModel';

// 1. Holographic Wireframe Earth Globe (Hero stage 0 - 0.25)
const HolographicGlobe = ({ opacity = 1 }) => {
  const globeRef = useRef();
  const ring1 = useRef();
  const ring2 = useRef();

  useFrame((state, delta) => {
    if (globeRef.current) globeRef.current.rotation.y += delta * 0.15;
    if (ring1.current) ring1.current.rotation.z += delta * 0.2;
    if (ring2.current) ring2.current.rotation.x -= delta * 0.25;
  });

  if (opacity <= 0.01) return null;

  return (
    <group position={[2.2, 2.2, -4.2]}>
      <group ref={globeRef}>
        <mesh>
          <sphereGeometry args={[2.8, 36, 36]} />
          <meshBasicMaterial color="#00f0ff" wireframe transparent opacity={0.35 * opacity} />
        </mesh>
        <mesh>
          <sphereGeometry args={[2.7, 32, 32]} />
          <meshStandardMaterial color="#03102c" roughness={0.8} metalness={0.2} transparent opacity={0.85 * opacity} />
        </mesh>
        {/* Floating Pin Holograms */}
        <group position={[1.8, 1.4, 1.2]} rotation={[0, 0, -0.3]}>
          <mesh>
            <sphereGeometry args={[0.16, 16, 16]} />
            <meshBasicMaterial color="#00f0ff" transparent opacity={opacity} />
          </mesh>
          <mesh position={[0, -0.15, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.14, 0.25, 16]} />
            <meshBasicMaterial color="#00f0ff" transparent opacity={opacity} />
          </mesh>
        </group>
      </group>
      <mesh ref={ring1} rotation={[Math.PI / 4, 0, 0]}>
        <ringGeometry args={[3.2, 3.26, 64]} />
        <meshBasicMaterial color="#00f0ff" transparent opacity={0.5 * opacity} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={ring2} rotation={[-Math.PI / 3, Math.PI / 6, 0]}>
        <ringGeometry args={[3.5, 3.55, 64]} />
        <meshBasicMaterial color="#3b82f6" transparent opacity={0.4 * opacity} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

// 2. Isometric 3D Mini-City on Pedestal (Stage 0.25 - 0.50)
const MiniCityGroup = ({ opacity = 1 }) => {
  const pinRef = useRef();
  const ringRef = useRef();

  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime();
    if (pinRef.current) {
      pinRef.current.position.y = 2.4 + Math.sin(time * 2.5) * 0.15;
      pinRef.current.rotation.y += delta * 1.2;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.4;
    }
  });

  if (opacity <= 0.01) return null;

  const buildings = [
    { x: -0.8, z: -0.8, w: 0.5, d: 0.5, h: 1.4, color: '#0f244a' },
    { x: 0.8, z: -0.8, w: 0.6, d: 0.5, h: 1.8, color: '#132d5e' },
    { x: -0.9, z: 0.6, w: 0.5, d: 0.6, h: 1.2, color: '#0c1d3c' },
    { x: 0.9, z: 0.7, w: 0.55, d: 0.55, h: 1.6, color: '#16336b' },
    { x: 0, z: 0, w: 0.8, d: 0.8, h: 2.1, color: '#1e3a8a' },
    { x: -0.3, z: -1.1, w: 0.4, d: 0.4, h: 0.9, color: '#0c1b38' },
    { x: 0.4, z: -1.1, w: 0.4, d: 0.4, h: 1.1, color: '#0f2245' },
    { x: -1.1, z: -0.1, w: 0.4, d: 0.4, h: 0.8, color: '#0a162d' },
    { x: 1.1, z: 0.1, w: 0.4, d: 0.4, h: 1.0, color: '#11254a' }
  ];

  return (
    <group position={[0, -0.4, 0]}>
      {/* Base Pedestal */}
      <mesh position={[0, -0.2, 0]} receiveShadow>
        <cylinderGeometry args={[2.8, 3.1, 0.4, 48]} />
        <meshStandardMaterial color="#050c1e" metalness={0.9} roughness={0.2} transparent opacity={opacity} />
      </mesh>
      {/* Neon Edge Ring */}
      <mesh ref={ringRef} position={[0, -0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.7, 2.82, 64]} />
        <meshBasicMaterial color="#00f0ff" side={THREE.DoubleSide} transparent opacity={opacity} />
      </mesh>
      {/* Road Loop */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.4, 1.8, 48]} />
        <meshBasicMaterial color="#00f0ff" opacity={0.3 * opacity} transparent side={THREE.DoubleSide} />
      </mesh>
      {/* Buildings */}
      {buildings.map((b, i) => (
        <group key={i} position={[b.x, b.h / 2 + 0.02, b.z]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[b.w, b.h, b.d]} />
            <meshStandardMaterial color={b.color} metalness={0.7} roughness={0.25} transparent opacity={opacity} />
          </mesh>
          <mesh position={[0, b.h / 2 + 0.01, 0]}>
            <boxGeometry args={[b.w * 0.95, 0.02, b.d * 0.95]} />
            <meshBasicMaterial color="#00f0ff" opacity={0.6 * opacity} transparent />
          </mesh>
        </group>
      ))}
      {/* Giant Holographic Pin Beacon */}
      <group ref={pinRef} position={[0, 2.4, 0]}>
        <mesh position={[0, 0.4, 0]}>
          <sphereGeometry args={[0.35, 24, 24]} />
          <meshStandardMaterial color="#00f0ff" emissive="#00f0ff" emissiveIntensity={1.2} roughness={0.1} transparent opacity={opacity} />
        </mesh>
        <mesh position={[0, 0.12, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.32, 0.48, 24]} />
          <meshStandardMaterial color="#00f0ff" emissive="#00f0ff" emissiveIntensity={1.0} roughness={0.1} transparent opacity={opacity} />
        </mesh>
      </group>
    </group>
  );
};

// 3. Circular Rotating Hologram Turntable Platform (Stage 0.50 - 0.75)
const TurntablePlatform = ({ opacity = 1 }) => {
  const outerRing = useRef();
  const innerRing = useRef();

  useFrame((state, delta) => {
    if (outerRing.current) outerRing.current.rotation.z += delta * 0.6;
    if (innerRing.current) innerRing.current.rotation.z -= delta * 0.9;
  });

  if (opacity <= 0.01) return null;

  return (
    <group position={[0, -0.05, 0]}>
      {/* Dark Circular Platform Disc */}
      <mesh position={[0, -0.05, 0]}>
        <cylinderGeometry args={[3.2, 3.4, 0.1, 64]} />
        <meshStandardMaterial color="#07132e" metalness={0.8} roughness={0.3} transparent opacity={opacity} />
      </mesh>
      {/* Outer Cyan Ring */}
      <mesh ref={outerRing} position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.1, 3.25, 64]} />
        <meshBasicMaterial color="#00f0ff" transparent opacity={0.8 * opacity} side={THREE.DoubleSide} />
      </mesh>
      {/* Middle Blue Ring */}
      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.4, 2.5, 48]} />
        <meshBasicMaterial color="#2563eb" transparent opacity={0.6 * opacity} side={THREE.DoubleSide} />
      </mesh>
      {/* Inner Glowing Ring */}
      <mesh ref={innerRing} position={[0, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.6, 1.7, 36]} />
        <meshBasicMaterial color="#00f0ff" transparent opacity={0.7 * opacity} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

// 4. Multi-Level Futuristic Highway Grid & Light Streaks (Stage 0.75 - 1.0)
const HighwayInterchange = ({ opacity = 1 }) => {
  if (opacity <= 0.01) return null;

  return (
    <group position={[0, -0.1, 0]}>
      {/* Ground plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[50, 40]} />
        <meshStandardMaterial color="#030712" roughness={0.8} metalness={0.4} transparent opacity={opacity} />
      </mesh>
      {/* Highway Ribbons */}
      <mesh position={[-1, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0.3]}>
        <planeGeometry args={[6.0, 40]} />
        <meshStandardMaterial color="#07122b" roughness={0.5} metalness={0.5} transparent opacity={opacity} />
      </mesh>
      <mesh position={[-4.0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0.3]}>
        <planeGeometry args={[0.15, 40]} />
        <meshBasicMaterial color="#00f0ff" transparent opacity={opacity} />
      </mesh>
      <mesh position={[2.0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0.3]}>
        <planeGeometry args={[0.15, 40]} />
        <meshBasicMaterial color="#00f0ff" transparent opacity={opacity} />
      </mesh>
      {/* Overpass Bridge */}
      <mesh position={[0, 1.2, -4]} rotation={[-Math.PI / 2, 0.1, -0.5]}>
        <planeGeometry args={[4.5, 30]} />
        <meshStandardMaterial color="#0c1a38" roughness={0.6} metalness={0.6} transparent opacity={opacity} />
      </mesh>
      <mesh position={[0, 1.22, -4]} rotation={[-Math.PI / 2, 0.1, -0.5]}>
        <planeGeometry args={[0.1, 30]} />
        <meshBasicMaterial color="#3b82f6" transparent opacity={opacity} />
      </mesh>
      <gridHelper args={[50, 50, '#00f0ff', '#091530']} position={[0, 0.01, 0]} />
    </group>
  );
};

// Main 3D Scroll-Controlled Scene Controller
const ScrollControlledScene = ({ scrollProgress = 0 }) => {
  const cameraTarget = useRef(new THREE.Vector3(0, 1, 0));
  const busRef = useRef();

  // Interpolate stage opacities and transformations based on scrollProgress (0 to 1)
  // Stage 0 (0.00 - 0.25): Hero (Bus + Globe + Highway)
  // Stage 1 (0.25 - 0.50): Location (Mini-City Pedestal)
  // Stage 2 (0.50 - 0.75): Real-Time Tracking (Bus on Turntable Platform + ETA)
  // Stage 3 (0.75 - 1.00): Connected System & Final Departure (Overpass Highway + Bus departure)
  const p = Math.max(0, Math.min(1, scrollProgress));

  let stage0Opacity = 0;
  let stage1Opacity = 0;
  let stage2Opacity = 0;
  let stage3Opacity = 0;

  if (p < 0.25) {
    const t = p / 0.25;
    stage0Opacity = 1 - t * 0.3;
  } else if (p < 0.5) {
    const t = (p - 0.25) / 0.25;
    stage0Opacity = 1 - t;
    stage1Opacity = t;
  } else if (p < 0.75) {
    const t = (p - 0.5) / 0.25;
    stage1Opacity = 1 - t;
    stage2Opacity = t;
  } else {
    const t = (p - 0.75) / 0.25;
    stage2Opacity = 1 - t;
    stage3Opacity = t;
  }

  useFrame((state) => {
    // Dynamic Camera Flight Path across the 4 stages
    let targetCamX = 3.8;
    let targetCamY = 2.2;
    let targetCamZ = 5.2;

    if (p < 0.25) {
      // Stage 0: Gentle three-quarter hero angle
      targetCamX = 3.8 - p * 2.0;
      targetCamY = 2.2 + p * 1.5;
      targetCamZ = 5.2 - p * 1.0;
    } else if (p < 0.5) {
      // Stage 1: Isometric overhead perspective looking at Mini-City
      const t = (p - 0.25) / 0.25;
      targetCamX = THREE.MathUtils.lerp(3.3, 4.5, t);
      targetCamY = THREE.MathUtils.lerp(2.5, 4.2, t);
      targetCamZ = THREE.MathUtils.lerp(4.9, 4.5, t);
    } else if (p < 0.75) {
      // Stage 2: Sleek low turntable profile
      const t = (p - 0.5) / 0.25;
      targetCamX = THREE.MathUtils.lerp(4.5, 0.5, t);
      targetCamY = THREE.MathUtils.lerp(4.2, 1.6, t);
      targetCamZ = THREE.MathUtils.lerp(4.5, 5.5, t);
    } else {
      // Stage 3: Dynamic high-speed follow camera
      const t = (p - 0.75) / 0.25;
      targetCamX = THREE.MathUtils.lerp(0.5, 2.5, t);
      targetCamY = THREE.MathUtils.lerp(1.6, 2.2, t);
      targetCamZ = THREE.MathUtils.lerp(5.5, 6.2, t);
    }

    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, targetCamX, 0.08);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetCamY, 0.08);
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetCamZ, 0.08);
    state.camera.lookAt(0, 0.8, 0);
  });

  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight position={[8, 14, 10]} intensity={1.8} castShadow color="#ffffff" />
      <directionalLight position={[-10, 10, -8]} intensity={1.2} color="#00f0ff" />
      <pointLight position={[0, 3, 2]} intensity={2.2} color="#3b82f6" />
      <pointLight position={[2, 2, -2]} intensity={2.5} color="#00f0ff" />

      <Stars radius={35} depth={45} count={1400} factor={3} saturation={0.5} fade speed={1} />

      {/* 1. Hero Globe */}
      <HolographicGlobe opacity={stage0Opacity} />

      {/* 2. Mini-City (Stage 1) */}
      <MiniCityGroup opacity={stage1Opacity} />

      {/* 3. Turntable (Stage 2) */}
      <TurntablePlatform opacity={stage2Opacity} />

      {/* 4. Highway Interchange (Stage 0, 3) */}
      <HighwayInterchange opacity={Math.max(stage0Opacity, stage3Opacity)} />

      {/* The 3D Bus (visible in Stage 0, Stage 2, Stage 3) */}
      {(stage0Opacity > 0.05 || stage2Opacity > 0.05 || stage3Opacity > 0.05) && (
        <Float speed={1.5} rotationIntensity={0.06} floatIntensity={0.12}>
          <group ref={busRef}>
            <FuturisticBusModel
              scrollProgress={p}
              speed={1.5}
              isMoving={true}
            />
          </group>
        </Float>
      )}
    </>
  );
};

export const Storytelling3DCanvas = ({ scrollProgress = 0, height = '100%' }) => {
  return (
    <div style={{ width: '100%', height, position: 'relative' }}>
      <Canvas
        shadows
        camera={{ position: [3.8, 2.2, 5.2], fov: 42 }}
        style={{ width: '100%', height: '100%' }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <ScrollControlledScene scrollProgress={scrollProgress} />
      </Canvas>
    </div>
  );
};

export default Storytelling3DCanvas;
