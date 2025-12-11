// src/components/CynclyRenderer/FurnitureCatalog.tsx
// Professional furniture catalog (Cyncly-style)
import React, { useState } from 'react';
import { Search, ChefHat, Sofa, Bed, Bath, Refrigerator } from 'lucide-react';
import type { CatalogItem, RoomType } from '../Planner5D/types';

interface FurnitureCatalogProps {
  roomType?: RoomType;
  onSelectItem: (item: CatalogItem) => void;
}

const CATALOG_ITEMS: CatalogItem[] = [
  // Kitchen
  { id: 'cabinet-base-60', name: 'Base Cabinet 60cm', category: 'kitchen', manufacturer: 'KitchenPro', sku: 'KP-BC-60', dimensions: { width: 60, height: 90, depth: 60 }, price: 450, imageUrl: '', thumbnailUrl: '', materials: [], installationTime: 2, description: 'Standard base cabinet', tags: ['kitchen', 'cabinet', 'storage'] },
  { id: 'cabinet-wall-60', name: 'Wall Cabinet 60cm', category: 'kitchen', manufacturer: 'KitchenPro', sku: 'KP-WC-60', dimensions: { width: 60, height: 70, depth: 35 }, price: 380, imageUrl: '', thumbnailUrl: '', materials: [], installationTime: 1.5, description: 'Wall-mounted cabinet', tags: ['kitchen', 'cabinet', 'wall'] },
  { id: 'sink-single', name: 'Single Sink', category: 'kitchen', manufacturer: 'AquaFlow', sku: 'AF-SS-1', dimensions: { width: 60, height: 20, depth: 50 }, price: 320, imageUrl: '', thumbnailUrl: '', materials: [], installationTime: 3, description: 'Stainless steel single bowl sink', tags: ['kitchen', 'sink', 'appliance'] },
  { id: 'fridge-standard', name: 'Refrigerator', category: 'appliances', manufacturer: 'CoolTech', sku: 'CT-FR-180', dimensions: { width: 60, height: 180, depth: 65 }, price: 1200, imageUrl: '', thumbnailUrl: '', materials: [], installationTime: 2, description: 'Standard refrigerator', tags: ['appliance', 'kitchen', 'refrigerator'] },
  { id: 'oven-built-in', name: 'Built-in Oven', category: 'appliances', manufacturer: 'HeatMaster', sku: 'HM-OV-60', dimensions: { width: 60, height: 60, depth: 55 }, price: 850, imageUrl: '', thumbnailUrl: '', materials: [], installationTime: 4, description: 'Built-in electric oven', tags: ['appliance', 'kitchen', 'oven'] },
  
  // Bathroom
  { id: 'toilet-standard', name: 'Toilet', category: 'bathroom', manufacturer: 'ComfortPlus', sku: 'CP-TO-STD', dimensions: { width: 40, height: 40, depth: 70 }, price: 450, imageUrl: '', thumbnailUrl: '', materials: [], installationTime: 3, description: 'Standard toilet', tags: ['bathroom', 'toilet'] },
  { id: 'sink-bathroom', name: 'Bathroom Sink', category: 'bathroom', manufacturer: 'AquaFlow', sku: 'AF-BS-1', dimensions: { width: 50, height: 15, depth: 40 }, price: 280, imageUrl: '', thumbnailUrl: '', materials: [], installationTime: 2, description: 'Bathroom vanity sink', tags: ['bathroom', 'sink'] },
  { id: 'shower-cabin', name: 'Shower Cabin', category: 'bathroom', manufacturer: 'ShowerLux', sku: 'SL-SC-90', dimensions: { width: 90, height: 200, depth: 90 }, price: 1200, imageUrl: '', thumbnailUrl: '', materials: [], installationTime: 6, description: 'Glass shower cabin', tags: ['bathroom', 'shower'] },
  
  // Living Room
  { id: 'sofa-3seat', name: '3-Seat Sofa', category: 'living', manufacturer: 'ComfortHome', sku: 'CH-SF-3', dimensions: { width: 220, height: 90, depth: 95 }, price: 1500, imageUrl: '', thumbnailUrl: '', materials: [], installationTime: 1, description: 'Comfortable 3-seat sofa', tags: ['living', 'sofa', 'furniture'] },
  { id: 'coffee-table', name: 'Coffee Table', category: 'living', manufacturer: 'FurniturePro', sku: 'FP-CT-120', dimensions: { width: 120, height: 40, depth: 60 }, price: 350, imageUrl: '', thumbnailUrl: '', materials: [], installationTime: 0.5, description: 'Modern coffee table', tags: ['living', 'table', 'furniture'] },
  
  // Bedroom
  { id: 'bed-double', name: 'Double Bed', category: 'bedroom', manufacturer: 'SleepWell', sku: 'SW-BD-DBL', dimensions: { width: 160, height: 50, depth: 200 }, price: 800, imageUrl: '', thumbnailUrl: '', materials: [], installationTime: 2, description: 'Double bed frame', tags: ['bedroom', 'bed', 'furniture'] },
  { id: 'wardrobe', name: 'Wardrobe', category: 'bedroom', manufacturer: 'StorageMax', sku: 'SM-WD-120', dimensions: { width: 120, height: 220, depth: 60 }, price: 950, imageUrl: '', thumbnailUrl: '', materials: [], installationTime: 4, description: 'Sliding door wardrobe', tags: ['bedroom', 'wardrobe', 'storage'] },
];

export const FurnitureCatalog: React.FC<FurnitureCatalogProps> = ({ roomType, onSelectItem }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const filteredItems = CATALOG_ITEMS.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.manufacturer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesRoom = !roomType || item.category === roomType || item.category === 'appliances';
    return matchesSearch && matchesCategory && matchesRoom;
  });

  const categories = [
    { id: 'all', name: 'All', icon: <Search className="w-4 h-4" /> },
    { id: 'kitchen', name: 'Kitchen', icon: <ChefHat className="w-4 h-4" /> },
    { id: 'bathroom', name: 'Bathroom', icon: <Bath className="w-4 h-4" /> },
    { id: 'living', name: 'Living', icon: <Sofa className="w-4 h-4" /> },
    { id: 'bedroom', name: 'Bedroom', icon: <Bed className="w-4 h-4" /> },
    { id: 'appliances', name: 'Appliances', icon: <Refrigerator className="w-4 h-4" /> },
  ];

  return (
    <div className="h-full flex flex-col bg-white">
      <div className="p-4 border-b border-gray-200">
        <h3 className="font-semibold text-gray-900 mb-3">Furniture Catalog</h3>
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search furniture..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`flex items-center gap-1 px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap transition-colors ${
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

      <div className="flex-1 overflow-y-auto p-4">
        <div className="grid grid-cols-1 gap-3">
          {filteredItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onSelectItem(item)}
              className="w-full p-3 bg-gray-50 rounded-lg border border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all text-left"
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="font-medium text-gray-900">{item.name}</div>
                  <div className="text-xs text-gray-500">{item.manufacturer} • {item.sku}</div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-gray-900">${item.price}</div>
                  <div className="text-xs text-gray-500">{item.installationTime}h install</div>
                </div>
              </div>
              <div className="text-xs text-gray-600">
                {item.dimensions.width}×{item.dimensions.height}×{item.dimensions.depth}cm
              </div>
              {item.description && (
                <div className="text-xs text-gray-500 mt-1">{item.description}</div>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

