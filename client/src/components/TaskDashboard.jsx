import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

const defaultChartData = {
  labels: [],
  datasets: [{
    data: [],
    backgroundColor: [],
    hoverBackgroundColor: []
  }]
};

const TaskDashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [taskStatuses, setTaskStatuses] = useState([]);
  const [chartData, setChartData] = useState({ 
    priority: defaultChartData, 
    status: defaultChartData 
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [priority, setPriority] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [taskStatusFilter, setTaskStatusFilter] = useState('');

  // Fetch tasks whenever a filter changes
  useEffect(() => {
    fetchTasks();
  }, [priority, selectedDate, taskStatusFilter]);

  const fetchTasks = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const filters = {
        priority: priority,
        date: selectedDate,
        status: taskStatusFilter
      };

      const response = await axios.get(`${import.meta.env.VITE_G2_API_URL}api/t/t`, {
        params: {
          ...filters,
          take: 100
        }
      });
      
      setTasks(response.data.tasks);
      setTaskStatuses(response.data.taskStatuses);
      processChartData(response.data.tasks, response.data.taskStatuses);
    } catch (error) {
      setError('Failed to fetch tasks. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  const processChartData = (tasks, statuses) => {
    const priorityCounts = {};
    const statusCounts = {};

    tasks.forEach((task, index) => {
      priorityCounts[task.priority] = (priorityCounts[task.priority] || 0) + 1;
      statusCounts[statuses[index]] = (statusCounts[statuses[index]] || 0) + 1;
    });

    const priorityData = {
      labels: Object.keys(priorityCounts),
      datasets: [{
        data: Object.values(priorityCounts),
        backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0'],
        hoverBackgroundColor: ['#FF3B57', '#1E90FF', '#FFEB3B', '#009688']
      }]
    };

    const statusData = {
      labels: Object.keys(statusCounts),
      datasets: [{
        label: 'Number of Tasks',
        data: Object.values(statusCounts),
        backgroundColor:  ['#FFB347', '#5AB3F5', '#66D4D4', '#FF7A98'],
        hoverBackgroundColor: ['#FFA500', '#36A2EB', '#4BC0C0', '#FF6384'],
        borderColor: ['#FFA500', '#36A2EB', '#4BC0C0', '#FF6384'],
        borderWidth: 1
      }]
    };

    setChartData({
      priority: priorityData,
      status: statusData
    });
  };

  const handlePriorityChange = (e) => {
    setPriority(e.target.value);
  };

  const handleDateChange = (e) => {
    setSelectedDate(e.target.value);
  };

  const handleTaskStatusFilterChange = (e) => {
    setTaskStatusFilter(e.target.value);
  };

  const handleClearFilters = () => {
    setPriority("");
    setSelectedDate("");
    setTaskStatusFilter("");
  };

  const barOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom',
      },
      title: {
        display: true
      },
    },
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Task Dashboard</h1>
      <div className="grid grid-cols-1 mb-5 sm:grid-cols-4 gap-4 max-w-4xl w-full">
          <div>
            <label htmlFor="filterPriority" className="block text-sm font-medium text-gray-700">
              Filter by Priority:
            </label>
            <select
              id="filterPriority"
              value={priority}
              onChange={handlePriorityChange}
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
            >
              <option value="">All Priorities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Critical">Critical</option>
            </select>
          </div>
          <div>
            <label htmlFor="filterTaskStatus" className="block text-sm font-medium text-gray-700">
              Filter by Status:
            </label>
            <select
              id="filterTaskStatus"
              value={taskStatusFilter}
              onChange={handleTaskStatusFilterChange}
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
            >
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Processing">Processing</option>
              <option value="Completed">Completed</option>
              <option value="Failed">Failed</option>
            </select>
          </div>
          <div>
            <label htmlFor="filterDate" className="block text-sm font-medium text-gray-700">
              Filter by Date:
            </label>
            <input
              type="date"
              id="filterDate"
              value={selectedDate}
              onChange={handleDateChange}
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
            />
          </div>
          <div className="flex items-end">
            <button
              type="button"
              onClick={handleClearFilters}
              className="w-full inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Clear Filters
            </button>
          </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div className="border rounded p-4">
          <h2 className="text-xl font-semibold mb-2">Tasks by Priority</h2>
          <div className="h-[300px]">
            {chartData.priority.labels.length > 0 ? (
              <Pie data={chartData.priority} options={{ maintainAspectRatio: false }} />
            ) : (
              <div>No data available</div>
            )}
          </div>
        </div>

        <div className="border rounded p-4">
          <h2 className="text-xl font-semibold mb-2">Tasks by Status</h2>
          <div className="h-[300px]">
            {chartData.status.labels.length > 0 ? (
              <Bar data={chartData.status} options={{ ...barOptions, maintainAspectRatio: false }} />
            ) : (
              <div>No data available</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskDashboard;
