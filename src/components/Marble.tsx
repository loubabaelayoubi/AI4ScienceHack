import { useRef, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useSphere } from '@react-three/cannon';
import { Sphere, Trail } from '@react-three/drei';
import * as THREE from 'three';

interface MarbleProps {
  name: string;
  color: string;
  laneIndex: number;
  laneXPosition: number;
  performanceScore: number;
  onRef: (ref: any) => void;
  onPositionUpdate: (position: [number, number, number]) => void;
  raceStarted: boolean;
}

export default function Marble({
  color,
  laneXPosition,
  performanceScore,
  onRef,
  onPositionUpdate,
  raceStarted,
}: MarbleProps) {
  const radius = 0.7; // slightly bigger for stability
  
  const [, api] = useSphere(() => ({
    mass: 1,
    position: [laneXPosition, 1.5, 3],
    args: [radius],
    material: {
      friction: 0.3,
      restitution: 0.2,
    },
    linearDamping: 0.2,
    angularDamping: 0.2,
    type: 'Dynamic',
    allowSleep: false,
  }));

  const [position, setPosition] = useState<[number, number, number]>([laneXPosition, 1.5, 3]);
  const [velocity, setVelocity] = useState<[number, number, number]>([0, 0, 0]);
  const meshRef = useRef<THREE.Mesh>(null);
  const speedFactorRef = useRef(1);

  // Calculate speed factor based on performance score + randomness
  useEffect(() => {
    // Base speed from performance score (70-90 range)
    const normalizedScore = (performanceScore - 70) / 20; // 0 to 1
    
    // Add randomness ±20%
    const randomFactor = 0.8 + Math.random() * 0.4;
    
    // Final speed: 50% from score, 50% random
    speedFactorRef.current = (normalizedScore * 0.5 + 0.5) * randomFactor;
  }, [performanceScore]);

  // Kickoff impulse once when race starts
  useEffect(() => {
    if (raceStarted) {
      api.velocity.set(0, 0, 0);
      // Initial push so they leave the line together
      const impulse = -80 * speedFactorRef.current;
      api.applyImpulse([0, 0, impulse], [0, 0, 0]);
    }
  }, [raceStarted, api]);

  useEffect(() => {
    const unsubscribePos = api.position.subscribe((p) => {
      const pos: [number, number, number] = [p[0], p[1], p[2]];
      setPosition(pos);
      onPositionUpdate(pos);
    });

    const unsubscribeVel = api.velocity.subscribe((v) => {
      setVelocity([v[0], v[1], v[2]]);
    });

    onRef({ api, position, velocity, speedFactor: speedFactorRef.current });

    return () => {
      unsubscribePos();
      unsubscribeVel();
    };
  }, []);

  useEffect(() => {
    onRef({ api, position, velocity, speedFactor: speedFactorRef.current });
  }, [position, velocity]);

  // Apply forward force when race starts
  useFrame(() => {
    if (!raceStarted) {
      // Keep marble frozen at start and snapped to lane
      api.velocity.set(0, 0, 0);
      api.position.set(laneXPosition, 1.5, 3);
      return;
    }

    {
      // Lock X position to lane
      const currentX = position[0];
      const targetX = laneXPosition;
      const xDiff = targetX - currentX;
      
      if (Math.abs(xDiff) > 0.1) {
        api.position.set(targetX, position[1], position[2]);
      }

      // Apply forward force (Z direction)
      // Stronger force based on speed factor
      const forwardForce = -35 * speedFactorRef.current;
      api.applyForce([0, 0, forwardForce], [0, 0, 0]);

      // Limit max speed
      const speed = Math.sqrt(velocity[2] ** 2);
      if (speed > 60) {
        api.velocity.set(0, velocity[1], -60);
      }
    }

    // Rotate marble based on movement
    if (meshRef.current) {
      const speed = Math.sqrt(velocity[2] ** 2);
      meshRef.current.rotation.x += speed * 0.02;
    }
  });

  const speed = Math.sqrt(velocity[0] ** 2 + velocity[1] ** 2 + velocity[2] ** 2);
  const isMovingFast = speed > 10;

  return (
    <group position={position}>
      {/* Trail effect */}
      {isMovingFast && (
        <Trail
          width={1}
          length={12}
          color={new THREE.Color(color)}
          attenuation={(t) => t * t}
        >
          <mesh>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshBasicMaterial color={color} transparent opacity={0} />
          </mesh>
        </Trail>
      )}

      {/* Main marble with glass-like material */}
      <Sphere ref={meshRef} args={[radius, 64, 64]} castShadow>
        <meshPhysicalMaterial
          color={color}
          metalness={0.1}
          roughness={0.05}
          transparent
          opacity={0.9}
          transmission={0.95}
          thickness={0.5}
          clearcoat={1.0}
          clearcoatRoughness={0.1}
          envMapIntensity={1.5}
        />
      </Sphere>

      {/* Inner core for depth */}
      <Sphere args={[radius * 0.6, 32, 32]}>
        <meshStandardMaterial
          color={color}
          metalness={0.9}
          roughness={0.1}
          emissive={color}
          emissiveIntensity={0.4}
        />
      </Sphere>

      {/* Outer glow ring */}
      {isMovingFast && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[radius * 1.2, 0.1, 16, 32]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.4}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
}
