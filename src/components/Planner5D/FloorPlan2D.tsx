// src/components/Planner5D/FloorPlan2D.tsx
// 2D Floor plan drawing interface for walls
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Stage, Layer, Line, Rect, Group } from 'react-konva';
import type { Room, Wall } from './types';

interface FloorPlan2DProps {
  room: Room;
  toolMode: 'select' | 'wall' | 'door' | 'window';
  onRoomUpdate: (room: Room) => void;
  furniture?: any[];
  onFurnitureAdd?: (item: any, position: [number, number]) => void;
  onFurnitureMove?: (itemId: string, position: [number, number, number]) => void;
  selectedFurniture?: string | null;
  onFurnitureSelect?: (itemId: string | null) => void;
}

export const FloorPlan2D: React.FC<FloorPlan2DProps> = ({ 
  room, 
  toolMode, 
  onRoomUpdate, 
  furniture = [], 
  onFurnitureAdd,
  onFurnitureMove,
  selectedFurniture,
  onFurnitureSelect
}) => {
  // Use room.items as furniture if not provided
  const furnitureItems = furniture.length > 0 ? furniture : (room.items || []);
  const [draggedFurniture, setDraggedFurniture] = useState<string | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentWall, setCurrentWall] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null);
  const stageRef = useRef<any>(null);
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  // Convert meters to pixels (1m = 100px)
  const mToPx = (meters: number) => meters * 100;
  const pxToM = (pixels: number) => pixels / 100;
  
  // Get container dimensions for proper sizing
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerSize, setContainerSize] = useState({ width: 1000, height: 600 });
  
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setContainerSize({ width: rect.width, height: rect.height });
      }
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const handleMouseDown = useCallback((e: any) => {
    // Handle furniture deselection - click on empty stage area
    if (toolMode === 'select' && onFurnitureSelect) {
      const stage = e.target.getStage();
      const target = e.target;
      // If clicking directly on the stage, layer, or grid lines, deselect
      if (target === stage || target.getLayer() === target || target.name() === 'grid') {
        onFurnitureSelect(null);
        return;
      }
      // Don't deselect if clicking on furniture (Group or Rect)
      const targetType = target.getType?.() || '';
      const parentType = target.getParent?.()?.getType?.() || '';
      if (targetType === 'Rect' || parentType === 'Group') {
        return;
      }
    }
    
    if (toolMode !== 'wall') return;
    
    const stage = e.target.getStage();
    if (!stage) return;
    
    const target = e.target;
    
    // Get target info
    const targetName = target.name?.() || '';
    const targetType = target.getType?.() || '';
    const parent = target.getParent?.();
    const parentType = parent?.getType?.() || '';
    
    // Don't start drawing if clicking on furniture (Group contains Rect)
    if (targetType === 'Rect' || parentType === 'Group') {
      // Check if it's furniture by looking at the parent Group or if it's a furniture rect
      if (parentType === 'Group' || targetName?.includes('furniture')) {
        return;
      }
    }
    
    // Don't start drawing if clicking on existing walls (Line)
    if (targetType === 'Line' && targetName !== 'grid') {
      return;
    }
    
    // Only draw if clicking on stage, layer, grid, or room-floor
    if (target !== stage && 
        target.getLayer() !== target && 
        targetName !== 'grid' && 
        targetName !== 'room-floor' &&
        !targetName?.includes('room')) {
      return;
    }
    
    const point = stage.getPointerPosition();
    if (!point) return;
    
    // Convert screen coordinates to world coordinates (in meters)
    const x = (point.x - position.x) / scale / 100; // Convert px to meters
    const y = (point.y - position.y) / scale / 100; // Convert px to meters

    setIsDrawing(true);
    setCurrentWall({ x1: x, y1: y, x2: x, y2: y });
  }, [toolMode, position, scale, onFurnitureSelect]);

  const handleMouseMove = useCallback((e: any) => {
    if (!isDrawing || !currentWall || toolMode !== 'wall') return;

    const stage = e.target.getStage();
    if (!stage) return;
    
    const point = stage.getPointerPosition();
    if (!point) return;
    
    // Convert screen coordinates to world coordinates (in meters)
    const x = (point.x - position.x) / scale / 100; // Convert px to meters
    const y = (point.y - position.y) / scale / 100; // Convert px to meters

    setCurrentWall({ ...currentWall, x2: x, y2: y });
  }, [isDrawing, currentWall, toolMode, position, scale]);

  const handleMouseUp = useCallback(() => {
    if (!isDrawing || !currentWall || toolMode !== 'wall') return;

    const { x1, y1, x2, y2 } = currentWall;
    const length = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
    
    // Only add wall if it has minimum length (10cm)
    if (length > 0.1) {
      const newWall: Wall = {
        id: `wall-${Date.now()}`,
        points: [x1, y1, x2, y2],
        thickness: 0.1, // 10cm default
        height: room.dimensions.height,
        material: room.materials.find(m => m.type === 'wall') || {
          id: '',
          name: 'Default Wall',
          type: 'wall',
          texture: '',
          color: '#FFFFFF',
          roughness: 0.7,
          metalness: 0,
          costPerUnit: 15,
          unit: 'sqm',
        },
      };

      const updatedWalls = [...(room.floorPlan?.walls || []), newWall];
      onRoomUpdate({
        ...room,
        floorPlan: {
          walls: updatedWalls,
          doors: room.floorPlan?.doors || [],
          windows: room.floorPlan?.windows || [],
        },
      });
    }

    setIsDrawing(false);
    setCurrentWall(null);
  }, [isDrawing, currentWall, toolMode, room, onRoomUpdate]);

  const handleWheel = useCallback((e: any) => {
    e.evt.preventDefault();
    const stage = e.target.getStage();
    const oldScale = scale;
    const pointer = stage.getPointerPosition();
    const mousePointTo = {
      x: (pointer.x - position.x) / oldScale,
      y: (pointer.y - position.y) / oldScale,
    };
    const newScale = e.evt.deltaY > 0 ? oldScale * 0.9 : oldScale * 1.1;
    const clampedScale = Math.max(0.1, Math.min(5, newScale));
    setScale(clampedScale);
    setPosition({
      x: pointer.x - mousePointTo.x * clampedScale,
      y: pointer.y - mousePointTo.y * clampedScale,
    });
  }, [scale, position]);

  const walls = room.floorPlan?.walls || [];
  const floorMaterial = room.materials.find(m => m.type === 'floor');
  const floorColor = floorMaterial?.color || '#F5F5F5';

  return (
    <div className="w-full h-full bg-gray-100 relative">
      {/* Toolbar */}
      <div className="absolute top-4 left-4 z-10 bg-white rounded-lg shadow-lg p-2 flex items-center gap-2">
        <button
          onClick={() => setScale(1)}
          className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 rounded"
        >
          Reset Zoom
        </button>
        <span className="text-sm text-gray-600">
          Scale: {(scale * 100).toFixed(0)}%
        </span>
      </div>

      {/* Instructions */}
      {toolMode === 'wall' && (
        <div className="absolute top-4 right-4 z-10 bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-900 max-w-xs">
          <div className="font-semibold mb-1">Drawing Walls</div>
          <div className="text-xs text-blue-700">
            Click and drag to draw a wall. Release to finish.
          </div>
        </div>
      )}
      {toolMode === 'select' && (
        <div className="absolute top-4 right-4 z-10 bg-green-50 border border-green-200 rounded-lg p-3 text-sm text-green-900 max-w-xs">
          <div className="font-semibold mb-1">Selection Mode</div>
          <div className="text-xs text-green-700">
            Click furniture to select • Drag to move • Delete key to remove
          </div>
        </div>
      )}
      {selectedFurniture && (
        <div className="absolute bottom-4 left-4 z-10 bg-white border border-gray-200 rounded-lg p-3 text-sm text-gray-900 shadow-lg">
          <div className="font-semibold mb-1">
            {furnitureItems.find(f => f.id === selectedFurniture)?.name || 'Selected Item'}
          </div>
          <div className="text-xs text-gray-600">
            Press Delete to remove • Drag to move
          </div>
        </div>
      )}

      <div ref={containerRef} className="w-full h-full">
          <Stage
            ref={stageRef}
            width={containerSize.width}
            height={containerSize.height}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onWheel={handleWheel}
            style={{ cursor: toolMode === 'wall' ? 'crosshair' : toolMode === 'select' ? 'default' : 'default' }}
          >
        <Layer>
          {/* Grid */}
          {Array.from({ length: 50 }).map((_, i) => {
            const pos = mToPx(i - 25) * scale + position.x;
            return (
              <React.Fragment key={`grid-${i}`}>
                <Line
                  name="grid"
                  points={[pos, -10000, pos, 10000]}
                  stroke="#e5e7eb"
                  strokeWidth={1}
                  dash={[5, 5]}
                  listening={false}
                />
                <Line
                  name="grid"
                  points={[-10000, pos, 10000, pos]}
                  stroke="#e5e7eb"
                  strokeWidth={1}
                  dash={[5, 5]}
                  listening={false}
                />
              </React.Fragment>
            );
          })}

          {/* Room floor - clickable area for drawing */}
          <Rect
            name="room-floor"
            x={position.x}
            y={position.y}
            width={mToPx(room.dimensions.width) * scale}
            height={mToPx(room.dimensions.depth) * scale}
            fill={floorColor}
            opacity={0.3}
            listening={toolMode === 'wall'}
          />
          
          {/* Room boundary outline */}
          <Rect
            name="room-outline"
            x={position.x}
            y={position.y}
            width={mToPx(room.dimensions.width) * scale}
            height={mToPx(room.dimensions.depth) * scale}
            stroke="#3b82f6"
            strokeWidth={2}
            dash={[10, 5]}
            listening={false}
          />

          {/* Existing walls */}
          {walls.map((wall) => {
            const [x1, y1, x2, y2] = wall.points;
            return (
              <Line
                key={wall.id}
                points={[
                  mToPx(x1) * scale + position.x,
                  mToPx(y1) * scale + position.y,
                  mToPx(x2) * scale + position.x,
                  mToPx(y2) * scale + position.y,
                ]}
                stroke="#1f2937"
                strokeWidth={Math.max(2, mToPx(wall.thickness) * scale)}
                lineCap="round"
                lineJoin="round"
                listening={false}
              />
            );
          })}

          {/* Current drawing wall */}
          {currentWall && (
            <Line
              points={[
                mToPx(currentWall.x1) * scale + position.x,
                mToPx(currentWall.y1) * scale + position.y,
                mToPx(currentWall.x2) * scale + position.x,
                mToPx(currentWall.y2) * scale + position.y,
              ]}
              stroke="#3b82f6"
              strokeWidth={Math.max(2, mToPx(0.1) * scale)}
              lineCap="round"
              dash={[5, 5]}
              listening={false}
            />
          )}

          {/* Furniture items - 2D outlines */}
          {furnitureItems.map((item) => {
            const [x, y, z] = item.position;
            // Convert from cm to meters, then to pixels
            const itemX = mToPx(x / 100) * scale + position.x;
            const itemZ = mToPx(z / 100) * scale + position.y;
            const itemWidth = mToPx(item.dimensions.width / 100) * scale;
            const itemDepth = mToPx(item.dimensions.depth / 100) * scale;
            const isSelected = selectedFurniture === item.id || draggedFurniture === item.id;
            
            return (
              <Group
                key={item.id}
                x={itemX}
                y={itemZ}
                draggable={toolMode === 'select'}
                listening={toolMode === 'select'}
                onClick={(e) => {
                  if (toolMode === 'select' && onFurnitureSelect) {
                    e.cancelBubble = true;
                    onFurnitureSelect(item.id);
                  }
                }}
                onDragStart={() => {
                  if (toolMode === 'select') {
                    setDraggedFurniture(item.id);
                    if (onFurnitureSelect) {
                      onFurnitureSelect(item.id);
                    }
                  }
                }}
                onDragEnd={(e) => {
                  if (toolMode === 'select' && onFurnitureMove) {
                    // Get the Group position
                    const group = e.target;
                    const groupX = group.x();
                    const groupZ = group.y();
                    
                    // Convert from screen coordinates (pixels) to world coordinates (cm)
                    // itemX was calculated as: mToPx(itemXMeters) * scale + position.x
                    // So to reverse: (screenPos - position.x) / scale = pixels in world space
                    // Since mToPx converts meters to pixels (1m = 100px), we divide by 100 to get meters, then multiply by 100 to get cm
                    // Actually, since we're using 1px = 1cm directly:
                    const worldXPixels = (groupX - position.x) / scale;
                    const worldZPixels = (groupZ - position.y) / scale;
                    
                    // Convert pixels to cm (in our system: 1px = 1cm, so direct conversion)
                    // But wait - mToPx converts meters to pixels: 1m = 100px
                    // So pixels / 100 = meters, then meters * 100 = cm
                    // So pixels directly = cm!
                    const newX = worldXPixels; // cm
                    const newZ = worldZPixels; // cm
                    
                    // Constrain to room boundaries (in cm)
                    const roomWidthCm = room.dimensions.width * 100;
                    const roomDepthCm = room.dimensions.depth * 100;
                    const halfItemWidth = item.dimensions.width / 2;
                    const halfItemDepth = item.dimensions.depth / 2;
                    
                    const constrainedX = Math.max(-roomWidthCm/2 + halfItemWidth, Math.min(roomWidthCm/2 - halfItemWidth, newX));
                    const constrainedZ = Math.max(-roomDepthCm/2 + halfItemDepth, Math.min(roomDepthCm/2 - halfItemDepth, newZ));
                    
                    // Keep Y position same (height)
                    const newPosition: [number, number, number] = [constrainedX, y, constrainedZ];
                    
                    onFurnitureMove(item.id, newPosition);
                  }
                  setDraggedFurniture(null);
                }}
              >
              <Rect
                x={-itemWidth / 2}
                y={-itemDepth / 2}
                width={itemWidth}
                height={itemDepth}
                fill={item.material?.color || item.color || '#E5E7EB'}
                stroke={isSelected ? '#3b82f6' : '#1f2937'}
                strokeWidth={isSelected ? 3 : 2}
                listening={false}
                cornerRadius={4}
                shadowBlur={isSelected ? 10 : 0}
                shadowColor="rgba(0,0,0,0.3)"
                shadowOffset={{ x: 2, y: 2 }}
              />
              </Group>
            );
          })}
        </Layer>
      </Stage>
      </div>
    </div>
  );
};

