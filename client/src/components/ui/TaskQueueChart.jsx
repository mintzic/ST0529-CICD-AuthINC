import React from 'react';
import { TrendingUp } from "lucide-react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const chartConfig = {
  Processing: {
    label: "Processing",
    color: "#fbbf24" // Amber-400 for warning
  },
  Completed: {
    label: "Completed",
    color: "#22c55e" // Green-500 for success
  },
  Failed: {
    label: "Failed",
    color: "#ef4444" // Red-500 for destructive
  }
};

const data = [{
  name: 'Current Status',
  Processing: 47,
  Completed: 577,
  Failed: 15
}];

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-4 shadow-lg border rounded-lg">
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <span className="font-medium">{entry.name}:</span>
            <span>{entry.value}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

const TaskQueueChart = () => {
  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl">Task Queue Status</CardTitle>
        <p className="text-sm text-gray-500">
          Current distribution of tasks by status
        </p>
      </CardHeader>
      <CardContent>
        <div className="w-full overflow-x-auto">
          <AreaChart
            data={data}
            height={300}
            width={700}
            margin={{ top: 16, right: 16, bottom: 16, left: 16 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis 
              dataKey="name" 
              tick={{ fill: '#6b7280' }}
              tickLine={false}
            />
            <YAxis 
              tick={{ fill: '#6b7280' }}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Area
              type="monotone"
              dataKey="Processing"
              stackId="1"
              stroke={chartConfig.Processing.color}
              fill={chartConfig.Processing.color}
              fillOpacity={0.4}
              name="Processing"
            />
            <Area
              type="monotone"
              dataKey="Completed"
              stackId="1"
              stroke={chartConfig.Completed.color}
              fill={chartConfig.Completed.color}
              fillOpacity={0.4}
              name="Completed"
            />
            <Area
              type="monotone"
              dataKey="Failed"
              stackId="1"
              stroke={chartConfig.Failed.color}
              fill={chartConfig.Failed.color}
              fillOpacity={0.4}
              name="Failed"
            />
          </AreaChart>
        </div>
        <div className="flex items-center gap-2 mt-4 text-sm text-gray-600">
          <TrendingUp className="h-4 w-4" />
          <span>Real-time status distribution</span>
        </div>
      </CardContent>
    </Card>
  );
};

export default TaskQueueChart;