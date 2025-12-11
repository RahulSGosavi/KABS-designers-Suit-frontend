import React from 'react';
import { useNewAIDesignerStore } from '../../state/useNewAIDesignerStore';
import { apiService } from '../../services/api';

const templates = [
  // Kitchens (7 types)
  { label: 'L-Shape Kitchen', prompt: 'L-shape kitchen, modern, 3 variants', category: 'kitchen' },
  { label: 'U-Shape Kitchen', prompt: 'U-shape kitchen with island, 3 variants', category: 'kitchen' },
  { label: 'Island Kitchen', prompt: 'Island kitchen, warm wood + white, 3 variants', category: 'kitchen' },
  { label: 'Peninsula Kitchen', prompt: 'Peninsula kitchen, two-tone cabinets, 3 variants', category: 'kitchen' },
  { label: 'Galley / Parallel Kitchen', prompt: 'Galley (parallel) kitchen, compact, 3 variants', category: 'kitchen' },
  { label: 'One-Wall Kitchen', prompt: 'One-wall kitchen with tall storage and integrated appliances, 3 variants', category: 'kitchen' },
  { label: 'G-Shape Kitchen', prompt: 'G-shape kitchen with breakfast bar, 3 variants', category: 'kitchen' },

  // Bathrooms (multiple types)
  { label: 'Master Bathroom', prompt: 'Master bathroom with double vanity and luxury finishes, 3 variants', category: 'bathroom' },
  { label: 'Shower + Toilet', prompt: 'Bathroom with shower enclosure and attached western toilet, 3 variants', category: 'bathroom' },
  { label: 'Bathtub Suite', prompt: 'Bathroom with bathtub, separate shower, and attached toilet, 3 variants', category: 'bathroom' },
  { label: 'Guest / Powder', prompt: 'Compact powder room with modern fixtures, 3 variants', category: 'bathroom' },
];

const MEASURE_PRESETS: Record<'kitchen' | 'bathroom', { id: string; label: string; value: string }[]> = {
  kitchen: [
    { id: 'walls-total', label: 'Walls total length', value: '1200 cm' },
    { id: 'platform-depth', label: 'Kitchen platform depth', value: '65 cm' },
    { id: 'counter-height', label: 'Counter height', value: '90 cm' },
    { id: 'base-cabinets', label: 'Base cabinets', value: '60 cm depth, 90 cm height' },
    { id: 'wall-cabinets', label: 'Wall cabinets', value: '35 cm depth, 70 cm height' },
  ],
  bathroom: [
    { id: 'bathroom-length', label: 'Bathroom length', value: '300 cm' },
    { id: 'bathroom-width', label: 'Bathroom width', value: '220 cm' },
    { id: 'vanity', label: 'Vanity width', value: '120 cm' },
    { id: 'shower', label: 'Shower area', value: '120 x 90 cm' },
    { id: 'wc', label: 'WC clearance', value: '80 x 150 cm' },
  ],
};

export const NewTemplateRail: React.FC = () => {
  const { setPrompt, setGenerating, setVariants, selectVariant, setMeasurements } = useNewAIDesignerStore();
  const handleTemplate = async (prompt: string, category: 'kitchen' | 'bathroom') => {
    setMeasurements(MEASURE_PRESETS[category]);
    setPrompt(prompt);
    setGenerating(true);
    try {
      const response = await apiService.generateAIDesigner({ prompt, variants: 3 });
      if (!response.error && response.data) {
        setVariants(
          response.data.variants.map((v) => ({
            id: v.id,
            title: v.title,
            imageUrl: v.image_urls?.[0],
            imageUrls: v.image_urls || [],
            enhancedPrompt: v.enhanced_prompt,
            createdAt: Date.now(),
          }))
        );
        selectVariant(response.data.variants[0]?.id || null);
      }
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="w-72 border-r border-slate-800 bg-slate-950 p-4">
      <div className="text-sm font-semibold text-white mb-2">Templates</div>
      <div className="text-[11px] uppercase tracking-wide text-slate-500 mb-2">Kitchens</div>
      <div className="space-y-2 text-xs text-slate-300 mb-3">
        {templates.filter(t => t.category === 'kitchen').map((tpl) => (
          <button
            key={tpl.label}
            className="w-full rounded-md border border-slate-800 px-3 py-2 text-left hover:border-slate-600 hover:bg-slate-900"
            onClick={() => handleTemplate(tpl.prompt, 'kitchen')}
            type="button"
          >
            {tpl.label}
          </button>
        ))}
      </div>

      <div className="text-[11px] uppercase tracking-wide text-slate-500 mb-2">Bathrooms</div>
      <div className="space-y-2 text-xs text-slate-300">
        {templates.filter(t => t.category === 'bathroom').map((tpl) => (
          <button
            key={tpl.label}
            className="w-full rounded-md border border-slate-800 px-3 py-2 text-left hover:border-slate-600 hover:bg-slate-900"
            onClick={() => handleTemplate(tpl.prompt, 'bathroom')}
            type="button"
          >
            {tpl.label}
          </button>
        ))}
      </div>
    </div>
  );
};

