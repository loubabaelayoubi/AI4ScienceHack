import { useRef, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useSphere } from '@react-three/cannon';
import { Sphere, Trail } from '@react-three/drei';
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
  startPosition,
  onRef,
  onClick,
  onPositionUpdate,
}: MarbleProps) {
  const [, api] = useSphere(() => ({
    mass: 1,
    position: startPosition,
    args: [0.8], // smaller radius for tunnel
    material: {
      friction: 0.2,
      restitution: 0.5,
    },
    linearDamping: 0.1,
    angularDamping: 0.1,
  }));

  const [position, setPosition] = useState<[number, number, number]>(startPosition);
  const [velocity, setVelocity] = useState<[number, number, number]>([0, 0, 0]);
  const [isHovered, setIsHovered] = useState(false);
  const [isGlowing, setIsGlowing] = useState(false);
  const meshRef = useRef<THREE.Mesh>(null);
  const outerGlowRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    const unsubscribePos = api.position.subscribe((p) => {
      const pos: [number, number, number] = [p[0], p[1], p[2]];
      setPosition(pos);
      onPositionUpdate(pos);
    });

    const unsubscribeVel = api.velocity.subscribe((v) => {
      setVelocity([v[0], v[1], v[2]]);
    });

    // No initial boost - marbles fall naturally with gravity
    // Small random horizontal velocity for variety
    setTimeout(() => {
      const randomX = (Math.random() - 0.5) * 2;
      const randomZ = (Math.random() - 0.5) * 2;
      api.velocity.set(randomX, 0, randomZ);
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

  useFrame((state) => {
    if (meshRef.current) {
      // Rotate marble based on velocity
      const speed = Math.sqrt(velocity[0] ** 2 + velocity[2] ** 2);
      meshRef.current.rotation.x += speed * 0.01;
      meshRef.current.rotation.z += speed * 0.01;
    }

    // Animate outer glow
    if (outerGlowRef.current) {
      outerGlowRef.current.rotation.y += 0.01;
      outerGlowRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 2) * 0.2;
    }
  });

  const speed = Math.sqrt(velocity[0] ** 2 + velocity[1] ** 2 + velocity[2] ** 2);
  const isMovingFast = speed > 5;

  return (
    <group position={position}>
      {/* Trail effect for fast marbles */}
      {isMovingFast && (
        <Trail
          width={0.8}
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
      <Sphere
        ref={meshRef}
        args={[0.8, 64, 64]}
        onClick={handleClick}
        onPointerOver={() => setIsHovered(true)}
        onPointerOut={() => setIsHovered(false)}
        castShadow
      >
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
          emissive={isGlowing ? color : '#000000'}
          emissiveIntensity={isGlowing ? 1.2 : 0}
        />
      </Sphere>

      {/* Inner core for depth */}
      <Sphere args={[0.5, 32, 32]}>
        <meshStandardMaterial
          color={color}
          metalness={0.9}
          roughness={0.1}
          emissive={color}
          emissiveIntensity={0.3}
        />
      </Sphere>

      {/* Outer glow ring */}
      {(isHovered || isGlowing || isMovingFast) && (
        <mesh ref={outerGlowRef}>
          <torusGeometry args={[0.9, 0.1, 16, 32]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={isGlowing ? 0.6 : 0.3}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Speed particles effect */}
      {isMovingFast && (
        <points>
          <sphereGeometry args={[1.0, 32, 32]} />
          <pointsMaterial
            size={0.05}
            color={color}
            transparent
            opacity={0.6}
            sizeAttenuation
          />
        </points>
      )}

      {/* Name label with better styling */}
      {isHovered && (
        <group position={[0, 1.5, 0]}>
          <mesh>
            <planeGeometry args={[name.length * 0.25 + 0.4, 0.5]} />
            <meshBasicMaterial color="#000000" transparent opacity={0.8} />
          </mesh>
          <mesh position={[0, 0, 0.01]}>
            <planeGeometry args={[name.length * 0.25, 0.35]} />
            <meshBasicMaterial color={color} transparent opacity={0.9} />
          </mesh>
        </group>
      )}
    </group>
  );
}
