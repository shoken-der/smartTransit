import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Procedural Futuristic Cyber Bus Model with Holographic Waypoints
 */
export const FuturisticBusModel = ({ scrollProgress = 0, speed = 1, isMoving = true }) => {
  const busGroup = useRef();
  const wheelFL = useRef();
  const wheelFR = useRef();
  const wheelRL = useRef();
  const wheelRR = useRef();
  const lidarRef = useRef();
  const waypointRing1 = useRef();
  const waypointRing2 = useRef();
  const underglowRef = useRef();

  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime();

    // Subtle realistic vehicle suspension sway
    if (busGroup.current) {
      busGroup.current.position.y = Math.sin(time * 2.2) * 0.04 + 0.04;
      busGroup.current.rotation.z = Math.sin(time * 1.8) * 0.012;

      // Dynamic cinematic camera angle mapping based on scroll progress
      if (scrollProgress !== undefined) {
        // Multi-stage cinematic path:
        // Stage 1 (0 -> 0.33): angled three-quarter view
        // Stage 2 (0.33 -> 0.66): sleek side aerodynamic profile
        // Stage 3 (0.66 -> 1.0): dramatic front-facing departure
        const targetRotY = -Math.PI / 4 + scrollProgress * (Math.PI * 0.85);
        const targetPosX = -1.4 + scrollProgress * 2.8;
        const targetPosZ = Math.sin(scrollProgress * Math.PI) * 0.8;

        busGroup.current.rotation.y = THREE.MathUtils.lerp(busGroup.current.rotation.y, targetRotY, 0.1);
        busGroup.current.position.x = THREE.MathUtils.lerp(busGroup.current.position.x, targetPosX, 0.1);
        busGroup.current.position.z = THREE.MathUtils.lerp(busGroup.current.position.z, targetPosZ, 0.1);
      }
    }

    // Wheel rotation
    if (isMoving) {
      const wheelRotation = delta * 7 * speed;
      if (wheelFL.current) wheelFL.current.rotation.x += wheelRotation;
      if (wheelFR.current) wheelFR.current.rotation.x += wheelRotation;
      if (wheelRL.current) wheelRL.current.rotation.x += wheelRotation;
      if (wheelRR.current) wheelRR.current.rotation.x += wheelRotation;
    }

    // Rotating rooftop LiDAR dome
    if (lidarRef.current) {
      lidarRef.current.rotation.y += delta * 4;
    }

    // Pulsing and rotating holographic waypoint rings
    if (waypointRing1.current) {
      waypointRing1.current.rotation.z += delta * 1.5;
      waypointRing1.current.rotation.x = Math.sin(time * 2) * 0.3;
    }
    if (waypointRing2.current) {
      waypointRing2.current.rotation.z -= delta * 2.0;
      waypointRing2.current.rotation.y = Math.cos(time * 2) * 0.3;
    }

    // Dynamic Underglow pulse
    if (underglowRef.current) {
      underglowRef.current.intensity = 2.0 + Math.sin(time * 3.5) * 0.6;
    }
  });

  return (
    <group ref={busGroup} position={[0, 0, 0]} scale={[0.88, 0.88, 0.88]}>
      
      {/* 1. CHASSIS BODY (Carbon Navy Finish) */}
      <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 1.4, 5.2]} />
        <meshStandardMaterial
          color="#0c172e"
          metalness={0.88}
          roughness={0.18}
        />
      </mesh>

      {/* Aerodynamic Front Nose */}
      <mesh position={[0, 0.55, 2.65]} castShadow>
        <boxGeometry args={[2.18, 0.7, 0.6]} />
        <meshStandardMaterial
          color="#050a16"
          metalness={0.92}
          roughness={0.25}
        />
      </mesh>

      {/* Cyan Electric Accent Splitter */}
      <mesh position={[0, 0.15, 2.8]}>
        <boxGeometry args={[2.1, 0.08, 0.4]} />
        <meshStandardMaterial color="#00f0ff" emissive="#00f0ff" emissiveIntensity={1.2} />
      </mesh>

      {/* 2. PANORAMIC CYBER GLASS CABIN */}
      {/* Front Windshield */}
      <mesh position={[0, 1.25, 2.5]} rotation={[-0.25, 0, 0]}>
        <planeGeometry args={[2.0, 0.85]} />
        <meshStandardMaterial
          color="#00f0ff"
          transparent
          opacity={0.65}
          roughness={0.1}
          metalness={0.2}
        />
      </mesh>

      {/* Side Windows - Left */}
      <mesh position={[-1.11, 1.15, 0.1]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[4.4, 0.75]} />
        <meshStandardMaterial
          color="#00f0ff"
          transparent
          opacity={0.6}
          roughness={0.15}
          metalness={0.2}
        />
      </mesh>

      {/* Side Windows - Right */}
      <mesh position={[1.11, 1.15, 0.1]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[4.4, 0.75]} />
        <meshStandardMaterial
          color="#00f0ff"
          transparent
          opacity={0.6}
          roughness={0.15}
          metalness={0.2}
        />
      </mesh>

      {/* Rear Window */}
      <mesh position={[0, 1.15, -2.61]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[1.9, 0.75]} />
        <meshStandardMaterial
          color="#00f0ff"
          transparent
          opacity={0.6}
          roughness={0.15}
          metalness={0.2}
        />
      </mesh>

      {/* 3. DIGITAL ROUTE DISPLAY HEADSIGN ("335E • METRO LINK") */}
      <mesh position={[0, 1.55, 2.52]}>
        <boxGeometry args={[1.4, 0.22, 0.05]} />
        <meshStandardMaterial color="#001424" />
      </mesh>
      <mesh position={[0, 1.55, 2.56]}>
        <planeGeometry args={[1.3, 0.16]} />
        <meshBasicMaterial color="#00f0ff" />
      </mesh>

      {/* 4. HIGH-INTENSITY LED HEADLIGHTS */}
      <mesh position={[-0.8, 0.55, 2.92]}>
        <boxGeometry args={[0.35, 0.12, 0.08]} />
        <meshStandardMaterial color="#ffffff" emissive="#00f0ff" emissiveIntensity={2.8} />
      </mesh>
      <mesh position={[0.8, 0.55, 2.92]}>
        <boxGeometry args={[0.35, 0.12, 0.08]} />
        <meshStandardMaterial color="#ffffff" emissive="#00f0ff" emissiveIntensity={2.8} />
      </mesh>

      {/* Forward Spotlights */}
      <spotLight
        position={[0, 0.8, 3.2]}
        color="#00f0ff"
        intensity={2.8}
        distance={16}
        angle={0.6}
        penumbra={0.8}
      />

      {/* 5. REAR LED TAILLIGHT STRIP */}
      <mesh position={[0, 0.65, -2.62]}>
        <boxGeometry args={[1.95, 0.08, 0.05]} />
        <meshStandardMaterial color="#ff0055" emissive="#ff0055" emissiveIntensity={3.2} />
      </mesh>

      {/* 6. AUTONOMOUS ROOF SENSOR ARRAY (Spinning LiDAR Dome) */}
      <mesh position={[0, 1.65, -0.2]}>
        <cylinderGeometry args={[0.3, 0.35, 0.15, 24]} />
        <meshStandardMaterial color="#050a16" metalness={0.9} />
      </mesh>
      <group ref={lidarRef} position={[0, 1.78, -0.2]}>
        <mesh>
          <cylinderGeometry args={[0.2, 0.2, 0.12, 16]} />
          <meshStandardMaterial color="#00f0ff" emissive="#00f0ff" emissiveIntensity={1.4} />
        </mesh>
        <mesh position={[0.15, 0, 0]}>
          <boxGeometry args={[0.08, 0.08, 0.08]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>

      {/* 7. FOUR ALLOY WHEELS */}
      <group position={[-1.15, 0.38, 1.6]} ref={wheelFL}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.38, 0.38, 0.3, 24]} />
          <meshStandardMaterial color="#0f172a" roughness={0.9} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]} position={[-0.1, 0, 0]}>
          <cylinderGeometry args={[0.24, 0.24, 0.12, 16]} />
          <meshStandardMaterial color="#00f0ff" metalness={0.9} roughness={0.2} emissive="#00f0ff" emissiveIntensity={0.5} />
        </mesh>
      </group>

      <group position={[1.15, 0.38, 1.6]} ref={wheelFR}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.38, 0.38, 0.3, 24]} />
          <meshStandardMaterial color="#0f172a" roughness={0.9} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]} position={[0.1, 0, 0]}>
          <cylinderGeometry args={[0.24, 0.24, 0.12, 16]} />
          <meshStandardMaterial color="#00f0ff" metalness={0.9} roughness={0.2} emissive="#00f0ff" emissiveIntensity={0.5} />
        </mesh>
      </group>

      <group position={[-1.15, 0.38, -1.6]} ref={wheelRL}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.38, 0.38, 0.3, 24]} />
          <meshStandardMaterial color="#0f172a" roughness={0.9} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]} position={[-0.1, 0, 0]}>
          <cylinderGeometry args={[0.24, 0.24, 0.12, 16]} />
          <meshStandardMaterial color="#00f0ff" metalness={0.9} roughness={0.2} emissive="#00f0ff" emissiveIntensity={0.5} />
        </mesh>
      </group>

      <group position={[1.15, 0.38, -1.6]} ref={wheelRR}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.38, 0.38, 0.3, 24]} />
          <meshStandardMaterial color="#0f172a" roughness={0.9} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]} position={[0.1, 0, 0]}>
          <cylinderGeometry args={[0.24, 0.24, 0.12, 16]} />
          <meshStandardMaterial color="#00f0ff" metalness={0.9} roughness={0.2} emissive="#00f0ff" emissiveIntensity={0.5} />
        </mesh>
      </group>

      {/* 8. NEON CHASSIS UNDERGLOW */}
      <pointLight
        ref={underglowRef}
        position={[0, 0.1, 0]}
        color="#00f0ff"
        intensity={2.4}
        distance={6}
      />
      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.8, 4.6]} />
        <meshBasicMaterial color="#00f0ff" transparent opacity={0.35} />
      </mesh>

      {/* 9. FLOATING HOLOGRAPHIC WAYPOINT RINGS */}
      <group position={[2.2, 1.2, 0]} ref={waypointRing1}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.55, 0.02, 16, 48]} />
          <meshBasicMaterial color="#00f0ff" transparent opacity={0.6} />
        </mesh>
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[0.06, 16, 16]} />
          <meshBasicMaterial color="#34d399" />
        </mesh>
      </group>

      <group position={[-2.2, 1.4, 1.2]} ref={waypointRing2}>
        <mesh rotation={[Math.PI / 3, Math.PI / 4, 0]}>
          <torusGeometry args={[0.45, 0.015, 16, 36]} />
          <meshBasicMaterial color="#a855f7" transparent opacity={0.5} />
        </mesh>
      </group>
    </group>
  );
};

export default FuturisticBusModel;
