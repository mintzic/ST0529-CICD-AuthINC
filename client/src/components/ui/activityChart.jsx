  import React, { useState, useEffect } from 'react';
  import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
  import { Calendar, CalendarDays } from 'lucide-react';
  import { Button } from "@/components/ui/button";
  import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
  import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
  import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
  import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
  import axios from 'axios';

  const SimpleCalendar = ({ selectedDate, onSelect, maxDate, minDate }) => {
    const [viewDate, setViewDate] = useState(() => {
      const date = new Date(selectedDate);
      return new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    });
    const [calendarDays, setCalendarDays] = useState([]);
    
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
  
    const handleMonthChange = (monthName) => {
      const newDate = new Date(Date.UTC(
        viewDate.getUTCFullYear(),
        months.indexOf(monthName),
        viewDate.getUTCDate()
      ));
      setViewDate(newDate);
    };
  
    const handleYearChange = (year) => {
      const newDate = new Date(Date.UTC(
        parseInt(year),
        viewDate.getUTCMonth(),
        viewDate.getUTCDate()
      ));
      setViewDate(newDate);
    };
  
    const isDateSelectable = (date) => {
      if (maxDate && date > maxDate) return false;
      return true;
    };
  
    return (
      <div className="p-4 bg-white min-w-[320px]">
        <div className="flex flex-col gap-2 mb-4">
          <div className="flex justify-between items-center gap-2">
            <Select
              value={months[viewDate.getUTCMonth()]}
              onValueChange={handleMonthChange}
            >
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="max-h-[200px] overflow-y-auto">
                {months.map(month => (
                  <SelectItem key={month} value={month}>
                    {month}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={viewDate.getUTCFullYear().toString()}
              onValueChange={handleYearChange}
            >
              <SelectTrigger className="w-[100px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="max-h-[200px] overflow-y-auto">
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
            
            const currentDate = new Date(Date.UTC(
              viewDate.getUTCFullYear(),
              viewDate.getUTCMonth(),
              day
            ));
            
            const isSelected = currentDate.toISOString().split('T')[0] === 
                              new Date(selectedDate).toISOString().split('T')[0];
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

    const ActivityChart = () => {
      const MAX_RANGE_DAYS = 30;
    
      const [isRangeMode, setIsRangeMode] = useState(false);
      const [date, setDate] = useState(() => {
        const now = new Date();
        return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
      });
      
      const [dateRange, setDateRange] = useState(() => {
        const now = new Date();
        const utcNow = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
        return {
          from: utcNow,
          to: utcNow
        };
      });
      
      const [activeTab, setActiveTab] = useState("start");
      const [chartData, setChartData] = useState([]);
      const [loading, setLoading] = useState(false);
      const [error, setError] = useState('');
    
      const formatDate = (date) => {
        return date.toLocaleDateString('en-US', { 
          year: 'numeric', 
          month: 'short', 
          day: 'numeric',
          timeZone: 'UTC'
        });
      };
    
      const validateDateRange = (start, end) => {
        const diffTime = Math.abs(end - start);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays <= MAX_RANGE_DAYS;
      };
    
      const fetchData = async () => {
        console.log('Fetching data:', {
          mode: isRangeMode ? 'range' : 'single',
          date: date.toISOString(),
          dateRange: isRangeMode ? {
            from: dateRange.from.toISOString(),
            to: dateRange.to.toISOString()
          } : null
        });
    
        setLoading(true);
        setError('');
        
        try {
          if (isRangeMode && dateRange.from && dateRange.to) {
            const utcStartDate = new Date(Date.UTC(
              dateRange.from.getFullYear(),
              dateRange.from.getMonth(),
              dateRange.from.getDate()
            ));
            
            const utcEndDate = new Date(Date.UTC(
              dateRange.to.getFullYear(),
              dateRange.to.getMonth(),
              dateRange.to.getDate()
            ));
    
            const params = {
              startDate: utcStartDate.toISOString().split('T')[0],
              endDate: utcEndDate.toISOString().split('T')[0]
            };
    
            console.log('Range API request:', params);
            
            const response = await axios.get(`http://localhost:3000/api/s/r`, { params });
            console.log('Range API response:', response.data);
    
            const formattedData = response.data.map(item => ({
              ...item,
              displayDate: new Date(item.date).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                timeZone: 'UTC'
              })
            }));
            
            console.log('Formatted range data:', formattedData);
            setChartData(formattedData);
          } else {
            const utcDate = new Date(Date.UTC(
              date.getFullYear(),
              date.getMonth(),
              date.getDate()
            ));
    
            console.log('Single date API request:', utcDate.toISOString().split('T')[0]);
            
            const response = await axios.get(`http://localhost:3000/api/s/s`, {
              params: {
                date: utcDate.toISOString().split('T')[0]
              }
            });
            
            console.log('Single date API response:', response.data);
            setChartData(response.data);
          }
        } catch (err) {
          console.error('API Error:', {
            message: err.message,
            response: err.response?.data,
            status: err.response?.status
          });
          setError(err.response?.data?.error || 'Failed to fetch activity data');
          setChartData([]);
        } finally {
          setLoading(false);
        }
      };
    
      useEffect(() => {
        fetchData();
      }, [date, dateRange.from, dateRange.to, isRangeMode]);
    
      useEffect(() => {
        console.log('Mode changed:', isRangeMode);
        if (isRangeMode) {
          const tomorrow = new Date(date);
          tomorrow.setDate(tomorrow.getDate() + 1);
          setDateRange({
            from: date,
            to: tomorrow
          });
        }
      }, [isRangeMode]);
    
      const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
          return (
            <div className="bg-white p-4 border rounded shadow">
              {isRangeMode ? (
                <>
                  <p className="font-medium">{payload[0].payload.displayDate}</p>
                  <p className="text-blue-600">{`Messages: ${payload[0].value}`}</p>
                </>
              ) : (
                <>
                  <p className="font-medium">{`Time: ${label}`}</p>
                  <p className="text-blue-600">{`Messages: ${payload[0].value}`}</p>
                  <p className="text-gray-600">{`Date: ${formatDate(new Date(payload[0].payload.date))}`}</p>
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
                  <div className="text-xs mt-1 text-gray-500">
                    Mode: {isRangeMode ? 'Range' : 'Single'}
                    {isRangeMode && ` | ${formatDate(dateRange.from)} - ${formatDate(dateRange.to)}`}
                  </div>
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
                              console.log('Selected start date:', newDate.toISOString());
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
                              console.log('Selected end date:', newDate.toISOString());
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
                      onSelect={(newDate) => {
                        console.log('Selected single date:', newDate.toISOString());
                        setDate(newDate);
                      }}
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
    
    export default ActivityChart; 