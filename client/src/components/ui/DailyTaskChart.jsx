import React, { useState, useEffect } from "react";
import { Label, Pie, PieChart, Sector, Cell, Tooltip } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CalendarIcon } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";
import { ChartContainer, ChartStyle, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import axios from 'axios';

const SimpleCalendar = ({ selectedDate, onSelect }) => {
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

        // Fill in the days before the first day of the month
        if (startDay > 0) {
            const prevMonth = new Date(Date.UTC(viewDate.getUTCFullYear(), viewDate.getUTCMonth(), 0));
            const prevMonthDays = prevMonth.getUTCDate();
            for (let i = 0; i < startDay; i++) {
                week[i] = { day: prevMonthDays - startDay + i + 1, isCurrentMonth: false };
            }
        }

        days.forEach((day) => {
            const dayIndex = (startDay + day - 1) % 7;
            if (dayIndex === 0 && day !== 1) {
                weeks.push(week);
                week = Array(7).fill(null);
            }
            week[dayIndex] = { day, isCurrentMonth: true };
        });

        // Fill in the remaining days of the last week
        const lastWeekIndex = week.findIndex(d => d === null);
        if (lastWeekIndex !== -1) {
            for (let i = lastWeekIndex; i < 7; i++) {
                week[i] = { day: i - lastWeekIndex + 1, isCurrentMonth: false };
            }
        }
        weeks.push(week);

        setCalendarDays(weeks);
    }, [viewDate]);

    const isSelected = (day) => {
        if (!day.isCurrentMonth) return false;
        const currentDate = new Date(Date.UTC(
            viewDate.getUTCFullYear(),
            viewDate.getUTCMonth(),
            day.day
        ));
        return currentDate.toISOString().split('T')[0] === selectedDate.toISOString().split('T')[0];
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
                                    1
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
                                    1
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
                    {calendarDays.flat().map((dayInfo, i) => {
                        if (!dayInfo) return <div key={i} className="text-center p-1" />;

                        const currentDate = new Date(Date.UTC(
                            viewDate.getUTCFullYear(),
                            viewDate.getUTCMonth(),
                            dayInfo.day
                        ));

                        const selected = isSelected(dayInfo);
                        const isToday = currentDate.toISOString().split('T')[0] === new Date().toISOString().split('T')[0];
                        const isFuture = currentDate > new Date();

                        return (
                            <div
                                key={i}
                                className={`
                                    text-center p-1 text-sm rounded cursor-pointer transition-colors
                                    ${selected ? 'bg-blue-200 font-bold' : 'hover:bg-gray-100'}
                                    ${isToday ? 'border border-blue-300' : ''}
                                    ${isFuture ? 'opacity-50 cursor-not-allowed' : ''}
                                    ${!dayInfo.isCurrentMonth ? 'text-gray-400' : ''}
                                `}
                                onClick={() => !isFuture && dayInfo.isCurrentMonth && onSelect(currentDate)}
                            >
                                {dayInfo.day}
                            </div>
                        );
                    })}
                </div>
                <div className="mt-2 text-xs text-gray-600 text-center">
                    Selected: {format(selectedDate, "PPP")}
                </div>
            </CardContent>
        </Card>
    );
};

function DailyTaskChart() {
    console.log("DailyTaskChart mounting"); // Debug mount

    const [data, setData] = useState([]);
    const [selectedStatus, setSelectedStatus] = useState('Processing');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [date, setDate] = useState(new Date());
    const [retryCount, setRetryCount] = useState(0);
    const id = "daily-task-pie";

    useEffect(() => {
        console.log("DailyTaskChart useEffect running"); // Debug useEffect
        const fetchData = async () => {
            try {
                setLoading(true);
                setError(null);
                const formattedDate = format(date, 'yyyy-MM-dd');
                console.log("Fetching data for date:", formattedDate); // Debug API call
                
                const response = await axios.get('/api/s/d', {
                    params: { date: formattedDate }
                });

                console.log("API response:", response.data); // Debug response

                if (response.data) {
                    setData(response.data);
                }
            } catch (error) {
                console.error('Error details:', error.response || error); // Detailed error logging
                if (retryCount < 3) {
                    setRetryCount(prev => prev + 1);
                    setTimeout(() => fetchData(), 1000 * (retryCount + 1));
                } else {
                    setError('Failed to load task statistics. Please try again later.');
                }
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [date, retryCount]);

    useEffect(() => {
        setRetryCount(0);
        fetchData(date);
    }, [date]);

    const handleDateChange = (newDate) => {
        setDate(newDate);
    };

    const placeholderData = [
        { status: "Processing", count: 10, fill: "hsl(var(--chart-1))" },
        { status: "Completed", count: 20, fill: "hsl(var(--chart-2))" },
        { status: "Failed", count: 5, fill: "hsl(var(--chart-3))" }
    ];
    console.log("Current render state:", { loading, error, data }); // Debug render state

    const activeIndex = React.useMemo(
        () => data.findIndex((item) => item.status === selectedStatus),
        [data, selectedStatus]
    );

    const totalTasks = data.reduce((sum, item) => sum + item.count, 0);

    if (loading) {
        return (
            <Card className="w-full max-w-4xl">
                <CardContent className="flex justify-center items-center h-64">
                    <div className="flex flex-col items-center gap-2">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                        <div>Loading task statistics...</div>
                    </div>
                </CardContent>
            </Card>
        );
    }

    if (error) {
        return (
            <Card className="w-full max-w-4xl">
                <CardContent className="flex justify-center items-center h-64">
                    <div className="flex flex-col items-center gap-4">
                        <div className="text-red-500">{error}</div>
                        <Button 
                            onClick={() => {
                                setRetryCount(0);
                                fetchData(date);
                            }}
                            variant="outline"
                        >
                            Retry
                        </Button>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="w-full max-w-4xl">
            <ChartStyle id={id} config={chartConfig} />
            <CardHeader className="flex flex-row items-center justify-between pb-0">
                <div className="grid gap-1">
                    <CardTitle>Daily Task Status</CardTitle>
                    <CardDescription>
                        Task Queue Status Distribution for {format(date, "PPP")}
                    </CardDescription>
                </div>
                <Popover>
                    <PopoverTrigger asChild>
                        <Button
                            variant="outline"
                            className="w-[240px] justify-start text-left font-normal"
                        >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {format(date, "PPP")}
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="end">
                        <SimpleCalendar
                            selectedDate={date}
                            onSelect={handleDateChange}
                        />
                    </PopoverContent>
                </Popover>
            </CardHeader>
            <CardContent className="flex flex-1 justify-center pb-4">
                <ChartContainer
                    id={id}
                    className="mx-auto aspect-square w-full max-w-[300px]"
                >
                    <PieChart>
                        <ChartTooltip
                            content={({ payload }) => {
                                if (payload && payload[0]) {
                                    const { status, count } = payload[0].payload;
                                    return (
                                        <div className="rounded-lg bg-white p-2 shadow-md">
                                            <div className="font-medium">{status}</div>
                                            <div>{count.toLocaleString()} tasks</div>
                                            <div className="text-sm text-gray-500">
                                                {((count / totalTasks) * 100).toFixed(1)}%
                                            </div>
                                        </div>
                                    );
                                }
                                return null;
                            }}
                        />
                        <Pie
                            data={data}
                            dataKey="count"
                            nameKey="status"
                            innerRadius={60}
                            outerRadius={80}
                            strokeWidth={5}
                            activeIndex={activeIndex}
                            activeShape={({
                                cx,
                                cy,
                                innerRadius,
                                outerRadius,
                                startAngle,
                                endAngle,
                                fill
                            }) => (
                                <g>
                                    <Sector
                                        cx={cx}
                                        cy={cy}
                                        innerRadius={innerRadius}
                                        outerRadius={outerRadius + 10}
                                        startAngle={startAngle}
                                        endAngle={endAngle}
                                        fill={fill}
                                    />
                                    <Sector
                                        cx={cx}
                                        cy={cy}
                                        innerRadius={outerRadius + 12}
                                        outerRadius={outerRadius + 25}
                                        startAngle={startAngle}
                                        endAngle={endAngle}
                                        fill={fill}
                                    />
                                </g>
                            )}
                            onMouseEnter={(_, index) => {
                                setSelectedStatus(data[index].status);
                            }}
                        >
                            {data.map((entry, index) => (
                                <Cell 
                                    key={`cell-${index}`} 
                                    fill={entry.fill}
                                    strokeWidth={0}
                                />
                            ))}
                            <Label
                                content={({ viewBox: { cx, cy } }) => (
                                    <text
                                        x={cx}
                                        y={cy}
                                        textAnchor="middle"
                                        dominantBaseline="middle"
                                    >
                                        <tspan
                                            x={cx}
                                            y={cy}
                                            className="fill-foreground text-3xl font-bold"
                                        >
                                            {totalTasks.toLocaleString()}
                                        </tspan>
                                        <tspan
                                            x={cx}
                                            y={cy + 24}
                                            className="fill-muted-foreground text-sm"
                                        >
                                            Total Tasks
                                        </tspan>
                                    </text>
                                )}
                            />
                        </Pie>
                    </PieChart>
                </ChartContainer>
            </CardContent>
        </Card>
    );
}
const chartConfig = {
    Processing: {
        label: "Processing",
        color: "hsl(var(--chart-1))"
    },
    Completed: {
        label: "Completed",
        color: "hsl(var(--chart-2))"
    },
    Failed: {
        label: "Failed",
        color: "hsl(var(--chart-3))"
    }
};

export default DailyTaskChart;