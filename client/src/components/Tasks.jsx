import React, { useState, useEffect } from "react";
import axios from "axios";

const getStatusBadge = (status) => {
  switch (status) {
    case "Low":
      return (
        <span className="inline-flex items-center px-3 py-0.5 rounded-full text-sm font-medium bg-green-100 text-green-800">
          Low
        </span>
      );
    case "Medium":
      return (
        <span className="inline-flex items-center px-3 py-0.5 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
          Medium
        </span>
      );
    case "High":
      return (
        <span className="inline-flex items-center px-3 py-0.5 rounded-full text-sm font-medium bg-orange-100 text-orange-800">
          High
        </span>
      );
    case "Critical":
      return (
        <span className="inline-flex items-center px-3 py-0.5 rounded-full text-sm font-medium bg-red-100 text-red-800">
          Critical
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
  const [currentPage, setCurrentPage] = useState(1);
  const [queuePage, setQueuePage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasMoreQueuePages, setHasMoreQueuePages] = useState(true);
  const [queueCounts, setQueueCounts] = useState([]);
  const [isOnlyOneTaskPage, setIsOnlyOneTaskPage] = useState(true);
  const [isOnlyOneQueuePage, setIsOnlyOneQueuePage] = useState(true);
  const [queueStatusFilter, setQueueStatusFilter] = useState("");
  const [isLoadingQueue, setIsLoadingQueue] = useState(false);
  const [queueError, setQueueError] = useState(null);


  // New state for filters and sorting
  const [priority, setPriority] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [sortOption, setSortOption] = useState("");

  useEffect(() => {
    fetchTasks();
  }, [priority, selectedDate, sortOption]);

  const fetchTasks = async (cursor = null, isPrev = false) => {
    setIsLoading(true);
    setError(null);
    try {
      // Format the date for the API request
      let formattedDate = null;
      if (selectedDate) {
        // Convert to UTC with time set to midnight
        const localDate = new Date(selectedDate);
        formattedDate = new Date(Date.UTC(localDate.getFullYear(), localDate.getMonth(), localDate.getDate())).toISOString().split('T')[0];
        console.log("Selected date (local):", selectedDate);
        console.log("Formatted date for API (UTC):", formattedDate);
      }

      console.log("Sending request with params:", {
        cursor,
        take: 11,
        priority,
        date: formattedDate,
        sortBy: sortOption.split('-')[0],
        sortOrder: sortOption.split('-')[1]
      });

      const response = await axios.get(import.meta.env.VITE_G2_API_URL + 'api/t/t', {
        params: {
          cursor: cursor,
          take: 11,
          priority: priority,
          date: formattedDate,
          sortBy: sortOption.split('-')[0],
          sortOrder: sortOption.split('-')[1]
        },
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log("Response data:", response.data);
      if (response.data && response.data.tasks) {
        const receivedTasks = response.data.tasks.slice(0, 10);
        setTasks(receivedTasks);
        setHasMorePages(response.data.tasks.length > 10);
        setIsOnlyOneTaskPage(response.data.tasks.length <= 10 && currentPage === 1);
        if (!isPrev) {
          setNextCursor(response.data.cursor);
          if (cursor !== null) {
            setPrevCursors(prev => {
              const newCursors = new Set([...prev, cursor]);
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

  const handlePriorityChange = (e) => {
    const newPriority = e.target.value;
    console.log("Setting new priority:", newPriority);
    setPriority(newPriority);
  };


  const handleDateChange = (e) => {
    const newDate = e.target.value;
    console.log("Date selected in picker:", newDate);
    setSelectedDate(newDate);
    console.log('Selected date:', selectedDate);
  };

  const handleSortChange = (e) => {
    const newSortOption = e.target.value;
    console.log("Setting new sort option:", newSortOption);
    setSortOption(newSortOption);
  };

  const handleClearFilters = () => {
    setPriority("");
    setSelectedDate("");
    setSortOption("");
  };

  const fetchTaskQueue = async (task_id, cursor = null, isPrev = false, statusFilter = queueStatusFilter) => {
    setIsLoadingQueue(true);
    setQueueError(null);
    try {
      console.log("Sending request for task queue with params:", queueStatusFilter);
      const response = await axios.get(import.meta.env.VITE_G2_API_URL + 'api/t/q/i', {
        params: {
          task_id: task_id,
          cursor: cursor,
          take: 11,
          statusFilter: statusFilter
        },
        headers: {
          'Content-Type': 'application/json'
        }
      });
      if (response.data && response.data.taskQueues) {
        const receivedQueue = response.data.taskQueues.slice(0, 10);
        setTaskQueue(receivedQueue);
        setHasMoreQueuePages(response.data.taskQueues.length > 10);
        setIsOnlyOneQueuePage(response.data.taskQueues.length <= 10 && queuePage === 1);
        if (!isPrev) {
          setQueueCursor(response.data.cursor);
          if (cursor !== null) {
            setPrevQueueCursors(prev => {
              const newCursors = new Set([...prev, cursor]);
              return Array.from(newCursors);
            });
          }
          setQueueCounts(prev => [...prev, receivedQueue.length]);
          setQueuePage(prev => cursor ? prev + 1 : 1);
        } else {
          // For previous page requests, we don't need to update the cursor
          // The current cursor is already in prevQueueCursors
          setQueuePage(prev => prev - 1);
          setQueueCounts(prev => prev.slice(0, -1));
        }
      } else {
        throw new Error("Unexpected response format");
      }
    } catch (error) {
      setQueueError("Error fetching task queue: " + error.message);
    } finally {
      setIsLoadingQueue(false);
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
      await fetchTaskQueue(task.task_id, null, false, queueStatusFilter);
    }
  };

  const handleNextQueue = () => {
    if (queueCursor && hasMoreQueuePages && expandedTaskId) {
      fetchTaskQueue(expandedTaskId, queueCursor, false, queueStatusFilter);
    }
  };

  const handlePrevQueue = () => {
    if (prevQueueCursors.length > 1 && expandedTaskId) {
      const prevCursor = prevQueueCursors[prevQueueCursors.length - 2];
      setPrevQueueCursors(prev => prev.slice(0, -1));
      fetchTaskQueue(expandedTaskId, prevCursor, true, queueStatusFilter);
    } else if (expandedTaskId) {
      fetchTaskQueue(expandedTaskId, null, false, queueStatusFilter);
    }
  };

  const handleQueueStatusFilterChange = (e) => {
    const newValue = e.target.value;
    console.log("Setting new queue status filter:", newValue);
    setQueueStatusFilter(newValue);
    if (expandedTaskId) {
      setQueueCursor(null);
      setPrevQueueCursors([]);
      setQueuePage(1);
      setQueueCounts([]);
      fetchTaskQueue(expandedTaskId, null, false, newValue);  // Pass newValue directly
    }
  };

  return (
    <div className="mt-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-20">
      <div className="text-center">
        <h1 className="text-5xl font-bold mb-8">Tasks</h1>
      </div>
      <div className="flex justify-center mb-8">
        <form className="grid grid-cols-1 sm:grid-cols-4 gap-4 max-w-4xl w-full">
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
              <option value="created_at-desc">Latest</option>
              <option value="created_at-asc">Earliest</option>
              <option value="priority-asc">Priority (Low to High)</option>
              <option value="priority-desc">Priority (High to Low)</option>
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
                Created By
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
            {tasks.map((task, index) => (
              <React.Fragment key={task.task_id}>
                <tr className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {taskCounts.slice(0, currentPage - 1).reduce((sum, count) => sum + count, 0) + index + 1}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {task.task_name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {task.task_by_user}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(task.created_at).toLocaleDateString('en-US', {
                      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
                      timeZone: 'UTC'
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
                    <td colSpan="7" className="px-6 py-4 bg-gray-50">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold">Task Queue</h3>
                        <div className="flex space-x-4">
                          <select
                            value={queueStatusFilter}
                            onChange={handleQueueStatusFilterChange}
                            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                          >
                            <option value="">All Statuses</option>
                            <option value="Pending">Pending</option>
                            <option value="Processing">Processing</option>
                            <option value="Completed">Completed</option>
                            <option value="Failed">Failed</option>
                          </select>
                        </div>
                      </div>
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-100">
                          <tr>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">No.</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Recipient</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Site ID</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Updated</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {taskQueue.map((queueItem, queueIndex) => (
                            <tr key={queueItem.task_queue_id}>
                              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                                {queueCounts.slice(0, queuePage - 1).reduce((sum, count) => sum + count, 0) + queueIndex + 1}
                              </td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">{queueItem.extracted_email}</td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">{queueItem.payload.siteId}</td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                                {new Date(queueItem.updated_at).toLocaleString()}
                              </td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">{queueItem.um_status.status_name}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>

                      {/* Pagination controls for task queue */}
                      {taskQueue.length > 0 && (
                        <div className="mt-4 flex justify-between">
                          <button
                            onClick={handlePrevQueue}
                            disabled={queuePage === 1 || isLoadingQueue}
                            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
                          >
                            Previous
                          </button>
                          <span className="text-sm text-gray-500">
                            Queue Page {queuePage}
                            {isLoadingQueue && " (Loading...)"}
                            {queueError && <span className="text-red-500"> Error: {queueError}</span>}
                          </span>
                          <button
                            onClick={handleNextQueue}
                            disabled={!hasMoreQueuePages || isLoadingQueue}
                            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
                          >
                            Next
                          </button>
                        </div>
                      )}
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
        <div className="mt-4 flex justify-between">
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
      )}
    </div>
  );
};

export default Tasks;