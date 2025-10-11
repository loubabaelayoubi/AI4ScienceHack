import { useBox, usePlane } from '@react-three/cannon';
import { Box } from '@react-three/drei';
import * as THREE from 'three';

export default function Track() {
  // Ground plane
  const [groundRef] = usePlane(() => ({
    rotation: [-Math.PI / 2, 0, 0],
    position: [0, -2, -50],
    material: {
      friction: 0.3,
      restitution: 0.3,
    },
  }));

  // Tilted ramp
  const [rampRef] = useBox(() => ({
    args: [40, 2, 80],
    position: [0, -5, -40],
    rotation: [0.15, 0, 0],
    type: 'Static',
  }));

  // Side walls
  const [leftWallRef] = useBox(() => ({
    args: [2, 10, 120],
    position: [-22, 0, -50],
    type: 'Static',
  }));

  const [rightWallRef] = useBox(() => ({
    args: [2, 10, 120],
    position: [22, 0, -50],
    type: 'Static',
  }));

  // Random obstacles
  const obstacles = [
    { pos: [-8, 2, -20], size: [3, 3, 3], rotation: [0, 0.5, 0] },
    { pos: [10, 2, -35], size: [4, 2, 4], rotation: [0, 0.3, 0] },
    { pos: [0, 2, -50], size: [2, 5, 2], rotation: [0, 0, 0] },
    { pos: [-12, 2, -65], size: [3, 3, 3], rotation: [0, 0.8, 0] },
    { pos: [8, 2, -80], size: [4, 2, 4], rotation: [0, 0.2, 0] },
  ];

  return (
    <>
      {/* Ground */}
      <mesh ref={groundRef} receiveShadow>
        <planeGeometry args={[50, 150]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>

      {/* Ramp */}
      <mesh ref={rampRef} receiveShadow>
        <boxGeometry args={[40, 2, 80]} />
        <meshStandardMaterial color="#334155" />
      </mesh>

      {/* Side walls */}
      <mesh ref={leftWallRef}>
        <boxGeometry args={[2, 10, 120]} />
        <meshStandardMaterial color="#475569" transparent opacity={0.3} />
      </mesh>

      <mesh ref={rightWallRef}>
        <boxGeometry args={[2, 10, 120]} />
        <meshStandardMaterial color="#475569" transparent opacity={0.3} />
      </mesh>

      {/* Obstacles */}
      {obstacles.map((obstacle, index) => (
        <Obstacle
          key={index}
          position={obstacle.pos as [number, number, number]}
          size={obstacle.size as [number, number, number]}
          rotation={obstacle.rotation as [number, number, number]}
        />
      ))}

      {/* Finish line */}
      <mesh position={[0, 0, -105]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[40, 5]} />
        <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={0.5} />
      </mesh>

      {/* Start line */}
      <mesh position={[0, 0, 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[40, 2]} />
        <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={0.5} />
      </mesh>
    </>
  );
}

interface ObstacleProps {
  position: [number, number, number];
  size: [number, number, number];
  rotation: [number, number, number];
}

function Obstacle({ position, size, rotation }: ObstacleProps) {
  const [ref] = useBox(() => ({
    args: size,
    position,
    rotation,
    type: 'Static',
  }));

  return (
    <Box ref={ref} args={size} castShadow receiveShadow>
      <meshStandardMaterial
        color="#7c3aed"
        metalness={0.5}
        roughness={0.3}
        emissive="#7c3aed"
        emissiveIntensity={0.2}
      />
    </Box>
  );
}
