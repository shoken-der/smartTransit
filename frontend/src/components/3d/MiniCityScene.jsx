import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

// Isometric 3D Miniature City on an Illuminated Pedestal
const CityContent = () => {
  const pinRef = useRef();
  const ringRef = useRef();
  const miniBusRef = useRef();

  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime();

    // Floating pulse for location marker pin
    if (pinRef.current) {
      pinRef.current.position.y = 2.4 + Math.sin(time * 2.5) * 0.15;
      pinRef.current.rotation.y += delta * 1.2;
    }

    // Outer neon ring rotation
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.4;
    }

    // Mini bus driving in a loop
    if (miniBusRef.current) {
      const angle = time * 0.8;
      const radius = 1.6;
      miniBusRef.current.position.x = Math.cos(angle) * radius;
      miniBusRef.current.position.z = Math.sin(angle) * radius;
      miniBusRef.current.rotation.y = -angle + Math.PI / 2;
    }
  });

  // Building heights and positions for miniature city grid
  const buildings = [
    { x: -0.8, z: -0.8, w: 0.5, d: 0.5, h: 1.4, color: '#0f244a' },
    { x: 0.8, z: -0.8, w: 0.6, d: 0.5, h: 1.8, color: '#132d5e' },
    { x: -0.9, z: 0.6, w: 0.5, d: 0.6, h: 1.2, color: '#0c1d3c' },
    { x: 0.9, z: 0.7, w: 0.55, d: 0.55, h: 1.6, color: '#16336b' },
    // Center landmark building (holds the giant holographic pin)
    { x: 0, z: 0, w: 0.8, d: 0.8, h: 2.1, color: '#1e3a8a' },
    // Smaller surrounding structures
    { x: -0.3, z: -1.1, w: 0.4, d: 0.4, h: 0.9, color: '#0c1b38' },
    { x: 0.4, z: -1.1, w: 0.4, d: 0.4, h: 1.1, color: '#0f2245' },
    { x: -1.1, z: -0.1, w: 0.4, d: 0.4, h: 0.8, color: '#0a162d' },
    { x: 1.1, z: 0.1, w: 0.4, d: 0.4, h: 1.0, color: '#11254a' }
  ];

  return (
    <group position={[0, -0.6, 0]}>
      {/* 1. Base Pedestal Platform */}
      <mesh position={[0, -0.2, 0]} receiveShadow>
        <cylinderGeometry args={[2.8, 3.1, 0.4, 48]} />
        <meshStandardMaterial
          color="#050c1e"
          metalness={0.9}
          roughness={0.2}
        />
      </mesh>

      {/* Neon Cyan Outer Edge Ring */}
      <mesh ref={ringRef} position={[0, -0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.7, 2.82, 64]} />
        <meshBasicMaterial color="#00f0ff" side={THREE.DoubleSide} />
      </mesh>

      {/* Ground City Grid Surface */}
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.65, 48]} />
        <meshStandardMaterial color="#08142c" roughness={0.6} metalness={0.4} />
      </mesh>

      {/* Road Loop */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.4, 1.8, 48]} />
        <meshBasicMaterial color="#00f0ff" opacity={0.25} transparent side={THREE.DoubleSide} />
      </mesh>

      {/* 2. City Buildings */}
      {buildings.map((b, i) => (
        <group key={i} position={[b.x, b.h / 2 + 0.02, b.z]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[b.w, b.h, b.d]} />
            <meshStandardMaterial
              color={b.color}
              metalness={0.7}
              roughness={0.25}
            />
          </mesh>
          {/* Illuminated rooftop edge */}
          <mesh position={[0, b.h / 2 + 0.01, 0]}>
            <boxGeometry args={[b.w * 0.95, 0.02, b.d * 0.95]} />
            <meshBasicMaterial color="#00f0ff" opacity={0.6} transparent />
          </mesh>
        </group>
      ))}

      {/* 3. Moving Mini Cyber Bus */}
      <group ref={miniBusRef} position={[1.6, 0.08, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.2, 0.12, 0.45]} />
          <meshStandardMaterial color="#00f0ff" emissive="#00f0ff" emissiveIntensity={0.5} />
        </mesh>
        {/* Headlight beam */}
        <mesh position={[0, 0, 0.25]}>
          <boxGeometry args={[0.16, 0.04, 0.02]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>

      {/* 4. Giant Holographic Location Pin Beacon on Center Landmark */}
      <group ref={pinRef} position={[0, 2.4, 0]}>
        {/* Pin Head */}
        <mesh position={[0, 0.4, 0]}>
          <sphereGeometry args={[0.35, 24, 24]} />
          <meshStandardMaterial
            color="#00f0ff"
            emissive="#00f0ff"
            emissiveIntensity={1.2}
            roughness={0.1}
          />
        </mesh>
        {/* Inner hollow hole for map pin effect */}
        <mesh position={[0, 0.4, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.72, 16]} />
          <meshBasicMaterial color="#050c1e" />
        </mesh>
        {/* Pin Cone Tip pointing down */}
        <mesh position={[0, 0.12, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.32, 0.48, 24]} />
          <meshStandardMaterial
            color="#00f0ff"
            emissive="#00f0ff"
            emissiveIntensity={1.0}
            roughness={0.1}
          />
        </mesh>
        {/* Holographic Signal Rings */}
        <mesh position={[0, -0.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.1, 0.6, 32]} />
          <meshBasicMaterial color="#00f0ff" opacity={0.4} transparent side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Ground Beacon Light Circle */}
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.2, 0.7, 32]} />
        <meshBasicMaterial color="#00f0ff" opacity={0.3} transparent side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

export const MiniCityScene = () => {
  return (
    <div style={{ width: '100%', height: '360px', position: 'relative' }}>
      <Canvas
        shadows
        camera={{ position: [4.2, 3.8, 4.2], fov: 38 }}
        style={{ width: '100%', height: '100%' }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.7} />
        <directionalLight position={[6, 8, 5]} intensity={1.5} color="#ffffff" castShadow />
        <pointLight position={[0, 3, 0]} intensity={2.0} color="#00f0ff" />
        <pointLight position={[-3, 2, -3]} intensity={1.0} color="#3b82f6" />

        <Float speed={1.2} rotationIntensity={0.05} floatIntensity={0.15}>
          <CityContent />
        </Float>

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate={true}
          autoRotateSpeed={1.0}
          maxPolarAngle={Math.PI / 2.3}
          minPolarAngle={Math.PI / 4}
        />
      </Canvas>
    </div>
  );
};

export default MiniCityScene;
