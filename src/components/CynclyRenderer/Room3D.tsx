// src/components/CynclyRenderer/Room3D.tsx
// 3D room rendering with PBR materials
import React, { useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { Room } from '../Planner5D/types';

interface Room3DProps {
  room: Room;
}

// Create procedural textures
function createWallTexture(color: string) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 4);
  return texture;
}

function createFloorTexture(color: string) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, size, size);
  // Add subtle pattern
  const tileSize = size / 10;
  ctx.strokeStyle = '#D0D0D0';
  ctx.lineWidth = 2;
  for (let x = 0; x < size; x += tileSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, size);
    ctx.stroke();
  }
  for (let y = 0; y < size; y += tileSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(10, 10);
  return texture;
}

export const Room3D: React.FC<Room3DProps> = ({ room }) => {
  const { width, depth, height } = room.dimensions;
  const halfWidth = width / 2;
  const halfDepth = depth / 2;

  // Get materials from room
  const wallMaterial = room.materials.find(m => m.type === 'wall') || {
    color: '#FFFFFF',
    roughness: 0.7,
    metalness: 0.0,
  };
  const floorMaterial = room.materials.find(m => m.type === 'floor') || {
    color: '#F5F5F5',
    roughness: 0.2,
    metalness: 0.0,
  };
  const ceilingMaterial = room.materials.find(m => m.type === 'ceiling') || {
    color: '#FFFFFF',
    roughness: 0.8,
    metalness: 0.0,
  };

  const wallTexture = useMemo(() => createWallTexture(wallMaterial.color), [wallMaterial.color]);
  const floorTexture = useMemo(() => createFloorTexture(floorMaterial.color), [floorMaterial.color]);

  return (
    <group>
      {/* Floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[width, depth, 32, 32]} />
        <meshPhysicalMaterial
          map={floorTexture}
          color={floorMaterial.color}
          roughness={floorMaterial.roughness}
          metalness={floorMaterial.metalness}
          envMapIntensity={0.8}
          side={THREE.DoubleSide}
          clearcoat={0.3}
          clearcoatRoughness={0.1}
        />
      </mesh>

      {/* Ceiling */}
      <mesh
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, height, 0]}
        receiveShadow
      >
        <planeGeometry args={[width, depth, 32, 32]} />
        <meshPhysicalMaterial
          color={ceilingMaterial.color}
          roughness={ceilingMaterial.roughness}
          metalness={0.0}
          envMapIntensity={0.5}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Walls */}
      {/* Back wall */}
      <mesh
        position={[0, height / 2, halfDepth]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[width, height, 0.1]} />
        <meshPhysicalMaterial
          map={wallTexture}
          color={wallMaterial.color}
          roughness={wallMaterial.roughness}
          metalness={0.0}
          envMapIntensity={0.6}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Right wall */}
      <mesh
        position={[halfWidth, height / 2, 0]}
        rotation={[0, Math.PI / 2, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[depth, height, 0.1]} />
        <meshPhysicalMaterial
          map={wallTexture}
          color={wallMaterial.color}
          roughness={wallMaterial.roughness}
          metalness={0.0}
          envMapIntensity={0.6}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Left wall */}
      <mesh
        position={[-halfWidth, height / 2, 0]}
        rotation={[0, Math.PI / 2, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[depth, height, 0.1]} />
        <meshPhysicalMaterial
          map={wallTexture}
          color={wallMaterial.color}
          roughness={wallMaterial.roughness}
          metalness={0.0}
          envMapIntensity={0.6}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Front wall */}
      <mesh
        position={[0, height / 2, -halfDepth]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[width, height, 0.1]} />
        <meshPhysicalMaterial
          map={wallTexture}
          color={wallMaterial.color}
          roughness={wallMaterial.roughness}
          metalness={0.0}
          envMapIntensity={0.6}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};

