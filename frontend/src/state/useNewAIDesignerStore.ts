import { create } from 'zustand';
import type { NewAIDesignVariant, NewAIDesignerSceneItem, NewAIDesignerState } from '../types/newAIDesigner';

type Actions = {
  setPrompt: (prompt: string) => void;
  setGenerating: (generating: boolean) => void;
  setLastError: (err: string | null) => void;
  setVariants: (variants: NewAIDesignVariant[]) => void;
  selectVariant: (id: string | null) => void;
  addSceneItems: (items: NewAIDesignerSceneItem[]) => void;
  resetScene: () => void;
  addUpload: (upload: { id: string; name: string; url?: string; type: 'pdf' | 'image' }) => void;
  clearUploads: () => void;
  removeUpload: (id: string) => void;
  addMessage: (msg: { role: 'user' | 'assistant'; text: string }) => void;
  setMessages: (msgs: NewAIDesignerState['messages']) => void;
  addPricingItem: (item: { label: string; quantity: number; unit: 'cm' | 'm' | 'ft' | 'm2' | 'lm' | 'each' | string; unitPrice: number; currency: string }) => void;
  updatePricingItem: (id: string, data: Partial<{ quantity: number; unitPrice: number; unit: string }>) => void;
  clearPricing: () => void;
  setSelectedVariantImageUrl: (url: string | undefined) => void;
  updateMeasurement: (id: string, value: string) => void;
  setMeasurements: (items: NewAIDesignerState['measurements']) => void;
};

const DEFAULT_MEASUREMENTS = [
  { id: 'walls-total', label: 'Walls total length', value: '1200 cm' },
  { id: 'platform-depth', label: 'Kitchen platform depth', value: '65 cm' },
  { id: 'counter-height', label: 'Counter height', value: '90 cm' },
  { id: 'base-cabinets', label: 'Base cabinets', value: '60 cm depth, 90 cm height' },
  { id: 'wall-cabinets', label: 'Wall cabinets', value: '35 cm depth, 70 cm height' },
  { id: 'bath-shower', label: 'Bathroom shower', value: '120 x 90 cm' },
];

export const useNewAIDesignerStore = create<NewAIDesignerState & Actions>((set) => ({
  prompt: '',
  isGenerating: false,
  lastError: null,
  variants: [],
  selectedVariantId: null,
  sceneItems: [],
  uploads: [],
  messages: [],
  pricing: [],
  measurements: DEFAULT_MEASUREMENTS,

  setPrompt: (prompt) => set({ prompt }),
  setGenerating: (isGenerating) => set({ isGenerating }),
  setLastError: (lastError) => set({ lastError }),
  setVariants: (variants) => set({ variants }),
  selectVariant: (selectedVariantId) => set({ selectedVariantId }),
  addSceneItems: (items) => set((state) => ({ sceneItems: [...state.sceneItems, ...items] })),
  resetScene: () => set({ sceneItems: [] }),
  addUpload: (upload) => set((state) => ({ uploads: [...state.uploads, upload] })),
  clearUploads: () => set({ uploads: [] }),
  removeUpload: (id) => set((state) => ({ uploads: state.uploads.filter((u) => u.id !== id) })),
  addMessage: (msg) =>
    set((state) => ({
      messages: [
        ...state.messages,
        { id: `${Date.now()}`, role: msg.role, text: msg.text, createdAt: Date.now() },
      ],
    })),
  setMessages: (messages) => set({ messages }),
  addPricingItem: (item) =>
    set((state) => ({
      pricing: [
        ...state.pricing,
        {
          id: `${Date.now()}`,
          ...item,
        },
      ],
    })),
  updatePricingItem: (id, data) =>
    set((state) => ({
      pricing: state.pricing.map((p) =>
        p.id === id
          ? {
              ...p,
              quantity: data.quantity !== undefined ? data.quantity : p.quantity,
              unitPrice: data.unitPrice !== undefined ? data.unitPrice : p.unitPrice,
              unit: data.unit !== undefined ? data.unit : p.unit,
            }
          : p
      ),
    })),
  clearPricing: () => set({ pricing: [] }),
  setSelectedVariantImageUrl: (url) =>
    set((state) => {
      if (!state.selectedVariantId) return state;
      const variants = state.variants.map((v) =>
        v.id === state.selectedVariantId ? { ...v, imageUrl: url } : v
      );
      return { variants };
    }),
  updateMeasurement: (id, value) =>
    set((state) => ({
      measurements: state.measurements.map((m) => (m.id === id ? { ...m, value } : m)),
    })),
  setMeasurements: (items) => set({ measurements: items }),
}));

