import { Environment } from '@react-three/drei';
import * as THREE from 'three';

// Longer track - 200 units long
export const TRACK_LENGTH = 200;

// Export lane colors so marbles can use them
export const LANE_COLORS = [
  '#00ff88', // Green
  '#00d4ff', // Cyan
  '#a855f7', // Purple
  '#fbbf24', // Yellow
  '#ec4899', // Pink
];

// Roller coaster height function - creates different sinusoidal hills per lane
export const getTrackHeight = (z: number, laneIndex: number = 0): number => {
  // Flat start area
  if (z > 0) return 0;
  
  // Create different sinusoidal patterns for each lane with faster variation
  const phase = laneIndex * 0.8; // Different phase for each lane
  const frequency = 6 + laneIndex * 1; // Faster frequency per lane (reduced from 12 + laneIndex * 2)
  const amplitude = 4 + laneIndex * 0.8; // Larger amplitude per lane
  
  // More sinusoidal waves with faster variation
  const wave1 = Math.sin((z / frequency) + phase) * amplitude;
  const wave2 = Math.sin((z / (frequency * 0.4)) - phase) * (amplitude * 0.6);
  const wave3 = Math.sin((z / (frequency * 1.2)) + phase * 2) * (amplitude * 0.3);
  
  return wave1 + wave2 + wave3;
};

export default function Track() {
  const laneWidth = 3;
  const laneSpacing = 0.5;
  const numLanes = 5;
  const totalWidth = (laneWidth + laneSpacing) * numLanes;

  // Calculate lane positions (centered around origin)
  const getLaneXPosition = (laneIndex: number) => {
    const startX = -(totalWidth / 2) + (laneWidth / 2);
    return startX + laneIndex * (laneWidth + laneSpacing);
  };

  // Create track segments that follow the height function
  const segmentLength = 5;
  const numSegments = Math.ceil(TRACK_LENGTH / segmentLength);
  const segments = [];

  for (let i = 0; i < numSegments; i++) {
    const zStart = 5 - i * segmentLength;
    const zEnd = 5 - (i + 1) * segmentLength;
    const zCenter = (zStart + zEnd) / 2;
    
    // Store per-lane segment data
    const laneData = LANE_COLORS.map((_, laneIndex) => {
      const yStart = getTrackHeight(zStart, laneIndex);
      const yEnd = getTrackHeight(zEnd, laneIndex);
      const yCenter = (yStart + yEnd) / 2;
      const angle = Math.atan2(yEnd - yStart, segmentLength);
      
      return { yCenter, angle };
    });
    
    segments.push({
      zCenter,
      yCenter: 0, // Not used anymore
      angle: 0, // Not used anymore
      laneData,
    });
  }

  return (
    <>
      {/* Environment for reflections */}
      <Environment preset="night" />

      {/* Fog for depth */}
      <fog attach="fog" args={['#0a0e1a', 50, 150]} />

      {/* Start platform */}
      <group position={[0, 0, 0]}>
        {LANE_COLORS.map((color, index) => (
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

      {/* Main track - segmented with hills */}
      {segments.map((segment, segIndex) => (
        <group key={`segment-${segIndex}`}>
          {LANE_COLORS.map((color, laneIndex) => {
            const { yCenter, angle } = segment.laneData[laneIndex];
            return (
              <group key={`lane-${segIndex}-${laneIndex}`}>
                {/* Main lane surface */}
                <mesh
                  position={[getLaneXPosition(laneIndex), yCenter, segment.zCenter]}
                  rotation={[angle, 0, 0]}
                  receiveShadow
                  castShadow
                >
                  <boxGeometry args={[laneWidth, 0.5, segmentLength + 0.1]} />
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
                  position={[getLaneXPosition(laneIndex), yCenter - 0.5, segment.zCenter]}
                  rotation={[angle, 0, 0]}
                >
                  <boxGeometry args={[laneWidth + 0.5, 0.2, segmentLength + 0.1]} />
                  <meshBasicMaterial
                    color={color}
                    transparent
                    opacity={0.3}
                    side={THREE.DoubleSide}
                  />
                </mesh>
              </group>
            );
          })}
        </group>
      ))}

      {/* Finish line */}
      <group position={[0, 0, -TRACK_LENGTH]}>
        {LANE_COLORS.map((_, index) => (
          <mesh
            key={`finish-${index}`}
            position={[getLaneXPosition(index), getTrackHeight(-TRACK_LENGTH, index), 0]}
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
                getTrackHeight(-TRACK_LENGTH, i) + 0.26,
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
        <mesh position={[0, getTrackHeight(-TRACK_LENGTH, 2) + 6, 0]}>
          <boxGeometry args={[totalWidth + 2, 2, 0.2]} />
          <meshStandardMaterial
            color="#fbbf24"
            emissive="#fbbf24"
            emissiveIntensity={0.6}
          />
        </mesh>

        {/* Finish lights */}
        <pointLight position={[0, getTrackHeight(-TRACK_LENGTH, 2) + 8, 0]} intensity={2} color="#fbbf24" distance={30} />
      </group>

      {/* Lighting along the track */}
      {Array.from({ length: 12 }).map((_, i) => {
        const zPos = -i * 20;
        const yPos = getTrackHeight(zPos, 2); // Use middle lane for light positioning
        return (
          <pointLight
            key={`light-${i}`}
            position={[0, yPos + 10, zPos]}
            intensity={0.5}
            color="#ffffff"
            distance={25}
          />
        );
      })}
    </>
  );
}
