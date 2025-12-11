// src/components/3DDesigner/types.ts
import React from 'react';

export interface FurnitureItem {
  id: string;
  name: string;
  category: 'kitchen' | 'bathroom' | 'living' | 'bedroom' | 'dining' | 'appliances';
  icon: React.ReactNode;
  width: number; // in cm
  height: number; // in cm
  depth: number; // in cm
  color: string;
  model?: string; // 3D model path (optional)
  price?: number;
}

export interface Wall {
  id: string;
  points: number[];
  thickness: number;
  height: number;
}

export interface Furniture3D {
  id: string;
  item: FurnitureItem;
  position: [number, number, number];
  rotation: number;
  color: string;
}
