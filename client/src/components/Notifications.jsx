import { useState, useEffect } from "react";
import { api_group_2, api_group_3 } from "@/interceptors/axios";
import axios from "axios";
import xss from "xss"; // Import the xss library

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [sortOption, setSortOption] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMorePages, setHasMorePages] = useState(true);
  const [nextCursor, setNextCursor] = useState(null);
  const [prevCursors, setPrevCursors] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const [categoryOptions, setCategoryOptions] = useState([]);
  const [typeOptions, setTypeOptions] = useState([]);
  const [siteOptions, setSiteOptions] = useState([]);

  const [selectedSite, setSelectedSite] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedType, setSelectedType] = useState("");

  useEffect(() => {
    fetchSiteOptions();
    fetchCategoryOptions();
    fetchTypeOptions();
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [currentPage, selectedSite, selectedCategory, selectedType, sortOption]);

  const sanitizeInput = (input) => {
    return xss(input); // Sanitize input to prevent XSS attacks
  };

  const fetchNotifications = async (cursor = null, isPrev = false) => {
    setIsLoading(true);
    setError(null);
    try {
      // Create an instance of URLSearchParams
      const params = new URLSearchParams();

      // Add parameters only if they are defined
      params.append("site_id", selectedSite);
      if (selectedType !== "All Types") {
        params.append("type", selectedType);
      }
      if (selectedCategory !== "All Categories") {
        params.append("category", selectedCategory);
      }
      if (cursor !== null) {
        params.append("cursor", cursor);
      }
      params.append("take", 11); // Request one extra item to check if there are more pages

      // Convert params to a query string
      const queryString = params.toString();

      const response = await axios.get(
        "https://authinc-inc2024-group3.onrender.com/api/n/s/t/c",
        {
          params: queryString,
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      setNotifications(
        response.data.notifications.map((notification) => ({
          ...notification,
          content: sanitizeInput(notification.content), // Sanitize content from the API
        }))
      );

      if (response.data.notifications.length === 0) {
        setNotifications([]);
        setHasMorePages(false);
      } else {
        const receivedNotifications = response.data.notifications.slice(0, 10); // Only use the first 10 notifications
        setNotifications(receivedNotifications);
        setHasMorePages(response.data.notifications.length > 10); // If we received 11 items, there are more pages

        if (!isPrev) {
          setNextCursor(response.data.cursor);
          if (cursor !== null) {
            setPrevCursors((prev) => {
              const newCursors = new Set([...prev, cursor]);
              return Array.from(newCursors);
            });
          }
          setCurrentPage((prev) => (cursor ? prev + 1 : 1));
        } else {
          setNextCursor(prevCursors[prevCursors.length - 1]);
          setCurrentPage((prev) => prev - 1);
        }
      }
    } catch (error) {
      setError("Error fetching Notifications: " + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNextTasks = () => {
    if (nextCursor && hasMorePages) {
      fetchNotifications(nextCursor);
    }
  };

  const handlePrevTasks = () => {
    if (prevCursors.length > 1) {
      const prevCursor = prevCursors[prevCursors.length - 2];
      setPrevCursors((prev) => prev.slice(0, -1));
      fetchNotifications(prevCursor, true);
    } else {
      fetchNotifications(null, false);
    }
  };

  const fetchCategoryOptions = async () => {
    try {
      const response = await axios.get(
        "https://authinc-inc2024-group2.onrender.com/api/n/c/a",
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      if (response.status === 200) {
        setCategoryOptions(
          response.data.map((category) => ({
            ...category,
            category_name: sanitizeInput(category.category_name), // Sanitize content from the API
          }))
        );
      }
    } catch (error) {
      console.error(error);
    }
  };

  const fetchTypeOptions = async () => {
    try {
      const response = await axios.get(
        "https://authinc-inc2024-group2.onrender.com/api/n/t/a",
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      if (response.status === 200) {
        setTypeOptions(
          response.data.map((type) => ({
            ...type,
            type_name: sanitizeInput(type.type_name), // Sanitize content from the API
          }))
        );
      }
    } catch (error) {
      console.error(error);
    }
  };

  const fetchSiteOptions = async () => {
    try {
      const response = await axios.get(
        "https://authinc-inc2024-group3.onrender.com/api/s/s",
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const sites = response.data;
      setSiteOptions(
        response.data.map((site) => ({
          ...site,
          site_name: sanitizeInput(site.site_name), // Sanitize content from the API
        }))
      );

      // Set the default value to the first site in the fetched data
      if (sites.length > 0) {
        setSelectedSite(sites[0].site_name); // Assuming each site has a site_name property
        fetchNotifications();
      }
    } catch (error) {
      console.error("Error fetching sites:", error);
    }
  };

  const handleDeleteNotification = async (id) => {
    try {
      await axios.delete(
        https://authinc-inc2024-group2.onrender.com/api/n/${id}
      );
      fetchNotifications(); // Refresh the notifications list
    } catch (error) {
      console.error("Error deleting notification:", error);
    }
  };

  const handleClearFilters = () => {
    setSelectedSite(siteOptions[0].site_name);
    setSelectedCategory("");
    setSelectedType("");
    setSortOption("");
    fetchNotifications();
  };

  const sortedNotifications = [...notifications].sort((a, b) => {
    switch (sortOption) {
      case "latest":
        return new Date(b.time) - new Date(a.time);
      case "earliest":
        return new Date(a.time) - new Date(b.time);
      case "A-Z":
        return a.content.localeCompare(b.content);
      case "Z-A":
        return b.content.localeCompare(a.content);
      case "status":
        return a.status.localeCompare(b.status);
      default:
        return 0;
    }
  });

  return (
    <div className="mt-5">
      <h1 className="text-2xl font-bold mb-4">Notifications</h1>
      <div>
        <form className="mb-4 grid grid-cols-4 grid-rows-1 gap-4">
          <div className="flex flex-col">
            <label htmlFor="filterSite" className="mb-2 font-semibold">
              Filter by Site
            </label>
            <select
              id="filterSite"
              value={selectedSite}
              onChange={(e) => {
                const selectedOption = e.target.options[e.target.selectedIndex];
                const siteId = selectedOption.getAttribute("data-site-id");
                setSelectedSite(siteId);
              }}
              className="form-select bg-white border border-gray-300 rounded-md p-2"
            >
              {siteOptions.length === 0 ? (
                <option value="">No options available</option>
              ) : (
                <option value="">Select a site</option>
              )}
              {siteOptions.map((site) => (
                <option
                  key={site.site_id}
                  value={site.site_id}
                  data-site-id={site.site_id}
                >
                  {site.site_name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col">
            <label htmlFor="filterCategory" className="mb-2 font-semibold">
              Filter by Category
            </label>
            <select
              id="filterCategory"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="form-select bg-white border border-gray-300 rounded-md p-2"
            >
              <option value="">All Categories</option>
              {categoryOptions.map((category, index) => (
                <option key={index} value={category.category_name}>
                  {category.category_name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col">
            <label htmlFor="filterType" className="mb-2 font-semibold">
              Filter by Type
            </label>
            <select
              id="filterType"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="form-select bg-white border border-gray-300 rounded-md p-2"
            >
              <option value="">All Types</option>
              {typeOptions.map((type, index) => (
                <option key={index} value={type.type_name}>
                  {type.type_name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col">
            <label htmlFor="sortOptions" className="mb-2 font-semibold">
              Sort by
            </label>
            <select
              id="sortOptions"
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="form-select bg-white border border-gray-300 rounded-md p-2"
            >
              <option value="">None</option>
              <option value="latest">Latest</option>
              <option value="earliest">Earliest</option>
              <option value="A-Z">A-Z</option>
              <option value="Z-A">Z-A</option>
              <option value="status">Status</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              type="button"
              onClick={handleClearFilters}
              className="bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-600"
            >
              Clear Filters
            </button>
          </div>
        </form>
        {notifications.length === 0 ? (
          <div className="text-center text-gray-500 mt-4">
            {isLoading
              ? "Loading notifications..."
              : "No notifications available"}
          </div>
        ) : (
          <>
            <table className="min-w-full bg-white border border-gray-300">
              <thead>
                <tr>
                  <th className="py-2 px-4 border-b">Content</th>
                  <th className="py-2 px-4 border-b">Status</th>
                  <th className="py-2 px-4 border-b">Time</th>
                  <th className="py-2 px-4 border-b">Category</th>
                  <th className="py-2 px-4 border-b">Type</th>
                  <th className="py-2 px-4 border-b">Action</th>
                </tr>
              </thead>
              <tbody>
                {sortedNotifications.map((notification) => (
                  <tr key={notification.id}>
                    <td className="py-2 px-4 border-b">
                      {notification.content}
                    </td>
                    <td className="py-2 px-4 border-b">
                      {notification.status}
                    </td>
                    <td className="py-2 px-4 border-b">{notification.time}</td>
                    <td className="py-2 px-4 border-b">
                      {notification.category_name}
                    </td>
                    <td className="py-2 px-4 border-b">
                      {notification.type_name}
                    </td>
                    <td className="py-2 px-4 border-b">
                      <button
                        type="button"
                        onClick={() =>
                          handleDeleteNotification(notification.id)
                        }
                        className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-4 flex justify-between items-center">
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
          </>
        )}
      </div>
    </div>
  );
};

export default Notifications;
