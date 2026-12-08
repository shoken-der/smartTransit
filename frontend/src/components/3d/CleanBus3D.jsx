import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import RealBusModel from './RealBusModel';

// Realistic Studio Asphalt Pedestal with Multi-Colored Neon Ring
const StudioPedestal = () => {
  const ring1 = useRef();
  const ring2 = useRef();

  useFrame((_, delta) => {
    if (ring1.current) ring1.current.rotation.z += delta * 0.15;
    if (ring2.current) ring2.current.rotation.z -= delta * 0.2;
  });

  return (
    <group position={[0, -0.05, 0]}>
      {/* Dark Studio Asphalt Platform */}
      <mesh position={[0, -0.06, 0]} receiveShadow>
        <cylinderGeometry args={[5.2, 5.5, 0.12, 64]} />
        <meshStandardMaterial
          color="#080d1a"
          roughness={0.7}
          metalness={0.3}
        />
      </mesh>

      {/* Vibrant Cyan Accent Ring */}
      <mesh ref={ring1} position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[4.9, 4.96, 64]} />
        <meshBasicMaterial color="#06b6d4" side={THREE.DoubleSide} />
      </mesh>

      {/* Outer Emerald Green Accent Ring */}
      <mesh ref={ring2} position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[5.1, 5.14, 64]} />
        <meshBasicMaterial color="#10b981" side={THREE.DoubleSide} />
      </mesh>

      {/* Road Lane Dashes beneath bus */}
      {[-3, -1.5, 0, 1.5, 3].map((z, i) => (
        <mesh key={i} position={[0, 0.02, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.12, 0.7]} />
          <meshBasicMaterial color="#ffffff" opacity={0.35} transparent />
        </mesh>
      ))}
    </group>
  );
};

export const CleanBus3D = ({ height = '100%' }) => {
  return (
    <div style={{ width: '100%', height, position: 'relative' }}>
      <Canvas
        camera={{ position: [7.0, 3.2, 7.2], fov: 44 }}
        style={{ width: '100%', height: '100%' }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        {/* Vibrant Multi-Color Studio Lighting */}
        <ambientLight intensity={0.9} />
        {/* Crisp White Key Light */}
        <directionalLight position={[10, 14, 12]} intensity={2.2} color="#ffffff" castShadow />
        {/* Electric Cyan Fill Light */}
        <directionalLight position={[-8, 8, 6]} intensity={1.8} color="#06b6d4" />
        {/* Golden Amber Sunset Rim Light */}
        <directionalLight position={[-6, 6, -10]} intensity={1.6} color="#f59e0b" />
        {/* Royal Violet / Indigo Backlight */}
        <directionalLight position={[8, 10, -8]} intensity={1.4} color="#818cf8" />
        {/* Underbody Emerald Accent Point */}
        <pointLight position={[0, 0.5, 0]} intensity={2.0} color="#10b981" />

        {/* The Real Colorful Transit Bus */}
        <Float speed={1.0} rotationIntensity={0.02} floatIntensity={0.05}>
          <RealBusModel />
        </Float>

        {/* Studio Turntable Platform */}
        <StudioPedestal />

        {/* Centered Vertical OrbitControls (target=[0, 1.15, 0] centers the bus height!) */}
        <OrbitControls
          target={[0, 1.15, 0]}
          enableZoom={false}
          enablePan={false}
          autoRotate={true}
          autoRotateSpeed={0.9}
          maxPolarAngle={Math.PI / 2.05}
          minPolarAngle={Math.PI / 4.8}
        />
      </Canvas>
    </div>
  );
};

export default CleanBus3D;
