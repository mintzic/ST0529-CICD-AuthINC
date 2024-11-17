import React from 'react';
import { Legend, Tooltip } from 'recharts';

export function ChartContainer({ children, config }) {
  return (
    <div className="w-full" style={{ '--chart-1': '215 95% 50%', '--chart-2': '142 72% 50%' }}>
      {React.cloneElement(children, {
        style: {
          '--color-processing': config.Processing.color,
          '--color-completed': config.Completed.color,
          '--color-failed': config.Failed.color,
        },
      })}
    </div>
  );
}

export function ChartLegend(props) {
  return <Legend {...props} />;
}

export function ChartLegendContent() {
  return function CustomLegend({ payload }) {
    if (!payload) return null;

    return (
      <div className="flex gap-4 justify-center mt-2">
        {payload.map((entry, index) => (
          <div key={`item-${index}`} className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-sm">{entry.value}</span>
          </div>
        ))}
      </div>
    );
  };
}

export function ChartTooltip(props) {
  return <Tooltip {...props} />;
}

export function ChartTooltipContent() {
  return function CustomTooltip({ active, payload }) {
    if (!active || !payload) return null;

    return (
      <div className="bg-background border rounded-lg shadow-lg p-2">
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center gap-2">
            <div
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <span className="font-medium">{entry.name}:</span>
            <span>{entry.value}</span>
          </div>
        ))}
      </div>
    );
  };
}