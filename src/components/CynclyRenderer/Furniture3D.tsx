// src/components/CynclyRenderer/Furniture3D.tsx
// 3D furniture rendering with PBR materials
import React from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { FurnitureItem } from '../Planner5D/types';

interface Furniture3DProps {
  item: FurnitureItem;
}

export const Furniture3D: React.FC<Furniture3DProps> = ({ item }) => {
  // Convert cm to meters
  const width = item.dimensions.width / 100;
  const height = item.dimensions.height / 100;
  const depth = item.dimensions.depth / 100;
  
  // Position in meters (convert from cm)
  const [x, y, z] = item.position;
  const posX = x / 100;
  const posY = y / 100;
  const posZ = z / 100;

  const bevelRadius = 0.01; // 1cm bevel

  return (
    <group
      position={[posX, posY, posZ]}
      rotation={[0, item.rotation, 0]}
    >
      <RoundedBox
        args={[width, height, depth]}
        radius={bevelRadius}
        smoothness={4}
        castShadow
        receiveShadow
      >
        <meshPhysicalMaterial
          color={item.material.color}
          roughness={item.material.roughness}
          metalness={item.material.metalness}
          envMapIntensity={0.5}
          clearcoat={0.2}
          clearcoatRoughness={0.3}
        />
      </RoundedBox>
    </group>
  );
};

