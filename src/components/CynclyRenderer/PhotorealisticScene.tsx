// src/components/CynclyRenderer/PhotorealisticScene.tsx
// Photorealistic 3D scene renderer (Cyncly-style)
import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, Grid } from '@react-three/drei';
import * as THREE from 'three';
import type { Room, ViewMode, ToolMode } from '../Planner5D/types';
import { Room3D } from './Room3D';
import { Furniture3D } from './Furniture3D';
import { FloorPlan2D } from '../Planner5D/FloorPlan2D';

interface PhotorealisticSceneProps {
  room: Room;
  viewMode: ViewMode;
  toolMode: ToolMode;
  onRoomUpdate: (room: Room) => void;
  onFurnitureAdd?: (item: any, position: [number, number, number]) => void;
  selectedFurniture?: string | null;
  onFurnitureSelect?: (itemId: string | null) => void;
}

export const PhotorealisticScene: React.FC<PhotorealisticSceneProps> = ({
  room,
  viewMode,
  toolMode,
  onRoomUpdate,
  onFurnitureAdd,
  selectedFurniture,
  onFurnitureSelect,
}) => {
  if (viewMode === '2d') {
    // 2D Floor Plan View
    return (
      <FloorPlan2D
        room={room}
        toolMode={toolMode}
        onRoomUpdate={onRoomUpdate}
        furniture={room.items}
        onFurnitureAdd={onFurnitureAdd}
        onFurnitureMove={(itemId, newPosition) => {
          const updatedItems = room.items.map(item => 
            item.id === itemId 
              ? { ...item, position: newPosition }
              : item
          );
          onRoomUpdate({ ...room, items: updatedItems });
        }}
        selectedFurniture={selectedFurniture}
        onFurnitureSelect={onFurnitureSelect}
      />
    );
  }

  if (viewMode === '5d') {
    // 5D Walkthrough View
    return (
      <div className="w-full h-full bg-gray-900 relative">
        <Canvas
          shadows
          gl={{
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.2,
            shadowMap: { enabled: true, type: THREE.PCFSoftShadowMap },
            outputColorSpace: THREE.SRGBColorSpace,
            physicallyCorrectLights: true,
          }}
          dpr={[1, 2]}
          frameloop="always"
        >
          <Suspense fallback={null}>
            <PerspectiveCamera makeDefault position={[0, 1.6, -2]} fov={60} />
            <OrbitControls
              makeDefault
              enablePan={true}
              enableZoom={true}
              enableRotate={true}
              minDistance={1.5}
              maxDistance={20}
              minPolarAngle={0}
              maxPolarAngle={Math.PI / 2.1}
              target={[0, 1.5, 0]}
            />
            <ambientLight intensity={1.2} />
            <directionalLight
              position={[5, 10, 5]}
              intensity={2.0}
              castShadow
              shadow-mapSize-width={2048}
              shadow-mapSize-height={2048}
            />
            <hemisphereLight intensity={0.8} />
            <Room3D room={room} />
            {room.items.map((item) => (
              <Furniture3D key={item.id} item={item} />
            ))}
            <Environment preset="apartment" background={false} environmentIntensity={1.0} />
          </Suspense>
        </Canvas>
      </div>
    );
  }

  if (viewMode === 'render') {
    // High-quality render view
    return (
      <div className="w-full h-full bg-gray-900 relative">
        <Canvas
          shadows
          gl={{
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.4,
            shadowMap: { enabled: true, type: THREE.PCFSoftShadowMap },
            outputColorSpace: THREE.SRGBColorSpace,
            physicallyCorrectLights: true,
          }}
          dpr={[1, 2]}
          frameloop="always"
        >
          <Suspense fallback={null}>
            <PerspectiveCamera makeDefault position={[0, 1.6, -2]} fov={55} />
            <OrbitControls
              makeDefault
              enablePan={true}
              enableZoom={true}
              enableRotate={true}
              minDistance={2}
              maxDistance={15}
              minPolarAngle={0}
              maxPolarAngle={Math.PI / 2.1}
              target={[0, 1.5, 0]}
            />
            <ambientLight intensity={1.5} />
            <directionalLight
              position={[5, 10, 5]}
              intensity={2.5}
              castShadow
              shadow-mapSize-width={4096}
              shadow-mapSize-height={4096}
            />
            <hemisphereLight intensity={1.0} />
            <pointLight position={[0, 2.5, 0]} intensity={3.0} />
            <Room3D room={room} />
            {room.items.map((item) => (
              <Furniture3D key={item.id} item={item} />
            ))}
            <Environment preset="sunset" background={false} environmentIntensity={1.2} />
          </Suspense>
        </Canvas>
      </div>
    );
  }

  // Default 3D View
  return (
    <div className="w-full h-full bg-gray-100 relative">
      <Canvas
        shadows
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.2,
          shadowMap: { enabled: true, type: THREE.PCFSoftShadowMap },
          outputColorSpace: THREE.SRGBColorSpace,
          physicallyCorrectLights: true,
        }}
        dpr={[1, 1.5]}
        frameloop="always"
        style={{ background: '#f5f5f5' }}
      >
        <Suspense fallback={null}>
          <PerspectiveCamera makeDefault position={[0, 1.6, -2]} fov={60} />
          <OrbitControls
            makeDefault
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            minDistance={1.5}
            maxDistance={20}
            minPolarAngle={0}
            maxPolarAngle={Math.PI / 2.1}
            panSpeed={1.5}
            zoomSpeed={0.8}
            rotateSpeed={0.5}
            dampingFactor={0.05}
            enableDamping={true}
            smoothZoom={true}
            zoomToCursor={true}
            target={[0, 1.5, 0]}
          />
          <ambientLight intensity={1.2} />
          <directionalLight
            position={[5, 10, 5]}
            intensity={2.0}
            color="#fff8f0"
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
            shadow-bias={-0.0001}
            shadow-normalBias={0.02}
            shadow-radius={8}
          />
          <hemisphereLight intensity={0.8} color="#ffffff" groundColor="#e8e8e8" />
          <pointLight position={[-3, 2.5, 3]} intensity={2.5} distance={12} decay={2} />
          <pointLight position={[3, 2.5, -3]} intensity={2.5} distance={12} decay={2} />
          <pointLight position={[0, 2.6, 0]} intensity={4.0} distance={10} decay={2} />
          <Grid
            args={[20, 20]}
            cellColor="#6f6f6f"
            sectionColor="#9d4b4b"
            cellThickness={0.3}
            sectionThickness={0.8}
            fadeDistance={15}
            fadeStrength={1}
            infiniteGrid={true}
          />
          <Room3D room={room} />
          {room.items.map((item) => (
            <Furniture3D key={item.id} item={item} />
          ))}
          <Environment preset="apartment" background={false} environmentIntensity={1.0} />
        </Suspense>
      </Canvas>
    </div>
  );
};

