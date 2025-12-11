import React, { useEffect, useState } from 'react';
import { useNewAIDesignerStore } from '../../state/useNewAIDesignerStore';
import { apiService } from '../../services/api';

export const NewPromptBar: React.FC = () => {
  const {
    prompt,
    setPrompt,
    isGenerating,
    setGenerating,
    setVariants,
    selectVariant,
    addMessage,
    messages,
    setLastError,
    setMeasurements,
  } = useNewAIDesignerStore();
  const [localPrompt, setLocalPrompt] = useState(prompt);
  const [error, setError] = useState<string | null>(null);
  const hasVariants = useNewAIDesignerStore((s) => s.variants.length > 0);

  useEffect(() => {
    setLocalPrompt(prompt);
  }, [prompt]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = localPrompt.trim();
    if (!trimmed) {
      setError('Please enter a prompt.');
      return;
    }
    setError(null);
    setPrompt(trimmed);
    const lower = trimmed.toLowerCase();
    const isBath = ['bath', 'toilet', 'shower', 'powder', 'wc'].some((k) => lower.includes(k));
    const kitchenPreset = [
      { id: 'walls-total', label: 'Walls total length', value: '1200 cm' },
      { id: 'platform-depth', label: 'Kitchen platform depth', value: '65 cm' },
      { id: 'counter-height', label: 'Counter height', value: '90 cm' },
      { id: 'base-cabinets', label: 'Base cabinets', value: '60 cm depth, 90 cm height' },
      { id: 'wall-cabinets', label: 'Wall cabinets', value: '35 cm depth, 70 cm height' },
    ];
    const bathPreset = [
      { id: 'bathroom-length', label: 'Bathroom length', value: '300 cm' },
      { id: 'bathroom-width', label: 'Bathroom width', value: '220 cm' },
      { id: 'vanity', label: 'Vanity width', value: '120 cm' },
      { id: 'shower', label: 'Shower area', value: '120 x 90 cm' },
      { id: 'wc', label: 'WC clearance', value: '80 x 150 cm' },
    ];
    setMeasurements(isBath ? bathPreset : kitchenPreset);
    addMessage({ role: 'user', text: trimmed });
    setGenerating(true);
    setLastError(null);
    try {
      const response = await apiService.generateAIDesigner({ prompt: trimmed, variants: 3 });
      if (response.error || !response.data) {
        setError(response.error || 'Generation failed');
        setLastError(response.error || 'Generation failed');
      } else {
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
        const variantErrors = response.data.variants
          .map((v) => v.image_error)
          .filter(Boolean) as string[];
        const summary = response.data.variants
          .map((v, idx) => `Option ${idx + 1}: ${v.title || 'variant'}${v.image_urls?.[0] ? ' (image ready)' : ''}`)
          .join('\n');
        addMessage({
          role: 'assistant',
          text: `Generated ${response.data.variants.length} options.\n${summary}`,
        });
        if (variantErrors.length) {
          setLastError(variantErrors.join(' | '));
          setError(variantErrors.join(' | '));
        }
      }
    } catch (err: any) {
      setError(err?.message || 'Generation failed');
      setLastError(err?.message || 'Generation failed');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="border-l border-slate-800 bg-slate-950 w-80 flex-shrink-0 flex flex-col z-20">
      <div className="border-b border-slate-800 px-4 py-2 text-xs font-semibold text-slate-200">
        Chat & Measurements
      </div>
      <div className="max-h-48 overflow-auto text-xs text-slate-300 space-y-2 p-3 flex-1">
        {messages.length === 0 && <div className="text-slate-500">Chat history will appear here.</div>}
        {messages.slice(-6).map((m) => (
          <div
            key={m.id}
            className={`rounded border px-3 py-2 ${
              m.role === 'user'
                ? 'border-cyan-800 bg-cyan-900/30 text-cyan-100'
                : 'border-emerald-800 bg-emerald-900/20 text-emerald-100'
            }`}
          >
            <div className="text-[10px] uppercase tracking-wide opacity-70 mb-1">
              {m.role === 'user' ? 'You' : 'Designer AI'}
            </div>
            <div className="whitespace-pre-wrap">{m.text}</div>
          </div>
        ))}
      </div>
      <form onSubmit={handleSubmit} className="px-3 py-3 space-y-2">
        <input
          className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none"
          placeholder="Describe your design (e.g., L-shape kitchen, 3 options)..."
          value={localPrompt}
          onChange={(e) => setLocalPrompt(e.target.value)}
        />
        <div className="flex items-center gap-2 text-[11px] text-slate-400">
          <span>Units:</span>
          <span className="rounded border border-slate-700 px-2 py-1">cm</span>
          <span className="rounded border border-slate-700 px-2 py-1">m</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="submit"
            disabled={isGenerating}
            className="flex-1 rounded-md bg-cyan-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-500 disabled:opacity-50"
          >
            {isGenerating ? 'Generating...' : 'Generate'}
          </button>
          {hasVariants && (
            <button
              type="button"
              disabled={isGenerating}
              onClick={handleSubmit}
              className="rounded-md border border-slate-700 px-3 py-2 text-sm font-semibold text-white hover:border-cyan-500 disabled:opacity-50"
            >
              Regenerate
            </button>
          )}
        </div>
        {error && <div className="text-xs text-amber-400">{error}</div>}
      </form>
    </div>
  );
};

