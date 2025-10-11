import { Environment } from '@react-three/drei';
import * as THREE from 'three';

// Simple flat track - 100 units long for a 20 second race
export const TRACK_LENGTH = 100;

export default function Track() {
  // 5 lanes with distinct colors
  const laneColors = [
    '#00ff88', // Green
    '#00d4ff', // Cyan
    '#a855f7', // Purple
    '#fbbf24', // Yellow
    '#ec4899', // Pink
  ];

  const laneWidth = 3;
  const laneSpacing = 0.5;
  const numLanes = 5;
  const totalWidth = (laneWidth + laneSpacing) * numLanes;

  // Calculate lane positions (centered around origin)
  const getLaneXPosition = (laneIndex: number) => {
    const startX = -(totalWidth / 2) + (laneWidth / 2);
    return startX + laneIndex * (laneWidth + laneSpacing);
  };

  return (
    <>
      {/* Environment for reflections */}
      <Environment preset="night" />

      {/* Fog for depth */}
      <fog attach="fog" args={['#0a0e1a', 50, 150]} />

      {/* Start platform */}
      <group position={[0, 0, 0]}>
        {laneColors.map((color, index) => (
          <mesh
            key={`start-${index}`}
            position={[getLaneXPosition(index), -0.25, 5]}
            receiveShadow
          >
            <boxGeometry args={[laneWidth, 0.5, 10]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={0.4}
              metalness={0.6}
              roughness={0.3}
            />
          </mesh>
        ))}

        {/* Start line */}
        <mesh position={[0, 0.26, 10]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[totalWidth, 1]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.9} />
        </mesh>
      </group>

      {/* Main track - flat horizontal lanes */}
      {laneColors.map((color, laneIndex) => (
        <group key={`lane-${laneIndex}`}>
          {/* Main lane surface */}
          <mesh
            position={[getLaneXPosition(laneIndex), -0.25, -TRACK_LENGTH / 2]}
            receiveShadow
            castShadow
          >
            <boxGeometry args={[laneWidth, 0.5, TRACK_LENGTH]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={0.5}
              metalness={0.7}
              roughness={0.2}
            />
          </mesh>

          {/* Glow effect under lane */}
          <mesh
            position={[getLaneXPosition(laneIndex), -0.75, -TRACK_LENGTH / 2]}
          >
            <boxGeometry args={[laneWidth + 0.5, 0.2, TRACK_LENGTH]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={0.3}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Lane edge markers */}
          <mesh
            position={[getLaneXPosition(laneIndex) - laneWidth / 2, 0.01, -TRACK_LENGTH / 2]}
          >
            <boxGeometry args={[0.1, 0.01, TRACK_LENGTH]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.5} />
          </mesh>
          <mesh
            position={[getLaneXPosition(laneIndex) + laneWidth / 2, 0.01, -TRACK_LENGTH / 2]}
          >
            <boxGeometry args={[0.1, 0.01, TRACK_LENGTH]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.5} />
          </mesh>
        </group>
      ))}

      {/* Finish line */}
      <group position={[0, 0, -TRACK_LENGTH]}>
        {laneColors.map((color, index) => (
          <mesh
            key={`finish-${index}`}
            position={[getLaneXPosition(index), -0.25, 0]}
            receiveShadow
          >
            <boxGeometry args={[laneWidth, 0.5, 5]} />
            <meshStandardMaterial
              color="#fbbf24"
              emissive="#fbbf24"
              emissiveIntensity={0.8}
              metalness={0.8}
              roughness={0.2}
            />
          </mesh>
        ))}

        {/* Checkered finish pattern */}
        {Array.from({ length: 5 }).map((_, i) =>
          Array.from({ length: 5 }).map((_, j) => (
            <mesh
              key={`checker-${i}-${j}`}
              position={[
                getLaneXPosition(i),
                0.01,
                -2 + j,
              ]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <planeGeometry args={[laneWidth / 2.5, 1]} />
              <meshBasicMaterial
                color={(i + j) % 2 === 0 ? '#ffffff' : '#000000'}
                transparent
                opacity={0.8}
              />
            </mesh>
          ))
        )}

        {/* Finish banner */}
        <mesh position={[0, 6, 0]}>
          <boxGeometry args={[totalWidth + 2, 2, 0.2]} />
          <meshStandardMaterial
            color="#fbbf24"
            emissive="#fbbf24"
            emissiveIntensity={0.6}
          />
        </mesh>

        {/* Finish lights */}
        <pointLight position={[0, 8, 0]} intensity={2} color="#fbbf24" distance={30} />
      </group>

      {/* Lighting along the track */}
      {Array.from({ length: 6 }).map((_, i) => {
        const zPos = -i * 20;
        return (
          <pointLight
            key={`light-${i}`}
            position={[0, 10, zPos]}
            intensity={0.5}
            color="#ffffff"
            distance={25}
          />
        );
      })}
    </>
  );
}
