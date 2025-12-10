import React, { useRef, useEffect } from 'react';

type Props = {
  imageUrl: string;
  onInit?: () => void;
};

// Simple fallback "panorama" experience: uses CSS background with draggable yaw.
// For true equirectangular pano, replace with PhotoSphereViewer or a three.js sphere.
export const NewPanoramaViewer: React.FC<Props> = ({ imageUrl, onInit }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ dragging: false, x: 0, offset: 0 });

  useEffect(() => {
    onInit?.();
  }, [onInit]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const handleDown = (e: MouseEvent) => {
      stateRef.current.dragging = true;
      stateRef.current.x = e.clientX;
    };
    const handleUp = () => {
      stateRef.current.dragging = false;
    };
    const handleMove = (e: MouseEvent) => {
      if (!stateRef.current.dragging) return;
      const dx = e.clientX - stateRef.current.x;
      stateRef.current.x = e.clientX;
      stateRef.current.offset = (stateRef.current.offset + dx) % (el.clientWidth || 1);
      el.style.backgroundPosition = `${stateRef.current.offset}px center`;
    };
    el.addEventListener('mousedown', handleDown);
    window.addEventListener('mouseup', handleUp);
    window.addEventListener('mousemove', handleMove);
    return () => {
      el.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
      window.removeEventListener('mousemove', handleMove);
    };
  }, []);

  return (
    <div className="h-full w-full flex flex-col">
      <div className="flex items-center gap-2 px-3 py-2 text-xs text-slate-300 bg-slate-950 border-b border-slate-800">
        <span>Quick views:</span>
        {[0, 90, 180, 270].map((angle) => (
          <button
            key={angle}
            className="rounded border border-slate-700 px-2 py-1 hover:border-cyan-500"
            onClick={() => {
              const el = containerRef.current;
              if (!el) return;
              const fraction = angle / 360;
              const offset = Math.round(fraction * (el.clientWidth || 1));
              stateRef.current.offset = offset;
              el.style.backgroundPosition = `${offset}px center`;
            }}
            type="button"
          >
            {angle}°
          </button>
        ))}
      </div>
      <div
        ref={containerRef}
        className="flex-1 rounded-md border border-slate-800 bg-slate-950 overflow-hidden cursor-grab active:cursor-grabbing"
        style={{
          backgroundImage: `url(${imageUrl})`,
          backgroundSize: 'auto 110%',
          backgroundRepeat: 'repeat-x',
          backgroundPosition: '0 center',
          transition: 'background-position 0.05s linear',
        }}
        aria-label="Panorama viewer"
      />
    </div>
  );
};

