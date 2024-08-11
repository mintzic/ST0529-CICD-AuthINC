import React, { useState, useEffect } from "react";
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
  const [hasMorePages, setHasMorePages] = useState(true);
  const [taskQueue, setTaskQueue] = useState([]);
  const [nextCursor, setNextCursor] = useState(null);
  const [prevCursors, setPrevCursors] = useState([]);
  const [taskCounts, setTaskCounts] = useState([]);
  const [queueCursor, setQueueCursor] = useState(null);
  const [prevQueueCursors, setPrevQueueCursors] = useState([]);
  const [expandedTaskId, setExpandedTaskId] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [sortOption, setSortOption] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [queuePage, setQueuePage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasMoreQueuePages, setHasMoreQueuePages] = useState(true);
  const [queueCounts, setQueueCounts] = useState([]);
  const [isOnlyOneTaskPage, setIsOnlyOneTaskPage] = useState(true);
  const [isOnlyOneQueuePage, setIsOnlyOneQueuePage] = useState(true);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async (cursor = null, isPrev = false) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await axios.get("https://authinc-inc2024-group2.onrender.com/api/t/t", {
        params: {
          cursor: cursor,
          take: 11  // Request one extra item to check if there are more pages
        },
        headers: {
          'Content-Type': 'application/json'
        }
      });
      console.log("response data", response.data);
      if (response.data && response.data.tasks) {
        const receivedTasks = response.data.tasks.slice(0, 10);  // Only use the first 10 tasks
        setTasks(receivedTasks);
        setHasMorePages(response.data.tasks.length > 10);  // If we received 11 items, there are more pages
        setIsOnlyOneTaskPage(response.data.tasks.length <= 10 && currentPage === 1);
        if (!isPrev) {
          setNextCursor(response.data.cursor);
          if (cursor !== null) {
            setPrevCursors(prev => {
              // Create a Set from the previous values and the new cursor
              const newCursors = new Set([...prev, cursor]);
              // Convert the Set back to an array
              return Array.from(newCursors);
            });
          }
          setTaskCounts(prev => [...prev, receivedTasks.length]);
          setCurrentPage(prev => cursor ? prev + 1 : 1);
        } else {
          setNextCursor(prevCursors[prevCursors.length - 1]);
          setCurrentPage(prev => prev - 1);
          setTaskCounts(prev => prev.slice(0, -1));
        }
      } else {
        throw new Error("Unexpected response format");
      }
    } catch (error) {
      setError("Error fetching tasks: " + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNextTasks = () => {
    if (nextCursor && hasMorePages) {
      fetchTasks(nextCursor);
    }
  };

  const handlePrevTasks = () => {
    console.log("prevCursors", prevCursors);
    if (prevCursors.length > 1) {
      const prevCursor = prevCursors[prevCursors.length - 2];
      console.log("prevCursor ", prevCursor, " prevCursors ", prevCursors);
      setPrevCursors(prev => prev.slice(0, -1));
      fetchTasks(prevCursor, true);
    } else {
      fetchTasks(null, false);
    }
  };

  const fetchTaskQueue = async (task_id, newCursor = null, isPrev = false) => {
    try {
      const response = await axios.get('https://authinc-inc2024-group2.onrender.com/api/t/q/i', {
        params: {
          task_id: task_id,
          cursor: newCursor,
          take: 11  // Request one extra item to check if there are more pages
        },
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log("response data taskq", response.data);

      const receivedQueue = response.data.taskQueues.slice(0, 10);  // Only use the first 10 items
      setTaskQueue(receivedQueue);
      setHasMoreQueuePages(response.data.taskQueues.length > 10);  // If we received 11 items, there are more pages
      setIsOnlyOneQueuePage(response.data.taskQueues.length <= 10 && queuePage === 1);

      if (!isPrev) {
        setQueueCursor(response.data.cursor);
        if (newCursor !== null) {
          setPrevQueueCursors(prev => {
            const newCursors = new Set([...prev, newCursor]);
            return Array.from(newCursors);
          });
        }
        setQueueCounts(prev => [...prev, receivedQueue.length]);
        setQueuePage(prev => newCursor ? prev + 1 : 1);
      } else {
        setQueueCursor(prevQueueCursors[prevQueueCursors.length - 1]);
        setQueuePage(prev => prev - 1);
        setQueueCounts(prev => prev.slice(0, -1));
      }
    } catch (error) {
      console.error("Error fetching task queue:", error);
    }
  };

  const handleTaskClick = async (task) => {
    if (expandedTaskId === task.task_id) {
      setExpandedTaskId(null);
      setTaskQueue([]);
      setQueueCursor(null);
      setPrevQueueCursors([]);
      setQueuePage(1);
      setQueueCounts([]);
    } else {
      setExpandedTaskId(task.task_id);
      setQueueCursor(null);
      setPrevQueueCursors([]);
      setQueuePage(1);
      setQueueCounts([]);
      await fetchTaskQueue(task.task_id);
    }
  };

  const handleNextQueue = () => {
    if (queueCursor && expandedTaskId && hasMoreQueuePages) {
      fetchTaskQueue(expandedTaskId, queueCursor);
    }
  };

  const handlePrevQueue = () => {
    if (prevQueueCursors.length > 1 && expandedTaskId) {
      const prevCursor = prevQueueCursors[prevQueueCursors.length - 2];
      setPrevQueueCursors(prev => prev.slice(0, -1));
      fetchTaskQueue(expandedTaskId, prevCursor, true);
    } else if (expandedTaskId) {
      fetchTaskQueue(expandedTaskId, null, false);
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
    <div className="mt-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-20">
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
              <React.Fragment key={task.task_id}>
                <tr className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {taskCounts.slice(0, currentPage - 1).reduce((sum, count) => sum + count, 0) + index + 1}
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
                    <td colSpan="6" className="px-6 py-4 bg-gray-50">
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
                          {taskQueue.map((queueItem, queueIndex) => (
                            <tr key={queueItem.task_queue_id}>
                              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                                {queueCounts.slice(0, queuePage - 1).reduce((sum, count) => sum + count, 0) + queueIndex + 1}
                              </td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">{queueItem.task_id}</td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                                {new Date(queueItem.updated_at).toLocaleString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
  
      {/* Pagination controls for main tasks */}
      {!isOnlyOneTaskPage && (
        <div className="fixed bottom-0 left-0 right-0 bg-white p-4 shadow-md z-10">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <button
              onClick={handlePrevTasks}
              disabled={currentPage === 1 || isLoading}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <span className="text-sm text-gray-500">
              Page {currentPage}
              {isLoading && " (Loading...)"}
              {error && <span className="text-red-500"> Error: {error}</span>}
            </span>
            <button
              onClick={handleNextTasks}
              disabled={!hasMorePages || isLoading}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}
  
      {/* Pagination controls for task queue */}
      {expandedTaskId && !isOnlyOneQueuePage && (
        <div className="fixed bottom-0 left-0 right-0 bg-white p-4 shadow-md z-20">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <button
              onClick={handlePrevQueue}
              disabled={queuePage === 1}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <span className="text-sm text-gray-500">Task Queue Page {queuePage}</span>
            <button
              onClick={handleNextQueue}
              disabled={!hasMoreQueuePages}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tasks;