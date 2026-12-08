import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Vibrant, High-Gloss Modern City Transit Bus (Vibrant Livery with Multi-Color Accents)
 */
export const RealBusModel = () => {
  const busGroup = useRef();

  useFrame((state) => {
    if (busGroup.current) {
      busGroup.current.position.y = Math.sin(state.clock.elapsedTime * 1.8) * 0.02 + 0.02;
    }
  });

  // ─── Vibrant Materials ──────────────────────────────────────────────────
  // Gleaming Pearl White Primary Body Paint
  const pearlWhitePaint = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.18,
    metalness: 0.35,
  });

  // Energetic Electric Cobalt Blue Swoosh Livery
  const electricBluePaint = new THREE.MeshStandardMaterial({
    color: '#2563eb',
    roughness: 0.25,
    metalness: 0.6,
  });

  // Eco Emerald Lime Green Accent Stripe
  const limeGreenMat = new THREE.MeshBasicMaterial({
    color: '#10b981',
  });

  // Sunset Orange / Amber Accent
  const sunsetOrangeMat = new THREE.MeshBasicMaterial({
    color: '#f97316',
  });

  // Electric Cyan Laser Accent
  const electricCyanMat = new THREE.MeshBasicMaterial({
    color: '#06b6d4',
  });

  // Gloss Black Trim & Bumpers
  const glossBlackTrim = new THREE.MeshStandardMaterial({
    color: '#090d16',
    roughness: 0.3,
    metalness: 0.7,
  });

  // Premium Panoramic Tinted Glass
  const tintedGlass = new THREE.MeshStandardMaterial({
    color: '#0b192e',
    roughness: 0.08,
    metalness: 0.85,
    transparent: true,
    opacity: 0.78,
  });

  // Interior Warm Lighting Glow (Visible through windows)
  const interiorWarmLight = new THREE.MeshBasicMaterial({
    color: '#fef3c7',
  });

  // Safety Grab Rails (Vibrant School-Bus Yellow)
  const safetyYellowRail = new THREE.MeshStandardMaterial({
    color: '#facc15',
    roughness: 0.2,
    metalness: 0.5,
  });

  // Interior Passenger Seats (Cobalt Blue Upholstery)
  const seatBlueMat = new THREE.MeshStandardMaterial({
    color: '#1d4ed8',
    roughness: 0.7,
  });

  // Digital Amber LED Destination Matrix
  const amberLedMatrix = new THREE.MeshBasicMaterial({
    color: '#f59e0b',
  });

  // High-Beam Diamond White Headlights
  const diamondHeadlight = new THREE.MeshBasicMaterial({
    color: '#ffffff',
  });

  // Vibrant Ruby Red Taillights
  const rubyTaillight = new THREE.MeshBasicMaterial({
    color: '#ef4444',
  });

  // Real Black Rubber Tires
  const tireRubber = new THREE.MeshStandardMaterial({
    color: '#11141a',
    roughness: 0.9,
    metalness: 0.05,
  });

  // Polished Diamond-Cut Chrome Wheels
  const chromeAlloy = new THREE.MeshStandardMaterial({
    color: '#e2e8f0',
    metalness: 0.95,
    roughness: 0.15,
  });

  // Wheel Renderer
  const renderWheel = (pos, isLeft, key) => (
    <group key={key} position={pos}>
      {/* Tire Rubber Tread */}
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.46, 0.46, 0.34, 32]} />
        <primitive object={tireRubber} attach="material" />
      </mesh>
      {/* Chrome Alloy Rim */}
      <mesh rotation={[0, 0, Math.PI / 2]} position={[isLeft ? -0.06 : 0.06, 0, 0]}>
        <cylinderGeometry args={[0.33, 0.33, 0.26, 24]} />
        <primitive object={chromeAlloy} attach="material" />
      </mesh>
      {/* Vibrant Center Hubcap (Electric Blue with Lime Ring) */}
      <mesh rotation={[0, 0, Math.PI / 2]} position={[isLeft ? -0.17 : 0.17, 0, 0]}>
        <cylinderGeometry args={[0.15, 0.15, 0.06, 16]} />
        <primitive object={electricBluePaint} attach="material" />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]} position={[isLeft ? -0.18 : 0.18, 0, 0]}>
        <ringGeometry args={[0.2, 0.23, 24]} />
        <primitive object={limeGreenMat} attach="material" />
      </mesh>
    </group>
  );

  return (
    <group ref={busGroup} position={[0, 0.1, 0]} scale={[0.74, 0.74, 0.74]}>
      
      {/* ═════════════════════════════════════════════════════════════
          1. LOWER CHASSIS & GLOSS BLACK AERODYNAMIC BUMPERS
          ═════════════════════════════════════════════════════════════ */}
      <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.3, 0.26, 7.8]} />
        <primitive object={glossBlackTrim} attach="material" />
      </mesh>

      {/* ═════════════════════════════════════════════════════════════
          2. VIBRANT PASSENGER CABIN & MULTI-COLOR LIVERY
          ═════════════════════════════════════════════════════════════ */}
      {/* Lower Body: Pearl White Base */}
      <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.36, 0.88, 7.8]} />
        <primitive object={pearlWhitePaint} attach="material" />
      </mesh>

      {/* Dynamic Cobalt Blue Wave Swoosh on Left Side */}
      <mesh position={[-1.185, 0.88, 0.4]} rotation={[0, 0, 0.04]}>
        <planeGeometry args={[5.2, 0.42]} />
        <primitive object={electricBluePaint} attach="material" />
      </mesh>
      {/* Emerald Lime Ribbon Stripe (Left) */}
      <mesh position={[-1.186, 0.65, 0.4]}>
        <planeGeometry args={[5.8, 0.09]} />
        <primitive object={limeGreenMat} attach="material" />
      </mesh>
      {/* Sunset Orange Accent Stripe (Left) */}
      <mesh position={[-1.187, 0.58, 0.2]}>
        <planeGeometry args={[4.2, 0.04]} />
        <primitive object={sunsetOrangeMat} attach="material" />
      </mesh>

      {/* Dynamic Cobalt Blue Wave Swoosh on Right Side */}
      <mesh position={[1.185, 0.88, 0.4]} rotation={[0, Math.PI, -0.04]}>
        <planeGeometry args={[5.2, 0.42]} />
        <primitive object={electricBluePaint} attach="material" />
      </mesh>
      {/* Emerald Lime Ribbon Stripe (Right) */}
      <mesh position={[1.186, 0.65, 0.4]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[5.8, 0.09]} />
        <primitive object={limeGreenMat} attach="material" />
      </mesh>
      {/* Sunset Orange Accent Stripe (Right) */}
      <mesh position={[1.187, 0.58, 0.2]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[4.2, 0.04]} />
        <primitive object={sunsetOrangeMat} attach="material" />
      </mesh>

      {/* Upper Aerodynamic Cap: Pearl White with Lime Accent */}
      <mesh position={[0, 2.38, 0]} castShadow>
        <boxGeometry args={[2.34, 0.44, 7.8]} />
        <primitive object={pearlWhitePaint} attach="material" />
      </mesh>
      {/* Roofline Electric Cyan Laser Strip */}
      <mesh position={[-1.175, 2.16, 0]}>
        <boxGeometry args={[0.03, 0.04, 7.7]} />
        <primitive object={electricCyanMat} attach="material" />
      </mesh>
      <mesh position={[1.175, 2.16, 0]}>
        <boxGeometry args={[0.03, 0.04, 7.7]} />
        <primitive object={electricCyanMat} attach="material" />
      </mesh>

      {/* ═════════════════════════════════════════════════════════════
          3. PANORAMIC TINTED GLAZING & INTERIOR DETAILS
          ═════════════════════════════════════════════════════════════ */}
      {/* Left Panoramic Window Belt */}
      <mesh position={[-1.19, 1.72, 0]}>
        <boxGeometry args={[0.04, 0.88, 7.7]} />
        <primitive object={tintedGlass} attach="material" />
      </mesh>
      {/* Right Panoramic Window Belt */}
      <mesh position={[1.19, 1.72, 0]}>
        <boxGeometry args={[0.04, 0.88, 7.7]} />
        <primitive object={tintedGlass} attach="material" />
      </mesh>

      {/* Window Structural Pillars */}
      {[-2.8, -1.4, 0, 1.4, 2.8].map((zPos, i) => (
        <React.Fragment key={i}>
          <mesh position={[-1.192, 1.72, zPos]}>
            <boxGeometry args={[0.05, 0.88, 0.09]} />
            <primitive object={glossBlackTrim} attach="material" />
          </mesh>
          <mesh position={[1.192, 1.72, zPos]}>
            <boxGeometry args={[0.05, 0.88, 0.09]} />
            <primitive object={glossBlackTrim} attach="material" />
          </mesh>
        </React.Fragment>
      ))}

      {/* Visible Passenger Seats Inside (Cobalt Blue) */}
      {[-2.6, -1.8, -1.0, 0.4, 1.2, 2.0].map((z, i) => (
        <React.Fragment key={i}>
          {/* Left Seat Row */}
          <mesh position={[-0.75, 1.15, z]}>
            <boxGeometry args={[0.45, 0.5, 0.4]} />
            <primitive object={seatBlueMat} attach="material" />
          </mesh>
          {/* Right Seat Row */}
          <mesh position={[0.75, 1.15, z]}>
            <boxGeometry args={[0.45, 0.5, 0.4]} />
            <primitive object={seatBlueMat} attach="material" />
          </mesh>
        </React.Fragment>
      ))}

      {/* Interior Safety Yellow Grab Poles */}
      {[-2.1, -0.7, 0.7, 2.1].map((zPos, i) => (
        <group key={i}>
          <mesh position={[-0.55, 1.62, zPos]}>
            <cylinderGeometry args={[0.02, 0.02, 1.4, 10]} />
            <primitive object={safetyYellowRail} attach="material" />
          </mesh>
          <mesh position={[0.55, 1.62, zPos]}>
            <cylinderGeometry args={[0.02, 0.02, 1.4, 10]} />
            <primitive object={safetyYellowRail} attach="material" />
          </mesh>
        </group>
      ))}

      {/* Ceiling Interior Warm Ambient Light Ribbon */}
      <mesh position={[0, 2.15, 0]}>
        <boxGeometry args={[0.6, 0.02, 7.2]} />
        <primitive object={interiorWarmLight} attach="material" />
      </mesh>

      {/* ═════════════════════════════════════════════════════════════
          4. PASSENGER BI-FOLD DOORS (Right Entrance & Center Exit)
          ═════════════════════════════════════════════════════════════ */}
      {/* Front Entrance Bi-fold Door */}
      <group position={[1.195, 1.35, 2.4]}>
        <mesh>
          <boxGeometry args={[0.04, 1.6, 0.9]} />
          <primitive object={tintedGlass} attach="material" />
        </mesh>
        {/* Door Frame & Safety Orange Edge */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.05, 1.6, 0.03]} />
          <primitive object={glossBlackTrim} attach="material" />
        </mesh>
        <mesh position={[0, 0.8, 0]}>
          <boxGeometry args={[0.05, 0.04, 0.9]} />
          <primitive object={sunsetOrangeMat} attach="material" />
        </mesh>
      </group>

      {/* Center Exit Bi-fold Door */}
      <group position={[1.195, 1.35, -0.6]}>
        <mesh>
          <boxGeometry args={[0.04, 1.6, 1.1]} />
          <primitive object={tintedGlass} attach="material" />
        </mesh>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.05, 1.6, 0.03]} />
          <primitive object={glossBlackTrim} attach="material" />
        </mesh>
        <mesh position={[0, 0.8, 0]}>
          <boxGeometry args={[0.05, 0.04, 1.1]} />
          <primitive object={sunsetOrangeMat} attach="material" />
        </mesh>
      </group>

      {/* ═════════════════════════════════════════════════════════════
          5. AERODYNAMIC FRONT CAP, CURVED WINDSHIELD & COCKPIT
          ═════════════════════════════════════════════════════════════ */}
      {/* Curved Aerodynamic Front Windshield */}
      <mesh position={[0, 1.76, 3.96]} rotation={[-0.14, 0, 0]}>
        <boxGeometry args={[2.28, 1.25, 0.05]} />
        <primitive object={tintedGlass} attach="material" />
      </mesh>

      {/* Dual Windshield Wipers */}
      <mesh position={[-0.35, 1.25, 4.02]} rotation={[0, 0, -0.6]}>
        <boxGeometry args={[0.02, 0.55, 0.02]} />
        <primitive object={glossBlackTrim} attach="material" />
      </mesh>
      <mesh position={[0.45, 1.25, 4.02]} rotation={[0, 0, -0.6]}>
        <boxGeometry args={[0.02, 0.55, 0.02]} />
        <primitive object={glossBlackTrim} attach="material" />
      </mesh>

      {/* High-Visibility Amber LED Destination Display ("335E • AIRPORT EXPRESS") */}
      <group position={[0, 2.3, 3.95]}>
        <mesh>
          <boxGeometry args={[1.74, 0.3, 0.06]} />
          <meshBasicMaterial color="#020617" />
        </mesh>
        {/* Glowing Amber Matrix Surface */}
        <mesh position={[0, 0, 0.04]}>
          <planeGeometry args={[1.65, 0.22]} />
          <primitive object={amberLedMatrix} attach="material" />
        </mesh>
      </group>

      {/* Aerodynamic Front Bumper in Pearl White with Electric Blue Grille */}
      <mesh position={[0, 0.65, 4.02]} castShadow>
        <boxGeometry args={[2.36, 0.6, 0.22]} />
        <primitive object={pearlWhitePaint} attach="material" />
      </mesh>

      {/* Front Radiator Intake Grille in Electric Cobalt Blue */}
      <mesh position={[0, 0.52, 4.14]}>
        <boxGeometry args={[1.5, 0.2, 0.02]} />
        <primitive object={electricBluePaint} attach="material" />
      </mesh>

      {/* Lower Splitter Lip in Energetic Lime Green */}
      <mesh position={[0, 0.36, 4.12]}>
        <boxGeometry args={[2.28, 0.07, 0.16]} />
        <primitive object={limeGreenMat} attach="material" />
      </mesh>

      {/* Diamond-White Projector Headlights with Cyan DRL Eyebrows */}
      <group position={[-0.85, 0.68, 4.13]}>
        <mesh>
          <boxGeometry args={[0.38, 0.12, 0.02]} />
          <primitive object={diamondHeadlight} attach="material" />
        </mesh>
        <mesh position={[0, 0.09, 0.01]}>
          <boxGeometry args={[0.42, 0.035, 0.02]} />
          <primitive object={electricCyanMat} attach="material" />
        </mesh>
      </group>

      <group position={[0.85, 0.68, 4.13]}>
        <mesh>
          <boxGeometry args={[0.38, 0.12, 0.02]} />
          <primitive object={diamondHeadlight} attach="material" />
        </mesh>
        <mesh position={[0, 0.09, 0.01]}>
          <boxGeometry args={[0.42, 0.035, 0.02]} />
          <primitive object={electricCyanMat} attach="material" />
        </mesh>
      </group>

      {/* Front Golden Transit Badge Logo */}
      <mesh position={[0, 0.72, 4.15]}>
        <cylinderGeometry args={[0.11, 0.11, 0.02, 24]} rotation={[Math.PI / 2, 0, 0]} />
        <primitive object={sunsetOrangeMat} attach="material" />
      </mesh>

      {/* External Aerodynamic Side Mirrors ("Rabbit Ears") in Electric Blue */}
      {/* Left Mirror */}
      <group position={[-1.38, 2.05, 3.8]}>
        <mesh position={[0.1, -0.15, 0]} rotation={[0, 0, 0.5]}>
          <cylinderGeometry args={[0.025, 0.025, 0.45, 12]} />
          <primitive object={glossBlackTrim} attach="material" />
        </mesh>
        <mesh position={[-0.08, -0.32, 0]}>
          <boxGeometry args={[0.1, 0.38, 0.14]} />
          <primitive object={electricBluePaint} attach="material" />
        </mesh>
        <mesh position={[-0.08, -0.32, 0.08]}>
          <boxGeometry args={[0.08, 0.04, 0.02]} />
          <primitive object={amberLedMatrix} attach="material" />
        </mesh>
      </group>

      {/* Right Mirror */}
      <group position={[1.38, 2.05, 3.8]}>
        <mesh position={[-0.1, -0.15, 0]} rotation={[0, 0, -0.5]}>
          <cylinderGeometry args={[0.025, 0.025, 0.45, 12]} />
          <primitive object={glossBlackTrim} attach="material" />
        </mesh>
        <mesh position={[0.08, -0.32, 0]}>
          <boxGeometry args={[0.1, 0.38, 0.14]} />
          <primitive object={electricBluePaint} attach="material" />
        </mesh>
        <mesh position={[0.08, -0.32, 0.08]}>
          <boxGeometry args={[0.08, 0.04, 0.02]} />
          <primitive object={amberLedMatrix} attach="material" />
        </mesh>
      </group>

      {/* ═════════════════════════════════════════════════════════════
          6. REAR ENGINE CAP & MULTI-ELEMENT LED TAILLIGHTS
          ═════════════════════════════════════════════════════════════ */}
      <mesh position={[0, 1.45, -3.92]} castShadow>
        <boxGeometry args={[2.34, 1.9, 0.1]} />
        <primitive object={pearlWhitePaint} attach="material" />
      </mesh>
      <mesh position={[0, 1.85, -3.98]}>
        <boxGeometry args={[1.9, 0.65, 0.02]} />
        <primitive object={tintedGlass} attach="material" />
      </mesh>
      {/* Rear Electric Blue Accent Bar */}
      <mesh position={[0, 1.05, -3.98]}>
        <boxGeometry args={[2.32, 0.35, 0.02]} />
        <primitive object={electricBluePaint} attach="material" />
      </mesh>

      {/* Rear Vertical LED Taillights (Red & Amber) */}
      <group position={[-1.02, 1.15, -3.99]}>
        <mesh position={[0, 0.18, 0]}>
          <boxGeometry args={[0.1, 0.3, 0.02]} />
          <primitive object={rubyTaillight} attach="material" />
        </mesh>
        <mesh position={[0, -0.08, 0]}>
          <boxGeometry args={[0.1, 0.12, 0.02]} />
          <primitive object={amberLedMatrix} attach="material" />
        </mesh>
      </group>
      <group position={[1.02, 1.15, -3.99]}>
        <mesh position={[0, 0.18, 0]}>
          <boxGeometry args={[0.1, 0.3, 0.02]} />
          <primitive object={rubyTaillight} attach="material" />
        </mesh>
        <mesh position={[0, -0.08, 0]}>
          <boxGeometry args={[0.1, 0.12, 0.02]} />
          <primitive object={amberLedMatrix} attach="material" />
        </mesh>
      </group>

      {/* ═════════════════════════════════════════════════════════════
          7. ROOF-MOUNTED HVAC & BATTERY ENCLOSURES (Lime & Cyan Accents)
          ═════════════════════════════════════════════════════════════ */}
      {/* Front Battery Fairing Pod in Pearl White with Lime Stripe */}
      <group position={[0, 2.72, 1.4]}>
        <mesh castShadow>
          <boxGeometry args={[1.9, 0.28, 2.4]} />
          <primitive object={pearlWhitePaint} attach="material" />
        </mesh>
        <mesh position={[0, 0.15, 0]}>
          <boxGeometry args={[1.92, 0.03, 2.42]} />
          <primitive object={limeGreenMat} attach="material" />
        </mesh>
      </group>

      {/* Rear HVAC Climate Unit with Radiator Fans */}
      <group position={[0, 2.72, -1.6]}>
        <mesh castShadow>
          <boxGeometry args={[1.9, 0.28, 2.2]} />
          <primitive object={pearlWhitePaint} attach="material" />
        </mesh>
        <mesh position={[0, 0.15, 0]}>
          <boxGeometry args={[1.92, 0.03, 2.22]} />
          <primitive object={electricCyanMat} attach="material" />
        </mesh>
        {[-0.6, 0, 0.6].map((zOffset, i) => (
          <mesh key={i} position={[0, 0.16, zOffset]} rotation={[-Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.24, 0.24, 0.02, 16]} />
            <meshStandardMaterial color="#090d16" roughness={0.7} />
          </mesh>
        ))}
      </group>

      {/* GPS Telemetry Dome & 5G Antenna */}
      <mesh position={[0, 2.92, 2.8]}>
        <cylinderGeometry args={[0.12, 0.15, 0.12, 16]} />
        <primitive object={limeGreenMat} attach="material" />
      </mesh>
      <mesh position={[0.4, 2.95, 2.8]}>
        <cylinderGeometry args={[0.015, 0.015, 0.22, 8]} />
        <primitive object={glossBlackTrim} attach="material" />
      </mesh>

      {/* ═════════════════════════════════════════════════════════════
          8. WHEELS & SUSPENSION
          ═════════════════════════════════════════════════════════════ */}
      {renderWheel([-1.16, 0.46, 2.4], true, 'w-fl')}
      {renderWheel([1.16, 0.46, 2.4], false, 'w-fr')}
      {renderWheel([-1.16, 0.46, -2.2], true, 'w-rl')}
      {renderWheel([1.16, 0.46, -2.2], false, 'w-rr')}

      {/* ═════════════════════════════════════════════════════════════
          9. REALISTIC VEHICLE CONTACT SHADOW & VIBRANT UNDERGLOW
          ═════════════════════════════════════════════════════════════ */}
      {/* Soft Contact Shadow on Asphalt */}
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.8, 8.6]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.6} />
      </mesh>

      {/* Energetic Emerald Underglow */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.4, 7.6]} />
        <meshBasicMaterial color="#10b981" transparent opacity={0.16} />
      </mesh>
    </group>
  );
};

export default RealBusModel;
