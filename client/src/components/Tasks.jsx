import { useState, useEffect } from "react";
import "tailwindcss/tailwind.css";
import axios from "axios";

const getStatusBadge = (status) => {
  switch (status) {
    case "pending":
      return (
        <span className="inline-flex items-center px-3 py-0.5 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
          Pending
        </span>
      );
    case "in progress":
      return (
        <span className="inline-flex items-center px-3 py-0.5 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
          In Progress
        </span>
      );
    case "completed":
      return (
        <span className="inline-flex items-center px-3 py-0.5 rounded-full text-sm font-medium bg-green-100 text-green-800">
          Completed
        </span>
      );
    case "failed":
      return (
        <span className="inline-flex items-center px-3 py-0.5 rounded-full text-sm font-medium bg-red-100 text-red-800">
          Failed
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center px-3 py-0.5 rounded-full text-sm font-medium bg-gray-100 text-gray-800">
          {status}
        </span>
      );
  }
};

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [taskQueue, setTaskQueue] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [queueCursor, setQueueCursor] = useState(null);
  const [expandedTaskId, setExpandedTaskId] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [sortOption, setSortOption] = useState("");

  useEffect(() => {
    console.log("fetching tasks");
    fetchTasks();
  }, []);

  const fetchTasks = async (newCursor = null) => {
    try {
      const response = await axios.get("https://authinc-inc2024-group2.onrender.com/api/t/t", {
        data: {
          cursor: newCursor,
          take: 10
        },
        headers: {
          'Content-Type': 'application/json'
        }
      });
      if (newCursor) {
        setTasks(prev => [...prev, ...response.data.tasks]);
      } else {
        setTasks(response.data.tasks);
      }
      setCursor(response.data.cursor);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchTaskQueue = async (task_id, newCursor = null) => {
    try {
      console.log("fetching task_id in task queue", task_id);
      const response = await axios({
        method: "GET",
        url: "https://authinc-inc2024-group2.onrender.com/api/t/q/i",
        data: {
          id: task_id,
          cursor: newCursor
          // take: 5
        },
        headers: {
          'Content-Type': 'application/json'
        }
      });
      console.log("data", response);
      if (newCursor) {
        setTaskQueue(prev => [...prev, ...response.data.taskQueues]);
      } else {
        setTaskQueue(response.data.taskQueues);
      }
      setQueueCursor(response.data.cursor);
    } catch (error) {
      console.error("Error fetching task queue:", error);
    }
  };

  const handleTaskClick = async (task) => {
    if (expandedTaskId === task.task_id) {
      setExpandedTaskId(null);
      setTaskQueue([]);
    } else {
      setExpandedTaskId(task.task_id);
      setQueueCursor(null);
      await fetchTaskQueue(task.task_id);
    }
  };

  const handleLoadMoreTasks = async () => {
    if (cursor) {
      await fetchTasks(cursor);
    }
  };

  const handleLoadMoreQueue = async () => {
    if (expandedTaskId && queueCursor) {
      await fetchTaskQueue(expandedTaskId, queueCursor);
    }
  };

  const handleStatusChange = (e) => setSelectedStatus(e.target.value);
  const handleDateChange = (e) => setSelectedDate(e.target.value);
  const handleSortChange = (e) => setSortOption(e.target.value);
  const handleClearFilters = () => {
    setSelectedStatus("");
    setSelectedDate("");
    setSortOption("");
  };

  const filteredTasks = tasks.filter((task) => {
    return (
      (selectedStatus ? task.status === selectedStatus : true) &&
      (selectedDate ? new Date(task.created_at).toISOString().split("T")[0] === selectedDate : true)
    );
  });

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    switch (sortOption) {
      case "latest":
        return new Date(b.created_at) - new Date(a.created_at);
      case "earliest":
        return new Date(a.created_at) - new Date(b.created_at);
      case "A-Z":
        return a.task_name.localeCompare(b.task_name);
      case "Z-A":
        return b.task_name.localeCompare(a.task_name);
      default:
        return 0;
    }
  });

  return (
    <div className="mt-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="text-center">
        <h1 className="text-5xl font-bold mb-8">Tasks</h1>
      </div>
      <div className="flex justify-center mb-8">
        <form className="grid grid-cols-1 sm:grid-cols-4 gap-4 max-w-4xl w-full">
          <div>
            <label htmlFor="filterStatus" className="block text-sm font-medium text-gray-700">
              Filter by Status:
            </label>
            <select
              id="filterStatus"
              value={selectedStatus}
              onChange={handleStatusChange}
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="in progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="failed">Failed</option>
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
          <div>
            <label htmlFor="sortOptions" className="block text-sm font-medium text-gray-700">
              Sort by:
            </label>
            <select
              id="sortOptions"
              value={sortOption}
              onChange={handleSortChange}
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
            >
              <option value="">None</option>
              <option value="latest">Latest</option>
              <option value="earliest">Earliest</option>
              <option value="A-Z">A-Z</option>
              <option value="Z-A">Z-A</option>
            </select>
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
        </form>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                No.
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Task Name
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Created On
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Time
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Priority
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {sortedTasks.map((task, index) => (
              <>
                <tr key={task.task_id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {index + 1}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {task.task_name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(task.created_at).toLocaleDateString('en-US', {
                      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
                    })}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(task.created_at).toLocaleTimeString('en-US', {
                      hour: '2-digit', minute: '2-digit',
                    })}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(task.priority)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button 
                      onClick={() => handleTaskClick(task)}
                      className="text-indigo-600 hover:text-indigo-900"
                    >
                      {expandedTaskId === task.task_id ? 'Hide Queue' : 'Show Queue'}
                    </button>
                  </td>
                </tr>
                {expandedTaskId === task.task_id && (
                  <tr>
                    <td colSpan="5" className="px-6 py-4 bg-gray-50">
                      <h3 className="text-lg font-semibold mb-2">Task Queue</h3>
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-100">
                          <tr>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">No.</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Task ID</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Updated</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {taskQueue.map((queueItem) => (
                            <tr key={queueItem.task_queue_id}>
                              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">{queueItem.status_id}</td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">{queueItem.task_id}</td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                                {new Date(queueItem.updated_at).toLocaleString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {queueCursor && (
                        <button
                          onClick={handleLoadMoreQueue}
                          className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                        >
                          Load More Queue Items
                        </button>
                      )}
                    </td>
                  </tr>
                )}
              </>
            ))}
          </tbody>
        </table>
      </div>
      {cursor && (
        <div className="mt-4 text-center">
          <button
            onClick={handleLoadMoreTasks}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Load More Tasks
          </button>
        </div>
      )}
    </div>
  );
};

export default Tasks;