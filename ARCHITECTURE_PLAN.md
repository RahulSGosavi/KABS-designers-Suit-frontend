# 5D Planner + Cyncly Hybrid Tool - Architecture Plan

## Overview
A professional interior design and planning tool combining:
- **5D Planner**: 3D visualization + Time scheduling + Cost estimation
- **Cyncly**: Photorealistic rendering + Professional catalog + Material library

## Core Features

### 1. 5D Planning Features
- **3D Visualization**: Real-time 3D room/interior view
- **Time Scheduling**: Project timeline, phases, milestones
- **Cost Estimation**: Material costs, labor costs, total budget tracking
- **Bill of Materials (BOM)**: Automatic generation from design
- **Progress Tracking**: Visual progress indicators

### 2. Cyncly Features
- **Photorealistic Rendering**: PBR materials, HDRI lighting, realistic shadows
- **Professional Catalog**: Extensive furniture/appliance library
- **Material Library**: Real-world materials with textures, colors, finishes
- **Room Templates**: Pre-designed room layouts
- **Real-time Preview**: Instant visual feedback

### 3. Unified Interface
- **Project Dashboard**: Overview of all projects
- **Design Workspace**: Main design area with tools
- **Catalog Panel**: Furniture, materials, appliances
- **Properties Panel**: Item properties, costs, scheduling
- **Timeline View**: Gantt chart for project phases
- **Cost Breakdown**: Detailed cost analysis
- **Render View**: High-quality photorealistic output

## Component Structure

```
src/components/
├── Planner5D/                    # New 5D Planner components
│   ├── ProjectDashboard.tsx      # Main dashboard
│   ├── DesignWorkspace.tsx       # Main design area
│   ├── TimelineView.tsx          # Gantt chart, scheduling
│   ├── CostEstimator.tsx        # Cost calculation & tracking
│   ├── BOMGenerator.tsx         # Bill of Materials
│   └── ProgressTracker.tsx      # Visual progress indicators
│
├── CynclyRenderer/               # Cyncly-style rendering
│   ├── PhotorealisticScene.tsx   # PBR rendering engine
│   ├── MaterialLibrary.tsx       # Material selector
│   ├── FurnitureCatalog.tsx      # Professional catalog
│   ├── RoomTemplates.tsx         # Pre-designed layouts
│   └── RenderEngine.tsx          # High-quality rendering
│
├── UnifiedInterface/              # Combined interface
│   ├── MainWorkspace.tsx         # Unified workspace
│   ├── Toolbar.tsx               # Combined tools
│   ├── PropertiesPanel.tsx       # Item properties + cost + schedule
│   └── ViewSwitcher.tsx          # Switch between views
│
└── Shared/                       # Shared utilities
    ├── types.ts                  # TypeScript types
    ├── constants.ts              # Constants
    └── utils.ts                  # Utility functions
```

## Data Structure

```typescript
interface Project {
  id: string;
  name: string;
  type: 'residential' | 'commercial';
  rooms: Room[];
  timeline: Timeline;
  budget: Budget;
  progress: number;
}

interface Room {
  id: string;
  type: 'kitchen' | 'bedroom' | 'bathroom' | 'living' | 'hall';
  dimensions: { width: number; depth: number; height: number };
  items: FurnitureItem[];
  materials: Material[];
  cost: number;
  schedule: Phase[];
}

interface FurnitureItem {
  id: string;
  catalogId: string;
  name: string;
  category: string;
  position: [number, number, number];
  rotation: number;
  material: Material;
  cost: number;
  installationTime: number; // hours
  phase: string; // phase ID
}

interface Material {
  id: string;
  name: string;
  type: 'wall' | 'floor' | 'ceiling' | 'furniture';
  texture: string;
  color: string;
  costPerUnit: number;
  unit: 'sqm' | 'sqft' | 'piece';
}

interface Timeline {
  phases: Phase[];
  startDate: Date;
  endDate: Date;
  duration: number; // days
}

interface Phase {
  id: string;
  name: string;
  description: string;
  startDate: Date;
  endDate: Date;
  items: string[]; // furniture/item IDs
  cost: number;
  status: 'planned' | 'in-progress' | 'completed';
}

interface Budget {
  total: number;
  materials: number;
  labor: number;
  furniture: number;
  contingency: number;
  breakdown: CostItem[];
}

interface CostItem {
  category: string;
  item: string;
  quantity: number;
  unitPrice: number;
  total: number;
}
```

## Key Features Implementation

### 1. Photorealistic Rendering (Cyncly-style)
- PBR materials (MeshPhysicalMaterial)
- HDRI environment maps
- Realistic lighting (multiple light sources)
- Soft shadows (PCFSoftShadowMap)
- Post-processing effects
- High-quality textures

### 2. 5D Planning
- **3D**: Real-time 3D visualization
- **4D (Time)**: Timeline/Gantt chart integration
- **5D (Cost)**: Real-time cost calculation

### 3. Professional Catalog
- Furniture with dimensions, materials, costs
- Appliances with specifications
- Materials with real-world properties
- Search and filter capabilities

### 4. Cost Estimation
- Automatic cost calculation from items
- Material cost per unit area
- Labor cost estimation
- Budget tracking and alerts

### 5. Timeline/Scheduling
- Drag-and-drop Gantt chart
- Phase-based project planning
- Dependencies between tasks
- Progress visualization

## Implementation Phases

### Phase 1: Core Structure
1. Create new component folders
2. Set up data types and interfaces
3. Create main workspace component
4. Remove old interior designer code

### Phase 2: 5D Features
1. Implement 3D visualization
2. Add timeline/scheduling
3. Add cost estimation
4. Create BOM generator

### Phase 3: Cyncly Features
1. Implement photorealistic rendering
2. Create material library
3. Build professional catalog
4. Add room templates

### Phase 4: Integration
1. Combine interfaces
2. Link cost to timeline
3. Connect catalog to cost estimation
4. Add progress tracking

### Phase 5: Polish
1. UI/UX improvements
2. Performance optimization
3. Export functionality
4. Documentation

## Technology Stack
- React + TypeScript
- Three.js + React Three Fiber
- @react-three/drei (3D utilities)
- Recharts (for charts/timeline)
- Tailwind CSS (styling)

