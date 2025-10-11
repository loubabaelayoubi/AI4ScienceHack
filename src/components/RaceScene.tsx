import { useEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { Material, LeaderboardEntry } from '../types';
import Marble from './Marble';
import Track from './Track';
import * as THREE from 'three';

interface RaceSceneProps {
  materials: Material[];
  onChaosEvent: (eventName: string) => void;
  onMarbleClick: (marbleName: string) => void;
  onWinner: (marbleName: string) => void;
  onLeaderboardUpdate: (entries: LeaderboardEntry[]) => void;
  slowMotion: boolean;
}

export default function RaceScene({
  materials,
  onChaosEvent,
  onMarbleClick,
  onWinner,
  onLeaderboardUpdate,
  slowMotion,
}: RaceSceneProps) {
  const marbleRefs = useRef<Map<string, any>>(new Map());
  const [winner, setWinner] = useState<string | null>(null);
  const lastChaosEventRef = useRef(0);
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);
  const { camera } = useThree();
  const shakeIntensityRef = useRef(0);

  // Handle spacebar for chaos events
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !winner) {
        triggerRandomChaosEvent();
      }
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [winner]);

  // Random chaos events every 5-8 seconds
  useEffect(() => {
    if (winner) return;
    
    const interval = setInterval(() => {
      const now = Date.now();
      if (now - lastChaosEventRef.current > 5000) {
        triggerRandomChaosEvent();
      }
    }, 6000);

    return () => clearInterval(interval);
  }, [winner]);

  const triggerRandomChaosEvent = () => {
    const events = ['tornado', 'skillIssue', 'gigaBoost', 'portal'];
    const event = events[Math.floor(Math.random() * events.length)];
    lastChaosEventRef.current = Date.now();

    switch (event) {
      case 'tornado':
        applyTornado();
        onChaosEvent('Tornado Spin');
        break;
      case 'skillIssue':
        applySkillIssue();
        onChaosEvent('Skill Issue Zone');
        break;
      case 'gigaBoost':
        applyGigaBoost();
        onChaosEvent('Giga Boost');
        break;
      case 'portal':
        applyPortal();
        onChaosEvent('Portal');
        break;
    }

    // Camera shake
    shakeIntensityRef.current = 0.5;
  };

  const applyTornado = () => {
    marbleRefs.current.forEach((ref) => {
      if (ref.api) {
        const torque = [
          (Math.random() - 0.5) * 100,
          (Math.random() - 0.5) * 100,
          (Math.random() - 0.5) * 100,
        ];
        ref.api.applyTorque(torque);
      }
    });
  };

  const applySkillIssue = () => {
    const sorted = Array.from(marbleRefs.current.entries())
      .sort((a, b) => (b[1].position?.[2] || 0) - (a[1].position?.[2] || 0));
    
    // Slow down last 3
    sorted.slice(-3).forEach(([_, ref]) => {
      if (ref.api) {
        ref.api.velocity.set(0, -5, 0);
      }
    });
  };

  const applyGigaBoost = () => {
    const entries = Array.from(marbleRefs.current.entries());
    if (entries.length === 0) return;
    
    const randomMarble = entries[Math.floor(Math.random() * entries.length)];
    if (randomMarble[1].api) {
      randomMarble[1].api.applyImpulse([0, 0, -150], [0, 0, 0]);
      onChaosEvent(`Giga Boost → ${randomMarble[0]}`);
    }
  };

  const applyPortal = () => {
    const entries = Array.from(marbleRefs.current.entries());
    if (entries.length === 0) return;
    
    const randomMarble = entries[Math.floor(Math.random() * entries.length)];
    if (randomMarble[1].api) {
      const newX = (Math.random() - 0.5) * 30;
      const newY = 20 + Math.random() * 10;
      const newZ = -40 - Math.random() * 30;
      randomMarble[1].api.position.set(newX, newY, newZ);
      randomMarble[1].api.velocity.set(0, 0, -10);
      onChaosEvent(`Portal → ${randomMarble[0]}`);
    }
  };

  const handleMarbleBoost = (name: string) => {
    const ref = marbleRefs.current.get(name);
    if (ref?.api) {
      ref.api.applyImpulse([0, 0, -80], [0, 0, 0]);
      onMarbleClick(name);
    }
  };

  const checkWinner = (name: string, position: [number, number, number]) => {
    if (!winner && position[2] < -100) {
      setWinner(name);
      onWinner(name);
    }
  };

  // Update leaderboard and camera
  useFrame((state) => {
    if (winner) return;

    // Update leaderboard
    const entries: LeaderboardEntry[] = [];
    marbleRefs.current.forEach((ref, name) => {
      if (ref.position && ref.velocity) {
        const speed = Math.sqrt(
          ref.velocity[0] ** 2 + ref.velocity[1] ** 2 + ref.velocity[2] ** 2
        );
        const material = materials.find((m) => m.name === name);
        entries.push({
          name,
          position: -ref.position[2],
          speed,
          color: material?.color || '#ffffff',
        });
      }
    });
    entries.sort((a, b) => b.position - a.position);
    entries.forEach((entry, index) => {
      entry.position = index + 1;
    });
    onLeaderboardUpdate(entries.slice(0, 3));

    // Camera follows leader
    if (entries.length > 0) {
      const leaderRef = marbleRefs.current.get(entries[0].name);
      if (leaderRef?.position) {
        const targetX = leaderRef.position[0];
        const targetY = leaderRef.position[1] + 15;
        const targetZ = leaderRef.position[2] + 30;

        camera.position.x += (targetX - camera.position.x) * 0.05;
        camera.position.y += (targetY - camera.position.y) * 0.05;
        camera.position.z += (targetZ - camera.position.z) * 0.05;

        camera.lookAt(leaderRef.position[0], leaderRef.position[1], leaderRef.position[2]);
      }
    }

    // Camera shake
    if (shakeIntensityRef.current > 0) {
      camera.position.x += (Math.random() - 0.5) * shakeIntensityRef.current;
      camera.position.y += (Math.random() - 0.5) * shakeIntensityRef.current;
      shakeIntensityRef.current *= 0.9;
    }
  });

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.4} />
      <directionalLight
        position={[10, 20, 10]}
        intensity={1}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      <pointLight position={[0, 10, -50]} intensity={0.5} color="#a855f7" />
      <pointLight position={[0, 10, -100]} intensity={0.5} color="#ec4899" />

      {/* Track */}
      <Track />

      {/* Marbles */}
      {materials.map((material, index) => (
        <Marble
          key={material.name}
          name={material.name}
          color={material.color}
          score={material.score}
          startPosition={[
            (index - materials.length / 2) * 3,
            5,
            0,
          ]}
          onRef={(ref) => marbleRefs.current.set(material.name, ref)}
          onClick={() => handleMarbleBoost(material.name)}
          onPositionUpdate={(pos) => checkWinner(material.name, pos)}
          slowMotion={slowMotion}
        />
      ))}

      {/* Camera */}
      <PerspectiveCamera ref={cameraRef} makeDefault position={[0, 15, 30]} />
      <OrbitControls enablePan={false} maxPolarAngle={Math.PI / 2} />
    </>
  );
}
