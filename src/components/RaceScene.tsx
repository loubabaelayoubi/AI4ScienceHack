import { useEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { PerspectiveCamera, Text } from '@react-three/drei';
import { Material, LeaderboardEntry } from '../types';
import Marble from './Marble';
import Track, { TRACK_LENGTH, LANE_COLORS } from './Track';

interface RaceSceneProps {
  materials: Material[];
  onWinner: (marbleName: string) => void;
  onLeaderboardUpdate: (entries: LeaderboardEntry[]) => void;
}

// Race duration: 15 seconds (faster race)
const RACE_DURATION = 15;

export default function RaceScene({
  materials,
  onWinner,
  onLeaderboardUpdate,
}: RaceSceneProps) {
  const marblePositions = useRef<Map<string, [number, number, number]>>(new Map());
  const [winner, setWinner] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number>(3);
  const [raceStarted, setRaceStarted] = useState(false);
  const [startTime, setStartTime] = useState(0);
  const { camera } = useThree();

  const laneWidth = 3;
  const laneSpacing = 0.5;
  const numLanes = 5;
  const totalWidth = (laneWidth + laneSpacing) * numLanes;

  const getLaneXPosition = (laneIndex: number) => {
    const startX = -(totalWidth / 2) + (laneWidth / 2);
    return startX + laneIndex * (laneWidth + laneSpacing);
  };

  // Calculate speed for each marble
  // Each marble gets a slightly different speed based on performance score + randomness
  const marbleSpeeds = useRef<Map<string, number>>(new Map());
  
  useEffect(() => {
    materials.slice(0, 5).forEach((material) => {
      // Base speed to complete track in 20 seconds
      const baseSpeed = TRACK_LENGTH / RACE_DURATION; // 5 units/second
      
      // Add variation based on performance score (70-90 range)
      const normalizedScore = (material.score - 70) / 20; // 0 to 1
      
      // Add randomness ±15%
      const randomFactor = 0.85 + Math.random() * 0.3;
      
      // Final speed varies by ±20% from base
      const speedVariation = 0.8 + (normalizedScore * 0.4);
      const finalSpeed = baseSpeed * speedVariation * randomFactor;
      
      marbleSpeeds.current.set(material.name, finalSpeed);
    });
  }, [materials]);

  // Countdown timer
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0 && !raceStarted) {
      // Wait for "GO!" to show
      const timer = setTimeout(() => {
        setRaceStarted(true);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [countdown, raceStarted]);

  // Set start time when race begins
  useFrame((state) => {
    if (raceStarted && startTime === 0) {
      setStartTime(state.clock.elapsedTime);
    }
  });

  const checkWinner = (name: string, position: [number, number, number]) => {
    marblePositions.current.set(name, position);
    
    if (!winner && raceStarted && position[2] <= -TRACK_LENGTH) {
      setWinner(name);
      onWinner(name);
      console.log(`🏆 WINNER: ${name}`);
    }
  };

  // Update leaderboard and camera
  useFrame(() => {
    if (winner) return;

    // Update leaderboard based on Z position (who's furthest)
    const entries: LeaderboardEntry[] = [];
    marblePositions.current.forEach((pos, name) => {
      const materialIndex = materials.findIndex((m) => m.name === name);
      const distance = Math.abs(pos[2] - 5); // Distance from start
      const speed = marbleSpeeds.current.get(name) || 0;
      
      entries.push({
        name,
        position: distance,
        speed,
        color: LANE_COLORS[materialIndex] || '#ffffff', // Use lane color
      });
    });
    
    entries.sort((a, b) => b.position - a.position);
    entries.forEach((entry, index) => {
      entry.position = index + 1;
    });
    onLeaderboardUpdate(entries);

    if (!raceStarted) {
      // Pre-race: Show all marbles at start line from the side
      camera.position.x = -12;
      camera.position.y = 12;
      camera.position.z = 15;
      camera.lookAt(0, 2, 0);
      return;
    }

    // Follow the race with a smooth side camera
    const leader = entries[0];
    const leaderPos = leader ? marblePositions.current.get(leader.name) : null;
    
    if (leaderPos) {
      const targetZ = leaderPos[2] + 10;
      const targetY = leaderPos[1] + 8;
      const targetX = -12; // Keep camera on the side
      
      // Smooth camera movement
      camera.position.x += (targetX - camera.position.x) * 0.05;
      camera.position.y += (targetY - camera.position.y) * 0.05;
      camera.position.z += (targetZ - camera.position.z) * 0.05;
      
      camera.lookAt(0, leaderPos[1], leaderPos[2] - 5);
    }
  });

  return (
    <>
      {/* Enhanced Lighting */}
      <ambientLight intensity={0.4} />
      <directionalLight
        position={[20, 30, 10]}
        intensity={1.5}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      
      {/* Track */}
      <Track />

      {/* 5 Marbles in their lanes - each marble matches its lane color */}
      {materials.slice(0, 5).map((material, index) => (
        <Marble
          key={material.name}
          name={material.name}
          color={LANE_COLORS[index]} // Use lane color instead of material color
          laneIndex={index}
          laneXPosition={getLaneXPosition(index)}
          speed={marbleSpeeds.current.get(material.name) || TRACK_LENGTH / RACE_DURATION}
          onPositionUpdate={(pos) => checkWinner(material.name, pos)}
          raceStarted={raceStarted}
          startTime={startTime}
        />
      ))}

      {/* Countdown display */}
      {!raceStarted && countdown > 0 && (
        <Text
          position={[0, 5, 0]}
          fontSize={6}
          color="#00ff88"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.5}
          outlineColor="#000000"
        >
          {countdown}
        </Text>
      )}

      {!raceStarted && countdown === 0 && (
        <Text
          position={[0, 5, 0]}
          fontSize={5}
          color="#00ff88"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.5}
          outlineColor="#000000"
        >
          GO!
        </Text>
      )}

      {/* Camera */}
      <PerspectiveCamera makeDefault position={[-12, 12, 15]} fov={70} />
    </>
  );
}
