import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const TaskUseChart = () => {
    const [data, setData] = useState([]);
    const [selectedPriority, setSelectedPriority] = useState('All');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {

            const response = await fetch('http://localhost:3000/api/s/n');
            if (!response.ok) {
                throw new Error('Failed to fetch data');
            }
            const result = await response.json();
            setData(result.count);
            setLoading(false);
        } catch (err) {
            setError('Failed to load task statistics');
            setLoading(false);
            console.error('Error fetching task data:', err);
        }
    };

    const getFilteredData = () => {
        if (selectedPriority === 'All') {
            const combinedData = {};
            data.forEach(item => {
                if (!combinedData[item.taskName]) {
                    combinedData[item.taskName] = { taskName: item.taskName, count: 0 };
                }
                combinedData[item.taskName].count += item.count;
            });
            // Sort by count in descending order
            return Object.values(combinedData).sort((a, b) => b.count - a.count);
        }

        return data
            .filter(item => item.priority === selectedPriority)
            .map(item => ({
                taskName: item.taskName,
                count: item.count
            }))
            .sort((a, b) => b.count - a.count);
    };

    const COLORS = {
        'All': '#10B981',    // Emerald-500
        'High': '#F97316',   // Orange-500
        'Low': '#0D9488'     // Teal-600
    };

    if (loading) return (
        <Card className="w-full max-w-4xl">
            <CardContent className="flex justify-center items-center h-64">
                Loading task statistics...
            </CardContent>
        </Card>
    );

    if (error) return (
        <Card className="w-full max-w-4xl">
            <CardContent className="flex justify-center items-center h-64 text-red-500">
                {error}
            </CardContent>
        </Card>
    );

    return (
        <Card className="w-full max-w-4xl">
            <CardHeader>
                <CardTitle>Task Usage Statistics</CardTitle>
                <div className="flex gap-2">
                    {['All', 'High', 'Low'].map(priority => (
                        <Button
                            key={priority}
                            onClick={() => setSelectedPriority(priority)}
                            variant={selectedPriority === priority ? "default" : "outline"}
                            className="px-4 py-2"
                        >
                            {priority} Priority
                        </Button>
                    ))}
                </div>
            </CardHeader>
            <CardContent>
                <div className="w-full overflow-x-auto">
                    <BarChart
                        width={800}
                        height={400}
                        data={getFilteredData()}
                        layout="vertical"
                        margin={{
                            top: 20,
                            right: 30,
                            left: 100,
                            bottom: 5,
                        }}
                    >
                        <CartesianGrid 
                            strokeDasharray="3 3" 
                            horizontal={true}
                            vertical={false}
                            className="opacity-30"
                        />
                        <XAxis
                            type="number"
                            tick={{ fill: '#666' }}
                        />
                        <YAxis
                            type="category"
                            dataKey="taskName"
                            tick={{ fill: '#666' }}
                            width={90}
                        />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                                border: '1px solid #ccc',
                                borderRadius: '6px'
                            }}
                            cursor={{ fill: 'rgba(0, 0, 0, 0.1)' }}
                        />
                        <Bar
                            dataKey="count"
                            fill={COLORS[selectedPriority]}
                            radius={[0, 4, 4, 0]}  // Rounded corners on right side
                            barSize={30}
                        />
                    </BarChart>
                </div>
            </CardContent>
        </Card>
    );
};

export default TaskUseChart;