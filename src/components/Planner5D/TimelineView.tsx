// src/components/Planner5D/TimelineView.tsx
// Timeline/Gantt chart view for project phases
import React from 'react';
import { Calendar, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import type { Timeline, Phase } from './types';

interface TimelineViewProps {
  timeline: Timeline;
  onTimelineUpdate: (timeline: Timeline) => void;
}

export const TimelineView: React.FC<TimelineViewProps> = ({ timeline, onTimelineUpdate }) => {
  const getStatusIcon = (status: Phase['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="w-4 h-4 text-green-600" />;
      case 'in-progress':
        return <Clock className="w-4 h-4 text-blue-600" />;
      case 'on-hold':
        return <AlertCircle className="w-4 h-4 text-orange-600" />;
      default:
        return <Calendar className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: Phase['status']) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'in-progress':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'on-hold':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="h-full flex flex-col bg-white">
      <div className="p-4 border-b border-gray-200">
        <h3 className="font-semibold text-gray-900">Project Timeline</h3>
        <p className="text-xs text-gray-500 mt-1">
          {timeline.duration} days • {new Date(timeline.startDate).toLocaleDateString()} - {new Date(timeline.endDate).toLocaleDateString()}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {timeline.phases.map((phase) => (
          <div
            key={phase.id}
            className={`p-4 rounded-lg border-2 ${getStatusColor(phase.status)}`}
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                {getStatusIcon(phase.status)}
                <h4 className="font-semibold">{phase.name}</h4>
              </div>
              <span className="text-xs font-medium">${phase.cost.toLocaleString()}</span>
            </div>
            <p className="text-sm mb-3 opacity-90">{phase.description}</p>
            <div className="flex items-center justify-between text-xs">
              <span>
                {new Date(phase.startDate).toLocaleDateString()} - {new Date(phase.endDate).toLocaleDateString()}
              </span>
              <span>{phase.items.length} items</span>
            </div>
            {phase.dependencies.length > 0 && (
              <div className="mt-2 text-xs opacity-75">
                Depends on: {phase.dependencies.join(', ')}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

