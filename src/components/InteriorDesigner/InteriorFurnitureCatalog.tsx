// src/components/InteriorDesigner/InteriorFurnitureCatalog.tsx
import React, { useState } from 'react';
import { 
  ChefHat, Sofa, Bed, Refrigerator, UtensilsCrossed, Bath,
  Table, Armchair, Tv, Search, X
} from 'lucide-react';
import type { RoomType } from './RoomSelector';

export type InteriorFurnitureItem = {
  id: string;
  name: string;
  category: 'kitchen' | 'bathroom' | 'living' | 'bedroom' | 'dining' | 'appliances';
  icon: React.ReactNode;
  width: number; // in cm
  height: number; // in cm
  depth: number; // in cm
  defaultColor: string;
  roomTypes: RoomType[]; // Which rooms this item can be used in
};

const INTERIOR_FURNITURE_ITEMS: InteriorFurnitureItem[] = [
  // Kitchen
  { 
    id: 'cabinet-base-60', 
    name: 'Base Cabinet 60cm', 
    category: 'kitchen', 
    icon: <ChefHat className="w-6 h-6" />, 
    width: 60, height: 90, depth: 60, 
    defaultColor: '#8B7355',
    roomTypes: ['kitchen']
  },
  { 
    id: 'cabinet-base-80', 
    name: 'Base Cabinet 80cm', 
    category: 'kitchen', 
    icon: <ChefHat className="w-6 h-6" />, 
    width: 80, height: 90, depth: 60, 
    defaultColor: '#8B7355',
    roomTypes: ['kitchen']
  },
  { 
    id: 'cabinet-wall-60', 
    name: 'Wall Cabinet 60cm', 
    category: 'kitchen', 
    icon: <ChefHat className="w-6 h-6" />, 
    width: 60, height: 70, depth: 35, 
    defaultColor: '#A0826D',
    roomTypes: ['kitchen']
  },
  { 
    id: 'kitchen-platform', 
    name: 'Kitchen Platform', 
    category: 'kitchen', 
    icon: <ChefHat className="w-6 h-6" />, 
    width: 200, height: 90, depth: 60, 
    defaultColor: '#8B7355',
    roomTypes: ['kitchen']
  },
  { 
    id: 'sink-single', 
    name: 'Single Sink', 
    category: 'kitchen', 
    icon: <UtensilsCrossed className="w-6 h-6" />, 
    width: 60, height: 20, depth: 50, 
    defaultColor: '#C0C0C0',
    roomTypes: ['kitchen']
  },
  { 
    id: 'sink-double', 
    name: 'Double Sink', 
    category: 'kitchen', 
    icon: <UtensilsCrossed className="w-6 h-6" />, 
    width: 100, height: 20, depth: 50, 
    defaultColor: '#C0C0C0',
    roomTypes: ['kitchen']
  },
  { 
    id: 'fridge-standard', 
    name: 'Refrigerator', 
    category: 'appliances', 
    icon: <Refrigerator className="w-6 h-6" />, 
    width: 60, height: 180, depth: 65, 
    defaultColor: '#FFFFFF',
    roomTypes: ['kitchen']
  },
  { 
    id: 'oven-built-in', 
    name: 'Built-in Oven', 
    category: 'appliances', 
    icon: <ChefHat className="w-6 h-6" />, 
    width: 60, height: 60, depth: 55, 
    defaultColor: '#2C2C2C',
    roomTypes: ['kitchen']
  },
  { 
    id: 'stove-gas', 
    name: 'Gas Stove', 
    category: 'appliances', 
    icon: <ChefHat className="w-6 h-6" />, 
    width: 60, height: 10, depth: 60, 
    defaultColor: '#2C2C2C',
    roomTypes: ['kitchen']
  },
  { 
    id: 'dishwasher', 
    name: 'Dishwasher', 
    category: 'appliances', 
    icon: <UtensilsCrossed className="w-6 h-6" />, 
    width: 60, height: 85, depth: 60, 
    defaultColor: '#FFFFFF',
    roomTypes: ['kitchen']
  },
  
  // Bathroom
  { 
    id: 'toilet-standard', 
    name: 'Toilet', 
    category: 'bathroom', 
    icon: <Bath className="w-6 h-6" />, 
    width: 40, height: 40, depth: 70, 
    defaultColor: '#FFFFFF',
    roomTypes: ['bathroom']
  },
  { 
    id: 'sink-bathroom', 
    name: 'Bathroom Sink', 
    category: 'bathroom', 
    icon: <Bath className="w-6 h-6" />, 
    width: 50, height: 15, depth: 40, 
    defaultColor: '#FFFFFF',
    roomTypes: ['bathroom']
  },
  { 
    id: 'shower-cabin', 
    name: 'Shower Cabin', 
    category: 'bathroom', 
    icon: <Bath className="w-6 h-6" />, 
    width: 90, height: 200, depth: 90, 
    defaultColor: '#E0E0E0',
    roomTypes: ['bathroom']
  },
  { 
    id: 'bathtub-standard', 
    name: 'Bathtub', 
    category: 'bathroom', 
    icon: <Bath className="w-6 h-6" />, 
    width: 170, height: 60, depth: 70, 
    defaultColor: '#FFFFFF',
    roomTypes: ['bathroom']
  },
  
  // Living Room / Hall
  { 
    id: 'sofa-3seat', 
    name: '3-Seat Sofa', 
    category: 'living', 
    icon: <Sofa className="w-6 h-6" />, 
    width: 220, height: 90, depth: 95, 
    defaultColor: '#8B4513',
    roomTypes: ['hall', 'living']
  },
  { 
    id: 'sofa-2seat', 
    name: '2-Seat Sofa', 
    category: 'living', 
    icon: <Sofa className="w-6 h-6" />, 
    width: 160, height: 90, depth: 95, 
    defaultColor: '#8B4513',
    roomTypes: ['hall', 'living']
  },
  { 
    id: 'coffee-table', 
    name: 'Coffee Table', 
    category: 'living', 
    icon: <Table className="w-6 h-6" />, 
    width: 120, height: 40, depth: 60, 
    defaultColor: '#654321',
    roomTypes: ['hall', 'living']
  },
  { 
    id: 'tv-stand', 
    name: 'TV Stand', 
    category: 'living', 
    icon: <Tv className="w-6 h-6" />, 
    width: 180, height: 50, depth: 40, 
    defaultColor: '#2C2C2C',
    roomTypes: ['hall', 'living']
  },
  
  // Bedroom
  { 
    id: 'bed-single', 
    name: 'Single Bed', 
    category: 'bedroom', 
    icon: <Bed className="w-6 h-6" />, 
    width: 100, height: 50, depth: 200, 
    defaultColor: '#8B7355',
    roomTypes: ['bedroom']
  },
  { 
    id: 'bed-double', 
    name: 'Double Bed', 
    category: 'bedroom', 
    icon: <Bed className="w-6 h-6" />, 
    width: 160, height: 50, depth: 200, 
    defaultColor: '#8B7355',
    roomTypes: ['bedroom']
  },
  { 
    id: 'wardrobe', 
    name: 'Wardrobe', 
    category: 'bedroom', 
    icon: <Bed className="w-6 h-6" />, 
    width: 120, height: 220, depth: 60, 
    defaultColor: '#654321',
    roomTypes: ['bedroom']
  },
  { 
    id: 'nightstand', 
    name: 'Nightstand', 
    category: 'bedroom', 
    icon: <Table className="w-6 h-6" />, 
    width: 50, height: 50, depth: 40, 
    defaultColor: '#8B7355',
    roomTypes: ['bedroom']
  },
];

interface InteriorFurnitureCatalogProps {
  currentRoom: RoomType | null;
  onSelectItem: (item: InteriorFurnitureItem) => void;
  onClose?: () => void;
}

export const InteriorFurnitureCatalog: React.FC<InteriorFurnitureCatalogProps> = ({ 
  currentRoom, 
  onSelectItem, 
  onClose 
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = [
    { id: 'all', name: 'All', icon: <Search className="w-4 h-4" /> },
    { id: 'kitchen', name: 'Kitchen', icon: <ChefHat className="w-4 h-4" /> },
    { id: 'bathroom', name: 'Bathroom', icon: <Bath className="w-4 h-4" /> },
    { id: 'living', name: 'Living', icon: <Sofa className="w-4 h-4" /> },
    { id: 'bedroom', name: 'Bedroom', icon: <Bed className="w-4 h-4" /> },
    { id: 'appliances', name: 'Appliances', icon: <Refrigerator className="w-4 h-4" /> },
  ];

  // Filter items based on current room and search
  const filteredItems = INTERIOR_FURNITURE_ITEMS.filter(item => {
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRoom = !currentRoom || item.roomTypes.includes(currentRoom);
    return matchesCategory && matchesSearch && matchesRoom;
  });

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Furniture Catalog</h2>
          {onClose && (
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
        
        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search furniture..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Categories */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                selectedCategory === cat.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {cat.icon}
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Items Grid */}
      <div className="flex-1 overflow-y-auto p-4">
        {filteredItems.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p className="text-sm">No furniture found</p>
            {currentRoom && (
              <p className="text-xs mt-1">Try selecting a different category</p>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filteredItems.map(item => (
              <button
                key={item.id}
                onClick={() => onSelectItem(item)}
                className="group relative p-3 bg-gray-50 rounded-lg border border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all cursor-move"
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData('furniture-item', JSON.stringify(item));
                }}
              >
                <div className="flex flex-col items-center gap-2">
                  <div className="text-gray-600 group-hover:text-blue-600 transition-colors">
                    {item.icon}
                  </div>
                  <div className="text-xs font-medium text-gray-700 group-hover:text-blue-900 text-center">
                    {item.name}
                  </div>
                  <div className="text-xs text-gray-500">
                    {item.width}×{item.height}×{item.depth}cm
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

