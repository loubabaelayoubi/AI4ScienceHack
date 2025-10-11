import { useEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { PerspectiveCamera, Text } from '@react-three/drei';
import { Material, LeaderboardEntry } from '../types';
import Marble from './Marble';
import Track, { TRACK_LENGTH } from './Track';

interface RaceSceneProps {
  materials: Material[];
  onWinner: (marbleName: string) => void;
  onLeaderboardUpdate: (entries: LeaderboardEntry[]) => void;
}

export default function RaceScene({
  materials,
  onWinner,
  onLeaderboardUpdate,
}: RaceSceneProps) {
  const marbleRefs = useRef<Map<string, any>>(new Map());
  const [winner, setWinner] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number>(3);
  const [raceStarted, setRaceStarted] = useState(false);
  const { camera } = useThree();
  
  const cameraAngleRef = useRef(0);
  const lastCameraSwitchRef = useRef(0);

  const laneWidth = 3;
  const laneSpacing = 0.5;
  const totalWidth = (laneWidth + laneSpacing) * 6;

  const getLaneXPosition = (laneIndex: number) => {
    const startX = -(totalWidth / 2) + (laneWidth / 2);
    return startX + laneIndex * (laneWidth + laneSpacing);
  };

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

  const checkWinner = (name: string, position: [number, number, number]) => {
    if (!winner && raceStarted && position[2] < -TRACK_LENGTH + 20) {
      setWinner(name);
      onWinner(name);
      console.log(`🏆 WINNER: ${name}`);
    }
  };

  // Update leaderboard and cinematic camera
  useFrame((state) => {
    if (winner) return;

    // Update leaderboard based on Z position (who's furthest)
    const entries: LeaderboardEntry[] = [];
    marbleRefs.current.forEach((ref, name) => {
      if (ref.position) {
        const speed = Math.sqrt(
          ref.velocity[0] ** 2 + ref.velocity[1] ** 2 + ref.velocity[2] ** 2
        );
        const material = materials.find((m) => m.name === name);
        const distance = Math.abs(ref.position[2]);
        entries.push({
          name,
          position: distance,
          speed,
          color: material?.color || '#ffffff',
        });
      }
    });
    entries.sort((a, b) => b.position - a.position);
    entries.forEach((entry, index) => {
      entry.position = index + 1;
    });
    onLeaderboardUpdate(entries.slice(0, 6));

    if (!raceStarted) {
      // Pre-race: Show all marbles at start line and keep stable camera
      camera.position.x = 0;
      camera.position.y = 10;
      camera.position.z = 18;
      camera.lookAt(0, 0, -5);
      return;
    }

    // Get leader position for camera following
    const leader = entries[0];
    const leaderRef = leader ? marbleRefs.current.get(leader.name) : null;
    
    if (!leaderRef?.position) return;

    const leaderPos = leaderRef.position;
    const centerX = 0; // Center of all lanes
    const centerY = leaderPos[1];
    const centerZ = leaderPos[2];

    // Switch camera angle every 5 seconds
    const elapsed = state.clock.elapsedTime;
    if (elapsed - lastCameraSwitchRef.current > 5) {
      cameraAngleRef.current = (cameraAngleRef.current + 1) % 3;
      lastCameraSwitchRef.current = elapsed;
    }

    let targetX = centerX;
    let targetY = centerY + 12;
    let targetZ = centerZ + 20;
    let lookAtX = centerX;
    let lookAtY = centerY;
    let lookAtZ = centerZ - 10;

    // Different camera angles
    switch (cameraAngleRef.current) {
      case 0: // Bird's eye view (main)
        targetX = centerX;
        targetY = centerY + 15;
        targetZ = centerZ + 12;
        lookAtX = centerX;
        lookAtY = centerY;
        lookAtZ = centerZ - 15;
        break;
      
      case 1: // Side angle
        targetX = centerX + 18;
        targetY = centerY + 8;
        targetZ = centerZ + 5;
        lookAtX = centerX;
        lookAtY = centerY;
        lookAtZ = centerZ - 10;
        break;
      
      case 2: // Low angle (dramatic)
        targetX = centerX - 12;
        targetY = centerY + 5;
        targetZ = centerZ + 18;
        lookAtX = centerX;
        lookAtY = centerY + 2;
        lookAtZ = centerZ - 20;
        break;
    }

    // Smooth camera movement
    camera.position.x += (targetX - camera.position.x) * 0.05;
    camera.position.y += (targetY - camera.position.y) * 0.05;
    camera.position.z += (targetZ - camera.position.z) * 0.05;

    camera.lookAt(lookAtX, lookAtY, lookAtZ);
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

      {/* 6 Marbles in their lanes */}
      {materials.slice(0, 6).map((material, index) => (
        <Marble
          key={material.name}
          name={material.name}
          color={material.color}
          laneIndex={index}
          laneXPosition={getLaneXPosition(index)}
          performanceScore={material.score}
          onRef={(ref) => marbleRefs.current.set(material.name, ref)}
          onPositionUpdate={(pos) => checkWinner(material.name, pos)}
          raceStarted={raceStarted}
        />
      ))}

      {/* Countdown display */}
      {!raceStarted && countdown > 0 && (
        <Text
          position={[0, 5, -5]}
          fontSize={8}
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
          position={[0, 5, -5]}
          fontSize={6}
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
      <PerspectiveCamera makeDefault position={[0, 8, 15]} fov={70} />
    </>
  );
}
