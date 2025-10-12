import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere, Trail } from '@react-three/drei';
import * as THREE from 'three';
import { getTrackHeight } from './Track';

interface MarbleProps {
  name: string;
  color: string;
  laneIndex: number;
  laneXPosition: number;
  speed: number; // Speed in units per second
  onPositionUpdate: (position: [number, number, number]) => void;
  raceStarted: boolean;
  startTime: number;
}

export default function Marble({
  color,
  laneIndex,
  laneXPosition,
  speed,
  onPositionUpdate,
  raceStarted,
  startTime,
}: MarbleProps) {
  const radius = 0.7;
  const meshRef = useRef<THREE.Mesh>(null);
  const [position, setPosition] = useState<[number, number, number]>([laneXPosition, 0.5, 5]);

  // Simple linear movement - follows track height
  useFrame((state) => {
    if (!raceStarted) {
      // Keep marble at start position
      const startPos: [number, number, number] = [laneXPosition, 0.5, 5];
      setPosition(startPos);
      onPositionUpdate(startPos);
      return;
    }

    // Calculate how long the race has been running
    const elapsedTime = state.clock.elapsedTime - startTime;
    
    // Simple linear movement: distance = speed * time
    const distance = speed * elapsedTime;
    const zPosition = 5 - distance; // Start at z=5, move in negative z direction
    
    // Follow the track height (roller coaster effect) - each lane has different hills
    const yPosition = getTrackHeight(zPosition, laneIndex) + 0.5; // 0.5 offset to sit on track
    
    const newPos: [number, number, number] = [laneXPosition, yPosition, zPosition];
    setPosition(newPos);
    onPositionUpdate(newPos);

    // Rotate marble to simulate rolling
    if (meshRef.current) {
      meshRef.current.rotation.x += speed * 0.02;
    }
  });

  const isMoving = raceStarted;

  return (
    <group position={position}>
      {/* Trail effect */}
      {isMoving && (
        <Trail
          width={1}
          length={8}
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
      {isMoving && (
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
