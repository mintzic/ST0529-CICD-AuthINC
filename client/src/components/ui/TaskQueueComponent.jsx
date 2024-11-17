import React, { useState, useEffect } from 'react';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Calendar } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import axios from 'axios';

// Calendar Component
const SimpleCalendar = ({ selectedRange, onSelect }) => {
  const [viewDate, setViewDate] = useState(() => {
    const date = new Date(selectedRange.from);
    return new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  });
  const [calendarDays, setCalendarDays] = useState([]);
  const [rangeStart, setRangeStart] = useState(selectedRange.from);
  
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 11 }, (_, i) => currentYear - 5 + i);

  useEffect(() => {
    const startOfMonth = new Date(Date.UTC(viewDate.getUTCFullYear(), viewDate.getUTCMonth(), 1));
    const daysInMonth = new Date(Date.UTC(viewDate.getUTCFullYear(), viewDate.getUTCMonth() + 1, 0)).getUTCDate();
    const startDay = startOfMonth.getUTCDay();
    
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    const weeks = [];
    let week = Array(7).fill(null);
    
    days.forEach((day) => {
      const dayIndex = (startDay + day - 1) % 7;
      if (dayIndex === 0 && day !== 1) {
        weeks.push(week);
        week = Array(7).fill(null);
      }
      week[dayIndex] = day;
      if (day === daysInMonth) {
        weeks.push(week);
      }
    });

    setCalendarDays(weeks);
  }, [viewDate]);

  const isInRange = (date) => {
    if (!selectedRange.from || !selectedRange.to) return false;
    return date >= selectedRange.from && date <= selectedRange.to;
  };

  const handleDateClick = (date) => {
    if (!rangeStart) {
      setRangeStart(date);
      onSelect({ from: date, to: date });
    } else {
      if (date < rangeStart) {
        onSelect({ from: date, to: rangeStart });
      } else {
        onSelect({ from: rangeStart, to: date });
      }
      setRangeStart(null);
    }
  };

  return (
    <Card className="w-[300px]">
      <CardContent className="p-2">
        <div className="flex flex-col gap-1 mb-2">
          <div className="flex justify-between items-center gap-2">
            <Select
              value={months[viewDate.getUTCMonth()]}
              onValueChange={(monthName) => {
                const newDate = new Date(Date.UTC(
                  viewDate.getUTCFullYear(),
                  months.indexOf(monthName),
                  viewDate.getUTCDate()
                ));
                setViewDate(newDate);
              }}
            >
              <SelectTrigger className="w-[110px] h-8 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {months.map(month => (
                  <SelectItem key={month} value={month} className="text-sm">
                    {month}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={viewDate.getUTCFullYear().toString()}
              onValueChange={(year) => {
                const newDate = new Date(Date.UTC(
                  parseInt(year),
                  viewDate.getUTCMonth(),
                  viewDate.getUTCDate()
                ));
                setViewDate(newDate);
              }}
            >
              <SelectTrigger className="w-[80px] h-8 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {years.map(year => (
                  <SelectItem key={year} value={year.toString()} className="text-sm">
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="grid grid-cols-7 gap-0.5">
          {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
            <div key={day} className="text-center text-xs font-medium p-1 text-gray-600">
              {day}
            </div>
          ))}
          {calendarDays.flat().map((day, i) => {
            if (!day) return <div key={i} className="text-center p-1" />;
            
            const currentDate = new Date(Date.UTC(
              viewDate.getUTCFullYear(),
              viewDate.getUTCMonth(),
              day
            ));
            
            const isSelected = isInRange(currentDate);
            const isRangeStart = currentDate.toISOString().split('T')[0] === selectedRange.from?.toISOString().split('T')[0];
            const isRangeEnd = currentDate.toISOString().split('T')[0] === selectedRange.to?.toISOString().split('T')[0];
            
            return (
              <div
                key={i}
                className={`text-center p-1 text-sm rounded cursor-pointer transition-colors
                  ${isSelected ? 'bg-blue-100' : 'hover:bg-gray-100'}
                  ${isRangeStart ? 'bg-blue-200 rounded-l' : ''}
                  ${isRangeEnd ? 'bg-blue-200 rounded-r' : ''}
                `}
                onClick={() => handleDateClick(currentDate)}
              >
                {day}
              </div>
            );
          })}
        </div>
        <div className="mt-2 text-xs text-gray-600">
          {selectedRange.from && selectedRange.to ? (
            <div className="flex justify-between items-center">
              <span>From: {selectedRange.from.toLocaleDateString()}</span>
              <span>To: {selectedRange.to.toLocaleDateString()}</span>
            </div>
          ) : (
            <span>Click to select range</span>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

// Main Component
const TaskQueueComponent = () => {
  const [dateRange, setDateRange] = useState(() => {
    const now = new Date();
    const startOfMonth = new Date(Date.UTC(now.getFullYear(), now.getMonth(), 1));
    const utcNow = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
    return {
      from: startOfMonth,
      to: utcNow
    };
  });
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const chartConfig = {
    Processing: { color: "#fbbf24" },
    Completed: { color: "#22c55e" },
    Failed: { color: "#ef4444" }
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      timeZone: 'UTC'
    });
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = {
        startDate: dateRange.from.toISOString().split('T')[0],
        endDate: dateRange.to.toISOString().split('T')[0]
      };
      
      const response = await axios.get('http://localhost:3000/api/s/q', { params });
      setData(response.data);
    } catch (err) {
      console.error('API Error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [dateRange.from, dateRange.to]);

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

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Task Queue Status</CardTitle>
          <Popover>
            <PopoverTrigger asChild>
              <Button 
                variant="outline" 
                className="flex items-center gap-2 h-8 px-3 text-sm"
              >
                <Calendar className="h-4 w-4" />
                <span>{formatDate(dateRange.from)} - {formatDate(dateRange.to)}</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent 
              className="w-auto p-0" 
              align="end"
            >
              <SimpleCalendar
                selectedRange={dateRange}
                onSelect={setDateRange}
              />
            </PopoverContent>
          </Popover>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            {loading ? (
              <div className="flex items-center justify-center h-full">
                Loading...
              </div>
            ) : (
              <AreaChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="date"
                  tick={{ fontSize: 12 }}
                />
                <YAxis 
                  label={{ 
                    value: 'Number of Tasks', 
                    angle: -90, 
                    position: 'insideLeft',
                    offset: 15
                  }}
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
            )}
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default TaskQueueComponent;