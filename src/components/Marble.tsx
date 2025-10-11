import { useRef, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useSphere } from '@react-three/cannon';
import { Sphere } from '@react-three/drei';
import * as THREE from 'three';

interface MarbleProps {
  name: string;
  color: string;
  score: number;
  startPosition: [number, number, number];
  onRef: (ref: any) => void;
  onClick: () => void;
  onPositionUpdate: (position: [number, number, number]) => void;
  slowMotion: boolean;
}

export default function Marble({
  name,
  color,
  score,
  startPosition,
  onRef,
  onClick,
  onPositionUpdate,
  slowMotion,
}: MarbleProps) {
  const [ref, api] = useSphere(() => ({
    mass: 1,
    position: startPosition,
    args: [1], // radius
    material: {
      friction: 0.1,
      restitution: 0.6,
    },
  }));

  const [position, setPosition] = useState<[number, number, number]>(startPosition);
  const [velocity, setVelocity] = useState<[number, number, number]>([0, 0, 0]);
  const [isHovered, setIsHovered] = useState(false);
  const [isGlowing, setIsGlowing] = useState(false);
  const meshRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    const unsubscribePos = api.position.subscribe((p) => {
      const pos: [number, number, number] = [p[0], p[1], p[2]];
      setPosition(pos);
      onPositionUpdate(pos);
    });

    const unsubscribeVel = api.velocity.subscribe((v) => {
      setVelocity([v[0], v[1], v[2]]);
    });

    // Initial boost based on score
    const initialBoost = (score / 100) * 20;
    setTimeout(() => {
      api.applyImpulse([0, 0, -initialBoost], [0, 0, 0]);
    }, 100);

    // Pass ref to parent
    onRef({ api, position, velocity });

    return () => {
      unsubscribePos();
      unsubscribeVel();
    };
  }, []);

  useEffect(() => {
    onRef({ api, position, velocity });
  }, [position, velocity]);

  const handleClick = () => {
    onClick();
    setIsGlowing(true);
    setTimeout(() => setIsGlowing(false), 500);
  };

  useFrame(() => {
    if (meshRef.current) {
      // Rotate marble based on velocity
      const speed = Math.sqrt(velocity[0] ** 2 + velocity[2] ** 2);
      meshRef.current.rotation.x += speed * 0.01;
      meshRef.current.rotation.z += speed * 0.01;
    }
  });

  return (
    <group position={position}>
      <Sphere
        ref={meshRef}
        args={[1, 32, 32]}
        onClick={handleClick}
        onPointerOver={() => setIsHovered(true)}
        onPointerOut={() => setIsHovered(false)}
        castShadow
      >
        <meshStandardMaterial
          color={color}
          metalness={0.6}
          roughness={0.2}
          emissive={isGlowing ? color : '#000000'}
          emissiveIntensity={isGlowing ? 0.8 : 0}
        />
      </Sphere>

      {/* Glow effect when hovered or boosted */}
      {(isHovered || isGlowing) && (
        <Sphere args={[1.3, 16, 16]}>
          <meshBasicMaterial
            color={color}
            transparent
            opacity={isGlowing ? 0.4 : 0.2}
            side={THREE.BackSide}
          />
        </Sphere>
      )}

      {/* Name label */}
      {isHovered && (
        <mesh position={[0, 2, 0]}>
          <planeGeometry args={[3, 0.8]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.7} />
        </mesh>
      )}
    </group>
  );
}
