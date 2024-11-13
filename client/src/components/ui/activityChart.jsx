import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Calendar, CalendarDays } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const SimpleCalendar = ({ selectedDate, onSelect, maxDate, minDate }) => {
  const [viewDate, setViewDate] = useState(new Date(selectedDate));
  const [calendarDays, setCalendarDays] = useState([]);
  
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 11 }, (_, i) => currentYear - 5 + i);

  useEffect(() => {
    const fetchData = async () => {
        setLoading(true);
        setError('');
        try {
            if (isRangeMode && dateRange.from && dateRange.to) {
                if (!validateDateRange(dateRange.from, dateRange.to)) {
                    setError('Date range cannot exceed 30 days');
                    setLoading(false);
                    return;
                }
                
                const response = await axios.get('/api/statistics/activity-range', {
                    params: {
                        startDate: dateRange.from.toISOString().split('T')[0],
                        endDate: dateRange.to.toISOString().split('T')[0]
                    }
                });
                
                setChartData(response.data);
            } else {
                const response = await axios.get('/api/statistics/activity', {
                    params: {
                        date: date.toISOString().split('T')[0]
                    }
                });
                
                setChartData(response.data);
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to fetch activity data');
            setChartData([]);
        } finally {
            setLoading(false);
        }
    };

    fetchData();
}, [date, dateRange.from, dateRange.to, isRangeMode]);


  const handleMonthChange = (monthName) => {
    const newDate = new Date(viewDate);
    newDate.setMonth(months.indexOf(monthName));
    setViewDate(newDate);
  };

  const handleYearChange = (year) => {
    const newDate = new Date(viewDate);
    newDate.setFullYear(parseInt(year));
    setViewDate(newDate);
  };

  const isDateSelectable = (date) => {
    if (maxDate && date > maxDate) return false;
    if (minDate && date < minDate) return false;
    return true;
  };

  return (
    <div className="p-4 bg-white min-w-[320px]">
      <div className="flex flex-col gap-2 mb-4">
        <div className="flex justify-between items-center gap-2">
          <Select
            value={months[viewDate.getMonth()]}
            onValueChange={handleMonthChange}
          >
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {months.map(month => (
                <SelectItem key={month} value={month}>
                  {month}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={viewDate.getFullYear().toString()}
            onValueChange={handleYearChange}
          >
            <SelectTrigger className="w-[100px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {years.map(year => (
                <SelectItem key={year} value={year.toString()}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
          <div key={day} className="text-center text-sm font-medium p-2 text-gray-600">
            {day}
          </div>
        ))}
        {calendarDays.flat().map((day, i) => {
          if (!day) return <div key={i} className="text-center p-2" />;
          
          const currentDate = new Date(viewDate.getFullYear(), viewDate.getMonth(), day);
          const isSelected = currentDate.toDateString() === selectedDate.toDateString();
          const selectable = isDateSelectable(currentDate);
          
          return (
            <div
              key={i}
              className={`text-center p-2 rounded cursor-pointer transition-colors
                ${isSelected ? 'bg-blue-100 hover:bg-blue-200' : 'hover:bg-gray-100'}
                ${!selectable ? 'opacity-50 cursor-not-allowed' : ''}
              `}
              onClick={() => selectable && onSelect(currentDate)}
            >
              {day}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const InteractiveLineChart = () => {
  const MAX_RANGE_DAYS = 30;

  const [isRangeMode, setIsRangeMode] = useState(false);
  const [date, setDate] = useState(new Date());
  const [dateRange, setDateRange] = useState({
    from: new Date(),
    to: new Date()
  });
  const [activeTab, setActiveTab] = useState("start");
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const generateHourlyData = (date) => {
    return Array.from({ length: 24 }, (_, hour) => ({
      date: date.toISOString().split('T')[0],
      hour: hour.toString().padStart(2, '0') + ':00',
      messages: Math.floor(Math.random() * 100) + 20
    }));
  };

  const generateDailyData = (date) => {
    return {
      date: date.toISOString().split('T')[0],
      messages: Math.floor(Math.random() * 1000) + 200,
      displayDate: formatDate(date)
    };
  };

  const validateDateRange = (start, end) => {
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= MAX_RANGE_DAYS;
  };

  useEffect(() => {
    setLoading(true);
    setError('');
    let newData = [];

    if (isRangeMode && dateRange.from && dateRange.to) {
      if (!validateDateRange(dateRange.from, dateRange.to)) {
        setError('Date range cannot exceed 30 days');
        setLoading(false);
        return;
      }

      const days = Math.ceil((dateRange.to - dateRange.from) / (1000 * 60 * 60 * 24)) + 1;
      for (let i = 0; i < days; i++) {
        const currentDate = new Date(dateRange.from);
        currentDate.setDate(dateRange.from.getDate() + i);
        newData.push(generateDailyData(currentDate));
      }
    } else {
      newData = generateHourlyData(date);
    }

    setChartData(newData);
    setLoading(false);
  }, [date, dateRange.from, dateRange.to, isRangeMode]);

  useEffect(() => {
    if (isRangeMode) {
      setDateRange(prev => ({
        ...prev,
        to: new Date(prev.from)
      }));
    }
  }, [isRangeMode]);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 border rounded shadow">
          {isRangeMode ? (
            <>
              <p className="font-medium">{payload[0].payload.displayDate}</p>
              <p className="text-blue-600">{`Messages: ${payload[0].value.toLocaleString()}`}</p>
            </>
          ) : (
            <>
              <p className="font-medium">{`Time: ${label}`}</p>
              <p className="text-blue-600">{`Messages: ${payload[0].value}`}</p>
              <p className="text-gray-600">{`Date: ${payload[0].payload.date}`}</p>
            </>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <Card className="w-full max-w-4xl">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>
            {isRangeMode ? "Daily Message Count" : "Hourly Message Count"}
          </CardTitle>
          <div className="flex gap-2">
            <Button
              variant={!isRangeMode ? "default" : "outline"}
              onClick={() => setIsRangeMode(false)}
              className="flex items-center gap-2"
            >
              <Calendar className="h-4 w-4" />
              Single Date
            </Button>
            <Button
              variant={isRangeMode ? "default" : "outline"}
              onClick={() => setIsRangeMode(true)}
              className="flex items-center gap-2"
            >
              <CalendarDays className="h-4 w-4" />
              Date Range
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-6">
          {error && (
            <div className="text-red-500 mb-2 text-sm">
              {error}
            </div>
          )}
          {isRangeMode ? (
            <div className="flex items-center gap-2">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-[280px] justify-start text-left">
                    <Calendar className="mr-2 h-4 w-4" />
                    {dateRange.from && dateRange.to ? (
                      <>
                        {formatDate(dateRange.from)} - {formatDate(dateRange.to)}
                      </>
                    ) : (
                      <span>Pick a date range</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Tabs defaultValue="start" className="w-full" onValueChange={setActiveTab}>
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="start">Start Date</TabsTrigger>
                      <TabsTrigger value="end">End Date</TabsTrigger>
                    </TabsList>
                    <TabsContent value="start">
                      <SimpleCalendar
                        selectedDate={dateRange.from}
                        maxDate={dateRange.to}
                        onSelect={(newDate) => {
                          setDateRange(prev => ({
                            ...prev,
                            from: newDate,
                            to: newDate > prev.to ? newDate : prev.to
                          }));
                          setActiveTab("end");
                        }}
                      />
                    </TabsContent>
                    <TabsContent value="end">
                      <SimpleCalendar
                        selectedDate={dateRange.to}
                        minDate={dateRange.from}
                        maxDate={new Date(dateRange.from.getTime() + (MAX_RANGE_DAYS * 24 * 60 * 60 * 1000))}
                        onSelect={(newDate) => {
                          if (validateDateRange(dateRange.from, newDate)) {
                            setDateRange(prev => ({
                              ...prev,
                              to: newDate < prev.from ? prev.from : newDate
                            }));
                            setError('');
                          } else {
                            setError('Date range cannot exceed 30 days');
                          }
                        }}
                      />
                    </TabsContent>
                  </Tabs>
                </PopoverContent>
              </Popover>
            </div>
          ) : (
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-[240px] justify-start text-left">
                  <Calendar className="mr-2 h-4 w-4" />
                  {date ? formatDate(date) : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <SimpleCalendar
                  selectedDate={date}
                  onSelect={setDate}
                />
              </PopoverContent>
            </Popover>
          )}
        </div>
        
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            {loading ? (
              <div className="flex items-center justify-center h-full">
                Loading...
              </div>
            ) : (
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey={isRangeMode ? "displayDate" : "hour"}
                  tick={{ fontSize: 12 }}
                  label={{ 
                    value: isRangeMode ? 'Date' : 'Hour of Day', 
                    position: 'insideBottom', 
                    offset: -5 
                  }}
                />
                <YAxis 
                  label={{ 
                    value: 'Number of Messages', 
                    angle: -90, 
                    position: 'insideLeft',
                    offset: 15
                  }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="messages"
                  name="Messages"
                  stroke="#2563eb"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            )}
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default InteractiveLineChart;