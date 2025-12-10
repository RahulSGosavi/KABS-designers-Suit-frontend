// src/components/Planner5D/types.ts
// Type definitions for 5D Planner + Cyncly hybrid tool

export type RoomType = 'kitchen' | 'bedroom' | 'bathroom' | 'living' | 'hall' | 'dining' | 'office';

export interface Project {
  id: string;
  name: string;
  type: 'residential' | 'commercial';
  rooms: Room[];
  timeline: Timeline;
  budget: Budget;
  progress: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Room {
  id: string;
  type: RoomType;
  name: string;
  dimensions: { width: number; depth: number; height: number }; // in meters
  items: FurnitureItem[];
  materials: Material[];
  cost: number;
  schedule: Phase[];
  floorPlan?: FloorPlan | null;
}

export interface FloorPlan {
  walls: Wall[];
  doors: Door[];
  windows: Window[];
}

export interface Wall {
  id: string;
  points: [number, number, number, number]; // x1, y1, x2, y2
  thickness: number;
  height: number;
  material: Material;
}

export interface Door {
  id: string;
  wallId: string;
  position: number; // distance along wall
  width: number;
  height: number;
  swing: 'left' | 'right';
  type: string;
}

export interface Window {
  id: string;
  wallId: string;
  position: number;
  width: number;
  height: number;
  type: string;
}

export interface FurnitureItem {
  id: string;
  catalogId: string;
  name: string;
  category: 'kitchen' | 'bathroom' | 'living' | 'bedroom' | 'dining' | 'appliances' | 'storage';
  position: [number, number, number]; // x, y, z in cm
  rotation: number;
  dimensions: { width: number; height: number; depth: number }; // in cm
  material: Material;
  cost: number;
  installationTime: number; // hours
  phaseId: string;
  manufacturer?: string;
  sku?: string;
  imageUrl?: string;
}

export interface Material {
  id: string;
  name: string;
  type: 'wall' | 'floor' | 'ceiling' | 'furniture' | 'countertop';
  texture: string;
  color: string;
  roughness: number;
  metalness: number;
  costPerUnit: number;
  unit: 'sqm' | 'sqft' | 'piece' | 'linear-meter';
  manufacturer?: string;
  imageUrl?: string;
}

export interface Timeline {
  phases: Phase[];
  startDate: Date;
  endDate: Date;
  duration: number; // days
}

export interface Phase {
  id: string;
  name: string;
  description: string;
  startDate: Date;
  endDate: Date;
  items: string[]; // furniture/item IDs
  cost: number;
  status: 'planned' | 'in-progress' | 'completed' | 'on-hold';
  dependencies: string[]; // phase IDs that must complete first
}

export interface Budget {
  total: number;
  materials: number;
  labor: number;
  furniture: number;
  appliances: number;
  contingency: number;
  breakdown: CostItem[];
}

export interface CostItem {
  id: string;
  category: string;
  item: string;
  quantity: number;
  unitPrice: number;
  total: number;
  phaseId?: string;
}

export interface CatalogItem {
  id: string;
  name: string;
  category: string;
  manufacturer: string;
  sku: string;
  dimensions: { width: number; height: number; depth: number };
  price: number;
  imageUrl: string;
  thumbnailUrl: string;
  materials: string[]; // material IDs
  installationTime: number;
  description: string;
  tags: string[];
}

export type ViewMode = '2d' | '3d' | '5d' | 'render';
export type ToolMode = 'select' | 'wall' | 'door' | 'window' | 'furniture' | 'material';

