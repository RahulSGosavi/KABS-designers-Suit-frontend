export type NewAIDesignVariant = {
  id: string;
  title: string;
  imageUrl?: string;
  imageUrls?: string[]; // All image URLs for different views
  enhancedPrompt?: string;
  createdAt: number;
};

export type NewAIDesignerSceneItem = {
  id: string;
  type: 'wall' | 'furniture' | 'material' | 'light' | 'decor';
  label: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  meta?: Record<string, any>;
};

export type NewAIDesignerState = {
  prompt: string;
  isGenerating: boolean;
  lastError: string | null;
  variants: NewAIDesignVariant[];
  selectedVariantId: string | null;
  sceneItems: NewAIDesignerSceneItem[];
  uploads: { id: string; name: string; url?: string; type: 'pdf' | 'image' }[];
  messages: Array<{ id: string; role: 'user' | 'assistant'; text: string; createdAt: number }>;
  pricing: Array<{
    id: string;
    label: string;
    quantity: number;
    unit: 'cm' | 'm' | 'ft' | 'm2' | 'lm' | 'each' | string;
    unitPrice: number;
    currency: string;
  }>;
  measurements: Array<{ id: string; label: string; value: string }>;
};

