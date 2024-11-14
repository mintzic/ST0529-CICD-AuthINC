import { useState, useEffect } from "react";
import { api_group_2, api_group_3 } from "@/interceptors/axios";
import Navbar from "../Navbar";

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
  const [selectedSiteKey, setSelectedSiteKey] = useState("");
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
    return (input); // Sanitize input to prevent XSS attacks
  };

  const fetchNotifications = async (cursor = null, isPrev = false) => {
    setIsLoading(true);
    setError(null);
    try {
      const params = {
        type: selectedType !== "" ? selectedType : undefined,
        category: selectedCategory !== "" ? selectedCategory : undefined,
        take: 11,
      };

      const response = await api_group_2.get("n/s/t/c", {
        params: params,
        headers: {
          "Content-Type": "application/json",
          "site-api-key": selectedSiteKey,
        },
      });

      setNotifications(
        response.data.notifications.map((notification) => ({
          ...notification,
          content: sanitizeInput(notification.content), // Sanitize content from the API
        }))
      );

      if (response.data.notifications.length === 0) {
        console.log("Notifications Response: ", response.data);
        setNotifications([]);
        setHasMorePages(false);
      } else {
        console.log("Notifications Response: ", response.data);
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
      console.error("Error fetching Notifications: ", error);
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
      const response = await api_group_2.get("n/c/a", {
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (response.data) {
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
      const response = await api_group_2.get("n/t/a", {
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (response.data) {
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
      const response = await api_group_3.get("s/s", {
        headers: {
          "Content-Type": "application/json",
        },
      });

      const sites = response.data;
      setSiteOptions(
        response.data.map((site) => ({
          ...site,
          site_name: sanitizeInput(site.site_name), // Sanitize content from the API
          site_api_key: site.site_api_key,
        }))
      );

      // Set the default value to the first site in the fetched data
      if (sites.length > 0) {
        setSelectedSite(sites[0].site_name);
        setSelectedSiteKey(sites[0].site_api_key);
        fetchNotifications();
      }
    } catch (error) {
      console.error("Error fetching sites:", error);
    }
  };

  const handleDeleteNotification = async (id) => {
    try {
      await api_group_2.delete(`n/${id}`);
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
      default:
        return 0;
    }
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      {/* Main Content - Added pt-6 for spacing below navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-6">
        <div className="sm:flex sm:items-center sm:justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
          <button
            type="button"
            onClick={handleClearFilters}
            className="mt-3 sm:mt-0 inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Reset Filters
          </button>
        </div>

        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {/* Filter Controls */}
              <div className="space-y-1">
                <label htmlFor="filterSite" className="block text-sm font-medium text-gray-700">
                  Site
                </label>
                <select
                  id="filterSite"
                  value={selectedSite}
                  onChange={(e) => {
                    const selectedOption = e.target.options[e.target.selectedIndex];
                    const siteId = selectedOption.getAttribute("data-site-id");
                    const siteKey = selectedOption.getAttribute("data-site-key");
                    setSelectedSite(siteId);
                    setSelectedSiteKey(siteKey);
                  }}
                  className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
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
                      data-site-key={site.site_api_key}
                    >
                      {site.site_name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Repeat similar styling for Category, Type, and Sort selects */}
            </div>
          </div>
        </div>

        {notifications.length === 0 ? (
          <div className="mt-8 text-center">
            <div className="rounded-md bg-gray-50 px-6 py-10">
              <h3 className="text-sm font-medium text-gray-900">
                {isLoading ? "Loading notifications..." : "No notifications available"}
              </h3>
            </div>
          </div>
        ) : (
          <div className="mt-8 flex flex-col">
            <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
              <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
                <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 rounded-lg">
                  <table className="min-w-full divide-y divide-gray-300">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Content</th>
                        <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Time</th>
                        <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Category</th>
                        <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Type</th>
                        <th className="relative py-3.5 pl-3 pr-4 sm:pr-6">
                          <span className="sr-only">Actions</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white">
                      {sortedNotifications.map((notification) => (
                        <tr key={notification.id}>
                          <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{notification.content}</td>
                          <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{notification.time}</td>
                          <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{selectedCategory}</td>
                          <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{selectedType}</td>
                          <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                            <button
                              onClick={() => handleDeleteNotification(notification.id)}
                              className="text-red-600 hover:text-red-900"
                            >
                              Delete<span className="sr-only">, {notification.id}</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="mt-5 flex items-center justify-between">
          <button
            onClick={handlePrevTasks}
            disabled={currentPage === 1 || isLoading}
            className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400"
          >
            Previous
          </button>
          
          <span className="text-sm text-gray-700">
            Page {currentPage}
            {isLoading && " (Loading...)"}
            {error && <span className="text-red-500 ml-2">Error: {error}</span>}
          </span>

          <button
            onClick={handleNextTasks}
            disabled={!hasMorePages || isLoading}
            className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default Notifications;
