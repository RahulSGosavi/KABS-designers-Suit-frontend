// src/components/Planner5D/RoomTypeSelector.tsx
// Room type selector for creating new rooms
import React from 'react';
import { ChefHat, Bed, Home, Bath, Utensils, Sofa } from 'lucide-react';
import type { RoomType } from './types';

interface RoomTypeSelectorProps {
  onSelect: (roomType: RoomType) => void;
  onCancel: () => void;
}

const ROOM_TYPES: { type: RoomType; name: string; icon: any; color: string; dimensions: { width: number; depth: number; height: number } }[] = [
  { type: 'kitchen', name: 'Kitchen', icon: ChefHat, color: '#F59E0B', dimensions: { width: 5.0, depth: 4.0, height: 2.7 } },
  { type: 'bedroom', name: 'Bedroom', icon: Bed, color: '#8B5CF6', dimensions: { width: 4.5, depth: 4.0, height: 2.7 } },
  { type: 'bathroom', name: 'Bathroom', icon: Bath, color: '#3B82F6', dimensions: { width: 3.0, depth: 2.5, height: 2.7 } },
  { type: 'living', name: 'Living Room', icon: Sofa, color: '#10B981', dimensions: { width: 5.5, depth: 4.5, height: 2.7 } },
  { type: 'hall', name: 'Hall', icon: Home, color: '#EC4899', dimensions: { width: 6.0, depth: 5.0, height: 2.7 } },
  { type: 'dining', name: 'Dining Room', icon: Utensils, color: '#6366F1', dimensions: { width: 4.5, depth: 3.5, height: 2.7 } },
];

export const RoomTypeSelector: React.FC<RoomTypeSelectorProps> = ({ onSelect, onCancel }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl p-6 max-w-4xl w-full mx-4">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Select Room Type</h2>
          <p className="text-gray-600">Choose the type of room you want to create</p>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
          {ROOM_TYPES.map((room) => {
            const Icon = room.icon;
            return (
              <button
                key={room.type}
                onClick={() => onSelect(room.type)}
                className="p-6 rounded-lg border-2 border-gray-200 hover:border-blue-500 hover:shadow-lg transition-all text-left group"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div 
                    className="p-3 rounded-lg"
                    style={{ backgroundColor: `${room.color}15` }}
                  >
                    <Icon 
                      className="w-6 h-6" 
                      style={{ color: room.color }}
                    />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{room.name}</h3>
                    <p className="text-xs text-gray-500">
                      {room.dimensions.width}m × {room.dimensions.depth}m
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
        
        <div className="flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export const ROOM_TYPE_DATA = ROOM_TYPES.reduce((acc, room) => {
  acc[room.type] = room;
  return acc;
}, {} as Record<RoomType, typeof ROOM_TYPES[0]>);

