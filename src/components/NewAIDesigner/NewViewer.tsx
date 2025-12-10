import React, { useMemo, useState } from 'react';
import { useNewAIDesignerStore } from '../../state/useNewAIDesignerStore';

export const NewViewer: React.FC = () => {
  const { variants, selectedVariantId, selectVariant, isGenerating, sceneItems, lastError } = useNewAIDesignerStore();
  const selected = variants.find((v) => v.id === selectedVariantId) || variants[0];
  const [zoom, setZoom] = useState(1);

  const schematicItems = useMemo(() => sceneItems.slice(0, 6), [sceneItems]);

  // Get the main image URL
  const displayedImage = selected?.imageUrl || selected?.imageUrls?.[0];

  return (
    <div className="flex-1 bg-slate-900 relative min-h-0 flex flex-col">
      {/* Top Bar - Viewer Controls */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800 text-xs text-slate-400 bg-slate-950">
        <div>Viewer</div>
        <div className="flex items-center gap-3">
          <button
            className="rounded border border-slate-700 px-2 py-1 hover:border-slate-500 hover:bg-slate-800"
            onClick={() => setZoom((z) => Math.max(0.25, z - 0.1))}
          >
            Zoom -
          </button>
          <button
            className="rounded border border-slate-700 px-2 py-1 hover:border-slate-500 hover:bg-slate-800"
            onClick={() => setZoom(1)}
          >
            Reset
          </button>
          <button
            className="rounded border border-slate-700 px-2 py-1 hover:border-slate-500 hover:bg-slate-800"
            onClick={() => setZoom((z) => Math.min(3, z + 0.1))}
          >
            Zoom +
          </button>
        </div>
      </div>

      {/* Main Image Viewer - Full Width */}
      <div className="flex-1 flex items-center justify-center overflow-hidden relative min-h-0 bg-slate-950">
        {displayedImage ? (
          <div className="relative w-full h-full flex items-center justify-center p-6">
            <img
              src={displayedImage}
              alt={selected?.title || 'Design'}
              className="max-h-full max-w-full object-contain transition-transform"
              style={{ transform: `scale(${zoom})` }}
            />
          </div>
        ) : (
          <div className="text-slate-500 text-sm text-center px-4">
            {lastError || 'No image yet. Generate a prompt to see Leonardo/Gemini results.'}
          </div>
        )}

        {isGenerating && (
          <div className="absolute inset-0 bg-gradient-to-br from-slate-950/80 via-slate-900/70 to-slate-950/85 backdrop-blur-sm border border-slate-800 flex items-center justify-center">
            <div className="bg-slate-900/90 border border-cyan-700/50 rounded-xl p-5 w-[420px] shadow-xl shadow-cyan-900/40">
              <div className="flex items-center gap-3 text-cyan-200 text-sm font-semibold">
                <span className="inline-block h-3 w-3 rounded-full bg-cyan-400 animate-ping" />
                Planning layout & rendering variants...
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-[11px] text-slate-200">
                {['Layouts', 'Materials', 'Lighting'].map((chip) => (
                  <span
                    key={chip}
                    className="rounded-md border border-cyan-700/40 bg-cyan-900/20 px-2 py-1 text-center"
                  >
                    {chip}
                  </span>
                ))}
              </div>
              <div className="mt-4 h-28 rounded-md border border-slate-800 bg-slate-950/70 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,#22d3ee22,transparent_40%)]" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_40%,#a855f733,transparent_45%)]" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_80%,#22c55e22,transparent_35%)]" />
                <div className="absolute inset-2 border border-dashed border-slate-700 rounded" />
                <div className="absolute left-8 top-8 h-10 w-14 border border-cyan-400/60 rounded-sm animate-pulse" />
                <div className="absolute right-10 top-6 h-14 w-16 border border-amber-400/60 rounded-sm animate-pulse" />
                <div className="absolute left-1/2 top-10 h-8 w-20 border border-emerald-400/60 rounded-sm animate-pulse" />
              </div>
              <div className="mt-3 flex items-center gap-3">
                <div className="h-2 flex-1 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full w-1/2 bg-gradient-to-r from-cyan-400 to-emerald-400 animate-pulse" />
                </div>
                <span className="text-xs text-slate-300">Generating...</span>
              </div>
              <div className="mt-2 text-xs text-slate-400">
                This may take a few seconds while we create multiple photorealistic angles.
              </div>
            </div>
          </div>
        )}
      </div>
      {variants.length > 0 && (
        <div className="absolute left-1/2 -translate-x-1/2 bottom-3 flex gap-2 bg-slate-950/85 border border-slate-800 rounded-md p-2 overflow-x-auto max-w-[70%]">
          {variants.map((variant) => (
            <button
              key={variant.id}
              onClick={() => selectVariant(variant.id)}
              className={`h-20 w-28 overflow-hidden rounded border ${
                variant.id === selected?.id
                  ? 'border-cyan-500'
                  : 'border-slate-700 hover:border-slate-500'
              }`}
            >
              {variant.imageUrl ? (
                <img
                  src={variant.imageUrl}
                  alt={variant.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full w-full bg-slate-800 text-[10px] text-slate-400 flex items-center justify-center">
                  {variant.title}
                </div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

