// src/components/InteriorDesigner/RoomSelector.tsx
import React from 'react';
import { ChefHat, Bed, Home, Bath } from 'lucide-react';

export type RoomType = 'kitchen' | 'bedroom' | 'hall' | 'bathroom' | 'living';

interface RoomSelectorProps {
  selectedRoom: RoomType | null;
  onRoomSelect: (room: RoomType) => void;
}

const ROOMS = [
  { id: 'kitchen' as RoomType, name: 'Kitchen', icon: <ChefHat className="w-6 h-6" />, color: '#F59E0B' },
  { id: 'bedroom' as RoomType, name: 'Bedroom', icon: <Bed className="w-6 h-6" />, color: '#8B5CF6' },
  { id: 'hall' as RoomType, name: 'Hall', icon: <Home className="w-6 h-6" />, color: '#10B981' },
  { id: 'bathroom' as RoomType, name: 'Bathroom', icon: <Bath className="w-6 h-6" />, color: '#3B82F6' },
  { id: 'living' as RoomType, name: 'Living', icon: <Home className="w-6 h-6" />, color: '#22c55e' },
];

export const RoomSelector: React.FC<RoomSelectorProps> = ({ selectedRoom, onRoomSelect }) => {
  return (
    <div className="flex items-center gap-4">
      <h3 className="text-sm font-medium text-gray-700 whitespace-nowrap">Room Type:</h3>
      <div className="flex items-center gap-2">
          {ROOMS.map((room) => (
            <button
              key={room.id}
              onClick={() => onRoomSelect(room.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 transition-all ${
                selectedRoom === room.id
                  ? `border-${room.color.replace('#', '')} bg-${room.color.replace('#', '')}10`
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
              style={{
                borderColor: selectedRoom === room.id ? room.color : undefined,
                backgroundColor: selectedRoom === room.id ? `${room.color}15` : undefined,
              }}
            >
              <span style={{ color: selectedRoom === room.id ? room.color : '#6B7280' }}>
                {room.icon}
              </span>
              <span
                className={`text-sm font-medium ${
                  selectedRoom === room.id ? 'text-gray-900' : 'text-gray-600'
                }`}
              >
                {room.name}
              </span>
            </button>
          ))}
      </div>
    </div>
  );
};

