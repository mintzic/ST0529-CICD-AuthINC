import { useState, useEffect } from "react";
import "tailwindcss/tailwind.css";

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
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [sortOption, setSortOption] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const tasksPerPage = 5;

  useEffect(() => {
    const fetchTasks = async () => {
      const tasksResponse = await fetch("https://authinc-inc2024-group2.onrender.com/api/t/t");
      const tasksData = await tasksResponse.json();
      setTasks(tasksData);
    };

    const fetchTaskQueue = async () => {
      const taskQueueResponse = await fetch("YOUR_API_URL/taskQueue");
      const taskQueueData = await taskQueueResponse.json();
      setTaskQueue(taskQueueData);
    };

    fetchTasks();
    fetchTaskQueue();
  }, []);

  const handleStatusChange = (e) => setSelectedStatus(e.target.value);
  const handleDateChange = (e) => setSelectedDate(e.target.value);
  const handleSortChange = (e) => setSortOption(e.target.value);
  const handleClearFilters = () => {
    setSelectedStatus("");
    setSelectedDate("");
    setSortOption("");
  };

  const filteredTasks = tasks.filter((task) => {
    const queueItems = taskQueue.filter((queue) => queue.task_id === task.id);
    return (
      (selectedStatus
        ? queueItems.some((queue) => queue.status === selectedStatus)
        : true) &&
      (selectedDate
        ? new Date(task.createdAt).toISOString().split("T")[0] === selectedDate
        : true)
    );
  });

  // Sort tasks based on selected sort option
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

  // Pagination logic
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
  <div className="flex justify-center">
    <form className="mb-8 grid grid-cols-1 sm:grid-cols-4 gap-4 max-w-4xl w-full">
      <div>
        <label
          htmlFor="filterStatus"
          className="block text-sm font-medium text-gray-700"
        >
          Filter by Status:
        </label>
        <select
          id="filterStatus"
          value={selectedStatus}
          onChange={handleStatusChange}
          className="mt-1 block w-full pl-3 pr-10 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="in progress">In Progress</option>
          <option value="completed">Completed</option>
          <option value="failed">Failed</option>
        </select>
      </div>
      <div>
        <label
          htmlFor="filterDate"
          className="block text-sm font-medium text-gray-700"
        >
          Filter by Date:
        </label>
        <input
          type="date"
          id="filterDate"
          value={selectedDate}
          onChange={handleDateChange}
          className="mt-1 block w-full pl-3 pr-10 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
        />
      </div>
      <div>
        <label
          htmlFor="sortOptions"
          className="block text-sm font-medium text-gray-700"
        >
          Sort by
        </label>
        <select
          id="sortOptions"
          value={sortOption}
          onChange={handleSortChange}
          className="mt-1 block w-full pl-3 pr-10 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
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
          className="w-full inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-gray-500 hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
        >
          Clear Filters
        </button>
      </div>
    </form>
  </div>
  <div className="grid grid-cols-1 gap-4">
    {currentTasks.map((task) => (
      <div
        key={task.id}
        className="mb-3 bg-white shadow overflow-hidden sm:rounded-lg"
      >
        <div className="px-4 py-5 sm:px-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            {task.name} - {new Date(task.createdAt).toLocaleString()}
          </h3>
        </div>
        <div className="border-t border-gray-200">
          <dl>
            <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Status</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {getStatusBadge(task.status)}
              </dd>
            </div>
            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">
                Updated At
              </dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {new Date(task.updatedAt).toLocaleString()}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    ))}
    <nav className="flex justify-center mt-4">
      <ul className="inline-flex -space-x-px">
        {[...Array(totalPages)].map((_, index) => (
          <li key={index + 1}>
            <button
              onClick={() => paginate(index + 1)}
              className={`py-2 px-3 leading-tight text-gray-500 bg-white border border-gray-300 hover:bg-gray-100 hover:text-gray-700 ${
                index + 1 === currentPage ? "bg-gray-300" : ""
              }`}
            >
              {index + 1}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  </div>
</div>

  );
};

export default Tasks;
