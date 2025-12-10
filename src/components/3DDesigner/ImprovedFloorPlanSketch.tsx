// src/components/3DDesigner/ImprovedFloorPlanSketch.tsx
import React, { useRef, useState, useCallback, useEffect } from 'react';
import { Stage, Layer, Line, Rect, Circle, Group } from 'react-konva';
import { Grid, Maximize2, Minimize2, Trash2 } from 'lucide-react';
import { SketchTools } from './SketchTools';
import type { DrawingTool } from './SketchTools';
import type { Wall } from './FloorPlanSketch';

interface ImprovedFloorPlanSketchProps {
  width: number;
  height: number;
  walls: Wall[];
  onWallsChange: (walls: Wall[]) => void;
  onConvertTo3D: () => void;
}

export const ImprovedFloorPlanSketch: React.FC<ImprovedFloorPlanSketchProps> = ({
  width,
  height,
  walls: initialWalls,
  onWallsChange,
  onConvertTo3D,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<any>(null);
  const [canvasSize, setCanvasSize] = useState({ width, height });
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  
  const [walls, setWalls] = useState<Wall[]>(initialWalls);
  const [selectedTool, setSelectedTool] = useState<DrawingTool>('pointer');
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPoints, setCurrentPoints] = useState<number[]>([]);
  const [showGrid, setShowGrid] = useState(true);
  const [startPoint, setStartPoint] = useState<{ x: number; y: number } | null>(null);
  const [wallThickness, setWallThickness] = useState(3); // Thinner for sketch look
  const [selectedWall, setSelectedWall] = useState<string | null>(null);
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });

  // Sync with parent walls
  useEffect(() => {
    setWalls(initialWalls);
  }, [initialWalls]);

  // Update canvas size
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setCanvasSize({ width: rect.width, height: rect.height });
      }
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Pencil tool - smooth drawing
  const handlePencilMouseDown = useCallback((e: any) => {
    const stage = e.target.getStage();
    const point = stage.getPointerPosition();
    const x = (point.x - position.x) / scale;
    const y = (point.y - position.y) / scale;
    
    if (!isDrawing) {
      setIsDrawing(true);
      setStartPoint({ x, y });
      setCurrentPoints([x, y]);
    } else {
      const newWall: Wall = {
        id: `wall-${Date.now()}`,
        points: [...currentPoints, x, y],
        thickness: Math.min(wallThickness, 4), // Cap at 4px for sketch look
        height: 250,
      };
      const updatedWalls = [...walls, newWall];
      setWalls(updatedWalls);
      onWallsChange(updatedWalls);
      setIsDrawing(false);
      setCurrentPoints([]);
      setStartPoint(null);
    }
  }, [isDrawing, currentPoints, walls, onWallsChange, position, scale]);

  const handlePencilMouseMove = useCallback((e: any) => {
    if (isDrawing && selectedTool === 'pencil' && startPoint) {
      const stage = e.target.getStage();
      const point = stage.getPointerPosition();
      const x = (point.x - position.x) / scale;
      const y = (point.y - position.y) / scale;
      
      // Smooth line drawing - update preview
      setCurrentPoints([startPoint.x, startPoint.y, x, y]);
    }
  }, [isDrawing, selectedTool, startPoint, position, scale]);

  // Rectangle tool
  const handleRectangleMouseDown = useCallback((e: any) => {
    const stage = e.target.getStage();
    const point = stage.getPointerPosition();
    const x = (point.x - position.x) / scale;
    const y = (point.y - position.y) / scale;
    
    if (!isDrawing) {
      setIsDrawing(true);
      setStartPoint({ x, y });
    } else {
      if (startPoint) {
        const width = x - startPoint.x;
        const height = y - startPoint.y;
        
        // Create 4 walls for rectangle
          const newWalls: Wall[] = [
            {
              id: `wall-${Date.now()}-1`,
              points: [startPoint.x, startPoint.y, startPoint.x + width, startPoint.y],
              thickness: wallThickness,
              height: 250,
            },
            {
              id: `wall-${Date.now()}-2`,
              points: [startPoint.x + width, startPoint.y, startPoint.x + width, startPoint.y + height],
              thickness: wallThickness,
              height: 250,
            },
            {
              id: `wall-${Date.now()}-3`,
              points: [startPoint.x + width, startPoint.y + height, startPoint.x, startPoint.y + height],
              thickness: wallThickness,
              height: 250,
            },
            {
              id: `wall-${Date.now()}-4`,
              points: [startPoint.x, startPoint.y + height, startPoint.x, startPoint.y],
              thickness: wallThickness,
              height: 250,
            },
          ];
        const updatedWalls = [...walls, ...newWalls];
        setWalls(updatedWalls);
        onWallsChange(updatedWalls);
      }
      setIsDrawing(false);
      setStartPoint(null);
    }
  }, [isDrawing, startPoint, walls, onWallsChange, position, scale]);

  const handleRectangleMouseMove = useCallback((e: any) => {
    if (isDrawing && selectedTool === 'rectangle' && startPoint) {
      const stage = e.target.getStage();
      const point = stage.getPointerPosition();
      const x = (point.x - position.x) / scale;
      const y = (point.y - position.y) / scale;
      setCurrentPoints([startPoint.x, startPoint.y, x, y]);
    }
  }, [isDrawing, selectedTool, startPoint, position, scale]);

  // Kitchen shapes - improved smooth L and U shapes
  const createKitchenShape = useCallback((type: 'kitchen-l' | 'kitchen-u', start: { x: number; y: number }, end: { x: number; y: number }) => {
    const width = Math.abs(end.x - start.x);
    const height = Math.abs(end.y - start.y);
    const minX = Math.min(start.x, end.x);
    const minY = Math.min(start.y, end.y);
    const thickness = Math.min(wallThickness, 4);
    
    // Ensure minimum size for proper kitchen shapes
    const minSize = 200; // 200cm minimum
    const finalWidth = Math.max(width, minSize);
    const finalHeight = Math.max(height, minSize);
    
    if (type === 'kitchen-l') {
      // L-shape kitchen: proper L with two perpendicular runs
      // Horizontal leg (bottom) and vertical leg (right side)
      const legLength = Math.min(finalWidth, finalHeight) * 0.5; // 50% of smaller dimension
      
      return [
        // Bottom horizontal wall (left to corner)
        { id: `wall-${Date.now()}-1`, points: [minX, minY, minX + finalWidth, minY], thickness, height: 250 },
        // Right vertical wall (corner to top)
        { id: `wall-${Date.now()}-2`, points: [minX + finalWidth, minY, minX + finalWidth, minY + legLength], thickness, height: 250 },
        // Top horizontal wall (right to left, partial)
        { id: `wall-${Date.now()}-3`, points: [minX + finalWidth, minY + legLength, minX + legLength, minY + legLength], thickness, height: 250 },
        // Left vertical wall (top to bottom, partial)
        { id: `wall-${Date.now()}-4`, points: [minX + legLength, minY + legLength, minX + legLength, minY + finalHeight], thickness, height: 250 },
        // Bottom left wall (connecting to start)
        { id: `wall-${Date.now()}-5`, points: [minX + legLength, minY + finalHeight, minX, minY + finalHeight], thickness, height: 250 },
        { id: `wall-${Date.now()}-6`, points: [minX, minY + finalHeight, minX, minY], thickness, height: 250 },
      ];
    } else {
      // U-shape kitchen: three walls forming a U with opening
      const depth = Math.min(finalWidth, finalHeight) * 0.35; // 35% depth for U-shape
      const opening = Math.max(finalWidth * 0.4, 150); // 40% opening or minimum 150cm
      
      return [
        // Bottom wall (full width)
        { id: `wall-${Date.now()}-1`, points: [minX, minY, minX + finalWidth, minY], thickness, height: 250 },
        // Right wall (full height)
        { id: `wall-${Date.now()}-2`, points: [minX + finalWidth, minY, minX + finalWidth, minY + finalHeight], thickness, height: 250 },
        // Top wall (right to left, partial - leaving opening)
        { id: `wall-${Date.now()}-3`, points: [minX + finalWidth, minY + finalHeight, minX + (finalWidth - opening) / 2 + opening, minY + finalHeight], thickness, height: 250 },
        { id: `wall-${Date.now()}-4`, points: [minX + (finalWidth - opening) / 2, minY + finalHeight, minX, minY + finalHeight], thickness, height: 250 },
        // Left wall (top to bottom, partial)
        { id: `wall-${Date.now()}-5`, points: [minX, minY + finalHeight, minX, minY + depth], thickness, height: 250 },
        { id: `wall-${Date.now()}-6`, points: [minX, minY + depth, minX, minY], thickness, height: 250 },
      ];
    }
  }, [wallThickness]);

  // Room shapes
  const createRoomShape = useCallback((type: 'room-rect' | 'room-l', start: { x: number; y: number }, end: { x: number; y: number }, thickness: number): Wall[] => {
    const width = Math.abs(end.x - start.x);
    const height = Math.abs(end.y - start.y);
    const minX = Math.min(start.x, end.x);
    const minY = Math.min(start.y, end.y);
    
    if (type === 'room-rect') {
      return [
        { id: `wall-${Date.now()}-1`, points: [minX, minY, minX + width, minY], thickness: Math.min(wallThickness, 4), height: 250 },
        { id: `wall-${Date.now()}-2`, points: [minX + width, minY, minX + width, minY + height], thickness: Math.min(wallThickness, 4), height: 250 },
        { id: `wall-${Date.now()}-3`, points: [minX + width, minY + height, minX, minY + height], thickness: Math.min(wallThickness, 4), height: 250 },
        { id: `wall-${Date.now()}-4`, points: [minX, minY + height, minX, minY], thickness: Math.min(wallThickness, 4), height: 250 },
      ];
    } else {
      // L-shape room
      const splitX = minX + width * 0.6;
      const splitY = minY + height * 0.6;
      return [
        { id: `wall-${Date.now()}-1`, points: [minX, minY, splitX, minY], thickness: Math.min(wallThickness, 4), height: 250 },
        { id: `wall-${Date.now()}-2`, points: [splitX, minY, splitX, splitY], thickness: Math.min(wallThickness, 4), height: 250 },
        { id: `wall-${Date.now()}-3`, points: [splitX, splitY, minX + width, splitY], thickness: Math.min(wallThickness, 4), height: 250 },
        { id: `wall-${Date.now()}-4`, points: [minX + width, splitY, minX + width, minY + height], thickness: Math.min(wallThickness, 4), height: 250 },
        { id: `wall-${Date.now()}-5`, points: [minX + width, minY + height, minX, minY + height], thickness: Math.min(wallThickness, 4), height: 250 },
        { id: `wall-${Date.now()}-6`, points: [minX, minY + height, minX, splitY], thickness: Math.min(wallThickness, 4), height: 250 },
        { id: `wall-${Date.now()}-7`, points: [minX, splitY, minX, minY], thickness: Math.min(wallThickness, 4), height: 250 },
      ];
    }
  }, []);

  const handleShapeMouseDown = useCallback((e: any) => {
    const stage = e.target.getStage();
    const point = stage.getPointerPosition();
    const x = (point.x - position.x) / scale;
    const y = (point.y - position.y) / scale;
    
    if (!isDrawing) {
      setIsDrawing(true);
      setStartPoint({ x, y });
    } else {
      if (startPoint) {
        let newWalls: Wall[] = [];
        if (selectedTool === 'kitchen-l' || selectedTool === 'kitchen-u') {
          newWalls = createKitchenShape(selectedTool, startPoint, { x, y });
        } else if (selectedTool === 'room-rect' || selectedTool === 'room-l') {
          newWalls = createRoomShape(selectedTool, startPoint, { x, y }, wallThickness);
        }
        
        if (newWalls.length > 0) {
          const updatedWalls = [...walls, ...newWalls];
          setWalls(updatedWalls);
          onWallsChange(updatedWalls);
        }
      }
      setIsDrawing(false);
      setStartPoint(null);
    }
  }, [isDrawing, startPoint, selectedTool, walls, onWallsChange, position, scale, createKitchenShape, createRoomShape]);

  const handleShapeMouseMove = useCallback((e: any) => {
    if (isDrawing && startPoint && (selectedTool.startsWith('kitchen') || selectedTool.startsWith('room'))) {
      const stage = e.target.getStage();
      const point = stage.getPointerPosition();
      const x = (point.x - position.x) / scale;
      const y = (point.y - position.y) / scale;
      setCurrentPoints([startPoint.x, startPoint.y, x, y]);
    }
  }, [isDrawing, startPoint, selectedTool, position, scale]);

  // Pointer tool - selection and panning
  const handlePointerMouseDown = useCallback((e: any) => {
    const stage = e.target.getStage();
    const clickedOnEmpty = e.target === stage;
    
    if (clickedOnEmpty) {
      // Start panning
      setIsPanning(true);
      setPanStart({ x: e.evt.clientX - position.x, y: e.evt.clientY - position.y });
      setSelectedWall(null);
    } else if (e.target.name() === 'wall-line') {
      // Select wall
      setSelectedWall(e.target.id());
    }
  }, [position]);

  const handlePointerMouseMove = useCallback((e: any) => {
    if (isPanning && selectedTool === 'pointer') {
      setPosition({
        x: e.evt.clientX - panStart.x,
        y: e.evt.clientY - panStart.y,
      });
    }
  }, [isPanning, selectedTool, panStart]);

  const handlePointerMouseUp = useCallback(() => {
    setIsPanning(false);
  }, []);

  // Door and Window placement
  const handleDoorWindowMouseDown = useCallback((e: any) => {
    const stage = e.target.getStage();
    const point = stage.getPointerPosition();
    const x = (point.x - position.x) / scale;
    const y = (point.y - position.y) / scale;
    
    // Find nearest wall to place door/window on
    let nearestWall: Wall | null = null;
    let minDistance = Infinity;
    let placementPoint = { x, y };
    
    walls.forEach(wall => {
      if (wall.points.length >= 4) {
        const [x1, y1, x2, y2] = wall.points;
        const wallLength = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
        if (wallLength === 0) return;
        
        // Project point onto wall line
        const t = Math.max(0, Math.min(1, ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / (wallLength ** 2)));
        const projX = x1 + t * (x2 - x1);
        const projY = y1 + t * (y2 - y1);
        const distance = Math.sqrt((x - projX) ** 2 + (y - projY) ** 2);
        
        if (distance < minDistance && distance < 30) { // Within 30px of wall
          minDistance = distance;
          nearestWall = wall;
          placementPoint = { x: projX, y: projY };
        }
      }
    });
    
    if (nearestWall) {
      // Create door or window opening in wall
      const openingWidth = selectedTool === 'door' ? 80 : 100; // Door: 80cm, Window: 100cm
      const opening: Wall = {
        id: `${selectedTool}-${Date.now()}`,
        points: [
          placementPoint.x - openingWidth / 2, placementPoint.y,
          placementPoint.x + openingWidth / 2, placementPoint.y
        ],
        thickness: selectedTool === 'door' ? -1 : -2, // Negative thickness indicates opening (door=-1, window=-2)
        height: selectedTool === 'door' ? 200 : 120, // Door height: 200cm, Window height: 120cm
      };
      
      const updatedWalls = [...walls, opening];
      setWalls(updatedWalls);
      onWallsChange(updatedWalls);
    }
  }, [selectedTool, walls, onWallsChange, position, scale]);

  const handleMouseDown = useCallback((e: any) => {
    if (selectedTool === 'pointer') {
      handlePointerMouseDown(e);
    } else if (selectedTool === 'pencil') {
      handlePencilMouseDown(e);
    } else if (selectedTool === 'rectangle') {
      handleRectangleMouseDown(e);
    } else if (selectedTool.startsWith('kitchen') || selectedTool.startsWith('room')) {
      handleShapeMouseDown(e);
    } else if (selectedTool === 'door' || selectedTool === 'window') {
      handleDoorWindowMouseDown(e);
    }
  }, [selectedTool, handlePointerMouseDown, handlePencilMouseDown, handleRectangleMouseDown, handleShapeMouseDown, handleDoorWindowMouseDown]);

  const handleMouseMove = useCallback((e: any) => {
    if (selectedTool === 'pointer') {
      handlePointerMouseMove(e);
    } else if (selectedTool === 'pencil') {
      handlePencilMouseMove(e);
    } else if (selectedTool === 'rectangle') {
      handleRectangleMouseMove(e);
    } else if (selectedTool.startsWith('kitchen') || selectedTool.startsWith('room')) {
      handleShapeMouseMove(e);
    }
  }, [selectedTool, handlePointerMouseMove, handlePencilMouseMove, handleRectangleMouseMove, handleShapeMouseMove]);

  const handleMouseUp = useCallback(() => {
    if (selectedTool === 'pointer') {
      handlePointerMouseUp();
    }
  }, [selectedTool, handlePointerMouseUp]);

  const handleDoubleClick = useCallback(() => {
    if (isDrawing) {
      setIsDrawing(false);
      setCurrentPoints([]);
      setStartPoint(null);
    }
  }, [isDrawing]);

  const clearAll = useCallback(() => {
    setWalls([]);
    onWallsChange([]);
  }, [onWallsChange]);

  const handleFitToScreen = useCallback(() => {
    if (walls.length === 0) {
      setScale(1);
      setPosition({ x: 0, y: 0 });
      return;
    }
    
    // Calculate bounding box
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    walls.forEach(wall => {
      for (let i = 0; i < wall.points.length; i += 2) {
        minX = Math.min(minX, wall.points[i]);
        minY = Math.min(minY, wall.points[i + 1]);
        maxX = Math.max(maxX, wall.points[i]);
        maxY = Math.max(maxY, wall.points[i + 1]);
      }
    });
    
    const padding = 50;
    const contentWidth = maxX - minX + padding * 2;
    const contentHeight = maxY - minY + padding * 2;
    const scaleX = canvasSize.width / contentWidth;
    const scaleY = canvasSize.height / contentHeight;
    const newScale = Math.min(scaleX, scaleY, 2) * 0.9;
    
    setScale(newScale);
    setPosition({
      x: (canvasSize.width - (minX + maxX) / 2 * newScale) / 2,
      y: (canvasSize.height - (minY + maxY) / 2 * newScale) / 2,
    });
  }, [walls, canvasSize]);

  const handleZoomIn = useCallback(() => {
    setScale(prev => Math.min(prev * 1.2, 5));
  }, []);

  const handleZoomOut = useCallback(() => {
    setScale(prev => Math.max(prev / 1.2, 0.1));
  }, []);

  // Grid lines
  const gridSize = 50;
  const gridLines = [];
  if (showGrid) {
    for (let i = 0; i < canvasSize.width / scale + 100; i += gridSize) {
      gridLines.push(
        <Line
          key={`v-${i}`}
          points={[i * scale, 0, i * scale, canvasSize.height]}
          stroke="#374151"
          strokeWidth={0.5 / scale}
          listening={false}
        />
      );
    }
    for (let i = 0; i < canvasSize.height / scale + 100; i += gridSize) {
      gridLines.push(
        <Line
          key={`h-${i}`}
          points={[0, i * scale, canvasSize.width, i * scale]}
          stroke="#374151"
          strokeWidth={0.5 / scale}
          listening={false}
        />
      );
    }
  }

  // Cursor style based on tool
  const getCursorStyle = () => {
    if (selectedTool === 'pencil') {
      return 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'24\' height=\'24\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%2360A5FA\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M12 19l7-7 3 3-7 7-3-3z\'/%3E%3Cpath d=\'M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z\'/%3E%3Cpath d=\'M2 2l7.586 7.586\'/%3E%3Ccircle cx=\'11\' cy=\'11\' r=\'2\'/%3E%3C/svg%3E") 0 24, crosshair';
    } else if (selectedTool === 'door') {
      return 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'24\' height=\'24\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%238B4513\' stroke-width=\'2\'%3E%3Cpath d=\'M3 21h18M3 7h18v14H3z\'/%3E%3C/svg%3E") 12 12, crosshair';
    } else if (selectedTool === 'window') {
      return 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'24\' height=\'24\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%234A90E2\' stroke-width=\'2\'%3E%3Crect x=\'2\' y=\'4\' width=\'20\' height=\'16\'/%3E%3Cpath d=\'M12 4v16M2 12h20\'/%3E%3C/svg%3E") 12 12, crosshair';
    }
    return 'crosshair';
  };

  return (
    <div ref={containerRef} className="relative w-full h-full bg-slate-950 flex flex-col">
      {/* Tools Bar */}
      <SketchTools
        selectedTool={selectedTool}
        onToolSelect={setSelectedTool}
        onFitToScreen={handleFitToScreen}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        wallThickness={wallThickness}
        onWallThicknessChange={setWallThickness}
      />

      {/* Canvas Area */}
      <div className="flex-1 relative overflow-hidden">
        {/* Side Controls */}
        <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
          <button
            onClick={() => setShowGrid(!showGrid)}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              showGrid
                ? 'bg-cyan-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Grid className="w-4 h-4 inline mr-2" />
            Grid
          </button>
          <button
            onClick={clearAll}
            className="px-3 py-2 rounded-lg text-sm font-medium bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors"
          >
            <Trash2 className="w-4 h-4 inline mr-2" />
            Clear
          </button>
          <button
            onClick={onConvertTo3D}
            disabled={walls.length === 0}
            className="px-3 py-2 rounded-lg text-sm font-medium bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Convert to 3D
          </button>
        </div>

        <Stage
          ref={stageRef}
          width={canvasSize.width}
          height={canvasSize.height}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onDblClick={handleDoubleClick}
          style={{ cursor: selectedTool === 'pointer' ? (isPanning ? 'grabbing' : 'grab') : getCursorStyle() }}
          scaleX={scale}
          scaleY={scale}
          x={position.x}
          y={position.y}
        >
          <Layer>
            {/* Grid */}
            {gridLines}
            
            {/* Existing walls - Sketch style */}
            {walls.map((wall) => {
              // Skip openings (doors/windows) - they're rendered separately
              if (wall.thickness < 0) return null;
              
              // Use thinner stroke for sketch look (max 4px)
              const sketchStrokeWidth = Math.min(wall.thickness, 4);
              
              return (
                <Line
                  key={wall.id}
                  id={wall.id}
                  name="wall-line"
                  points={wall.points}
                  stroke={selectedWall === wall.id ? "#059669" : "#1E293B"}
                  strokeWidth={sketchStrokeWidth}
                  lineCap="round"
                  lineJoin="round"
                  tension={0.05} // Slight curve for organic hand-drawn look
                  shadowBlur={selectedWall === wall.id ? 3 : 0}
                  shadowColor={selectedWall === wall.id ? "#34D399" : undefined}
                  shadowOpacity={0.5}
                  opacity={0.85} // Slightly transparent for sketch feel
                  draggable={selectedTool === 'pointer' && selectedWall === wall.id}
                  onClick={(e) => {
                    if (selectedTool === 'pointer') {
                      setSelectedWall(wall.id);
                      e.cancelBubble = true;
                    }
                  }}
                  onDragEnd={(e) => {
                    const node = e.target;
                    const dx = node.x();
                    const dy = node.y();
                    const updatedWalls = walls.map(w => {
                      if (w.id === wall.id) {
                        const newPoints = w.points.map((p, i) => 
                          i % 2 === 0 ? p + dx : p + dy
                        );
                        return { ...w, points: newPoints };
                      }
                      return w;
                    });
                    setWalls(updatedWalls);
                    onWallsChange(updatedWalls);
                    node.position({ x: 0, y: 0 });
                  }}
                />
              );
            })}
            
            {/* Doors and Windows - Realistic appearance */}
            {walls.map((wall) => {
              if (wall.thickness >= 0) return null; // Only render openings
              
              const isDoor = wall.thickness === -1;
              const [x1, y1, x2, y2] = wall.points;
              const width = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
              const angle = Math.atan2(y2 - y1, x2 - x1);
              const centerX = (x1 + x2) / 2;
              const centerY = (y1 + y2) / 2;
              
              return (
                <Group key={wall.id} rotation={angle * 180 / Math.PI} x={centerX} y={centerY}>
                  {isDoor ? (
                    // Door - realistic appearance with swing arc
                    <>
                      <Rect
                        x={-width / 2}
                        y={-wall.height / 2}
                        width={width}
                        height={wall.height}
                        stroke="#8B4513"
                        strokeWidth={2}
                        fill="rgba(139, 69, 19, 0.1)"
                        dash={[4, 2]}
                      />
                      {/* Door swing arc */}
                      <Line
                        points={[0, -wall.height / 2, width / 2, -wall.height / 2, width / 2, -wall.height / 2 - width / 2]}
                        stroke="#8B4513"
                        strokeWidth={1.5}
                        dash={[3, 3]}
                        lineCap="round"
                      />
                    </>
                  ) : (
                    // Window - realistic appearance
                    <>
                      <Rect
                        x={-width / 2}
                        y={-wall.height / 2}
                        width={width}
                        height={wall.height}
                        stroke="#4A90E2"
                        strokeWidth={2}
                        fill="rgba(74, 144, 226, 0.15)"
                        dash={[4, 2]}
                      />
                      {/* Window cross */}
                      <Line
                        points={[0, -wall.height / 2, 0, wall.height / 2]}
                        stroke="#4A90E2"
                        strokeWidth={1.5}
                        dash={[2, 2]}
                      />
                      <Line
                        points={[-width / 2, 0, width / 2, 0]}
                        stroke="#4A90E2"
                        strokeWidth={1.5}
                        dash={[2, 2]}
                      />
                    </>
                  )}
                </Group>
              );
            })}
            
            {/* Preview - Rectangle - Sketch style */}
            {isDrawing && selectedTool === 'rectangle' && currentPoints.length === 4 && (
              <Group>
                <Rect
                  x={Math.min(currentPoints[0], currentPoints[2])}
                  y={Math.min(currentPoints[1], currentPoints[3])}
                  width={Math.abs(currentPoints[2] - currentPoints[0])}
                  height={Math.abs(currentPoints[3] - currentPoints[1])}
                  stroke="#059669"
                  strokeWidth={Math.min(wallThickness, 4)}
                  dash={[8, 4]}
                  fill="rgba(5, 150, 105, 0.08)"
                  opacity={0.8}
                />
              </Group>
            )}
            
            {/* Preview - Pencil Line - Sketch style */}
            {isDrawing && selectedTool === 'pencil' && currentPoints.length === 4 && (
              <Line
                points={currentPoints}
                stroke="#059669"
                strokeWidth={Math.min(wallThickness, 4)}
                lineCap="round"
                lineJoin="round"
                tension={0.1}
                dash={[8, 4]}
                opacity={0.7}
              />
            )}
            
            {/* Preview - Shapes - Smooth L and U shapes */}
            {isDrawing && (selectedTool.startsWith('kitchen') || selectedTool.startsWith('room')) && currentPoints.length === 4 && startPoint && (() => {
              const minX = Math.min(currentPoints[0], currentPoints[2]);
              const minY = Math.min(currentPoints[1], currentPoints[3]);
              const width = Math.abs(currentPoints[2] - currentPoints[0]);
              const height = Math.abs(currentPoints[3] - currentPoints[1]);
              const finalWidth = Math.max(width, 200);
              const finalHeight = Math.max(height, 200);
              const strokeWidth = Math.min(wallThickness, 4);
              
              if (selectedTool === 'kitchen-l') {
                const legLength = Math.min(finalWidth, finalHeight) * 0.5;
                return (
                  <Group>
                    <Line points={[minX, minY, minX + finalWidth, minY]} stroke="#059669" strokeWidth={strokeWidth} dash={[8, 4]} opacity={0.8} lineCap="round" lineJoin="round" />
                    <Line points={[minX + finalWidth, minY, minX + finalWidth, minY + legLength]} stroke="#059669" strokeWidth={strokeWidth} dash={[8, 4]} opacity={0.8} lineCap="round" lineJoin="round" />
                    <Line points={[minX + finalWidth, minY + legLength, minX + legLength, minY + legLength]} stroke="#059669" strokeWidth={strokeWidth} dash={[8, 4]} opacity={0.8} lineCap="round" lineJoin="round" />
                    <Line points={[minX + legLength, minY + legLength, minX + legLength, minY + finalHeight]} stroke="#059669" strokeWidth={strokeWidth} dash={[8, 4]} opacity={0.8} lineCap="round" lineJoin="round" />
                    <Line points={[minX + legLength, minY + finalHeight, minX, minY + finalHeight]} stroke="#059669" strokeWidth={strokeWidth} dash={[8, 4]} opacity={0.8} lineCap="round" lineJoin="round" />
                    <Line points={[minX, minY + finalHeight, minX, minY]} stroke="#059669" strokeWidth={strokeWidth} dash={[8, 4]} opacity={0.8} lineCap="round" lineJoin="round" />
                  </Group>
                );
              } else if (selectedTool === 'kitchen-u') {
                const depth = Math.min(finalWidth, finalHeight) * 0.35;
                const opening = Math.max(finalWidth * 0.4, 150);
                return (
                  <Group>
                    <Line points={[minX, minY, minX + finalWidth, minY]} stroke="#059669" strokeWidth={strokeWidth} dash={[8, 4]} opacity={0.8} lineCap="round" lineJoin="round" />
                    <Line points={[minX + finalWidth, minY, minX + finalWidth, minY + finalHeight]} stroke="#059669" strokeWidth={strokeWidth} dash={[8, 4]} opacity={0.8} lineCap="round" lineJoin="round" />
                    <Line points={[minX + finalWidth, minY + finalHeight, minX + (finalWidth - opening) / 2 + opening, minY + finalHeight]} stroke="#059669" strokeWidth={strokeWidth} dash={[8, 4]} opacity={0.8} lineCap="round" lineJoin="round" />
                    <Line points={[minX + (finalWidth - opening) / 2, minY + finalHeight, minX, minY + finalHeight]} stroke="#059669" strokeWidth={strokeWidth} dash={[8, 4]} opacity={0.8} lineCap="round" lineJoin="round" />
                    <Line points={[minX, minY + finalHeight, minX, minY + depth]} stroke="#059669" strokeWidth={strokeWidth} dash={[8, 4]} opacity={0.8} lineCap="round" lineJoin="round" />
                    <Line points={[minX, minY + depth, minX, minY]} stroke="#059669" strokeWidth={strokeWidth} dash={[8, 4]} opacity={0.8} lineCap="round" lineJoin="round" />
                  </Group>
                );
              } else if (selectedTool === 'room-rect') {
                return (
                  <Rect
                    x={minX}
                    y={minY}
                    width={finalWidth}
                    height={finalHeight}
                    stroke="#059669"
                    strokeWidth={strokeWidth}
                    dash={[8, 4]}
                    fill="rgba(5, 150, 105, 0.08)"
                    opacity={0.8}
                  />
                );
              }
              return null;
            })()}
          </Layer>
        </Stage>
      </div>
    </div>
  );
};

