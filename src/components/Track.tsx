import { useBox } from '@react-three/cannon';
import { Environment } from '@react-three/drei';
import * as THREE from 'three';

// ~25 seconds with ~45 u/s average speed
export const TRACK_LENGTH = 1200;

export default function Track() {
  // Rainbow colors for 6 lanes matching the 6 materials
  const laneColors = [
    '#00ff88', // Green (Clay Tile)
    '#00d4ff', // Cyan (Zinc)
    '#a855f7', // Purple (Steel)
    '#fbbf24', // Yellow (Bamboo)
    '#ec4899', // Pink (Solar Glass)
    '#ff6b6b', // Red (extra)
  ];

  const laneWidth = 3;
  const laneSpacing = 0.5; // Space between lanes
  const totalWidth = (laneWidth + laneSpacing) * 6;
  

  // Calculate lane positions (centered around origin)
  const getLaneXPosition = (laneIndex: number) => {
    const startX = -(totalWidth / 2) + (laneWidth / 2);
    return startX + laneIndex * (laneWidth + laneSpacing);
  };

  // Height profile: globally descending with gentle hills/dips
  // Ensures continuity and no gaps between segments
  const getHeightAtZ = (z: number) => {
    // Flat start zone for countdown
    if (z > -8) return 0;

    // Global descent: as z goes negative, height decreases
    const descent = 0.06 * z; // z is negative -> descent is negative

    // Gentle waves on top of descent
    const waveA = Math.sin(z / 18) * 1.6;
    const waveB = Math.sin(z / 32 + 1.1) * 0.8;

    return descent + waveA + waveB; // overall trending downwards
  };

  // Create track segments with varying heights
  const segments = [];
  const segmentLength = 10;
  const numSegments = Math.floor(TRACK_LENGTH / segmentLength);

  for (let i = 0; i < numSegments; i++) {
    const zCenter = -i * segmentLength - 5;
    const yStart = getHeightAtZ(zCenter);
    const yEnd = getHeightAtZ(zCenter - segmentLength);
    const angle = Math.atan2(yEnd - yStart, segmentLength);
    const yCenter = (yStart + yEnd) / 2; // center height to ensure continuity

    segments.push({
      position: [0, yCenter, zCenter] as [number, number, number],
      rotation: [angle, 0, 0] as [number, number, number],
      length: segmentLength + 0.2, // tiny overlap to avoid cracks
      centerY: yCenter,
    } as any);
  }

  // Create physics for each lane segment
  segments.forEach((segment) => {
    laneColors.forEach((_, laneIndex) => {
      useBox(() => ({
        args: [laneWidth, 0.6, segment.length],
        position: [
          getLaneXPosition(laneIndex),
          (segment as any).centerY,
          segment.position[2],
        ],
        rotation: segment.rotation,
        type: 'Static',
        material: {
          friction: 0.2,
          restitution: 0.08,
        },
      }));
    });
  });

  // Physics for START platform (so marbles don't fall before reaching first segment)
  laneColors.forEach((_, laneIndex) => {
    // Floor of the start area
    useBox(() => ({
      args: [laneWidth, 0.5, 10],
      position: [getLaneXPosition(laneIndex), 0, 0],
      rotation: [0, 0, 0],
      type: 'Static',
      material: {
        friction: 0.2,
        restitution: 0.05,
      },
    }));

    // Side walls in the start area
    useBox(() => ({
      args: [0.4, 4, 10],
      position: [getLaneXPosition(laneIndex) - laneWidth / 2 - 0.2, 2, 0],
      rotation: [0, 0, 0],
      type: 'Static',
      material: { friction: 0.1, restitution: 0.2 },
    }));

    useBox(() => ({
      args: [0.4, 4, 10],
      position: [getLaneXPosition(laneIndex) + laneWidth / 2 + 0.2, 2, 0],
      rotation: [0, 0, 0],
      type: 'Static',
      material: { friction: 0.1, restitution: 0.2 },
    }));
  });

  // Invisible side walls to keep marbles in lanes (along the whole track)
  segments.forEach((segment) => {
    for (let laneIndex = 0; laneIndex < 6; laneIndex++) {
      const xPos = getLaneXPosition(laneIndex);
      
      // Left wall of lane
      useBox(() => ({
        args: [0.4, 5, segment.length],
        position: [xPos - laneWidth / 2 - 0.2, (segment as any).centerY + 2.5, segment.position[2]],
        rotation: segment.rotation,
        type: 'Static',
        material: {
          friction: 0.1,
          restitution: 0.3,
        },
      }));

      // Right wall of lane
      useBox(() => ({
        args: [0.4, 5, segment.length],
        position: [xPos + laneWidth / 2 + 0.2, (segment as any).centerY + 2.5, segment.position[2]],
        rotation: segment.rotation,
        type: 'Static',
        material: {
          friction: 0.1,
          restitution: 0.3,
        },
      }));
    }
  });

  return (
    <>
      {/* Environment for reflections */}
      <Environment preset="night" />

      {/* Fog for depth */}
      <fog attach="fog" args={['#0a0e1a', 20, 100]} />

      {/* Start platform */}
      <group position={[0, 0, 0]}>
        {laneColors.map((color, index) => (
          <mesh
            key={`start-${index}`}
            position={[getLaneXPosition(index), -0.25, 0]}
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
        <mesh position={[0, 0.26, 5]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[totalWidth, 1]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.9} />
        </mesh>
      </group>

      {/* Rainbow track lanes with glow */}
      {segments.map((segment, segIndex) => (
        <group key={`segment-${segIndex}`}>
          {laneColors.map((color, laneIndex) => (
            <group key={`lane-${segIndex}-${laneIndex}`}>
              {/* Main lane surface */}
              <mesh
                position={[
                  getLaneXPosition(laneIndex),
                  (segment as any).centerY,
                  segment.position[2],
                ]}
                rotation={segment.rotation}
                receiveShadow
                castShadow
              >
                <boxGeometry args={[laneWidth, 0.5, segment.length]} />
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
                position={[
                  getLaneXPosition(laneIndex),
                  (segment as any).centerY - 0.5,
                  segment.position[2],
                ]}
                rotation={segment.rotation}
              >
                <boxGeometry args={[laneWidth + 0.5, 0.2, segment.length]} />
                <meshBasicMaterial
                  color={color}
                  transparent
                  opacity={0.3}
                  side={THREE.DoubleSide}
                />
              </mesh>

              {/* Lane edge markers */}
              {segIndex % 2 === 0 && (
                <>
                  <mesh
                    position={[
                      getLaneXPosition(laneIndex) - laneWidth / 2,
                      (segment as any).centerY + 0.26,
                      segment.position[2],
                    ]}
                    rotation={segment.rotation}
                  >
                    <boxGeometry args={[0.1, 0.01, segment.length]} />
                    <meshBasicMaterial color="#ffffff" transparent opacity={0.5} />
                  </mesh>
                  <mesh
                    position={[
                      getLaneXPosition(laneIndex) + laneWidth / 2,
                      (segment as any).centerY + 0.26,
                      segment.position[2],
                    ]}
                    rotation={segment.rotation}
                  >
                    <boxGeometry args={[0.1, 0.01, segment.length]} />
                    <meshBasicMaterial color="#ffffff" transparent opacity={0.5} />
                  </mesh>
                </>
              )}
            </group>
          ))}
        </group>
      ))}

      {/* Finish line */}
      <group position={[0, getHeightAtZ(-TRACK_LENGTH), -TRACK_LENGTH]}>
        {laneColors.map((_, index) => (
          <mesh
            key={`finish-${index}`}
            position={[getLaneXPosition(index), 0, 0]}
            receiveShadow
          >
            <boxGeometry args={[laneWidth, 0.5, 10]} />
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
        {Array.from({ length: 6 }).map((_, i) =>
          Array.from({ length: 10 }).map((_, j) => (
            <mesh
              key={`checker-${i}-${j}`}
              position={[
                getLaneXPosition(i),
                0.26,
                -4.5 + j,
              ]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <planeGeometry args={[laneWidth / 4, 1]} />
              <meshBasicMaterial
                color={(i + j) % 2 === 0 ? '#ffffff' : '#000000'}
                transparent
                opacity={0.8}
              />
            </mesh>
          ))
        )}

        {/* Finish banner */}
        <mesh position={[0, 8, 0]}>
          <boxGeometry args={[totalWidth + 2, 3, 0.2]} />
          <meshStandardMaterial
            color="#fbbf24"
            emissive="#fbbf24"
            emissiveIntensity={0.6}
          />
        </mesh>

        {/* Finish lights */}
        <pointLight position={[0, 10, 0]} intensity={2} color="#fbbf24" distance={30} />
      </group>

      {/* Lighting along the track */}
      {Array.from({ length: 10 }).map((_, i) => {
        const zPos = -i * 15;
        return (
          <pointLight
            key={`light-${i}`}
            position={[0, getHeightAtZ(zPos) + 10, zPos]}
            intensity={0.5}
            color="#ffffff"
            distance={25}
          />
        );
      })}
    </>
  );
}
