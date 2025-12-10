import React, { useMemo } from 'react';
import { useNewAIDesignerStore } from '../../state/useNewAIDesignerStore';

export const NewMeasurementsPanel: React.FC = () => {
  const { sceneItems, pricing, measurements, updateMeasurement } = useNewAIDesignerStore();

  const counts = useMemo(() => {
    const byType: Record<string, number> = {};
    sceneItems.forEach((s) => {
      byType[s.type] = (byType[s.type] || 0) + 1;
    });
    return byType;
  }, [sceneItems]);

  const totalCost = useMemo(
    () => pricing.reduce((sum, p) => sum + (p.quantity || 0) * (p.unitPrice || 0), 0),
    [pricing]
  );

  return (
    <div className="w-full border-t border-slate-800 bg-slate-950 p-4 space-y-3">
      <div className="text-sm font-semibold text-white">Measurements</div>
      <div className="space-y-2 text-xs text-slate-300">
        {measurements.map((m) => (
          <div key={m.id} className="rounded border border-slate-800 p-2 space-y-1">
            <div className="font-semibold text-white text-[13px]">{m.label}</div>
            <input
              className="w-full rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-white focus:border-cyan-500 focus:outline-none"
              value={m.value}
              onChange={(e) => updateMeasurement(m.id, e.target.value)}
            />
          </div>
        ))}
      </div>
      <div className="text-xs text-slate-400 border-t border-slate-800 pt-3">
        Summary (in-scene):
        <div className="mt-1 space-y-1 text-slate-300">
          {Object.keys(counts).length === 0 && <div className="text-slate-500">No items yet.</div>}
          {Object.entries(counts).map(([k, v]) => (
            <div key={k} className="flex justify-between">
              <span className="capitalize">{k}</span>
              <span>{v}</span>
            </div>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-slate-200">
          <span>Total cost</span>
          <span>${totalCost.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
};

