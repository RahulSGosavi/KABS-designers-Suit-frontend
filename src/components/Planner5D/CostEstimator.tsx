// src/components/Planner5D/CostEstimator.tsx
// Cost estimation and budget tracking
import React from 'react';
import { DollarSign, TrendingUp, AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { Budget, Room } from './types';

interface CostEstimatorProps {
  budget: Budget;
  rooms: Room[];
  onBudgetUpdate: (budget: Budget) => void;
}

export const CostEstimator: React.FC<CostEstimatorProps> = ({ budget, rooms }) => {
  const totalSpent = budget.breakdown.reduce((sum, item) => sum + item.total, 0);
  const remaining = budget.total - totalSpent;
  const percentageUsed = (totalSpent / budget.total) * 100;

  return (
    <div className="h-full flex flex-col bg-white">
      <div className="p-4 border-b border-gray-200">
        <h3 className="font-semibold text-gray-900">Budget & Cost</h3>
        <p className="text-xs text-gray-500 mt-1">Total Budget: ${budget.total.toLocaleString()}</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Budget Overview */}
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 border border-blue-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Total Spent</span>
            <span className="text-xl font-bold text-gray-900">${totalSpent.toLocaleString()}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
            <div
              className={`h-3 rounded-full transition-all ${
                percentageUsed > 90 ? 'bg-red-600' : percentageUsed > 75 ? 'bg-orange-600' : 'bg-green-600'
              }`}
              style={{ width: `${Math.min(percentageUsed, 100)}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-600">Remaining: ${remaining.toLocaleString()}</span>
            <span className={`font-medium ${percentageUsed > 90 ? 'text-red-600' : percentageUsed > 75 ? 'text-orange-600' : 'text-green-600'}`}>
              {percentageUsed.toFixed(1)}% used
            </span>
          </div>
        </div>

        {/* Cost Breakdown */}
        <div>
          <h4 className="text-sm font-semibold text-gray-900 mb-3">Cost Breakdown</h4>
          <div className="space-y-2">
            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
              <span className="text-sm text-gray-700">Materials</span>
              <span className="text-sm font-semibold text-gray-900">${budget.materials.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
              <span className="text-sm text-gray-700">Labor</span>
              <span className="text-sm font-semibold text-gray-900">${budget.labor.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
              <span className="text-sm text-gray-700">Furniture</span>
              <span className="text-sm font-semibold text-gray-900">${budget.furniture.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
              <span className="text-sm text-gray-700">Appliances</span>
              <span className="text-sm font-semibold text-gray-900">${budget.appliances.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
              <span className="text-sm text-gray-700">Contingency</span>
              <span className="text-sm font-semibold text-gray-900">${budget.contingency.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Room Costs */}
        <div>
          <h4 className="text-sm font-semibold text-gray-900 mb-3">Room Costs</h4>
          <div className="space-y-2">
            {rooms.map((room) => (
              <div key={room.id} className="p-3 bg-gray-50 rounded border border-gray-200">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-900">{room.name}</span>
                  <span className="text-sm font-semibold text-gray-900">${room.cost.toLocaleString()}</span>
                </div>
                <div className="text-xs text-gray-500">
                  {room.items.length} items • {room.materials.length} materials
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Cost Items */}
        <div>
          <h4 className="text-sm font-semibold text-gray-900 mb-3">Detailed Items</h4>
          <div className="space-y-1 max-h-64 overflow-y-auto">
            {budget.breakdown.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-2 text-xs bg-gray-50 rounded">
                <div>
                  <span className="font-medium text-gray-900">{item.item}</span>
                  <span className="text-gray-500 ml-2">({item.category})</span>
                </div>
                <span className="font-semibold text-gray-900">
                  ${item.total.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

