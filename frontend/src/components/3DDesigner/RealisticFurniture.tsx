// src/components/3DDesigner/RealisticFurniture.tsx
// Professional PBR furniture with beveled edges and interactive animations
import { forwardRef, useState, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Furniture3D } from './Scene3D';

interface RealisticFurnitureProps {
  furniture: Furniture3D;
  isSelected: boolean;
  onSelect: () => void;
  walls?: Array<{ points: number[] }>; // For wall alignment
}

export const RealisticFurniture = forwardRef<THREE.Group, RealisticFurnitureProps>(
  ({ furniture, isSelected, onSelect, walls = [] }, ref) => {
  // Convert cm to meters - proper scale (60cm = 0.6m)
  const width = furniture.item.width / 100;
  const height = furniture.item.height / 100;
  const depth = furniture.item.depth / 100;
  
  // Position in meters (convert from cm)
  const [x, , z] = furniture.position;
  const posX = x / 100;
  const posZ = z / 100;
  
  const color = furniture.color || furniture.item.color;
  const name = furniture.item.name.toLowerCase();
  const category = furniture.item.category;
  
  // Determine if this is a wall-mounted cabinet
  const isWallCabinet = category === 'kitchen' && name.includes('wall');
  
  // Fix placement: base cabinets at y=0, wall cabinets at y=1.4m
  const finalY = isWallCabinet ? 1.4 + (height / 2) : (height / 2); // Wall cabinets at 1.4m, base at ground

  // Calculate proper rotation for wall cabinets to face the wall
  const calculateWallRotation = (): number => {
    if (!isWallCabinet || walls.length === 0) {
      return furniture.rotation;
    }
    
    // Find nearest wall
    let nearestWall = walls[0];
    let minDistance = Infinity;
    
    for (const wall of walls) {
      const [x1 = 0, y1 = 0, x2 = 0, y2 = 0] = wall.points;
      const wallCenterX = (x1 + x2) / 2 / 100; // Convert to meters
      const wallCenterZ = (y1 + y2) / 2 / 100;
      
      // Calculate distance from cabinet to wall center
      const distance = Math.sqrt(
        Math.pow(posX - wallCenterX, 2) + Math.pow(posZ - wallCenterZ, 2)
      );
      
      if (distance < minDistance) {
        minDistance = distance;
        nearestWall = wall;
      }
    }
    
    // Calculate wall angle
    const [x1 = 0, y1 = 0, x2 = 0, y2 = 0] = nearestWall.points;
    const wallAngle = Math.atan2((y2 - y1) / 100, (x2 - x1) / 100);
    
    // Cabinet should face the wall (perpendicular to wall)
    // For wall cabinets, they should face outward from the wall
    return wallAngle + Math.PI / 2;
  };

  const finalRotation = isWallCabinet ? calculateWallRotation() : furniture.rotation;

  // Interactive state for animations
  const [doorOpen, setDoorOpen] = useState(false);
  const [refrigeratorOpen, setRefrigeratorOpen] = useState(false);
  const [sinkWater, setSinkWater] = useState(false);
  const [stoveOn, setStoveOn] = useState(false);
  
  // Animation refs
  const doorLeftRef = useRef<THREE.Group>(null);
  const doorRightRef = useRef<THREE.Group>(null);
  const refrigeratorDoorRef = useRef<THREE.Group>(null);
  const waterRef = useRef<THREE.Mesh>(null);
  const flameRefs = useRef<THREE.Mesh[]>([]);
  
  // Animate doors
  useFrame(() => {
    if (doorLeftRef.current) {
      doorLeftRef.current.rotation.y = THREE.MathUtils.lerp(
        doorLeftRef.current.rotation.y,
        doorOpen ? -Math.PI / 2.5 : 0,
        0.1
      );
    }
    if (doorRightRef.current) {
      doorRightRef.current.rotation.y = THREE.MathUtils.lerp(
        doorRightRef.current.rotation.y,
        doorOpen ? Math.PI / 2.5 : 0,
        0.1
      );
    }
    if (refrigeratorDoorRef.current) {
      refrigeratorDoorRef.current.rotation.y = THREE.MathUtils.lerp(
        refrigeratorDoorRef.current.rotation.y,
        refrigeratorOpen ? -Math.PI / 2 : 0,
        0.1
      );
    }
    if (waterRef.current && sinkWater) {
      waterRef.current.position.y = 0.02 + Math.sin(Date.now() * 0.01) * 0.005;
    }
    if (stoveOn && flameRefs.current.length > 0) {
      flameRefs.current.forEach((flame, i) => {
        if (flame) {
          const scale = 1 + Math.sin(Date.now() * 0.02 + i) * 0.3;
          flame.scale.set(scale, scale, scale);
        }
      });
    }
  });

  // Sofa
  if (name.includes('sofa')) {
    return (
      <group
        ref={ref}
        position={[posX, height / 2, posZ]}
        rotation={[0, furniture.rotation, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        {/* Base */}
        <RoundedBox
          args={[width, 0.1, depth]}
          radius={0.01}
          smoothness={4}
          castShadow
          receiveShadow
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          <meshPhysicalMaterial color={color} roughness={0.85} metalness={0.0} envMapIntensity={0.3} />
        </RoundedBox>
        {/* Back */}
        <RoundedBox
          args={[width, height * 0.7, 0.2]}
          radius={0.02}
          smoothness={4}
          position={[0, height / 2 - 0.05, -depth / 2 + 0.1]}
          castShadow
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          <meshPhysicalMaterial color={color} roughness={0.85} metalness={0.0} envMapIntensity={0.3} />
        </RoundedBox>
        {/* Arms */}
        <RoundedBox
          args={[0.15, height * 0.7, depth * 0.8]}
          radius={0.01}
          smoothness={4}
          position={[-width / 2 + 0.15, height / 2 - 0.05, 0]}
          castShadow
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          <meshPhysicalMaterial color={color} roughness={0.85} metalness={0.0} envMapIntensity={0.3} />
        </RoundedBox>
        <RoundedBox
          args={[0.15, height * 0.7, depth * 0.8]}
          radius={0.01}
          smoothness={4}
          position={[width / 2 - 0.15, height / 2 - 0.05, 0]}
          castShadow
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          <meshPhysicalMaterial color={color} roughness={0.85} metalness={0.0} envMapIntensity={0.3} />
        </RoundedBox>
        {/* Cushions */}
        <RoundedBox
          args={[width / 3 - 0.1, 0.2, depth * 0.9]}
          radius={0.02}
          smoothness={4}
          position={[-width / 3, 0.15, 0]}
          castShadow
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          <meshPhysicalMaterial color="#8B4513" roughness={0.9} metalness={0.0} envMapIntensity={0.2} />
        </RoundedBox>
        <RoundedBox
          args={[width / 3 - 0.1, 0.2, depth * 0.9]}
          radius={0.02}
          smoothness={4}
          position={[0, 0.15, 0]}
          castShadow
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          <meshPhysicalMaterial color="#8B4513" roughness={0.9} metalness={0.0} envMapIntensity={0.2} />
        </RoundedBox>
        <RoundedBox
          args={[width / 3 - 0.1, 0.2, depth * 0.9]}
          radius={0.02}
          smoothness={4}
          position={[width / 3, 0.15, 0]}
          castShadow
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          <meshPhysicalMaterial color="#8B4513" roughness={0.9} metalness={0.0} envMapIntensity={0.2} />
        </RoundedBox>
        {/* Selection highlight */}
        {isSelected && (
          <mesh position={[0, height / 2, 0]}>
            <boxGeometry args={[width + 0.2, height + 0.2, depth + 0.2]} />
            <meshStandardMaterial 
              color="#60A5FA" 
              transparent 
              opacity={0.2}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}
      </group>
    );
  }

  // Chair
  if (name.includes('chair') || name.includes('dining chair')) {
    return (
      <group
        ref={ref}
        position={[posX, height / 2, posZ]}
        rotation={[0, furniture.rotation, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        {/* Seat */}
        <RoundedBox
          args={[width, 0.05, depth]}
          radius={0.005}
          smoothness={4}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial color={color} roughness={0.7} metalness={0.1} envMapIntensity={0.3} />
        </RoundedBox>
        {/* Back */}
        <RoundedBox
          args={[width * 0.8, height * 0.8, 0.05]}
          radius={0.005}
          smoothness={4}
          position={[0, height / 2 - 0.025, -depth / 2 + 0.05]}
          castShadow
        >
          <meshPhysicalMaterial color={color} roughness={0.7} metalness={0.1} envMapIntensity={0.3} />
        </RoundedBox>
        {/* Legs */}
        {(() => {
          const legSize = 0.02;
          return (
            <>
              <mesh position={[-width / 2 + legSize, -height / 2 + legSize, -depth / 2 + legSize]} castShadow>
                <boxGeometry args={[legSize, height * 0.4, legSize]} />
                <meshStandardMaterial color="#654321" roughness={0.6} metalness={0.2} />
              </mesh>
              <mesh position={[width / 2 - legSize, -height / 2 + legSize, -depth / 2 + legSize]} castShadow>
                <boxGeometry args={[legSize, height * 0.4, legSize]} />
                <meshStandardMaterial color="#654321" roughness={0.6} metalness={0.2} />
              </mesh>
              <mesh position={[-width / 2 + legSize, -height / 2 + legSize, depth / 2 - legSize]} castShadow>
                <boxGeometry args={[legSize, height * 0.4, legSize]} />
                <meshStandardMaterial color="#654321" roughness={0.6} metalness={0.2} />
              </mesh>
              <mesh position={[width / 2 - legSize, -height / 2 + legSize, depth / 2 - legSize]} castShadow>
                <boxGeometry args={[legSize, height * 0.4, legSize]} />
                <meshStandardMaterial color="#654321" roughness={0.6} metalness={0.2} />
              </mesh>
            </>
          );
        })()}
        {isSelected && (
          <mesh position={[0, height / 2, 0]}>
            <boxGeometry args={[width + 0.1, height + 0.1, depth + 0.1]} />
            <meshStandardMaterial color="#60A5FA" transparent opacity={0.2} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>
    );
  }

  // Dining Table
  if (name.includes('dining table') || name.includes('table')) {
    return (
      <group
        ref={ref}
        position={[posX, height / 2, posZ]}
        rotation={[0, furniture.rotation, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        {/* Table top - beveled with PBR */}
        <RoundedBox
          args={[width, 0.05, depth]}
          radius={0.01}
          smoothness={4}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial 
            color={color} 
            roughness={0.6} 
            metalness={0.2} 
            envMapIntensity={0.5}
            clearcoat={0.3}
            clearcoatRoughness={0.2}
          />
        </RoundedBox>
        {/* Legs */}
        {(() => {
          const legSize = 0.05;
          return (
            <>
              <mesh position={[-width / 2 + legSize, -height / 2 + legSize, -depth / 2 + legSize]} castShadow>
                <cylinderGeometry args={[legSize / 2, legSize / 2, height * 0.9, 8]} />
                <meshStandardMaterial color="#654321" roughness={0.6} metalness={0.2} />
              </mesh>
              <mesh position={[width / 2 - legSize, -height / 2 + legSize, -depth / 2 + legSize]} castShadow>
                <cylinderGeometry args={[legSize / 2, legSize / 2, height * 0.9, 8]} />
                <meshStandardMaterial color="#654321" roughness={0.6} metalness={0.2} />
              </mesh>
              <mesh position={[-width / 2 + legSize, -height / 2 + legSize, depth / 2 - legSize]} castShadow>
                <cylinderGeometry args={[legSize / 2, legSize / 2, height * 0.9, 8]} />
                <meshStandardMaterial color="#654321" roughness={0.6} metalness={0.2} />
              </mesh>
              <mesh position={[width / 2 - legSize, -height / 2 + legSize, depth / 2 - legSize]} castShadow>
                <cylinderGeometry args={[legSize / 2, legSize / 2, height * 0.9, 8]} />
                <meshStandardMaterial color="#654321" roughness={0.6} metalness={0.2} />
              </mesh>
            </>
          );
        })()}
        {isSelected && (
          <mesh position={[0, height / 2, 0]}>
            <boxGeometry args={[width + 0.1, height + 0.1, depth + 0.1]} />
            <meshStandardMaterial color="#60A5FA" transparent opacity={0.2} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>
    );
  }

  // Toilet
  if (name.includes('toilet')) {
    return (
      <group
        ref={ref}
        position={[posX, height / 2, posZ]}
        rotation={[0, furniture.rotation, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        {/* Base */}
        <RoundedBox
          args={[width, height * 0.6, depth]}
          radius={0.015}
          smoothness={4}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial color="#FFFFFF" roughness={0.2} metalness={0.0} envMapIntensity={0.8} clearcoat={0.5} />
        </RoundedBox>
        {/* Tank */}
        <RoundedBox
          args={[width * 0.8, height * 0.4, depth * 0.3]}
          radius={0.01}
          smoothness={4}
          position={[0, height * 0.3, -depth / 2 + 0.1]}
          castShadow
        >
          <meshPhysicalMaterial color="#FFFFFF" roughness={0.2} metalness={0.0} envMapIntensity={0.8} clearcoat={0.5} />
        </RoundedBox>
        {/* Seat */}
        <RoundedBox
          args={[width * 0.9, 0.05, depth * 0.6]}
          radius={0.02}
          smoothness={4}
          position={[0, height * 0.35, depth / 2 - 0.05]}
          castShadow
        >
          <meshPhysicalMaterial color="#F3F4F6" roughness={0.4} metalness={0.0} envMapIntensity={0.6} />
        </RoundedBox>
        {/* Lid */}
        <RoundedBox
          args={[width * 0.85, 0.03, depth * 0.55]}
          radius={0.01}
          smoothness={4}
          position={[0, height * 0.45, depth / 2 - 0.05]}
          castShadow
        >
          <meshPhysicalMaterial color="#FFFFFF" roughness={0.2} metalness={0.0} envMapIntensity={0.8} clearcoat={0.5} />
        </RoundedBox>
        {isSelected && (
          <mesh position={[0, height / 2, 0]}>
            <boxGeometry args={[width + 0.1, height + 0.1, depth + 0.1]} />
            <meshStandardMaterial color="#60A5FA" transparent opacity={0.2} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>
    );
  }

  // Sink - Interactive with water animation
  if (name.includes('sink')) {
    return (
      <group
        ref={ref}
        position={[posX, height / 2, posZ]}
        rotation={[0, furniture.rotation, 0]}
        onClick={(e) => {
          e.stopPropagation();
          setSinkWater(!sinkWater);
          onSelect();
        }}
      >
        {/* Counter - beveled PBR */}
        <RoundedBox
          args={[width, 0.1, depth]}
          radius={0.01}
          smoothness={4}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial 
            color={color || "#E5E7EB"} 
            roughness={0.3} 
            metalness={0.0}
            envMapIntensity={0.8}
            clearcoat={0.6}
            clearcoatRoughness={0.1}
          />
        </RoundedBox>
        {/* Sink bowl - polished stainless */}
        <mesh position={[0, -0.02, 0]} castShadow>
          <cylinderGeometry args={[Math.min(width, depth) * 0.4, Math.min(width, depth) * 0.4, 0.1, 32]} />
          <meshPhysicalMaterial 
            color="#C0C0C0" 
            roughness={0.15} 
            metalness={0.95}
            envMapIntensity={2.0}
            clearcoat={1.0}
            clearcoatRoughness={0.05}
          />
        </mesh>
        {/* Water animation */}
        {sinkWater && (
          <mesh ref={waterRef} position={[0, 0.02, 0]} castShadow>
            <cylinderGeometry args={[Math.min(width, depth) * 0.38, Math.min(width, depth) * 0.38, 0.08, 32]} />
            <meshPhysicalMaterial 
              color="#4A90E2" 
              roughness={0.1} 
              metalness={0.0}
              transparent
              opacity={0.7}
              envMapIntensity={1.5}
            />
          </mesh>
        )}
        {/* Faucet - chrome PBR */}
        <mesh position={[0, 0.05, -depth / 2 + 0.1]} castShadow>
          <cylinderGeometry args={[0.02, 0.02, 0.1, 16]} />
          <meshPhysicalMaterial 
            color="#C0C0C0" 
            roughness={0.1} 
            metalness={0.98}
            envMapIntensity={2.5}
            clearcoat={1.0}
            clearcoatRoughness={0.02}
          />
        </mesh>
        {isSelected && (
          <mesh position={[0, height / 2, 0]}>
            <boxGeometry args={[width + 0.1, height + 0.1, depth + 0.1]} />
            <meshStandardMaterial color="#60A5FA" transparent opacity={0.2} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>
    );
  }

  // Kitchen Island - Professional PBR with beveled edges and seating area
  if (name.includes('island') || name.includes('kitchen-island')) {
    const isWood = color !== '#FFFFFF' && color !== '#F5F5F5';
    const bevelRadius = 0.01;
    
    return (
      <group
        ref={ref}
        position={[posX, height / 2, posZ]}
        rotation={[0, furniture.rotation, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        {/* Counter top - beveled with glossy PBR finish */}
        <RoundedBox
          args={[width, 0.06, depth]}
          radius={bevelRadius}
          smoothness={4}
          position={[0, height / 2 - 0.03, 0]}
          castShadow
          receiveShadow
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          <meshPhysicalMaterial 
            color="#F5F5F5" 
            roughness={0.1} 
            metalness={0.0}
            envMapIntensity={1.2}
            clearcoat={0.8}
            clearcoatRoughness={0.1}
          />
        </RoundedBox>
        
        {/* Island base - beveled with wood/laminate PBR */}
        <RoundedBox
          args={[width * 0.98, height * 0.9, depth * 0.98]}
          radius={bevelRadius}
          smoothness={4}
          position={[0, -height / 2 + (height * 0.9 / 2), 0]}
          castShadow
          receiveShadow
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          <meshPhysicalMaterial 
            color={color} 
            roughness={isWood ? 0.8 : 0.6} 
            metalness={0.0}
            envMapIntensity={0.5}
            clearcoat={isWood ? 0.3 : 0.5}
            clearcoatRoughness={0.2}
          />
        </RoundedBox>
        
        {/* Cabinet frame detail */}
        <mesh 
          position={[0, -height / 2 + 0.03, depth / 2 - 0.01]} 
          castShadow
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          <boxGeometry args={[width * 0.99, height * 0.91, 0.015]} />
          <meshPhysicalMaterial color="#1F2937" roughness={0.7} metalness={0.3} />
        </mesh>
        
        {/* Doors on both sides - beveled panels with PBR */}
        {width > 0.4 && (
          <>
            {/* Front side doors */}
            <RoundedBox
              args={[width * 0.45, height * 0.85, 0.02]}
              radius={0.005}
              smoothness={4}
              position={[-width * 0.25, -height / 2 + 0.03, depth / 2 - 0.005]}
              castShadow
              receiveShadow
              onClick={(e) => {
                e.stopPropagation();
                onSelect();
              }}
            >
              <meshPhysicalMaterial 
                color={isWood ? color : "#FFFFFF"} 
                roughness={isWood ? 0.75 : 0.5} 
                metalness={0.0}
                envMapIntensity={0.4}
                clearcoat={isWood ? 0.2 : 0.4}
                clearcoatRoughness={0.3}
              />
            </RoundedBox>
            <RoundedBox
              args={[width * 0.45, height * 0.85, 0.02]}
              radius={0.005}
              smoothness={4}
              position={[width * 0.25, -height / 2 + 0.03, depth / 2 - 0.005]}
              castShadow
              receiveShadow
              onClick={(e) => {
                e.stopPropagation();
                onSelect();
              }}
            >
              <meshPhysicalMaterial 
                color={isWood ? color : "#FFFFFF"} 
                roughness={isWood ? 0.75 : 0.5} 
                metalness={0.0}
                envMapIntensity={0.4}
                clearcoat={isWood ? 0.2 : 0.4}
                clearcoatRoughness={0.3}
              />
            </RoundedBox>
            
            {/* Back side doors */}
            <RoundedBox
              args={[width * 0.45, height * 0.85, 0.02]}
              radius={0.005}
              smoothness={4}
              position={[-width * 0.25, -height / 2 + 0.03, -depth / 2 + 0.005]}
              castShadow
              receiveShadow
              onClick={(e) => {
                e.stopPropagation();
                onSelect();
              }}
            >
              <meshPhysicalMaterial 
                color={isWood ? color : "#FFFFFF"} 
                roughness={isWood ? 0.75 : 0.5} 
                metalness={0.0}
                envMapIntensity={0.4}
                clearcoat={isWood ? 0.2 : 0.4}
                clearcoatRoughness={0.3}
              />
            </RoundedBox>
            <RoundedBox
              args={[width * 0.45, height * 0.85, 0.02]}
              radius={0.005}
              smoothness={4}
              position={[width * 0.25, -height / 2 + 0.03, -depth / 2 + 0.005]}
              castShadow
              receiveShadow
              onClick={(e) => {
                e.stopPropagation();
                onSelect();
              }}
            >
              <meshPhysicalMaterial 
                color={isWood ? color : "#FFFFFF"} 
                roughness={isWood ? 0.75 : 0.5} 
                metalness={0.0}
                envMapIntensity={0.4}
                clearcoat={isWood ? 0.2 : 0.4}
                clearcoatRoughness={0.3}
              />
            </RoundedBox>
          </>
        )}
        
        {/* Realistic handles - chrome PBR on all sides */}
        {[-width * 0.35, width * 0.35].map((handleX) => (
          <group key={handleX}>
            {/* Front handles */}
            <mesh position={[handleX, -height / 2 + 0.15, depth / 2 + 0.02]} castShadow>
              <boxGeometry args={[width * 0.08, 0.012, 0.015]} />
              <meshPhysicalMaterial 
                color="#C0C0C0" 
                roughness={0.1} 
                metalness={0.98} 
                envMapIntensity={2.0}
                clearcoat={1.0}
                clearcoatRoughness={0.05}
              />
            </mesh>
            {/* Back handles */}
            <mesh position={[handleX, -height / 2 + 0.15, -depth / 2 - 0.02]} castShadow>
              <boxGeometry args={[width * 0.08, 0.012, 0.015]} />
              <meshPhysicalMaterial 
                color="#C0C0C0" 
                roughness={0.1} 
                metalness={0.98} 
                envMapIntensity={2.0}
                clearcoat={1.0}
                clearcoatRoughness={0.05}
              />
            </mesh>
          </group>
        ))}
        
        {/* Top drawer rail */}
        <mesh position={[0, -height / 2 + height * 0.75, depth / 2 - 0.01]} castShadow>
          <boxGeometry args={[width * 0.96, 0.01, 0.01]} />
          <meshPhysicalMaterial color="#2C2C2C" roughness={0.4} metalness={0.7} />
        </mesh>
        
        {isSelected && (
          <mesh position={[0, height / 2, 0]}>
            <boxGeometry args={[width + 0.1, height + 0.1, depth + 0.1]} />
            <meshStandardMaterial color="#60A5FA" transparent opacity={0.2} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>
    );
  }

  // Kitchen Platform/Counter - Professional PBR with beveled edges
  if (name.includes('platform') || name.includes('counter') || (category === 'kitchen' && name.includes('base'))) {
    const isWood = color !== '#FFFFFF' && color !== '#F5F5F5';
    const bevelRadius = 0.01;
    
    return (
      <group
        ref={ref}
        position={[posX, finalY, posZ]}
        rotation={[0, furniture.rotation, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        {/* Counter top - beveled with glossy PBR finish */}
        <RoundedBox
          args={[width, 0.06, depth]}
          radius={bevelRadius}
          smoothness={4}
          position={[0, height / 2 - 0.03, 0]}
          castShadow
          receiveShadow
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          <meshPhysicalMaterial 
            color="#F5F5F5" 
            roughness={0.1} 
            metalness={0.0}
            envMapIntensity={1.2}
            clearcoat={0.8}
            clearcoatRoughness={0.1}
          />
        </RoundedBox>
        
        {/* Cabinet base - beveled with wood/laminate PBR - positioned at ground */}
        <RoundedBox
          args={[width * 0.98, height * 0.9, depth * 0.98]}
          radius={bevelRadius}
          smoothness={4}
          position={[0, -height / 2 + (height * 0.9 / 2), 0]}
          castShadow
          receiveShadow
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          <meshPhysicalMaterial 
            color={color} 
            roughness={isWood ? 0.8 : 0.6} 
            metalness={0.0}
            envMapIntensity={0.5}
            clearcoat={isWood ? 0.3 : 0.5}
            clearcoatRoughness={0.2}
          />
        </RoundedBox>
        
        {/* Cabinet frame detail */}
        <mesh 
          position={[0, -height / 2 + 0.03, depth / 2 - 0.01]} 
          castShadow
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          <boxGeometry args={[width * 0.99, height * 0.91, 0.015]} />
          <meshPhysicalMaterial color="#1F2937" roughness={0.7} metalness={0.3} />
        </mesh>
        
        {/* Doors - beveled panels with PBR and interactive animation */}
        {width > 0.4 && (
          <>
            {/* Left door - animated */}
            <group
              ref={doorLeftRef}
              position={[-width * 0.25, -height / 2 + 0.03, depth / 2 - 0.005]}
              rotation={[0, 0, 0]}
            >
              <RoundedBox
                args={[width * 0.45, height * 0.85, 0.02]}
                radius={0.005}
                smoothness={4}
                castShadow
                receiveShadow
                onClick={(e) => {
                  e.stopPropagation();
                  setDoorOpen(!doorOpen);
                }}
              >
                <meshPhysicalMaterial 
                  color={isWood ? color : "#FFFFFF"} 
                  roughness={isWood ? 0.75 : 0.5} 
                  metalness={0.0}
                  envMapIntensity={0.4}
                  clearcoat={isWood ? 0.2 : 0.4}
                  clearcoatRoughness={0.3}
                />
              </RoundedBox>
              {/* Door panel groove */}
              <mesh position={[0, 0, 0.005]} castShadow>
                <boxGeometry args={[width * 0.43, 0.002, 0.001]} />
                <meshPhysicalMaterial color="#000000" roughness={0.95} metalness={0.0} />
              </mesh>
            </group>
            
            {/* Right door - animated */}
            <group
              ref={doorRightRef}
              position={[width * 0.25, -height / 2 + 0.03, depth / 2 - 0.005]}
              rotation={[0, 0, 0]}
            >
              <RoundedBox
                args={[width * 0.45, height * 0.85, 0.02]}
                radius={0.005}
                smoothness={4}
                castShadow
                receiveShadow
                onClick={(e) => {
                  e.stopPropagation();
                  setDoorOpen(!doorOpen);
                }}
              >
                <meshPhysicalMaterial 
                  color={isWood ? color : "#FFFFFF"} 
                  roughness={isWood ? 0.75 : 0.5} 
                  metalness={0.0}
                  envMapIntensity={0.4}
                  clearcoat={isWood ? 0.2 : 0.4}
                  clearcoatRoughness={0.3}
                />
              </RoundedBox>
              {/* Door panel groove */}
              <mesh position={[0, 0, 0.005]} castShadow>
                <boxGeometry args={[width * 0.43, 0.002, 0.001]} />
                <meshPhysicalMaterial color="#000000" roughness={0.95} metalness={0.0} />
              </mesh>
            </group>
          </>
        )}
        
        {/* Realistic handles - chrome PBR */}
        <mesh position={[width * 0.35, -height / 2 + 0.15, depth / 2 + 0.02]} castShadow>
          <boxGeometry args={[width * 0.08, 0.012, 0.015]} />
          <meshPhysicalMaterial 
            color="#C0C0C0" 
            roughness={0.1} 
            metalness={0.98} 
            envMapIntensity={2.0}
            clearcoat={1.0}
            clearcoatRoughness={0.05}
          />
        </mesh>
        <mesh position={[-width * 0.35, -height / 2 + 0.15, depth / 2 + 0.02]} castShadow>
          <boxGeometry args={[width * 0.08, 0.012, 0.015]} />
          <meshPhysicalMaterial 
            color="#C0C0C0" 
            roughness={0.1} 
            metalness={0.98} 
            envMapIntensity={2.0}
            clearcoat={1.0}
            clearcoatRoughness={0.05}
          />
        </mesh>
        
        {/* Top drawer rail */}
        <mesh position={[0, -height / 2 + height * 0.75, depth / 2 - 0.01]} castShadow>
          <boxGeometry args={[width * 0.96, 0.01, 0.01]} />
          <meshPhysicalMaterial color="#2C2C2C" roughness={0.4} metalness={0.7} />
        </mesh>
        
        {isSelected && (
          <mesh position={[0, height / 2, 0]}>
            <boxGeometry args={[width + 0.1, height + 0.1, depth + 0.1]} />
            <meshPhysicalMaterial color="#60A5FA" transparent opacity={0.2} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>
    );
  }

  // Wall-mounted cabinets - Professional PBR with bevels and interactive doors
  if (category === 'kitchen' && name.includes('wall')) {
    const isWood = color !== '#FFFFFF' && color !== '#F5F5F5';
    const bevelRadius = 0.01;
    
    return (
      <group
        ref={ref}
        position={[posX, finalY, posZ]} // Wall cabinets at 1.4m
        rotation={[0, finalRotation, 0]} // Use calculated rotation to face wall properly
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        {/* Cabinet body - beveled with PBR */}
        <RoundedBox
          args={[width, height, depth]}
          radius={bevelRadius}
          smoothness={4}
          castShadow
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          <meshPhysicalMaterial 
            color={color} 
            roughness={isWood ? 0.8 : 0.6} 
            metalness={0.0}
            envMapIntensity={0.5}
            clearcoat={isWood ? 0.3 : 0.5}
            clearcoatRoughness={0.2}
          />
        </RoundedBox>
        
        {/* Cabinet frame */}
        <mesh 
          position={[0, 0, depth / 2 - 0.01]} 
          castShadow
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          <boxGeometry args={[width * 0.99, height * 0.99, 0.015]} />
          <meshPhysicalMaterial color="#1F2937" roughness={0.7} metalness={0.3} />
        </mesh>
        
        {/* Doors - beveled panels with PBR and interactive animation */}
        {width > 0.4 && (
          <>
            {/* Left door - animated */}
            <group
              ref={doorLeftRef}
              position={[-width * 0.25, 0, depth / 2 - 0.005]}
              rotation={[0, 0, 0]}
            >
              <RoundedBox
                args={[width * 0.45, height * 0.9, 0.02]}
                radius={0.005}
                smoothness={4}
                castShadow
                receiveShadow
                onClick={(e) => {
                  e.stopPropagation();
                  setDoorOpen(!doorOpen);
                }}
              >
                <meshPhysicalMaterial 
                  color={isWood ? color : "#FFFFFF"} 
                  roughness={isWood ? 0.75 : 0.5} 
                  metalness={0.0}
                  envMapIntensity={0.4}
                  clearcoat={isWood ? 0.2 : 0.4}
                  clearcoatRoughness={0.3}
                />
              </RoundedBox>
              {/* Door groove */}
              <mesh position={[0, 0, 0.005]} castShadow>
                <boxGeometry args={[width * 0.43, 0.002, 0.001]} />
                <meshPhysicalMaterial color="#000000" roughness={0.95} metalness={0.0} />
              </mesh>
            </group>
            
            {/* Right door - animated */}
            <group
              ref={doorRightRef}
              position={[width * 0.25, 0, depth / 2 - 0.005]}
              rotation={[0, 0, 0]}
            >
              <RoundedBox
                args={[width * 0.45, height * 0.9, 0.02]}
                radius={0.005}
                smoothness={4}
                castShadow
                receiveShadow
                onClick={(e) => {
                  e.stopPropagation();
                  setDoorOpen(!doorOpen);
                }}
              >
                <meshPhysicalMaterial 
                  color={isWood ? color : "#FFFFFF"} 
                  roughness={isWood ? 0.75 : 0.5} 
                  metalness={0.0}
                  envMapIntensity={0.4}
                  clearcoat={isWood ? 0.2 : 0.4}
                  clearcoatRoughness={0.3}
                />
              </RoundedBox>
              {/* Door groove */}
              <mesh position={[0, 0, 0.005]} castShadow>
                <boxGeometry args={[width * 0.43, 0.002, 0.001]} />
                <meshPhysicalMaterial color="#000000" roughness={0.95} metalness={0.0} />
              </mesh>
            </group>
          </>
        )}
        
        {/* Realistic handles - chrome PBR */}
        <mesh position={[width * 0.35, 0, depth / 2 + 0.02]} castShadow>
          <boxGeometry args={[width * 0.08, 0.012, 0.015]} />
          <meshPhysicalMaterial 
            color="#C0C0C0" 
            roughness={0.1} 
            metalness={0.98} 
            envMapIntensity={2.0}
            clearcoat={1.0}
            clearcoatRoughness={0.05}
          />
        </mesh>
        <mesh position={[-width * 0.35, 0, depth / 2 + 0.02]} castShadow>
          <boxGeometry args={[width * 0.08, 0.012, 0.015]} />
          <meshPhysicalMaterial 
            color="#C0C0C0" 
            roughness={0.1} 
            metalness={0.98} 
            envMapIntensity={2.0}
            clearcoat={1.0}
            clearcoatRoughness={0.05}
          />
        </mesh>
        
        {/* Bottom trim */}
        <mesh position={[0, -height / 2, depth / 2 - 0.01]} castShadow>
          <boxGeometry args={[width * 0.98, 0.02, 0.01]} />
          <meshPhysicalMaterial color="#2C2C2C" roughness={0.4} metalness={0.7} />
        </mesh>
        
        {isSelected && (
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[width + 0.1, height + 0.1, depth + 0.1]} />
            <meshPhysicalMaterial color="#60A5FA" transparent opacity={0.2} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>
    );
  }

  // Wardrobe
  if (name.includes('wardrobe') || name.includes('closet')) {
    const isWood = color !== '#FFFFFF' && color !== '#F5F5F5';
    return (
      <group
        ref={ref}
        position={[posX, height / 2, posZ]}
        rotation={[0, furniture.rotation, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        {/* Main body */}
        <RoundedBox
          args={[width, height, depth]}
          radius={0.01}
          smoothness={4}
          castShadow
          receiveShadow
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          <meshPhysicalMaterial 
            color={color}
            roughness={isWood ? 0.8 : 0.6}
            metalness={0.0}
            envMapIntensity={0.4}
            clearcoat={isWood ? 0.3 : 0.5}
          />
        </RoundedBox>
        {/* Doors */}
        <RoundedBox
          args={[width * 0.48, height * 0.95, 0.02]}
          radius={0.005}
          smoothness={4}
          position={[-width * 0.25, 0, depth / 2 - 0.01]}
          castShadow
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          <meshPhysicalMaterial color={isWood ? color : "#FFFFFF"} roughness={0.7} metalness={0.0} />
        </RoundedBox>
        <RoundedBox
          args={[width * 0.48, height * 0.95, 0.02]}
          radius={0.005}
          smoothness={4}
          position={[width * 0.25, 0, depth / 2 - 0.01]}
          castShadow
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          <meshPhysicalMaterial color={isWood ? color : "#FFFFFF"} roughness={0.7} metalness={0.0} />
        </RoundedBox>
        {/* Handles */}
        <mesh position={[width * 0.35, 0, depth / 2 + 0.02]} castShadow onClick={(e) => { e.stopPropagation(); onSelect(); }}>
          <boxGeometry args={[width * 0.08, 0.012, 0.015]} />
          <meshPhysicalMaterial color="#C0C0C0" roughness={0.1} metalness={0.98} envMapIntensity={2.0} />
        </mesh>
        {isSelected && (
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[width + 0.1, height + 0.1, depth + 0.1]} />
            <meshStandardMaterial color="#60A5FA" transparent opacity={0.2} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>
    );
  }

  // Bookshelf
  if (name.includes('bookshelf') || name.includes('book')) {
    return (
      <group
        ref={ref}
        position={[posX, height / 2, posZ]}
        rotation={[0, furniture.rotation, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        {/* Frame */}
        <RoundedBox
          args={[width, height, depth]}
          radius={0.01}
          smoothness={4}
          castShadow
          receiveShadow
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          <meshPhysicalMaterial 
            color={color}
            roughness={0.8}
            metalness={0.0}
            envMapIntensity={0.4}
          />
        </RoundedBox>
        {/* Shelves */}
        {[0.25, 0.5, 0.75].map((shelfY, i) => (
          <mesh key={i} position={[0, (shelfY - 0.5) * height, 0]} castShadow onClick={(e) => { e.stopPropagation(); onSelect(); }}>
            <boxGeometry args={[width * 0.98, 0.02, depth * 0.98]} />
            <meshPhysicalMaterial color={color} roughness={0.7} metalness={0.0} />
          </mesh>
        ))}
        {/* Books */}
        {[0.15, 0.35, 0.65, 0.85].map((bookX, i) => (
          <mesh key={i} position={[(bookX - 0.5) * width * 0.7, height * 0.3, depth / 2 - 0.01]} castShadow>
            <boxGeometry args={[width * 0.1, height * 0.4, depth * 0.3]} />
            <meshPhysicalMaterial 
              color={['#8B4513', '#654321', '#A0522D', '#D2691E'][i % 4]} 
              roughness={0.6} 
              metalness={0.0} 
            />
          </mesh>
        ))}
        {isSelected && (
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[width + 0.1, height + 0.1, depth + 0.1]} />
            <meshStandardMaterial color="#60A5FA" transparent opacity={0.2} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>
    );
  }

  // TV Stand / Entertainment Center
  if (name.includes('tv stand') || name.includes('entertainment')) {
    return (
      <group
        ref={ref}
        position={[posX, height / 2, posZ]}
        rotation={[0, furniture.rotation, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        {/* Base */}
        <RoundedBox
          args={[width, height, depth]}
          radius={0.01}
          smoothness={4}
          castShadow
          receiveShadow
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          <meshPhysicalMaterial 
            color={color}
            roughness={0.6}
            metalness={0.1}
            envMapIntensity={0.5}
          />
        </RoundedBox>
        {/* Shelves */}
        <mesh position={[0, -height * 0.2, 0]} castShadow onClick={(e) => { e.stopPropagation(); onSelect(); }}>
          <boxGeometry args={[width * 0.95, 0.02, depth * 0.95]} />
          <meshPhysicalMaterial color={color} roughness={0.5} metalness={0.2} />
        </mesh>
        {/* Drawers */}
        {[-width * 0.3, width * 0.3].map((drawerX, i) => (
          <RoundedBox
            key={i}
            args={[width * 0.25, height * 0.6, 0.02]}
            radius={0.005}
            smoothness={4}
            position={[drawerX, 0, depth / 2 - 0.01]}
            castShadow
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
          >
            <meshPhysicalMaterial color={color} roughness={0.6} metalness={0.1} />
          </RoundedBox>
        ))}
        {/* Handles */}
        {[-width * 0.3, width * 0.3].map((handleX, i) => (
          <mesh key={i} position={[handleX, 0, depth / 2 + 0.02]} castShadow onClick={(e) => { e.stopPropagation(); onSelect(); }}>
            <boxGeometry args={[width * 0.06, 0.01, 0.01]} />
            <meshPhysicalMaterial color="#C0C0C0" roughness={0.1} metalness={0.98} />
          </mesh>
        ))}
        {isSelected && (
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[width + 0.1, height + 0.1, depth + 0.1]} />
            <meshStandardMaterial color="#60A5FA" transparent opacity={0.2} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>
    );
  }

  // Dresser / Chest of Drawers
  if (name.includes('dresser') || name.includes('chest') || name.includes('drawer')) {
    return (
      <group
        ref={ref}
        position={[posX, height / 2, posZ]}
        rotation={[0, furniture.rotation, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        {/* Main body */}
        <RoundedBox
          args={[width, height, depth]}
          radius={0.01}
          smoothness={4}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial 
            color={color}
            roughness={0.7}
            metalness={0.0}
            envMapIntensity={0.4}
          />
        </RoundedBox>
        {/* Drawers */}
        {[0.3, 0.1, -0.1, -0.3].slice(0, Math.floor(height / 0.3)).map((drawerY, i) => (
          <RoundedBox
            key={i}
            args={[width * 0.95, height * 0.2, 0.02]}
            radius={0.005}
            smoothness={4}
            position={[0, drawerY * height, depth / 2 - 0.01]}
            castShadow
          >
            <meshPhysicalMaterial color={color} roughness={0.6} metalness={0.0} />
          </RoundedBox>
        ))}
        {/* Handles */}
        {[0.3, 0.1, -0.1, -0.3].slice(0, Math.floor(height / 0.3)).map((handleY, i) => (
          <mesh key={i} position={[width * 0.35, handleY * height, depth / 2 + 0.02]} castShadow>
            <boxGeometry args={[width * 0.08, 0.012, 0.015]} />
            <meshPhysicalMaterial color="#C0C0C0" roughness={0.1} metalness={0.98} envMapIntensity={2.0} />
          </mesh>
        ))}
        {isSelected && (
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[width + 0.1, height + 0.1, depth + 0.1]} />
            <meshStandardMaterial color="#60A5FA" transparent opacity={0.2} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>
    );
  }

  // Vanity Table
  if (name.includes('vanity')) {
    return (
      <group
        ref={ref}
        position={[posX, height / 2, posZ]}
        rotation={[0, furniture.rotation, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        {/* Table top */}
        <RoundedBox
          args={[width, 0.05, depth]}
          radius={0.01}
          smoothness={4}
          position={[0, height / 2 - 0.025, 0]}
          castShadow
          receiveShadow
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          <meshPhysicalMaterial 
            color="#F5F5F5"
            roughness={0.1}
            metalness={0.0}
            envMapIntensity={1.2}
            clearcoat={0.8}
          />
        </RoundedBox>
        {/* Base */}
        <RoundedBox
          args={[width * 0.9, height * 0.8, depth * 0.9]}
          radius={0.01}
          smoothness={4}
          position={[0, -height * 0.1, 0]}
          castShadow
          receiveShadow
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          <meshPhysicalMaterial 
            color={color}
            roughness={0.7}
            metalness={0.0}
            envMapIntensity={0.4}
          />
        </RoundedBox>
        {/* Drawer */}
        <RoundedBox
          args={[width * 0.85, height * 0.3, 0.02]}
          radius={0.005}
          smoothness={4}
          position={[0, -height * 0.15, depth / 2 - 0.01]}
          castShadow
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          <meshPhysicalMaterial color={color} roughness={0.6} metalness={0.0} />
        </RoundedBox>
        {/* Handle */}
        <mesh position={[width * 0.3, -height * 0.15, depth / 2 + 0.02]} castShadow onClick={(e) => { e.stopPropagation(); onSelect(); }}>
          <boxGeometry args={[width * 0.08, 0.012, 0.015]} />
          <meshPhysicalMaterial color="#C0C0C0" roughness={0.1} metalness={0.98} />
        </mesh>
        {isSelected && (
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[width + 0.1, height + 0.1, depth + 0.1]} />
            <meshStandardMaterial color="#60A5FA" transparent opacity={0.2} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>
    );
  }

  // Bathtub
  if (name.includes('bathtub') || name.includes('bath')) {
    return (
      <group
        ref={ref}
        position={[posX, height / 2, posZ]}
        rotation={[0, furniture.rotation, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        {/* Bathtub base */}
        <RoundedBox
          args={[width, height * 0.8, depth]}
          radius={0.05}
          smoothness={4}
          position={[0, -height * 0.1, 0]}
          castShadow
          receiveShadow
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          <meshPhysicalMaterial 
            color="#FFFFFF" 
            roughness={0.2} 
            metalness={0.0} 
            envMapIntensity={0.9} 
            clearcoat={0.6}
            clearcoatRoughness={0.1}
          />
        </RoundedBox>
        {/* Bathtub interior */}
        <RoundedBox
          args={[width * 0.9, height * 0.7, depth * 0.85]}
          radius={0.04}
          smoothness={4}
          position={[0, -height * 0.05, 0]}
          castShadow
          receiveShadow
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          <meshPhysicalMaterial 
            color="#E0F2FE" 
            roughness={0.3} 
            metalness={0.0} 
            envMapIntensity={0.8} 
            clearcoat={0.5}
          />
        </RoundedBox>
        {/* Faucet */}
        <mesh position={[0, height * 0.3, -depth / 2 + 0.1]} castShadow onClick={(e) => { e.stopPropagation(); onSelect(); }}>
          <cylinderGeometry args={[0.03, 0.03, 0.15, 16]} />
          <meshPhysicalMaterial 
            color="#C0C0C0" 
            roughness={0.1} 
            metalness={0.98}
            envMapIntensity={2.5}
            clearcoat={1.0}
            clearcoatRoughness={0.02}
          />
        </mesh>
        {isSelected && (
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[width + 0.1, height + 0.1, depth + 0.1]} />
            <meshStandardMaterial color="#60A5FA" transparent opacity={0.2} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>
    );
  }

  // Shower
  if (name.includes('shower')) {
    return (
      <group
        ref={ref}
        position={[posX, height / 2, posZ]}
        rotation={[0, furniture.rotation, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        {/* Shower base */}
        <RoundedBox
          args={[width, 0.1, depth]}
          radius={0.02}
          smoothness={4}
          position={[0, -height / 2 + 0.05, 0]}
          castShadow
          receiveShadow
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          <meshPhysicalMaterial 
            color="#E0E0E0" 
            roughness={0.4} 
            metalness={0.0} 
            envMapIntensity={0.6} 
            clearcoat={0.3}
          />
        </RoundedBox>
        {/* Shower walls - glass panels */}
        <mesh position={[-width / 2, height / 4, 0]} castShadow receiveShadow onClick={(e) => { e.stopPropagation(); onSelect(); }}>
          <boxGeometry args={[0.02, height * 0.5, depth]} />
          <meshPhysicalMaterial 
            color="#E0F2FE" 
            roughness={0.1} 
            metalness={0.0} 
            envMapIntensity={1.5} 
            transparent 
            opacity={0.3}
            clearcoat={1.0}
            clearcoatRoughness={0.05}
          />
        </mesh>
        <mesh position={[width / 2, height / 4, 0]} castShadow receiveShadow onClick={(e) => { e.stopPropagation(); onSelect(); }}>
          <boxGeometry args={[0.02, height * 0.5, depth]} />
          <meshPhysicalMaterial 
            color="#E0F2FE" 
            roughness={0.1} 
            metalness={0.0} 
            envMapIntensity={1.5} 
            transparent 
            opacity={0.3}
            clearcoat={1.0}
            clearcoatRoughness={0.05}
          />
        </mesh>
        <mesh position={[0, height / 4, -depth / 2]} castShadow receiveShadow onClick={(e) => { e.stopPropagation(); onSelect(); }}>
          <boxGeometry args={[width, height * 0.5, 0.02]} />
          <meshPhysicalMaterial 
            color="#E0F2FE" 
            roughness={0.1} 
            metalness={0.0} 
            envMapIntensity={1.5} 
            transparent 
            opacity={0.3}
            clearcoat={1.0}
            clearcoatRoughness={0.05}
          />
        </mesh>
        {/* Shower head */}
        <mesh position={[0, height * 0.4, -depth / 2 + 0.1]} castShadow onClick={(e) => { e.stopPropagation(); onSelect(); }}>
          <cylinderGeometry args={[0.05, 0.05, 0.1, 16]} />
          <meshPhysicalMaterial 
            color="#C0C0C0" 
            roughness={0.1} 
            metalness={0.98}
            envMapIntensity={2.5}
            clearcoat={1.0}
            clearcoatRoughness={0.02}
          />
        </mesh>
        {isSelected && (
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[width + 0.1, height + 0.1, depth + 0.1]} />
            <meshStandardMaterial color="#60A5FA" transparent opacity={0.2} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>
    );
  }

  // Bathroom Mirror
  if (name.includes('mirror') && category === 'bathroom') {
    return (
      <group
        ref={ref}
        position={[posX, finalY, posZ]}
        rotation={[0, furniture.rotation, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        {/* Mirror frame */}
        <RoundedBox
          args={[width, height, 0.05]}
          radius={0.01}
          smoothness={4}
          castShadow
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          <meshPhysicalMaterial 
            color="#2C2C2C" 
            roughness={0.6} 
            metalness={0.3} 
            envMapIntensity={0.5}
          />
        </RoundedBox>
        {/* Mirror glass */}
        <mesh position={[0, 0, 0.03]} castShadow receiveShadow onClick={(e) => { e.stopPropagation(); onSelect(); }}>
          <boxGeometry args={[width * 0.95, height * 0.95, 0.01]} />
          <meshPhysicalMaterial 
            color="#C0C0C0" 
            roughness={0.05} 
            metalness={0.95}
            envMapIntensity={3.0}
            clearcoat={1.0}
            clearcoatRoughness={0.01}
          />
        </mesh>
        {isSelected && (
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[width + 0.1, height + 0.1, depth + 0.1]} />
            <meshStandardMaterial color="#60A5FA" transparent opacity={0.2} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>
    );
  }

  // Medicine Cabinet
  if (name.includes('medicine') || (name.includes('cabinet') && category === 'bathroom')) {
    return (
      <group
        ref={ref}
        position={[posX, finalY, posZ]}
        rotation={[0, furniture.rotation, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        {/* Cabinet body */}
        <RoundedBox
          args={[width, height, depth]}
          radius={0.01}
          smoothness={4}
          castShadow
          receiveShadow
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          <meshPhysicalMaterial 
            color={color} 
            roughness={0.6} 
            metalness={0.0} 
            envMapIntensity={0.5}
            clearcoat={0.4}
          />
        </RoundedBox>
        {/* Mirror door */}
        <mesh position={[0, 0, depth / 2 - 0.01]} castShadow receiveShadow onClick={(e) => { e.stopPropagation(); onSelect(); }}>
          <boxGeometry args={[width * 0.98, height * 0.98, 0.02]} />
          <meshPhysicalMaterial 
            color="#C0C0C0" 
            roughness={0.05} 
            metalness={0.95}
            envMapIntensity={2.5}
            clearcoat={1.0}
            clearcoatRoughness={0.01}
          />
        </mesh>
        {/* Handle */}
        <mesh position={[width * 0.4, 0, depth / 2 + 0.02]} castShadow onClick={(e) => { e.stopPropagation(); onSelect(); }}>
          <boxGeometry args={[0.04, 0.02, 0.01]} />
          <meshPhysicalMaterial 
            color="#C0C0C0" 
            roughness={0.1} 
            metalness={0.98}
            envMapIntensity={2.0}
            clearcoat={1.0}
            clearcoatRoughness={0.05}
          />
        </mesh>
        {isSelected && (
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[width + 0.1, height + 0.1, depth + 0.1]} />
            <meshStandardMaterial color="#60A5FA" transparent opacity={0.2} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>
    );
  }

  // Towel Rack
  if (name.includes('towel')) {
    return (
      <group
        ref={ref}
        position={[posX, finalY, posZ]}
        rotation={[0, furniture.rotation, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        {/* Wall mount */}
        <mesh position={[0, 0, -depth / 2]} castShadow onClick={(e) => { e.stopPropagation(); onSelect(); }}>
          <boxGeometry args={[width, height, 0.02]} />
          <meshPhysicalMaterial 
            color="#C0C0C0" 
            roughness={0.3} 
            metalness={0.7}
            envMapIntensity={1.5}
          />
        </mesh>
        {/* Bar */}
        <mesh position={[0, 0, 0]} castShadow onClick={(e) => { e.stopPropagation(); onSelect(); }}>
          <cylinderGeometry args={[0.01, 0.01, depth, 16]} />
          <meshPhysicalMaterial 
            color="#C0C0C0" 
            roughness={0.2} 
            metalness={0.9}
            envMapIntensity={2.0}
            clearcoat={1.0}
            clearcoatRoughness={0.1}
          />
        </mesh>
        {isSelected && (
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[width + 0.1, height + 0.1, depth + 0.1]} />
            <meshStandardMaterial color="#60A5FA" transparent opacity={0.2} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>
    );
  }

  // Refrigerator - Interactive with door animation
  if (name.includes('refrigerator') || name.includes('fridge')) {
    return (
      <group
        ref={ref}
        position={[posX, height / 2, posZ]}
        rotation={[0, furniture.rotation, 0]}
        onClick={(e) => {
          e.stopPropagation();
          setRefrigeratorOpen(!refrigeratorOpen);
          onSelect();
        }}
      >
        {/* Refrigerator body */}
        <RoundedBox
          args={[width, height, depth]}
          radius={0.01}
          smoothness={4}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial 
            color={color || "#B0B0B0"} 
            roughness={0.3} 
            metalness={0.2}
            envMapIntensity={0.8}
            clearcoat={0.5}
          />
        </RoundedBox>
        
        {/* Refrigerator door - animated */}
        <group
          ref={refrigeratorDoorRef}
          position={[0, 0, depth / 2]}
        >
          <RoundedBox
            args={[width * 0.98, height * 0.98, 0.02]}
            radius={0.005}
            smoothness={4}
            castShadow
            receiveShadow
          >
            <meshPhysicalMaterial 
              color={color || "#B0B0B0"} 
              roughness={0.3} 
              metalness={0.2}
              envMapIntensity={0.8}
            />
          </RoundedBox>
          {/* Handle */}
          <mesh position={[-width * 0.4, 0, 0.015]} castShadow>
            <boxGeometry args={[0.05, 0.3, 0.02]} />
            <meshPhysicalMaterial 
              color="#2C2C2C" 
              roughness={0.4} 
              metalness={0.7}
            />
          </mesh>
        </group>
        
        {/* Interior light when open */}
        {refrigeratorOpen && (
          <pointLight position={[0, 0, depth / 2 + 0.1]} intensity={0.5} color="#FFFFFF" />
        )}
        
        {isSelected && (
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[width + 0.1, height + 0.1, depth + 0.1]} />
            <meshStandardMaterial color="#60A5FA" transparent opacity={0.2} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>
    );
  }

  // Stove/Cooktop - Interactive with flame animation
  if (name.includes('stove') || name.includes('cooktop') || name.includes('range')) {
    return (
      <group
        ref={ref}
        position={[posX, height / 2, posZ]}
        rotation={[0, furniture.rotation, 0]}
        onClick={(e) => {
          e.stopPropagation();
          setStoveOn(!stoveOn);
          onSelect();
        }}
      >
        {/* Stove body */}
        <RoundedBox
          args={[width, height, depth]}
          radius={0.01}
          smoothness={4}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial 
            color={color || "#1a1a1a"} 
            roughness={0.4} 
            metalness={0.3}
            envMapIntensity={0.5}
          />
        </RoundedBox>
        
        {/* Cooktop surface */}
        <mesh position={[0, height / 2 - 0.01, 0]} castShadow receiveShadow>
          <boxGeometry args={[width * 0.95, 0.02, depth * 0.95]} />
          <meshPhysicalMaterial 
            color="#2C2C2C" 
            roughness={0.2} 
            metalness={0.5}
            envMapIntensity={1.0}
          />
        </mesh>
        
        {/* Burners with flames */}
        {[
          [-width * 0.3, depth * 0.3],
          [width * 0.3, depth * 0.3],
          [-width * 0.3, -depth * 0.3],
          [width * 0.3, -depth * 0.3],
        ].map(([x, z], i) => (
          <group key={i} position={[x, height / 2, z]}>
            {/* Burner ring */}
            <mesh castShadow>
              <torusGeometry args={[0.08, 0.01, 16, 32]} />
              <meshPhysicalMaterial 
                color="#1a1a1a" 
                roughness={0.3} 
                metalness={0.8}
              />
            </mesh>
            {/* Flame when on */}
            {stoveOn && (
              <mesh
                ref={(el) => {
                  if (el) flameRefs.current[i] = el;
                }}
                position={[0, 0.05, 0]}
                castShadow
              >
                <coneGeometry args={[0.04, 0.08, 8]} />
                <meshStandardMaterial 
                  color="#FF6B00" 
                  emissive="#FF4500"
                  emissiveIntensity={1.0}
                  transparent
                  opacity={0.8}
                />
              </mesh>
            )}
          </group>
        ))}
        
        {/* Control panel */}
        <mesh position={[0, height / 2 - 0.05, -depth / 2 + 0.02]} castShadow>
          <boxGeometry args={[width * 0.6, 0.03, 0.02]} />
          <meshPhysicalMaterial 
            color="#000000" 
            roughness={0.2} 
            metalness={0.9}
          />
        </mesh>
        
        {isSelected && (
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[width + 0.1, height + 0.1, depth + 0.1]} />
            <meshStandardMaterial color="#60A5FA" transparent opacity={0.2} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>
    );
  }

  // Oven - Built-in oven
  if (name.includes('oven') && !name.includes('microwave')) {
    return (
      <group
        ref={ref}
        position={[posX, height / 2, posZ]}
        rotation={[0, furniture.rotation, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        {/* Oven body */}
        <RoundedBox
          args={[width, height, depth]}
          radius={0.01}
          smoothness={4}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial 
            color={color || "#2C2C2C"} 
            roughness={0.3} 
            metalness={0.5}
            envMapIntensity={0.8}
          />
        </RoundedBox>
        
        {/* Glass door */}
        <mesh position={[0, 0, depth / 2 - 0.01]} castShadow receiveShadow>
          <boxGeometry args={[width * 0.95, height * 0.9, 0.02]} />
          <meshPhysicalMaterial 
            color="#1a1a1a" 
            roughness={0.1} 
            metalness={0.0}
            transparent
            opacity={0.3}
            envMapIntensity={1.5}
          />
        </mesh>
        
        {/* Handle */}
        <mesh position={[0, -height * 0.3, depth / 2 + 0.02]} castShadow>
          <boxGeometry args={[width * 0.3, 0.02, 0.02]} />
          <meshPhysicalMaterial 
            color="#C0C0C0" 
            roughness={0.1} 
            metalness={0.98}
            envMapIntensity={2.0}
          />
        </mesh>
        
        {/* Control panel */}
        <mesh position={[0, height * 0.4, depth / 2 - 0.01]} castShadow>
          <boxGeometry args={[width * 0.7, 0.05, 0.01]} />
          <meshPhysicalMaterial 
            color="#000000" 
            roughness={0.2} 
            metalness={0.9}
          />
        </mesh>
        
        {isSelected && (
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[width + 0.1, height + 0.1, depth + 0.1]} />
            <meshStandardMaterial color="#60A5FA" transparent opacity={0.2} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>
    );
  }

  // Window - Glass window with frame
  if (name.includes('window')) {
    return (
      <group
        ref={ref}
        position={[posX, height / 2, posZ]}
        rotation={[0, furniture.rotation, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        {/* Window frame */}
        <RoundedBox
          args={[width, height, 0.1]}
          radius={0.01}
          smoothness={4}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial 
            color={color || "#8B7355"} 
            roughness={0.6} 
            metalness={0.2}
            envMapIntensity={0.5}
          />
        </RoundedBox>
        
        {/* Glass panes */}
        <mesh position={[-width * 0.35, 0, 0.01]} castShadow receiveShadow>
          <boxGeometry args={[width * 0.4, height * 0.9, 0.01]} />
          <meshPhysicalMaterial 
            color="#E0F2FE" 
            roughness={0.05} 
            metalness={0.0}
            transparent
            opacity={0.3}
            envMapIntensity={2.0}
            clearcoat={1.0}
          />
        </mesh>
        <mesh position={[width * 0.35, 0, 0.01]} castShadow receiveShadow>
          <boxGeometry args={[width * 0.4, height * 0.9, 0.01]} />
          <meshPhysicalMaterial 
            color="#E0F2FE" 
            roughness={0.05} 
            metalness={0.0}
            transparent
            opacity={0.3}
            envMapIntensity={2.0}
            clearcoat={1.0}
          />
        </mesh>
        
        {/* Window mullions */}
        <mesh position={[0, 0, 0.01]} castShadow>
          <boxGeometry args={[0.02, height * 0.9, 0.01]} />
          <meshPhysicalMaterial color="#654321" roughness={0.6} metalness={0.2} />
        </mesh>
        
        {isSelected && (
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[width + 0.1, height + 0.1, depth + 0.1]} />
            <meshStandardMaterial color="#60A5FA" transparent opacity={0.2} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>
    );
  }

  // Door - Different types (reuse doorOpen state from top level)
  const doorRef = useRef<THREE.Group>(null);
  
  // Animate door if it's a door type
  useFrame(() => {
    if (name.includes('door') && doorRef.current && !name.includes('sliding')) {
      doorRef.current.rotation.y = THREE.MathUtils.lerp(
        doorRef.current.rotation.y,
        doorOpen ? Math.PI / 2 : 0,
        0.1
      );
    }
  });
  
  if (name.includes('door')) {
    
    const isDouble = name.includes('double') || name.includes('french');
    const isGlass = name.includes('glass');
    const isSliding = name.includes('sliding');
    
    return (
      <group
        ref={ref}
        position={[posX, height / 2, posZ]}
        rotation={[0, furniture.rotation, 0]}
        onClick={(e) => {
          e.stopPropagation();
          if (!isSliding) setDoorOpen(!doorOpen);
          onSelect();
        }}
      >
        {/* Door frame */}
        <RoundedBox
          args={[width, height, 0.1]}
          radius={0.01}
          smoothness={4}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial 
            color={color || "#8B7355"} 
            roughness={0.6} 
            metalness={0.2}
            envMapIntensity={0.5}
          />
        </RoundedBox>
        
        {/* Door panel(s) */}
        {isDouble ? (
          <>
            <group ref={doorRef} position={[-width * 0.25, 0, 0.05]}>
              <RoundedBox
                args={[width * 0.45, height * 0.95, 0.02]}
                radius={0.005}
                smoothness={4}
                castShadow
                receiveShadow
              >
                <meshPhysicalMaterial 
                  color={isGlass ? "#E0F2FE" : (color || "#8B7355")} 
                  roughness={isGlass ? 0.05 : 0.6}
                  metalness={isGlass ? 0.0 : 0.2}
                  transparent={isGlass}
                  opacity={isGlass ? 0.5 : 1.0}
                  envMapIntensity={isGlass ? 2.0 : 0.5}
                />
              </RoundedBox>
            </group>
            <group ref={doorRef} position={[width * 0.25, 0, 0.05]}>
              <RoundedBox
                args={[width * 0.45, height * 0.95, 0.02]}
                radius={0.005}
                smoothness={4}
                castShadow
                receiveShadow
              >
                <meshPhysicalMaterial 
                  color={isGlass ? "#E0F2FE" : (color || "#8B7355")} 
                  roughness={isGlass ? 0.05 : 0.6}
                  metalness={isGlass ? 0.0 : 0.2}
                  transparent={isGlass}
                  opacity={isGlass ? 0.5 : 1.0}
                  envMapIntensity={isGlass ? 2.0 : 0.5}
                />
              </RoundedBox>
            </group>
          </>
        ) : (
          <group ref={doorRef} position={[0, 0, 0.05]}>
            <RoundedBox
              args={[width * 0.95, height * 0.95, 0.02]}
              radius={0.005}
              smoothness={4}
              castShadow
              receiveShadow
            >
              <meshPhysicalMaterial 
                color={isGlass ? "#E0F2FE" : (color || "#8B7355")} 
                roughness={isGlass ? 0.05 : 0.6}
                metalness={isGlass ? 0.0 : 0.2}
                transparent={isGlass}
                opacity={isGlass ? 0.5 : 1.0}
                envMapIntensity={isGlass ? 2.0 : 0.5}
              />
            </RoundedBox>
          </group>
        )}
        
        {/* Door handle */}
        <mesh position={[width * 0.35, 0, 0.07]} castShadow>
          <boxGeometry args={[0.05, 0.15, 0.02]} />
          <meshPhysicalMaterial 
            color="#C0C0C0" 
            roughness={0.1} 
            metalness={0.98}
            envMapIntensity={2.0}
          />
        </mesh>
        
        {isSelected && (
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[width + 0.1, height + 0.1, depth + 0.1]} />
            <meshStandardMaterial color="#60A5FA" transparent opacity={0.2} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>
    );
  }

  // Ventilation - Range hood duct
  if (name.includes('ventilation') || name.includes('vent')) {
    return (
      <group
        ref={ref}
        position={[posX, height / 2, posZ]}
        rotation={[0, furniture.rotation, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        {/* Ventilation duct */}
        <mesh castShadow>
          <cylinderGeometry args={[width / 2, width / 2, height, 16]} />
          <meshPhysicalMaterial 
            color={color || "#666666"} 
            roughness={0.4} 
            metalness={0.3}
            envMapIntensity={0.5}
          />
        </mesh>
        
        {/* Vent grille */}
        <mesh position={[0, height / 2, 0]} castShadow>
          <boxGeometry args={[width, 0.05, width]} />
          <meshPhysicalMaterial 
            color="#444444" 
            roughness={0.3} 
            metalness={0.7}
            envMapIntensity={0.8}
          />
        </mesh>
        
        {isSelected && (
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[width + 0.1, height + 0.1, depth + 0.1]} />
            <meshStandardMaterial color="#60A5FA" transparent opacity={0.2} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>
    );
  }

  // Default box for other items - properly positioned
  return (
    <group
      ref={ref}
      position={[posX, height / 2, posZ]}
      rotation={[0, furniture.rotation, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      <RoundedBox
        args={[width, height, depth]}
        radius={0.01}
        smoothness={4}
        castShadow
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        <meshPhysicalMaterial 
          color={color}
          roughness={0.85}
          metalness={0.0}
          emissive={isSelected ? '#60A5FA' : '#000000'}
          emissiveIntensity={isSelected ? 0.2 : 0}
          envMapIntensity={0.3}
        />
      </RoundedBox>
      {isSelected && (
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[width + 0.1, height + 0.1, depth + 0.1]} />
          <meshStandardMaterial color="#60A5FA" transparent opacity={0.2} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
});

