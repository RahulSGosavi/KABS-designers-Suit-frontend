// src/components/InteriorDesigner/InteriorRoom3D.tsx
// Interior view 3D room - shows room from inside perspective
import React, { useRef, useState, Suspense, useEffect, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { 
  OrbitControls, 
  PerspectiveCamera, 
  Environment, 
  TransformControls,
  Grid,
  RoundedBox
} from '@react-three/drei';
import * as THREE from 'three';
import type { RoomType } from './RoomSelector';
import type { InteriorFurnitureItem } from './InteriorFurnitureCatalog';
import { RealisticFurniture } from '../3DDesigner/RealisticFurniture';

export type InteriorFurniture3D = {
  id: string;
  item: InteriorFurnitureItem;
  position: [number, number, number]; // in cm
  rotation: number;
  color: string;
};

interface InteriorRoom3DProps {
  roomType: RoomType | null;
  furniture: InteriorFurniture3D[];
  wallColor: string;
  floorColor: string;
  ceilingColor: string;
  wallTile: string | null;
  floorTile: string | null;
  onFurnitureSelect?: (furniture: InteriorFurniture3D) => void;
  onFurnitureMove?: (id: string, position: [number, number, number]) => void;
  onFurnitureDelete?: (id: string) => void;
  onFurnitureColorChange?: (id: string, color: string) => void;
}

// Room dimensions (in meters) - Realistic sizes
const ROOM_DIMENSIONS: Record<RoomType, { width: number; depth: number; height: number }> = {
  kitchen: { width: 5.0, depth: 4.0, height: 2.7 }, // Larger kitchen: 5m x 4m
  bedroom: { width: 4.5, depth: 4.0, height: 2.7 },
  hall: { width: 6.0, depth: 5.0, height: 2.7 }, // Larger hall
  bathroom: { width: 3.0, depth: 2.5, height: 2.7 }, // Slightly larger bathroom
};

// Create wall texture
function createWallTexture(color: string, hasTile: boolean) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, size, size);
  
  if (hasTile) {
    // Add tile pattern
    const tileSize = size / 8;
    ctx.strokeStyle = '#E0E0E0';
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
  }
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 4);
  return texture;
}

// Create floor texture
function createFloorTexture(color: string, hasTile: boolean) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, size, size);
  
  if (hasTile) {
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
  }
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(10, 10);
  return texture;
}

// Interior Room - shows room from inside
function InteriorRoom({ 
  roomType, 
  wallColor, 
  floorColor, 
  ceilingColor,
  wallTile,
  floorTile 
}: { 
  roomType: RoomType | null;
  wallColor: string;
  floorColor: string;
  ceilingColor: string;
  wallTile: string | null;
  floorTile: string | null;
}) {
  if (!roomType) return null;
  
  const { width, depth, height } = ROOM_DIMENSIONS[roomType];
  const halfWidth = width / 2;
  const halfDepth = depth / 2;
  
  const wallTexture = useMemo(() => createWallTexture(wallColor, wallTile !== null), [wallColor, wallTile]);
  const floorTexture = useMemo(() => createFloorTexture(floorColor, floorTile !== null), [floorColor, floorTile]);
  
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
          color={floorColor}
          roughness={0.3}
          metalness={0.0}
          envMapIntensity={0.5}
          side={THREE.DoubleSide}
        />
      </mesh>
      
      {/* Ceiling - Cyncly style: brighter white */}
      <mesh
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, height, 0]}
        receiveShadow
      >
        <planeGeometry args={[width, depth, 32, 32]} />
        <meshPhysicalMaterial 
          color={ceilingColor}
          roughness={0.8}
          metalness={0.0}
          envMapIntensity={0.5} // Brighter
          side={THREE.DoubleSide}
        />
      </mesh>
      
      {/* Walls - 4 walls forming a room */}
      {/* Back wall (positive Z) */}
      <mesh
        position={[0, height / 2, halfDepth]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[width, height, 0.1]} />
        <meshPhysicalMaterial 
          map={wallTexture}
          color={wallColor}
          roughness={0.7} // Slightly more reflective
          metalness={0.0}
          envMapIntensity={0.6} // Brighter walls
          side={THREE.DoubleSide}
        />
      </mesh>
      
      {/* Right wall (positive X) */}
      <mesh
        position={[halfWidth, height / 2, 0]}
        rotation={[0, Math.PI / 2, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[depth, height, 0.1]} />
        <meshPhysicalMaterial 
          map={wallTexture}
          color={wallColor}
          roughness={0.7} // Slightly more reflective
          metalness={0.0}
          envMapIntensity={0.6} // Brighter walls
          side={THREE.DoubleSide}
        />
      </mesh>
      
      {/* Left wall (negative X) */}
      <mesh
        position={[-halfWidth, height / 2, 0]}
        rotation={[0, Math.PI / 2, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[depth, height, 0.1]} />
        <meshPhysicalMaterial 
          map={wallTexture}
          color={wallColor}
          roughness={0.7} // Slightly more reflective
          metalness={0.0}
          envMapIntensity={0.6} // Brighter walls
          side={THREE.DoubleSide}
        />
      </mesh>
      
      {/* Front wall (negative Z) - with opening for camera view */}
      <mesh
        position={[0, height / 2, -halfDepth]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[width, height, 0.1]} />
        <meshPhysicalMaterial 
          map={wallTexture}
          color={wallColor}
          roughness={0.7} // Slightly more reflective
          metalness={0.0}
          envMapIntensity={0.6} // Brighter walls
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

// Lighting for interior - Cyncly style: bright, natural, photorealistic
function InteriorLighting() {
  return (
    <>
      {/* Main ambient light - bright and natural */}
      <ambientLight intensity={1.2} color="#ffffff" />
      
      {/* Soft hemisphere light for natural indoor bounce */}
      <hemisphereLight 
        intensity={0.8} 
        color="#ffffff"
        groundColor="#f0f0f0"
        position={[0, 2.5, 0]}
      />
      
      {/* Main directional light (window light) - soft and warm */}
      <directionalLight
        position={[2, 3, 2]}
        intensity={1.5}
        color="#fff8f0"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={15}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0001}
        shadow-normalBias={0.02}
        shadow-radius={8}
      />
      
      {/* Fill lights for even illumination */}
      <pointLight
        position={[-2, 2.5, 2]}
        intensity={2.5}
        distance={12}
        decay={2}
        color="#ffffff"
        castShadow={false}
      />
      <pointLight
        position={[2, 2.5, -2]}
        intensity={2.5}
        distance={12}
        decay={2}
        color="#ffffff"
        castShadow={false}
      />
      
      {/* Ceiling light - soft overhead illumination */}
      <pointLight
        position={[0, 2.6, 0]}
        intensity={4.0}
        distance={10}
        decay={2}
        color="#ffffff"
        castShadow={false}
      />
    </>
  );
}

// Interior camera controls - fixed interior perspective
function InteriorCameraControls({ roomType }: { roomType: RoomType | null }) {
  const controlsRef = useRef<any>(null);
  const { camera } = useThree();
  
  useEffect(() => {
    if (!roomType) return;
    
    const { width, depth } = ROOM_DIMENSIONS[roomType];
    // Position camera inside the room - better perspective to see the full room
    // Position at 1/3 into the room from front, looking towards center
    camera.position.set(0, 1.6, -depth * 0.3); // Human eye height, positioned to see room
    camera.lookAt(0, 1.5, depth * 0.4); // Look into the room center
    
    if (controlsRef.current) {
      controlsRef.current.target.set(0, 1.5, depth * 0.4);
      controlsRef.current.update();
      // Store reference globally for TransformControls
      (window as any).__orbitControls = controlsRef.current;
    }
  }, [camera, roomType]);
  
  if (!roomType) return null;
  
  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={true}
      enableZoom={true}
      enableRotate={true}
      minDistance={2.0}
      maxDistance={20}
      minPolarAngle={0}
      maxPolarAngle={Math.PI / 2.2} // Prevent going below floor or above ceiling
      panSpeed={1.5}
      zoomSpeed={0.8}
      rotateSpeed={0.5}
      dampingFactor={0.05}
      enableDamping={true}
      smoothZoom={true}
      zoomToCursor={true}
      target={[0, 1.4, 0]}
    />
  );
}

// Furniture with transform controls
function InteriorFurnitureWithControls({ 
  furn, 
  isSelected, 
  onSelect, 
  onMove 
}: { 
  furn: InteriorFurniture3D; 
  isSelected: boolean;
  onSelect: () => void;
  onMove?: (pos: [number, number, number]) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const controlsRef = useRef<any>(null);
  
  useFrame(() => {
    if (controlsRef.current?.object && isSelected && groupRef.current && onMove) {
      const pos = groupRef.current.position;
      
      // Smart wall snapping for wall-mounted items in real-time
      const isWallMounted = furn.item.name.toLowerCase().includes('wall');
      if (isWallMounted) {
        // Get room dimensions - updated for larger kitchen (4.0m depth)
        const roomDepth = 4.0; // Kitchen depth in meters (updated)
        const wallZ = roomDepth / 2; // Back wall position in meters
        const snapDistance = 0.08; // 8cm snap threshold in meters
        
        // Snap to back wall (positive Z)
        if (Math.abs(pos.z - wallZ) < snapDistance) {
          pos.z = wallZ;
          groupRef.current.position.z = wallZ;
        }
        
        // Keep Y at 1.4m for wall cabinets (plus half height)
        const targetY = 1.4 + (furn.item.height / 100 / 2);
        if (Math.abs(pos.y - targetY) > 0.05) {
          pos.y = targetY;
          groupRef.current.position.y = targetY;
        }
      }
      
      // Convert back to cm (position is in meters)
      onMove([pos.x * 100, pos.y * 100, pos.z * 100]);
    }
  });
  
  // Set initial position from furniture data (convert cm to meters)
  useEffect(() => {
    if (groupRef.current) {
      const [x, y, z] = furn.position;
      groupRef.current.position.set(x / 100, y / 100, z / 100);
      groupRef.current.rotation.y = furn.rotation;
    }
  }, [furn.position, furn.rotation]);
  
  // Convert furniture item to format expected by RealisticFurniture
  // Position is in cm, RealisticFurniture expects cm
  const furniture3D = useMemo(() => {
    const [x, y, z] = furn.position;
    // Position is already in cm, pass directly
    return {
      id: furn.id,
      item: {
        id: furn.item.id,
        name: furn.item.name,
        category: furn.item.category,
        width: furn.item.width,
        height: furn.item.height,
        depth: furn.item.depth,
        color: furn.color,
      },
      position: [x, y, z] as [number, number, number], // Keep in cm
      rotation: furn.rotation,
      color: furn.color,
    };
  }, [furn]);
  
  return (
    <>
      {isSelected && groupRef.current && (
        <TransformControls
          ref={controlsRef}
          object={groupRef.current}
          mode="translate"
          showX={true}
          showY={true}
          showZ={true}
        />
      )}
      <RealisticFurniture
        ref={groupRef}
        furniture={furniture3D}
        isSelected={isSelected}
        onSelect={onSelect}
      />
    </>
  );
}

export const InteriorRoom3D: React.FC<InteriorRoom3DProps> = (props) => {
  const {
    roomType,
    furniture,
    wallColor,
    floorColor,
    ceilingColor,
    wallTile,
    floorTile,
    onFurnitureSelect,
    onFurnitureMove,
    onFurnitureDelete,
  } = props;
  
  const [selectedFurniture, setSelectedFurniture] = useState<string | null>(null);

  const handleFurnitureSelect = (furn: InteriorFurniture3D) => {
    setSelectedFurniture(furn.id);
    onFurnitureSelect?.(furn);
  };
  
  const handleFurnitureDrag = (furnId: string, newPosition: [number, number, number]) => {
    onFurnitureMove?.(furnId, newPosition);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedFurniture) {
        onFurnitureDelete?.(selectedFurniture);
        setSelectedFurniture(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedFurniture, onFurnitureDelete]);

  if (!roomType) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-gray-200">
          <div className="text-4xl mb-4">🏠</div>
          <p className="text-gray-800 text-lg font-medium mb-2">Select a room type to start designing</p>
          <p className="text-sm text-gray-600">Choose Kitchen, Bedroom, Hall, or Bathroom</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-gray-100 relative">
      <Canvas
        shadows
        gl={{ 
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.4, // Brighter exposure for Cyncly look
          shadowMap: {
            enabled: true,
            type: THREE.PCFSoftShadowMap // Soft shadows like Cyncly
          },
          outputColorSpace: THREE.SRGBColorSpace,
          physicallyCorrectLights: true,
          preserveDrawingBuffer: false
        }}
        dpr={[1, 2]} // Higher DPR for sharper rendering
        frameloop="always"
        style={{ background: '#f5f5f5' }} // Light gray background instead of black
      >
        <Suspense fallback={null}>
          <PerspectiveCamera 
            makeDefault 
            position={[0, 1.6, -1.0]} 
            fov={60} // Wider FOV to see more of the room
            near={0.1}
            far={30} // Increased far plane for larger rooms
          />
          
          <InteriorCameraControls roomType={roomType} />
          
          <InteriorLighting />
          
          {/* Subtle grid on floor - Cyncly style (optional, can be toggled) */}
          {/* Removed for cleaner Cyncly look - grid is more SketchUp style */}
          
          {/* Interior Room */}
          <InteriorRoom 
            roomType={roomType}
            wallColor={wallColor}
            floorColor={floorColor}
            ceilingColor={ceilingColor}
            wallTile={wallTile}
            floorTile={floorTile}
          />
          
          {/* Furniture */}
          {furniture.map((furn) => (
            <InteriorFurnitureWithControls 
              key={furn.id} 
              furn={furn}
              isSelected={selectedFurniture === furn.id}
              onSelect={() => handleFurnitureSelect(furn)}
              onMove={(pos) => handleFurnitureDrag(furn.id, pos)}
            />
          ))}
          
          {/* Environment - Cyncly style: bright, natural interior */}
          <Suspense fallback={null}>
            <Environment 
              preset="apartment" // Changed to apartment for more interior feel
              background={false}
              environmentIntensity={1.0} // Higher intensity for brighter reflections
            />
          </Suspense>
        </Suspense>
      </Canvas>
      
      {/* Instructions - Cyncly style (subtle, minimal) */}
      <div className="absolute bottom-4 left-4 z-10 bg-white/95 backdrop-blur-sm border border-gray-200 rounded-lg shadow-lg p-3 text-sm text-gray-700 max-w-xs">
        <div className="font-semibold mb-2 text-gray-900">Controls</div>
        <div className="space-y-1 text-xs text-gray-600">
          <div>🖱️ <strong>Drag:</strong> Rotate view</div>
          <div>🖱️ <strong>Right Drag:</strong> Pan</div>
          <div>🖱️ <strong>Scroll:</strong> Zoom</div>
          <div>👆 <strong>Click:</strong> Select furniture</div>
          <div>⌨️ <strong>Delete:</strong> Remove</div>
        </div>
      </div>
      
      {/* Selection info - Cyncly style */}
      {selectedFurniture && (
        <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm border border-gray-200 rounded-lg shadow-lg p-3 text-sm text-gray-900 z-10">
          <div className="font-medium mb-1">
            {furniture.find(f => f.id === selectedFurniture)?.item.name}
          </div>
          <div className="text-xs text-gray-500">
            Drag to move • Delete to remove
          </div>
        </div>
      )}
    </div>
  );
};

