import React, { useState } from 'react';
import { useNewAIDesignerStore } from '../../state/useNewAIDesignerStore';

const catalogItems = [
  // Surfaces
  { label: 'Marble Tile', type: 'material', meta: { color: 'white', finish: 'matte', price: 45, unit: 'm2' } },
  { label: 'Porcelain Tile', type: 'material', meta: { color: 'gray', finish: 'matte', price: 32, unit: 'm2' } },
  { label: 'Wood Oak', type: 'material', meta: { color: 'oak', finish: 'semi-matte', price: 38, unit: 'm2' } },
  { label: 'Quartz Countertop', type: 'material', meta: { color: 'white', finish: 'polish', price: 120, unit: 'm2' } },
  { label: 'Backsplash Glass', type: 'material', meta: { color: 'white', finish: 'gloss', price: 65, unit: 'm2' } },

  // Cabinets & storage
  { label: 'Base Cabinet', type: 'furniture', meta: { category: 'kitchen', price: 220, unit: 'lm' } },
  { label: 'Wall Cabinet', type: 'furniture', meta: { category: 'kitchen', price: 180, unit: 'lm' } },
  { label: 'Tall Pantry', type: 'furniture', meta: { category: 'kitchen', price: 260, unit: 'each' } },
  { label: 'Open Shelves', type: 'furniture', meta: { category: 'kitchen', price: 95, unit: 'lm' } },
  { label: 'Corner Carousel', type: 'furniture', meta: { category: 'kitchen', price: 140, unit: 'each' } },

  // Appliances
  { label: 'Built-in Oven', type: 'appliance', meta: { category: 'kitchen', price: 750, unit: 'each' } },
  { label: 'Cooktop', type: 'appliance', meta: { category: 'kitchen', price: 520, unit: 'each' } },
  { label: 'Refrigerator', type: 'appliance', meta: { category: 'kitchen', price: 980, unit: 'each' } },
  { label: 'Dishwasher', type: 'appliance', meta: { category: 'kitchen', price: 620, unit: 'each' } },

  // Lighting
  { label: 'Pendant Light', type: 'light', meta: { style: 'modern', price: 90, unit: 'each' } },
  { label: 'Recessed Light', type: 'light', meta: { style: 'minimal', price: 40, unit: 'each' } },
  { label: 'Under-cabinet Light', type: 'light', meta: { style: 'linear', price: 25, unit: 'lm' } },

  // Bathroom
  { label: 'Vanity Cabinet', type: 'furniture', meta: { category: 'bathroom', price: 350, unit: 'each' } },
  { label: 'Shower Enclosure', type: 'fixture', meta: { category: 'bathroom', price: 480, unit: 'each' } },
  { label: 'Bathtub', type: 'fixture', meta: { category: 'bathroom', price: 520, unit: 'each' } },
  { label: 'WC (Western)', type: 'fixture', meta: { category: 'bathroom', price: 220, unit: 'each' } },
  { label: 'Shower Panel', type: 'fixture', meta: { category: 'bathroom', price: 260, unit: 'each' } },
  { label: 'Basin & Faucet', type: 'fixture', meta: { category: 'bathroom', price: 180, unit: 'each' } },
];

export const NewCatalogRail: React.FC = () => {
  const { addSceneItems, addPricingItem } = useNewAIDesignerStore();
  const [customPrice, setCustomPrice] = useState<Record<string, string>>({});
  const [customUnit, setCustomUnit] = useState<Record<string, string>>({});

  const handleAdd = (item: typeof catalogItems[number]) => {
    addSceneItems([
      {
        id: `item-${Date.now()}`,
        type: item.type as any,
        label: item.label,
        meta: item.meta,
      },
    ]);
    const unit = customUnit[item.label] || (typeof item.meta.unit === 'string' ? item.meta.unit : 'each');
    const unitPrice = Number(customPrice[item.label] || item.meta.price) || 0;
    addPricingItem({
      label: item.label,
      quantity: 1,
      unit,
      unitPrice,
      currency: 'USD',
    });
  };

  return (
    <div className="w-72 border-l border-slate-800 bg-slate-950 p-4">
      <div className="text-sm font-semibold text-white mb-3">Catalogs</div>
      <div className="space-y-2 text-xs text-slate-300">
        {catalogItems.map((item) => (
          <div
            key={item.label}
            className="w-full rounded-md border border-slate-800 p-3 text-left hover:border-slate-600 hover:bg-slate-900 space-y-2"
          >
            <div className="font-semibold text-white text-sm mb-1">{item.label}</div>
            <div className="text-slate-400 capitalize">
              {item.type} • {customPrice[item.label] || item.meta.price ? `$${customPrice[item.label] || item.meta.price}/${customUnit[item.label] || item.meta.unit}` : 'pricing TBD'}
            </div>
            <div className="flex gap-2 text-[11px]">
              <input
                className="w-20 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-white"
                placeholder="Price"
                value={customPrice[item.label] ?? ''}
                onChange={(e) => setCustomPrice((prev) => ({ ...prev, [item.label]: e.target.value }))}
              />
              <input
                className="w-16 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-white"
                placeholder="Unit"
                value={customUnit[item.label] ?? ''}
                onChange={(e) => setCustomUnit((prev) => ({ ...prev, [item.label]: e.target.value }))}
              />
              <button
                className="ml-auto rounded border border-cyan-700 px-2 py-1 text-xs text-cyan-100 hover:border-cyan-500"
                type="button"
                onClick={() => handleAdd(item)}
              >
                Add
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

