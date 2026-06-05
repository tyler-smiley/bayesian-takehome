import { useEffect, useRef, useState } from 'react';
import type { Station } from '../types';
import { fetchStations } from '../api/client';

interface Props {
  addedCityIds: number[];
  onAdd: (id: number) => void;
  onClose: () => void;
}

export function AddCityModal({ addedCityIds, onAdd, onClose }: Props) {
  const [stations, setStations] = useState<Station[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchStations()
      .then((s) => { setStations(s); setLoading(false); })
      .catch((err: unknown) => { setError((err as Error).message); setLoading(false); });
  }, []);

  // Close on backdrop click
  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === overlayRef.current) onClose();
  };

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  const available = stations.filter((s) => !addedCityIds.includes(s.id));

  return (
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
    >
      <div className="bg-white rounded-xl shadow-xl w-80 max-h-[80vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-700">Add a City</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 text-sm px-2 py-1 rounded"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="overflow-y-auto flex-1 p-2">
          {loading && (
            <p className="text-sm text-slate-500 p-4 text-center">Loading cities…</p>
          )}
          {error && (
            <p className="text-sm text-red-500 p-4">{error}</p>
          )}
          {!loading && !error && available.length === 0 && (
            <p className="text-sm text-slate-500 p-4 text-center">All cities added.</p>
          )}
          {available.map((station) => (
            <button
              key={station.id}
              onClick={() => { onAdd(station.id); onClose(); }}
              className="w-full text-left px-4 py-2.5 rounded-lg hover:bg-slate-100 text-sm text-slate-700 transition-colors"
            >
              {station.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
