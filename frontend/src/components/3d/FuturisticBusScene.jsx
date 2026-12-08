import React, { Suspense, useState, useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Float } from '@react-three/drei';
import * as THREE from 'three';
import FuturisticBusModel from './FuturisticBusModel';

// WebGL Fallback component for older devices
const WebGLFallback = () => (
  <div style={{
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'radial-gradient(circle, rgba(0,240,255,0.1) 0%, transparent 70%)',
    position: 'relative'
  }}>
    <div style={{
      width: 280,
      height: 140,
      border: '2px solid rgba(0,240,255,0.4)',
      borderRadius: 24,
      background: 'rgba(13,22,44,0.85)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '0 0 30px rgba(0,240,255,0.3)',
      backdropFilter: 'blur(10px)'
    }}>
      <span style={{ fontSize: '3rem', filter: 'drop-shadow(0 0 15px #00f0ff)' }}>🚌</span>
      <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#00f0ff', letterSpacing: '0.1em', marginTop: 8 }}>
        SMARTTRANSIT AUTONOMOUS FLEET
      </div>
    </div>
  </div>
);

// 1. Holographic 3D Globe with Wireframe Mesh, Latitude/Longitude Rings, and Floating Pin Beacons
const HolographicGlobe = () => {
  const globeGroup = useRef();
  const ring1 = useRef();
  const ring2 = useRef();

  useFrame((state, delta) => {
    if (globeGroup.current) {
      globeGroup.current.rotation.y += delta * 0.15;
    }
    if (ring1.current) {
      ring1.current.rotation.z += delta * 0.2;
    }
    if (ring2.current) {
      ring2.current.rotation.x -= delta * 0.25;
    }
  });

  return (
    <group position={[1.8, 2.2, -3.8]}>
      {/* Outer Glow Wireframe Sphere */}
      <group ref={globeGroup}>
        {/* Wireframe Mesh */}
        <mesh>
          <sphereGeometry args={[2.8, 36, 36]} />
          <meshBasicMaterial
            color="#00f0ff"
            wireframe={true}
            transparent={true}
            opacity={0.35}
          />
        </mesh>

        {/* Translucent Inner Globe Core */}
        <mesh>
          <sphereGeometry args={[2.7, 32, 32]} />
          <meshStandardMaterial
            color="#03102c"
            roughness={0.8}
            metalness={0.2}
            transparent={true}
            opacity={0.85}
          />
        </mesh>

        {/* Orbiting Location Pin Holograms on Globe Surface */}
        <group position={[1.8, 1.4, 1.2]} rotation={[0, 0, -0.3]}>
          <mesh>
            <sphereGeometry args={[0.16, 16, 16]} />
            <meshBasicMaterial color="#00f0ff" />
          </mesh>
          <mesh position={[0, -0.15, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.14, 0.25, 16]} />
            <meshBasicMaterial color="#00f0ff" />
          </mesh>
        </group>

        <group position={[-1.6, 1.2, 1.5]} rotation={[0, 0, 0.4]}>
          <mesh>
            <sphereGeometry args={[0.14, 16, 16]} />
            <meshBasicMaterial color="#38bdf8" />
          </mesh>
          <mesh position={[0, -0.12, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.12, 0.2, 16]} />
            <meshBasicMaterial color="#38bdf8" />
          </mesh>
        </group>
      </group>

      {/* Orbiting Equatorial Rings */}
      <mesh ref={ring1} rotation={[Math.PI / 4, 0, 0]}>
        <ringGeometry args={[3.2, 3.26, 64]} />
        <meshBasicMaterial color="#00f0ff" transparent opacity={0.5} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={ring2} rotation={[-Math.PI / 3, Math.PI / 6, 0]}>
        <ringGeometry args={[3.5, 3.55, 64]} />
        <meshBasicMaterial color="#3b82f6" transparent opacity={0.4} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

// 2. Curved Glowing Cyber Highway
const CurvedHighway = () => {
  return (
    <group position={[0, -0.1, 0]}>
      {/* Dark Road Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[50, 40]} />
        <meshStandardMaterial
          color="#040916"
          roughness={0.7}
          metalness={0.5}
        />
      </mesh>

      {/* Curved Neon Road Ribbon */}
      <mesh position={[-1, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0.25]}>
        <planeGeometry args={[5.5, 35]} />
        <meshStandardMaterial color="#07122b" roughness={0.4} metalness={0.6} />
      </mesh>

      {/* Cyan Neon Road Edge Light Stripes */}
      <mesh position={[-3.8, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0.25]}>
        <planeGeometry args={[0.12, 35]} />
        <meshBasicMaterial color="#00f0ff" />
      </mesh>
      <mesh position={[1.8, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0.25]}>
        <planeGeometry args={[0.12, 35]} />
        <meshBasicMaterial color="#00f0ff" />
      </mesh>

      {/* Road Center Dotted Line */}
      <mesh position={[-1.0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0.25]}>
        <planeGeometry args={[0.08, 35]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.6} />
      </mesh>

      {/* Cyber Grid Pattern */}
      <gridHelper args={[50, 50, '#00f0ff', '#091530']} position={[0, 0.01, 0]} />
    </group>
  );
};

export const FuturisticBusScene = ({
  scrollProgress = 0,
  interactive = true,
  enableOrbit = false,
  height = '580px',
  isMoving = true,
  speed = 1.0,
  showGlobe = true
}) => {
  const [hasWebGL, setHasWebGL] = useState(true);

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) setHasWebGL(false);
    } catch (e) {
      setHasWebGL(false);
    }
  }, []);

  if (!hasWebGL) {
    return (
      <div style={{ height, width: '100%', position: 'relative' }}>
        <WebGLFallback />
      </div>
    );
  }

  return (
    <div style={{ height, width: '100%', position: 'relative' }}>
      <Canvas
        shadows
        camera={{ position: [3.8, 2.2, 5.2], fov: 42 }}
        style={{ width: '100%', height: '100%', pointerEvents: interactive ? 'auto' : 'none' }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <Suspense fallback={null}>
          {/* Ambient & Directional Cyber Lights */}
          <ambientLight intensity={0.7} />
          <directionalLight
            position={[8, 14, 10]}
            intensity={1.8}
            castShadow
            shadow-mapSize={[1024, 1024]}
            color="#ffffff"
          />
          <directionalLight position={[-10, 10, -8]} intensity={1.2} color="#00f0ff" />
          <pointLight position={[0, 3, 2]} intensity={2.0} color="#3b82f6" />
          <pointLight position={[2, 2, -2]} intensity={2.5} color="#00f0ff" />

          {/* Starfield Particles */}
          <Stars radius={35} depth={45} count={1400} factor={3} saturation={0.5} fade speed={1} />

          {/* Glowing Holographic Wireframe Globe in Background */}
          {showGlobe && <HolographicGlobe />}

          {/* The 3D Bus with gentle hover & steering */}
          <Float speed={1.5} rotationIntensity={0.08} floatIntensity={0.15}>
            <FuturisticBusModel
              scrollProgress={scrollProgress}
              speed={speed}
              isMoving={isMoving}
            />
          </Float>

          {/* Curved Glowing Cyber Highway */}
          <CurvedHighway />

          {/* Orbit Controls (optional) */}
          {enableOrbit ? (
            <OrbitControls
              enableZoom={false}
              enablePan={false}
              maxPolarAngle={Math.PI / 2 - 0.05}
              minPolarAngle={Math.PI / 6}
              autoRotate={false}
            />
          ) : null}
        </Suspense>
      </Canvas>
    </div>
  );
};

export default FuturisticBusScene;
