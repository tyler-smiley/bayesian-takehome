import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import type { Station } from '../types';
import { CityCard } from './CityCard';

interface Props {
  cityIds: number[];
  stations: Station[];
  onRemove: (id: number) => void;
  onReorder: (newOrder: number[]) => void;
}

export function Dashboard({ cityIds, stations, onRemove, onReorder }: Props) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const stationMap = new Map(stations.map((s) => [s.id, s.name]));

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = cityIds.indexOf(active.id as number);
      const newIndex = cityIds.indexOf(over.id as number);
      onReorder(arrayMove(cityIds, oldIndex, newIndex));
    }
  }

  if (cityIds.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-slate-400">
        <p className="text-5xl mb-4">🌤</p>
        <p className="text-lg font-medium">No cities yet</p>
        <p className="text-sm mt-1">Click "+ Add City" to get started</p>
      </div>
    );
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={cityIds} strategy={verticalListSortingStrategy}>
        <div className="space-y-4">
          {cityIds.map((id) => (
            <CityCard
              key={id}
              cityId={id}
              cityName={stationMap.get(id) ?? `City ${id}`}
              onRemove={onRemove}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
