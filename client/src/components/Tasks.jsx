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
  const [selectedTask, setSelectedTask] = useState(null);
  const [taskQueue, setTaskQueue] = useState([]);
  const [queueCursor, setQueueCursor] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [sortOption, setSortOption] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const tasksPerPage = 5;

  useEffect(() => {
    console.log("fetching tasks");
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
       const tasksResponse = await axios.get("https://authinc-inc2024-group2.onrender.com/api/t/t");
       console.log(tasksResponse.data.tasks);
      setTasks(tasksResponse.data.tasks);
    } catch (error) {
      console.error(error);
    }
  };
  
  const fetchTaskQueue = async(taskId, cursor = null) => {
    try {
      const response = await axios.get(`https://authinc-inc2024-group2.onrender.com/api/t/q/i`, {
        data: {
          id: taskId,
          cursor: cursor,
          take: tasksPerPage
        },        
        headers: {
          'Content-Type': 'application/json'
        }
      });
      if (cursor) {
        console.log("cursor", response.data.taskQueues);
        setTaskQueue(prev => [...prev, ...response.data.taskQueues]);
      } else {
        console.log("no cursor",response.data.taskQueues);
        setTaskQueue(response.data.taskQueues);
      }
      setQueueCursor(response.data.cursor);
    } catch (error) {
      console.error("Error fetching task queue:", error);
    }
  };

  const handleTaskClick = async (task) => {
    console.log("task", task);
    setSelectedTask(task);
    setQueueCursor(null);
    await fetchTaskQueue(task.taskId);
  }

  const handleLoadMoreQueue = async () => {
    if(selectedTask && queueCursor) {
      await fetchTaskQueue(selectedTask.taskId, queueCursor);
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
      (selectedDate ? new Date(task.createdAt).toISOString().split("T")[0] === selectedDate : true)
    );
  });

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    switch (sortOption) {
      case "latest":
        return new Date(b.createdAt) - new Date(a.createdAt);
      case "earliest":
        return new Date(a.createdAt) - new Date(b.createdAt);
      case "A-Z":
        return a.name.localeCompare(b.name);
      case "Z-A":
        return b.name.localeCompare(a.name);
      default:
        return 0;
    }
  });

  const indexOfLastTask = currentPage * tasksPerPage;
  const indexOfFirstTask = indexOfLastTask - tasksPerPage;
  const currentTasks = sortedTasks.slice(indexOfFirstTask, indexOfLastTask);
  const totalPages = Math.ceil(sortedTasks.length / tasksPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <h2 className="text-2xl font-bold mb-4">Task List</h2>
          {currentTasks.map((task) => (
            <div
            key={task.task_id}
            className="mb-3 bg-white shadow overflow-hidden sm:rounded-lg cursor-pointer"
            onClick={() => handleTaskClick(task)}
          >
            <div className="px-4 py-4 sm:px-6">
              <div className="flex justify-between mb-2">
                <span className="font-semibold text-2xl text-gray-900">Task:</span>
                <span className="text-gray-700">{task.task_name}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="font-semibold text-gray-700">Created on:</span>
                <span className="text-gray-500">
                  {new Date(task.created_at).toLocaleString('en-US', {
                    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
                  })}
                </span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="font-semibold text-gray-700">Time:</span>
                <span className="text-gray-500">
                  {new Date(task.created_at).toLocaleString('en-US', {
                    hour: '2-digit', minute: '2-digit'
                  })}
                </span>
              </div>
              <div className="flex justify-between mt-1">
                <span className="font-semibold text-gray-700">Priority:</span>
                <span>{getStatusBadge(task.priority)}</span>
              </div>
            </div>
          </div>
          ))}          
          <nav className="flex justify-center mt-4">
            <ul className="inline-flex -space-x-px">
              {[...Array(totalPages)].map((_, index) => (
                <li key={index}>
                  <button
                    onClick={() => paginate(index + 1)}
                    className={`py-2 px-3 leading-tight ${
                      index + 1 === currentPage
                        ? 'text-blue-600 bg-blue-50 border border-blue-300 hover:bg-blue-100 hover:text-blue-700'
                        : 'text-gray-500 bg-white border border-gray-300 hover:bg-gray-100 hover:text-gray-700'
                    }`}
                  >
                    {index + 1}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div>
          <h2 className="text-2xl font-bold mb-4">Task Queue</h2>
          {selectedTask ? (
            <div>
              <h3 className="text-xl font-semibold mb-2">
                Queue for: {selectedTask.task_name}
              </h3>
              {taskQueue.map((queueItem) => (
                <div
                  key={queueItem.task_queue_id}
                  className="mb-3 bg-white shadow overflow-hidden sm:rounded-lg"
                >
                  <div className="px-4 py-5 sm:px-6">
                    <p className="text-sm text-gray-500">
                      Status: {getStatusBadge(queueItem.um_status.status_name)}
                    </p>
                    <p className="text-sm text-gray-500">
                      Updated: {new Date(queueItem.updated_at).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
              {queueCursor && (
                <button
                  onClick={handleLoadMoreQueue}
                  className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                >
                  Load More
                </button>
              )}
            </div>
          ) : (
            <p>Select a task to view its queue</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Tasks;
