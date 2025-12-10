// src/components/3DDesigner/Scene3D.tsx
// Professional PBR-based 3D rendering system - Realistic Interior Designer
import React, { useRef, useState, Suspense, useEffect, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { 
  OrbitControls, 
  PerspectiveCamera, 
  Environment, 
  TransformControls,
  Grid,
  GizmoHelper,
  GizmoViewport
} from '@react-three/drei';
import * as THREE from 'three';
import { Eye, EyeOff, Navigation, Maximize2 } from 'lucide-react';
import type { FurnitureItem } from './FurnitureCatalog';
import type { Wall } from './FloorPlanSketch';
import { RealisticFurniture } from './RealisticFurniture';

export type Furniture3D = {
  id: string;
  item: FurnitureItem;
  position: [number, number, number]; // in cm
  rotation: number;
  color: string;
};

interface Scene3DProps {
  walls: Wall[];
  furniture: Furniture3D[];
  onFurnitureSelect?: (furniture: Furniture3D) => void;
  onFurnitureMove?: (id: string, position: [number, number, number]) => void;
  onFurnitureRotate?: (id: string, rotation: number) => void;
  onFurnitureDelete?: (id: string) => void;
  onControlsReady?: (controls: { zoomIn: () => void; zoomOut: () => void; zoomToFit: () => void; reset: () => void }) => void;
  wallColor?: string;
  floorColor?: string;
  ceilingColor?: string;
}

// Default room dimensions: 400cm x 400cm x 270cm
const DEFAULT_ROOM = {
  width: 4.0,   // 400cm = 4m
  depth: 4.0,   // 400cm = 4m
  height: 2.7,  // 270cm = 2.7m
  wallThickness: 0.1 // 10cm = 0.1m
};

// Texture cache for performance
const textureCache = new Map<string, THREE.Texture>();

// Create procedural textures for PBR materials - optimized
function createWallTexture(color: string) {
  const cacheKey = `wall-${color}`;
  if (textureCache.has(cacheKey)) {
    return textureCache.get(cacheKey)!;
  }
  
  const size = 256; // Reduced from 512 for better performance
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  
  // Base color - white plaster
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, size, size);
  
  // Subtle texture variation for plaster
  const imageData = ctx.getImageData(0, 0, size, size);
  const data = imageData.data;
  
  for (let i = 0; i < data.length; i += 16) { // Process every 4th pixel for speed
    const noise = (Math.random() - 0.5) * 4;
    data[i] = Math.max(0, Math.min(255, data[i] + noise));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + noise));
  }
  
  ctx.putImageData(imageData, 0, 0);
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  textureCache.set(cacheKey, texture);
  return texture;
}

function createNormalMap() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  
  // Neutral normal map (flat surface)
  ctx.fillStyle = '#8080ff';
  ctx.fillRect(0, 0, size, size);
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  return texture;
}

function createRoughnessMap() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  
  // Paint roughness - smooth matte finish (0.9 roughness = 230 in grayscale)
  ctx.fillStyle = '#e6e6e6';
  ctx.fillRect(0, 0, size, size);
  
  // Add subtle variation
  const imageData = ctx.getImageData(0, 0, size, size);
  const data = imageData.data;
  
  for (let i = 0; i < data.length; i += 4) {
    const variation = (Math.random() - 0.5) * 15;
    const gray = Math.max(220, Math.min(240, 230 + variation));
    data[i] = gray;
    data[i + 1] = gray;
    data[i + 2] = gray;
  }
  
  ctx.putImageData(imageData, 0, 0);
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  return texture;
}

function createFloorTexture(tileColor: string) {
  const cacheKey = `floor-${tileColor}`;
  if (textureCache.has(cacheKey)) {
    return textureCache.get(cacheKey)!;
  }
  
  const size = 512; // Reduced from 1024 for better performance
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  
  const tileSize = size / 10; // 10 tiles per side
  const gap = 1;
  
  // Base grout color
  ctx.fillStyle = '#e0e0e0';
  ctx.fillRect(0, 0, size, size);
  
  // Draw tiles
  for (let x = 0; x < 10; x++) {
    for (let y = 0; y < 10; y++) {
      ctx.fillStyle = tileColor;
      ctx.fillRect(
        x * tileSize + gap,
        y * tileSize + gap,
        tileSize - gap * 2,
        tileSize - gap * 2
      );
      
      // Add subtle highlight for depth
      const gradient = ctx.createLinearGradient(
        x * tileSize + gap,
        y * tileSize + gap,
        x * tileSize + tileSize / 2,
        y * tileSize + tileSize / 2
      );
      gradient.addColorStop(0, 'rgba(255, 255, 255, 0.2)');
      gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(
        x * tileSize + gap,
        y * tileSize + gap,
        tileSize - gap * 2,
        tileSize - gap * 2
      );
    }
  }
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(10, 10);
  textureCache.set(cacheKey, texture);
  return texture;
}

// Default Room - 400x400x270cm with 4 walls, floor, ceiling
function DefaultRoom({ wallColor = '#FFFFFF', floorColor = '#F5F5F5', ceilingColor = '#FFFFFF' }: { wallColor?: string; floorColor?: string; ceilingColor?: string }) {
  const wallTextures = useMemo(() => ({
    map: createWallTexture(wallColor),
    normalMap: createNormalMap(),
    roughnessMap: createRoughnessMap(),
  }), [wallColor]);
  
  const floorTexture = useMemo(() => createFloorTexture(floorColor), [floorColor]);
  const ceilingTexture = useMemo(() => createWallTexture(ceilingColor), [ceilingColor]);
  
  const { width, depth, height, wallThickness } = DEFAULT_ROOM;
  const halfWidth = width / 2;
  const halfDepth = depth / 2;
  
  return (
    <group>
      {/* Floor - PBR tile texture */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[width, depth, 32, 32]} />
        <meshPhysicalMaterial 
          map={floorTexture}
          color={floorColor}
          roughness={0.25}
          metalness={0.0}
          envMapIntensity={0.7}
          side={THREE.DoubleSide}
          clearcoat={0.2}
          clearcoatRoughness={0.1}
        />
      </mesh>
      
      {/* Ceiling - customizable color */}
      <mesh
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, height, 0]}
        receiveShadow
      >
        <planeGeometry args={[width, depth, 32, 32]} />
        <meshPhysicalMaterial 
          map={ceilingTexture}
          normalMap={wallTextures.normalMap}
          roughnessMap={wallTextures.roughnessMap}
          color={ceilingColor}
          roughness={0.9}
          metalness={0.0}
          envMapIntensity={0.3}
          side={THREE.DoubleSide}
        />
      </mesh>
      
      {/* Wall 1 - Front (negative Z) */}
      <mesh
        position={[0, height / 2, -halfDepth]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[width, height, wallThickness]} />
        <meshPhysicalMaterial 
          map={wallTextures.map}
          normalMap={wallTextures.normalMap}
          roughnessMap={wallTextures.roughnessMap}
          color={wallColor}
          roughness={0.9}
          metalness={0.0}
          envMapIntensity={0.4}
          side={THREE.DoubleSide}
        />
      </mesh>
      
      {/* Wall 2 - Right (positive X) */}
      <mesh
        position={[halfWidth, height / 2, 0]}
        rotation={[0, Math.PI / 2, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[depth, height, wallThickness]} />
        <meshPhysicalMaterial 
          map={wallTextures.map}
          normalMap={wallTextures.normalMap}
          roughnessMap={wallTextures.roughnessMap}
          color={wallColor}
          roughness={0.9}
          metalness={0.0}
          envMapIntensity={0.4}
          side={THREE.DoubleSide}
        />
      </mesh>
      
      {/* Wall 3 - Back (positive Z) */}
      <mesh
        position={[0, height / 2, halfDepth]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[width, height, wallThickness]} />
        <meshPhysicalMaterial 
          map={wallTextures.map}
          normalMap={wallTextures.normalMap}
          roughnessMap={wallTextures.roughnessMap}
          color={wallColor}
          roughness={0.9}
          metalness={0.0}
          envMapIntensity={0.4}
          side={THREE.DoubleSide}
        />
      </mesh>
      
      {/* Wall 4 - Left (negative X) */}
      <mesh
        position={[-halfWidth, height / 2, 0]}
        rotation={[0, Math.PI / 2, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[depth, height, wallThickness]} />
        <meshPhysicalMaterial 
          map={wallTextures.map}
          normalMap={wallTextures.normalMap}
          roughnessMap={wallTextures.roughnessMap}
          color={wallColor}
          roughness={0.9}
          metalness={0.0}
          envMapIntensity={0.4}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

// Photorealistic PBR floor with tile texture
function Floor({ tileColor = '#F5F5F5' }: { tileColor?: string }) {
  const floorSize = 10; // 10m x 10m floor
  const tilesPerSide = 32;
  
  const floorTexture = useMemo(() => createFloorTexture(tileColor), [tileColor]);
  
  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0, 0]}
      receiveShadow
    >
      <planeGeometry args={[floorSize, floorSize, tilesPerSide, tilesPerSide]} />
      <meshPhysicalMaterial 
        map={floorTexture}
        color={tileColor}
        roughness={0.25}
        metalness={0.0}
        envMapIntensity={0.7}
        side={THREE.DoubleSide}
        clearcoat={0.2}
        clearcoatRoughness={0.1}
      />
    </mesh>
  );
}

// PBR walls from user-drawn walls
function Wall3D({ wall, wallColor = '#FFFFFF' }: { wall: Wall; wallColor?: string }) {
  const [x1, y1, x2, y2] = wall.points;
  const length = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
  const angle = Math.atan2(y2 - y1, x2 - x1);
  
  // Convert cm to meters
  const lengthM = length / 100;
  const heightM = wall.height / 100;
  const thicknessM = 0.1; // Fixed 10cm thickness
  
  const wallTextures = useMemo(() => ({
    map: createWallTexture(wallColor),
    normalMap: createNormalMap(),
    roughnessMap: createRoughnessMap(),
  }), [wallColor]);
  
  return (
    <group
      position={[(x1 + x2) / 200, heightM / 2, (y1 + y2) / 200]}
      rotation={[0, angle, 0]}
    >
      <mesh castShadow receiveShadow>
        <boxGeometry args={[lengthM, heightM, thicknessM]} />
        <meshPhysicalMaterial 
          map={wallTextures.map}
          normalMap={wallTextures.normalMap}
          roughnessMap={wallTextures.roughnessMap}
          color={wallColor}
          roughness={0.9}
          metalness={0.0}
          envMapIntensity={0.4}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

// Professional PBR lighting setup
function Lighting() {
  return (
    <>
      {/* Increased ambient light for better visibility */}
      <ambientLight intensity={0.6} color="#ffffff" />
      
      {/* Main directional light (sun/window) - professional settings */}
      <directionalLight
        position={[8, 15, 8]}
        intensity={4.0}
        color="#fff8f0"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={50}
        shadow-camera-left={-25}
        shadow-camera-right={25}
        shadow-camera-top={25}
        shadow-camera-bottom={-25}
        shadow-bias={-0.0001}
        shadow-normalBias={0.02}
        shadow-radius={4}
      />
      
      {/* Fill light - warmer tone */}
      <directionalLight
        position={[-6, 10, -6]}
        intensity={1.5}
        color="#fff5e6"
        castShadow={false}
      />
      
      {/* Hemisphere light for natural sky bounce */}
      <hemisphereLight 
        intensity={0.8} 
        color="#ffffff"
        groundColor="#e8e8e8"
      />
      
      {/* Ceiling light */}
      <pointLight
        position={[0, 2.5, 0]}
        intensity={2.5}
        distance={10}
        decay={2}
        color="#ffffff"
        castShadow={false}
      />
    </>
  );
}

// Global state to track TransformControls dragging
const transformControlsDragging = { current: false };

// Calculate scene bounds from walls and furniture
function calculateSceneBounds(walls: Wall[], furniture: Furniture3D[]) {
  const bounds = {
    minX: Infinity,
    minZ: Infinity,
    maxX: -Infinity,
    maxZ: -Infinity,
  };
  
  // Calculate from walls (2D coordinates in pixels, convert to meters)
  walls.forEach(wall => {
    for (let i = 0; i < wall.points.length; i += 2) {
      const x = wall.points[i] / 100; // Convert pixels to meters (assuming 1px = 1cm)
      const z = wall.points[i + 1] / 100;
      bounds.minX = Math.min(bounds.minX, x);
      bounds.maxX = Math.max(bounds.maxX, x);
      bounds.minZ = Math.min(bounds.minZ, z);
      bounds.maxZ = Math.max(bounds.maxZ, z);
    }
  });
  
  // Calculate from furniture (already in cm, convert to meters)
  furniture.forEach(furn => {
    const x = furn.position[0] / 100;
    const z = furn.position[2] / 100;
    const width = furn.item.width / 200; // Half width in meters
    const depth = furn.item.depth / 200; // Half depth in meters
    bounds.minX = Math.min(bounds.minX, x - width);
    bounds.maxX = Math.max(bounds.maxX, x + width);
    bounds.minZ = Math.min(bounds.minZ, z - depth);
    bounds.maxZ = Math.max(bounds.maxZ, z + depth);
  });
  
  // If no content, return default bounds
  if (!isFinite(bounds.minX)) {
    return {
      centerX: 0,
      centerZ: 0,
      sizeX: 4,
      sizeZ: 4,
    };
  }
  
  const centerX = (bounds.minX + bounds.maxX) / 2;
  const centerZ = (bounds.minZ + bounds.maxZ) / 2;
  const sizeX = Math.max(bounds.maxX - bounds.minX, 2);
  const sizeZ = Math.max(bounds.maxZ - bounds.minZ, 2);
  
  return { centerX, centerZ, sizeX, sizeZ };
}

export type ViewMode3D = 'inside' | 'outside' | 'top' | 'walkthrough';

// Professional camera controls - supports multiple view modes
function ProfessionalCameraControls({ 
  onReady, 
  sceneCenter,
  viewMode = 'inside'
}: { 
  onReady?: (controls: any) => void;
  sceneCenter?: { centerX: number; centerZ: number; sizeX: number; sizeZ: number };
  viewMode?: ViewMode3D;
}) {
  const controlsRef = useRef<any>(null);
  const { camera, gl } = useThree();
  
  useEffect(() => {
    // Set renderer realism features
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.2;
    gl.outputColorSpace = THREE.SRGBColorSpace;
    gl.physicallyCorrectLights = true;
    
    // Calculate camera position based on view mode and scene bounds
    const center = sceneCenter || { centerX: 0, centerZ: 0, sizeX: 4, sizeZ: 4 };
    const maxSize = Math.max(center.sizeX, center.sizeZ);
    
    let targetY: number;
    let cameraPos: [number, number, number];
    let distance: number;
    
    switch (viewMode) {
      case 'top':
        // Top view - looking straight down from above
        targetY = 1.35; // Center of room height (2.7m / 2)
        distance = Math.max(maxSize * 1.5, 8);
        cameraPos = [center.centerX, targetY + distance, center.centerZ];
        break;
      case 'inside':
        // Inside view - human height, inside the room
        targetY = 1.6; // Human eye level
        distance = Math.max(maxSize * 0.8, 3);
        cameraPos = [center.centerX + distance * 0.5, targetY, center.centerZ + distance * 0.5];
        break;
      case 'outside':
        // Outside view - orbiting around the room
        targetY = 1.6;
        distance = Math.max(maxSize * 2, 8);
        cameraPos = [center.centerX + distance * 0.7, targetY + 2, center.centerZ + distance * 0.7];
        break;
      case 'walkthrough':
      default:
        // Walkthrough - human height perspective
        targetY = 1.6;
        distance = Math.max(maxSize * 1.5, 3);
        cameraPos = [center.centerX + distance * 0.7, targetY, center.centerZ + distance * 0.7];
        break;
    }
    
    camera.position.set(...cameraPos);
    camera.lookAt(center.centerX, targetY, center.centerZ);
    
    if (controlsRef.current && onReady) {
      const controls = controlsRef.current;
      
      // Store reference globally for TransformControls to access
      (window as any).__orbitControls = controls;

      onReady({
        zoomIn: () => {
          const distance = camera.position.distanceTo(controls.target);
          const newDistance = Math.max(distance * 0.8, 1.5);
          const direction = new THREE.Vector3().subVectors(camera.position, controls.target).normalize();
          camera.position.copy(controls.target).add(direction.multiplyScalar(newDistance));
          controls.update();
        },
        zoomOut: () => {
          const distance = camera.position.distanceTo(controls.target);
          const newDistance = Math.min(distance * 1.2, 100);
          const direction = new THREE.Vector3().subVectors(camera.position, controls.target).normalize();
          camera.position.copy(controls.target).add(direction.multiplyScalar(newDistance));
          controls.update();
        },
        zoomToFit: () => {
          const center = sceneCenter || { centerX: 0, centerZ: 0, sizeX: 4, sizeZ: 4 };
          const maxSize = Math.max(center.sizeX, center.sizeZ);
          let targetY: number;
          let distance: number;
          let cameraPos: [number, number, number];
          
          switch (viewMode) {
            case 'top':
              targetY = 1.35; // Center of room height
              distance = Math.max(maxSize * 1.5, 8);
              cameraPos = [center.centerX, targetY + distance, center.centerZ];
              break;
            case 'inside':
              targetY = 1.6;
              distance = Math.max(maxSize * 0.8, 3);
              cameraPos = [center.centerX + distance * 0.5, targetY, center.centerZ + distance * 0.5];
              break;
            case 'outside':
              targetY = 1.6;
              distance = Math.max(maxSize * 2, 8);
              cameraPos = [center.centerX + distance * 0.7, targetY + 2, center.centerZ + distance * 0.7];
              break;
            default:
              targetY = 1.6;
              distance = Math.max(maxSize * 1.5, 3);
              cameraPos = [center.centerX + distance * 0.7, targetY, center.centerZ + distance * 0.7];
          }
          
          controls.target.set(center.centerX, targetY, center.centerZ);
          camera.position.set(...cameraPos);
          controls.update();
        },
        reset: () => {
          const center = sceneCenter || { centerX: 0, centerZ: 0, sizeX: 4, sizeZ: 4 };
          const maxSize = Math.max(center.sizeX, center.sizeZ);
          let targetY: number;
          let distance: number;
          let cameraPos: [number, number, number];
          
          switch (viewMode) {
            case 'top':
              targetY = 1.35; // Center of room height
              distance = Math.max(maxSize * 1.5, 8);
              cameraPos = [center.centerX, targetY + distance, center.centerZ];
              break;
            case 'inside':
              targetY = 1.6;
              distance = Math.max(maxSize * 0.8, 3);
              cameraPos = [center.centerX + distance * 0.5, targetY, center.centerZ + distance * 0.5];
              break;
            case 'outside':
              targetY = 1.6;
              distance = Math.max(maxSize * 2, 8);
              cameraPos = [center.centerX + distance * 0.7, targetY + 2, center.centerZ + distance * 0.7];
              break;
            default:
              targetY = 1.6;
              distance = Math.max(maxSize * 1.5, 3);
              cameraPos = [center.centerX + distance * 0.7, targetY, center.centerZ + distance * 0.7];
          }
          
          controls.target.set(center.centerX, targetY, center.centerZ);
          camera.position.set(...cameraPos);
          controls.update();
        }
      });
    }
  }, [camera, gl, onReady, sceneCenter, viewMode]);
  
  const center = sceneCenter || { centerX: 0, centerZ: 0, sizeX: 4, sizeZ: 4 };
  
  // Set OrbitControls limits based on view mode
  let minPolarAngle = 0;
  let maxPolarAngle = Math.PI;
  let targetY = 1.6;
  
  switch (viewMode) {
    case 'top':
      // Top view - allow full 360 rotation, but prefer top-down
      minPolarAngle = Math.PI / 2 - 0.1; // Almost straight down
      maxPolarAngle = Math.PI / 2 + 0.1;
      targetY = 1.35; // Center of room height
      break;
    case 'inside':
      // Inside 360 - full rotation from inside
      minPolarAngle = 0;
      maxPolarAngle = Math.PI;
      targetY = 1.6;
      break;
    case 'outside':
      // Outside 360 - full rotation around the room
      minPolarAngle = 0;
      maxPolarAngle = Math.PI;
      targetY = 1.6;
      break;
    case 'walkthrough':
    default:
      // Walkthrough - human perspective with limited vertical angle
      minPolarAngle = 0;
      maxPolarAngle = Math.PI / 2.1;
      targetY = 1.6;
      break;
  }
  
  // Track space key for pan mode
  const [isPanMode, setIsPanMode] = useState(false);
  
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !e.repeat) {
        setIsPanMode(true);
        if (controlsRef.current) {
          controlsRef.current.mouseButtons = {
            LEFT: THREE.MOUSE.PAN,
            MIDDLE: THREE.MOUSE.DOLLY,
            RIGHT: THREE.MOUSE.ROTATE
          };
        }
      }
    };
    
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setIsPanMode(false);
        if (controlsRef.current) {
          controlsRef.current.mouseButtons = {
            LEFT: THREE.MOUSE.ROTATE,
            MIDDLE: THREE.MOUSE.DOLLY,
            RIGHT: THREE.MOUSE.PAN
          };
        }
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);
  
  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={true}
      enableZoom={true}
      enableRotate={true}
      minDistance={viewMode === 'top' ? 2 : 0.5}
      maxDistance={viewMode === 'outside' ? 100 : 50}
      minPolarAngle={minPolarAngle}
      maxPolarAngle={maxPolarAngle}
      panSpeed={2.0}
      zoomSpeed={1.2}
      rotateSpeed={0.8}
      dampingFactor={0.08}
      enableDamping={true}
      target={[center.centerX, targetY, center.centerZ]}
      mouseButtons={{
        LEFT: isPanMode ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE,
        MIDDLE: THREE.MOUSE.DOLLY,
        RIGHT: isPanMode ? THREE.MOUSE.ROTATE : THREE.MOUSE.PAN
      }}
      touches={{
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_PAN
      }}
      screenSpacePanning={false}
      autoRotate={false}
    />
  );
}

// Furniture with transform controls
function FurnitureWithControls({ 
  furn, 
  isSelected, 
  onSelect, 
  onMove,
  onRotate,
  transformMode = 'translate'
}: { 
  furn: Furniture3D; 
  isSelected: boolean;
  onSelect: () => void;
  onMove?: (pos: [number, number, number]) => void;
  onRotate?: (rotation: number) => void;
  transformMode?: 'translate' | 'rotate';
}) {
  const groupRef = useRef<THREE.Group>(null);
  const controlsRef = useRef<any>(null);
  const orbitControlsRef = useRef<any>(null);
  const lastPosRef = useRef<[number, number, number] | null>(null);
  const lastRotRef = useRef<number | null>(null);
  
  // Get OrbitControls reference to enable/disable it
  useEffect(() => {
    if (!isSelected || !controlsRef.current) {
      // When not selected, ensure OrbitControls can work
      return;
    }
    
    const transformControls = controlsRef.current;
    
    // Find OrbitControls in the scene
    const findOrbitControls = () => {
      const scene = groupRef.current?.parent;
      if (!scene) return null;
      
      // Traverse to find OrbitControls
      let found = null;
      scene.traverse((obj: any) => {
        if (obj.type === 'OrbitControls' || obj.isOrbitControls) {
          found = obj;
        }
      });
      return found;
    };
    
    const orbitControls = findOrbitControls();
    if (orbitControls) {
      orbitControlsRef.current = orbitControls;
    }
    
    const onDraggingChange = (event: any) => {
      // When TransformControls is dragging, disable OrbitControls
      if (orbitControlsRef.current) {
        orbitControlsRef.current.enabled = !event.value;
      }
    };
    
    transformControls.addEventListener('dragging-changed', onDraggingChange);
    
    return () => {
      transformControls.removeEventListener('dragging-changed', onDraggingChange);
      // Re-enable OrbitControls when component unmounts
      if (orbitControlsRef.current) {
        orbitControlsRef.current.enabled = true;
      }
    };
  }, [isSelected]);
  
  // Handle TransformControls events to allow OrbitControls when not dragging
  useEffect(() => {
    if (!isSelected || !controlsRef.current) return;
    
    const transformControls = controlsRef.current;
    const orbitControls = (window as any).__orbitControls;
    
    const onDraggingChange = (event: any) => {
      // When TransformControls is dragging, disable OrbitControls
      transformControlsDragging.current = event.value;
      if (orbitControls) {
        orbitControls.enabled = !event.value;
      }
    };
    
    transformControls.addEventListener('dragging-changed', onDraggingChange);
    
    return () => {
      transformControls.removeEventListener('dragging-changed', onDraggingChange);
      // Re-enable OrbitControls when component unmounts
      if (orbitControls) {
        orbitControls.enabled = true;
      }
      transformControlsDragging.current = false;
    };
  }, [isSelected]);
  
  useFrame(() => {
    if (controlsRef.current?.object && isSelected && groupRef.current) {
      if (onMove) {
        const pos = groupRef.current.position;
        // Convert back to cm (position is in meters, convert to cm)
        const newPos: [number, number, number] = [
          pos.x * 100, 
          pos.y * 100, 
          pos.z * 100
        ];
        // Only call onMove if position actually changed significantly
        if (!lastPosRef.current || 
            Math.abs(newPos[0] - lastPosRef.current[0]) > 1 ||
            Math.abs(newPos[1] - lastPosRef.current[1]) > 1 ||
            Math.abs(newPos[2] - lastPosRef.current[2]) > 1) {
          lastPosRef.current = newPos;
          onMove(newPos);
        }
      }
      if (onRotate) {
        const rot = groupRef.current.rotation.y;
        // Convert radians to degrees
        const newRot = rot * (180 / Math.PI);
        // Only update if rotation changed significantly
        if (lastRotRef.current === null || Math.abs(newRot - lastRotRef.current) > 1) {
          lastRotRef.current = newRot;
          onRotate(newRot);
        }
      }
    }
  });
  
  return (
    <>
      {isSelected && groupRef.current && (
        <TransformControls
          ref={controlsRef}
          object={groupRef.current}
          mode={transformMode}
          showX={true}
          showY={transformMode === 'translate'}
          showZ={true}
          space="world"
        />
      )}
      <RealisticFurniture
        walls={walls}
        ref={groupRef}
        furniture={furn}
        isSelected={isSelected}
        onSelect={onSelect}
      />
    </>
  );
}

export const Scene3D: React.FC<Scene3DProps> = (props) => {
  const {
    walls,
    furniture,
    onFurnitureSelect,
    onFurnitureMove,
    onFurnitureRotate,
    onFurnitureDelete,
    onControlsReady,
  } = props;
  const [selectedFurniture, setSelectedFurniture] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode3D>('walkthrough');
  const [transformMode, setTransformMode] = useState<'translate' | 'rotate'>('translate');

  const handleFurnitureSelect = (furn: Furniture3D) => {
    setSelectedFurniture(furn.id);
    onFurnitureSelect?.(furn);
  };
  
  const handleFurnitureDrag = (furnId: string, newPosition: [number, number, number]) => {
    onFurnitureMove?.(furnId, newPosition);
  };
  
  const handleFurnitureRotate = (furnId: string, rotation: number) => {
    onFurnitureRotate?.(furnId, rotation);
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

  // Use default room if no walls drawn
  const hasUserWalls = walls.length > 0;
  
  // Calculate scene bounds for camera positioning
  const sceneBounds = useMemo(() => {
    if (hasUserWalls || furniture.length > 0) {
      return calculateSceneBounds(walls, furniture);
    }
    // Default bounds for default room (centered at origin, 4x4m)
    return { centerX: 0, centerZ: 0, sizeX: 4, sizeZ: 4 };
  }, [walls, furniture, hasUserWalls]);

  // Pre-calculate floor texture to avoid conditional hooks
  const userFloorTexture = useMemo(() => createFloorTexture(props.floorColor || "#F5F5F5"), [props.floorColor]);

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Hide loading after initial render
    const timer = setTimeout(() => setIsLoading(false), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="w-full h-full bg-slate-900 relative">
      {/* Loading overlay */}
      {isLoading && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900">
          <div className="text-center">
            <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-cyan-600 border-r-transparent mb-4"></div>
            <p className="text-white text-sm">Loading 3D Scene...</p>
          </div>
        </div>
      )}
      {/* Drop zone overlay - ensures drop events work even when Canvas captures pointer events */}
      <div 
        className="absolute inset-0 z-0"
        style={{ 
          pointerEvents: 'none' // Allow clicks to pass through to Canvas
        }}
        onDrop={(e) => {
          // This will be handled by parent, but we ensure it's not blocked
          e.stopPropagation();
        }}
      />
      <Canvas
        shadows
        gl={{ 
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.2,
          shadowMap: {
            enabled: true,
            type: THREE.PCFSoftShadowMap
          },
          outputColorSpace: THREE.SRGBColorSpace,
          physicallyCorrectLights: true,
          stencil: false,
          depth: true,
          logarithmicDepthBuffer: false
        }}
        performance={{ min: 0.5 }}
        dpr={[1, 1.5]}
        frameloop="always"
        style={{ 
          pointerEvents: 'auto',
          position: 'relative',
          zIndex: 1
        }}
        onPointerMissed={(e) => {
          // Clear selection when clicking on empty space
          if (e.button === 0) { // Left click only
            setSelectedFurniture(null);
          }
        }}
      >
        <Suspense fallback={null}>
          {/* Professional camera - positioned to see default room or scene */}
          <PerspectiveCamera 
            makeDefault 
            position={hasUserWalls 
              ? [sceneBounds.centerX + Math.max(sceneBounds.sizeX * 0.8, 3), 1.6, sceneBounds.centerZ + Math.max(sceneBounds.sizeZ * 0.8, 3)]
              : [5, 1.6, 5]} // Default position for default room (centered at 0,0,0)
            fov={45}
            near={0.1}
            far={100}
          />
          
          <ProfessionalCameraControls 
            onReady={onControlsReady} 
            sceneCenter={hasUserWalls ? sceneBounds : { centerX: 0, centerZ: 0, sizeX: 4, sizeZ: 4 }}
            viewMode={viewMode}
          />
          
          <Lighting />
          
          {/* Visual helpers - Grid and axes */}
          <Grid
            args={[20, 20]}
            cellColor="#6f6f6f"
            sectionColor="#9d4b4b"
            cellThickness={0.5}
            sectionThickness={1}
            fadeDistance={25}
            fadeStrength={1}
            followCamera={false}
            infiniteGrid={true}
          />
          
          {/* Gizmo helper for navigation */}
          <GizmoHelper
            alignment="bottom-right"
            margin={[80, 80]}
            renderPriority={2}
          >
            <GizmoViewport
              axisColors={['#ff2060', '#20df80', '#2080ff']}
              labelColor="white"
            />
          </GizmoHelper>
          
          {/* Default room or user-drawn walls */}
          {!hasUserWalls ? (
            <DefaultRoom 
              wallColor={props.wallColor || "#FFFFFF"} 
              floorColor={props.floorColor || "#F5F5F5"}
              ceilingColor={props.ceilingColor || "#FFFFFF"}
            />
          ) : (
            <>
              {/* Floor - sized to fit scene bounds */}
              <mesh
                rotation={[-Math.PI / 2, 0, 0]}
                position={[sceneBounds.centerX, 0, sceneBounds.centerZ]}
                receiveShadow
              >
                <planeGeometry args={[Math.max(sceneBounds.sizeX * 1.5, 10), Math.max(sceneBounds.sizeZ * 1.5, 10), 32, 32]} />
                <meshPhysicalMaterial 
                  map={userFloorTexture}
                  color={props.floorColor || "#F5F5F5"}
                  roughness={0.25}
                  metalness={0.0}
                  envMapIntensity={0.7}
                  side={THREE.DoubleSide}
                  clearcoat={0.2}
                  clearcoatRoughness={0.1}
                />
              </mesh>
              
              {/* User-drawn walls */}
              {walls.map((wall) => (
                <Wall3D key={wall.id} wall={wall} wallColor={props.wallColor || "#FFFFFF"} />
              ))}
            </>
          )}
          
          {/* Furniture with PBR materials - properly scaled and positioned */}
          {furniture.map((furn) => (
            <FurnitureWithControls 
              key={furn.id} 
              furn={furn}
              isSelected={selectedFurniture === furn.id}
              onSelect={() => handleFurnitureSelect(furn)}
              onMove={(pos) => handleFurnitureDrag(furn.id, pos)}
              onRotate={(rot) => handleFurnitureRotate(furn.id, rot)}
              transformMode={transformMode}
            />
          ))}
          
          {/* HDRI Environment for PBR reflections - deferred loading */}
          <Suspense fallback={null}>
            <Environment 
              preset="sunset"
              background={false}
              environmentIntensity={0.8}
            />
          </Suspense>
        </Suspense>
      </Canvas>
      
      {/* Instructions Overlay */}
      <div className="absolute bottom-4 left-4 z-10 bg-slate-900/90 backdrop-blur-sm border border-slate-700 rounded-lg p-3 text-sm text-white max-w-xs">
        <div className="font-semibold mb-2">3D View Controls:</div>
        <div className="space-y-1 text-xs text-slate-300">
          <div>🖱️ <strong>Left Click + Drag:</strong> Rotate camera</div>
          <div>🖱️ <strong>Right Click + Drag:</strong> Pan view</div>
          <div>⌨️ <strong>Space + Drag:</strong> Pan mode (easy pan)</div>
          <div>🖱️ <strong>Middle Scroll:</strong> Zoom in/out</div>
          <div>👆 <strong>Click furniture:</strong> Select & move</div>
          <div>⌨️ <strong>Delete key:</strong> Remove selected</div>
          <div className="mt-2 pt-2 border-t border-slate-700 text-cyan-400">
            💡 <strong>Tip:</strong> Hold Space for easy panning
          </div>
        </div>
      </div>
      
      {/* View Mode Controls */}
      <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
        <div className="bg-slate-900/90 backdrop-blur-sm border border-slate-700 rounded-lg p-1 flex flex-col gap-1">
          <button
            onClick={() => setViewMode('walkthrough')}
            className={`px-3 py-2 rounded text-sm font-medium transition-colors ${
              viewMode === 'walkthrough'
                ? 'bg-cyan-600 text-white'
                : 'text-slate-300 hover:bg-slate-700 hover:text-white'
            }`}
            title="Walkthrough View"
          >
            <Eye className="w-4 h-4 inline mr-2" />
            Walkthrough
          </button>
          <button
            onClick={() => setViewMode('inside')}
            className={`px-3 py-2 rounded text-sm font-medium transition-colors ${
              viewMode === 'inside'
                ? 'bg-cyan-600 text-white'
                : 'text-slate-300 hover:bg-slate-700 hover:text-white'
            }`}
            title="Inside 360° View"
          >
            <Navigation className="w-4 h-4 inline mr-2" />
            Inside 360°
          </button>
          <button
            onClick={() => setViewMode('outside')}
            className={`px-3 py-2 rounded text-sm font-medium transition-colors ${
              viewMode === 'outside'
                ? 'bg-cyan-600 text-white'
                : 'text-slate-300 hover:bg-slate-700 hover:text-white'
            }`}
            title="Outside 360° View"
          >
            <EyeOff className="w-4 h-4 inline mr-2" />
            Outside 360°
          </button>
          <button
            onClick={() => setViewMode('top')}
            className={`px-3 py-2 rounded text-sm font-medium transition-colors ${
              viewMode === 'top'
                ? 'bg-cyan-600 text-white'
                : 'text-slate-300 hover:bg-slate-700 hover:text-white'
            }`}
            title="Top View"
          >
            <Maximize2 className="w-4 h-4 inline mr-2" />
            Top View
          </button>
        </div>
      </div>
      
      {/* Selection info & Controls */}
      {selectedFurniture && (
        <div className="absolute top-4 left-4 bg-slate-900/90 backdrop-blur-sm border border-slate-700 rounded-lg p-3 text-sm text-white z-10">
          <div className="font-medium mb-2">
            {furniture.find(f => f.id === selectedFurniture)?.item.name}
          </div>
          <div className="flex gap-2 mb-2">
            <button
              onClick={() => setTransformMode('translate')}
              className={`px-2 py-1 rounded text-xs transition-colors ${
                transformMode === 'translate'
                  ? 'bg-cyan-600 text-white'
                  : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              Move
            </button>
            <button
              onClick={() => setTransformMode('rotate')}
              className={`px-2 py-1 rounded text-xs transition-colors ${
                transformMode === 'rotate'
                  ? 'bg-cyan-600 text-white'
                  : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              Rotate
            </button>
          </div>
          <div className="text-xs text-slate-400">
            Press Delete to remove
          </div>
        </div>
      )}
    </div>
  );
};
