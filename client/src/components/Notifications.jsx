import { useState, useEffect } from "react";
import "tailwindcss/tailwind.css";

// import { filterXSS } from 'xss';

// const InputSanitizationComponent = () => {
//   const [userInput, setUserInput] = useState('');
//   const [safeInput, setSafeInput] = useState('');

//   const handleChange = (e) => {
//     const input = e.target.value;

//     // Sanitize the user input
//     const sanitizedInput = filterXSS(input);

//     setUserInput(input);
//     setSafeInput(sanitizedInput);
//   };
// };

// const OutputSanitizationComponent = () => {
//   const sanitizedContent = filterXSS(content);
//   return sanitizedContent;
// }

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const notificationsPerPage = 10;
  const [sortOption, setSortOption] = useState("");
  const [selectedSite, setSelectedSite] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedType, setSelectedType] = useState("");

  useEffect(() => {
    const fetchNotifications = async () => {
      const response = await fetch("YOUR_API_URL/notifications");
      const data = await response.json();
      setNotifications(data);
    };

    fetchNotifications();
  }, []);

  const handleSiteChange = (e) => setSelectedSite(e.target.value);
  const handleCategoryChange = (e) => setSelectedCategory(e.target.value);
  const handleTypeChange = (e) => setSelectedType(e.target.value);
  const handleSortChange = (e) => setSortOption(e.target.value);
  const handleClearFilters = () => {
    setSelectedSite("");
    setSelectedCategory("");
    setSelectedType("");
    setSortOption("");
  };

  const handleDeleteNotification = async (id) => {
    await fetch(`YOUR_API_URL/notifications/${id}`, { method: "DELETE" });
    setNotifications(notifications.filter((notification) => notification.id !== id));
  };

  const filteredNotifications = notifications.filter((notification) => {
    return (
      (selectedSite ? notification.site_name === selectedSite : true) &&
      (selectedCategory ? notification.category === selectedCategory : true) &&
      (selectedType ? notification.type === selectedType : true)
    );
  });

  const sortedNotifications = [...filteredNotifications].sort((a, b) => {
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

  const indexOfLastNotification = currentPage * notificationsPerPage;
  const indexOfFirstNotification = indexOfLastNotification - notificationsPerPage;
  const currentNotifications = sortedNotifications.slice(indexOfFirstNotification, indexOfLastNotification);
  const totalPages = Math.ceil(sortedNotifications.length / notificationsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const uniqueSites = [...new Set(notifications.map((notification) => notification.site_name))];
  const uniqueCategories = [...new Set(notifications.map((notification) => notification.category))];
  const uniqueTypes = [...new Set(notifications.map((notification) => notification.type))];

  return (

    <div className='mt-5'>
      <h1 className='text-2xl font-bold mb-4'>Notifications</h1>
      <div>
      <form className='mb-4 grid grid-cols-4 grid-rows-1 gap-4'>
        <div className='flex flex-col'>
          <label htmlFor='filterSite' className='mb-2 font-semibold'>Filter by Site</label>
          <select
            id='filterSite'
            value={selectedSite}
            onChange={handleSiteChange}
            className='form-select bg-white border border-gray-300 rounded-md p-2'
          >
            <option value=''>All Sites</option>
            {uniqueSites.map((site, index) => (
              <option key={index} value={site}>{site}</option>
            ))}
          </select>
        </div>
        <div className='flex flex-col'>
          <label htmlFor='filterCategory' className='mb-2 font-semibold'>Filter by Category</label>
          <select
            id='filterCategory'
            value={selectedCategory}
            onChange={handleCategoryChange}
            className='form-select bg-white border border-gray-300 rounded-md p-2'
          >
            <option value=''>All Categories</option>
            {uniqueCategories.map((category, index) => (
              <option key={index} value={category}>{category}</option>
            ))}
          </select>
        </div>
        <div className='flex flex-col'>
          <label htmlFor='filterType' className='mb-2 font-semibold'>Filter by Type</label>
          <select
            id='filterType'
            value={selectedType}
            onChange={handleTypeChange}
            className='form-select bg-white border border-gray-300 rounded-md p-2'
          >
            <option value=''>All Types</option>
            {uniqueTypes.map((type, index) => (
              <option key={index} value={type}>{type}</option>
            ))}
          </select>
        </div>
        <div className='flex flex-col'>
          <label htmlFor='sortOptions' className='mb-2 font-semibold'>Sort by</label>
          <select
            id='sortOptions'
            value={sortOption}
            onChange={handleSortChange}
            className='form-select bg-white border border-gray-300 rounded-md p-2'
          >
            <option value=''>None</option>
            <option value='latest'>Latest</option>
            <option value='earliest'>Earliest</option>
            <option value='A-Z'>A-Z</option>
            <option value='Z-A'>Z-A</option>
            <option value='status'>Status</option>
          </select>
        </div>
        <div className='flex items-end'>
          <button
            type='button'
            onClick={handleClearFilters}
            className='bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-600'
          >
            Clear Filters
          </button>
        </div>
      </form>
      </div>
      <table className='min-w-full bg-white border border-gray-300'>
        <thead>
          <tr>
            <th className='py-2 px-4 border-b'>Content</th>
            <th className='py-2 px-4 border-b'>Status</th>
            <th className='py-2 px-4 border-b'>Time</th>
            <th className='py-2 px-4 border-b'>Category</th>
            <th className='py-2 px-4 border-b'>Site Name</th>
            <th className='py-2 px-4 border-b'>Type</th>
            <th className='py-2 px-4 border-b'>Action</th>
          </tr>
        </thead>
        <tbody>
          {currentNotifications.map((notification) => (
            <tr key={notification.id}>
              <td className='py-2 px-4 border-b'>{notification.content}</td>
              <td className='py-2 px-4 border-b'>{notification.status}</td>
              <td className='py-2 px-4 border-b'>{notification.time}</td>
              <td className='py-2 px-4 border-b'>{notification.category}</td>
              <td className='py-2 px-4 border-b'>{notification.site_name}</td>
              <td className='py-2 px-4 border-b'>{notification.type}</td>
              <td className='py-2 px-4 border-b'>
                <button
                  type='button'
                  onClick={() => handleDeleteNotification(notification.id)}
                  className='bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600'
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className='mt-4 flex justify-center'>
        <nav>
          <ul className='flex space-x-2'>
            {[...Array(totalPages)].map((_, index) => (
              <li key={index + 1}>
                <button
                  onClick={() => paginate(index + 1)}
                  className={`px-4 py-2 rounded-md ${index + 1 === currentPage ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700'} hover:bg-blue-600 hover:text-white`}
                >
                  {index + 1}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>

    // <div className="container mx-auto mt-5 px-4">
    //   <div className="flex flex-col">
    //     <h1 className="text-2xl font-bold mb-4">Notifications</h1>
    //     <form className="mb-4">
    //       <div className="flex flex-wrap -mx-2">
    //         {/* Filter by Site */}
    //         <div className="w-full md:w-1/5 px-2 mb-4 md:mb-0">
    //           <label htmlFor="filterSite" className="block text-gray-700 font-medium mb-2">
    //             Filter by Site
    //           </label>
    //           <select
    //             id="filterSite"
    //             className="w-full border border-gray-300 rounded-md p-2"
    //             value={selectedSite}
    //             onChange={handleSiteChange}
    //           >
    //             <option value="">All Sites</option>
    //             {uniqueSites.map((site, index) => (
    //               <option key={index} value={site}>
    //                 {site}
    //               </option>
    //             ))}
    //           </select>
    //         </div>

    //         {/* Filter by Category */}
    //         <div className="w-full md:w-1/5 px-2 mb-4 md:mb-0">
    //           <label htmlFor="filterCategory" className="block text-gray-700 font-medium mb-2">
    //             Filter by Category
    //           </label>
    //           <select
    //             id="filterCategory"
    //             className="w-full border border-gray-300 rounded-md p-2"
    //             value={selectedCategory}
    //             onChange={handleCategoryChange}
    //           >
    //             <option value="">All Categories</option>
    //             {uniqueCategories.map((category, index) => (
    //               <option key={index} value={category}>
    //                 {category}
    //               </option>
    //             ))}
    //           </select>
    //         </div>

    //         {/* Filter by Type */}
    //         <div className="w-full md:w-1/5 px-2 mb-4 md:mb-0">
    //           <label htmlFor="filterType" className="block text-gray-700 font-medium mb-2">
    //             Filter by Type
    //           </label>
    //           <select
    //             id="filterType"
    //             className="w-full border border-gray-300 rounded-md p-2"
    //             value={selectedType}
    //             onChange={handleTypeChange}
    //           >
    //             <option value="">All Types</option>
    //             {uniqueTypes.map((type, index) => (
    //               <option key={index} value={type}>
    //                 {type}
    //               </option>
    //             ))}
    //           </select>
    //         </div>

    //         {/* Sort by */}
    //         <div className="w-full md:w-1/5 px-2 mb-4 md:mb-0">
    //           <label htmlFor="sortOptions" className="block text-gray-700 font-medium mb-2">
    //             Sort by
    //           </label>
    //           <select
    //             id="sortOptions"
    //             className="w-full border border-gray-300 rounded-md p-2"
    //             value={sortOption}
    //             onChange={handleSortChange}
    //           >
    //             <option value="">None</option>
    //             <option value="latest">Latest</option>
    //             <option value="earliest">Earliest</option>
    //             <option value="A-Z">A-Z</option>
    //             <option value="Z-A">Z-A</option>
    //             <option value="status">Status</option>
    //           </select>
    //         </div>

    //         {/* Clear Filters */}
    //         <div className="w-full md:w-1/5 px-2 flex items-end">
    //           <button
    //             type="button"
    //             className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded"
    //             onClick={handleClearFilters}
    //           >
    //             Clear Filters
    //           </button>
    //         </div>
    //       </div>
    //     </form>

    //     {/* Table */}
    //     <div className="overflow-x-auto">
    //       <table className="min-w-full bg-white border border-gray-300">
    //         <thead>
    //           <tr>
    //             <th className="px-4 py-2 border-b">Content</th>
    //             <th className="px-4 py-2 border-b">Status</th>
    //             <th className="px-4 py-2 border-b">Time</th>
    //             <th className="px-4 py-2 border-b">Category</th>
    //             <th className="px-4 py-2 border-b">Site Name</th>
    //             <th className="px-4 py-2 border-b">Type</th>
    //             <th className="px-4 py-2 border-b">Action</th>
    //           </tr>
    //         </thead>
    //         <tbody>
    //           {currentNotifications.map((notification) => (
    //             <tr key={notification.id} className="hover:bg-gray-100">
    //               <td className="px-4 py-2 border-b">{notification.content}</td>
    //               <td className="px-4 py-2 border-b">{notification.status}</td>
    //               <td className="px-4 py-2 border-b">{notification.time}</td>
    //               <td className="px-4 py-2 border-b">{notification.category}</td>
    //               <td className="px-4 py-2 border-b">{notification.site_name}</td>
    //               <td className="px-4 py-2 border-b">{notification.type}</td>
    //               <td className="px-4 py-2 border-b">
    //                 <button
    //                   type="button"
    //                   className="bg-red-500 hover:bg-red-600 text-white font-bold py-1 px-3 rounded"
    //                   onClick={() => handleDeleteNotification(notification.id)}
    //                 >
    //                   Delete
    //                 </button>
    //               </td>
    //             </tr>
    //           ))}
    //         </tbody>
    //       </table>
    //     </div>

    //     {/* Pagination */}
    //     <div className="flex justify-center mt-4">
    //       <nav className="inline-flex space-x-2">
    //         {[...Array(totalPages)].map((_, index) => (
    //           <button
    //             key={index + 1}
    //             className={`${
    //               index + 1 === currentPage
    //                 ? 'bg-blue-500 text-white'
    //                 : 'bg-gray-200 text-gray-800'
    //             } font-bold py-1 px-3 rounded hover:bg-blue-600`}
    //             onClick={() => paginate(index + 1)}
    //           >
    //             {index + 1}
    //           </button>
    //         ))}
    //       </nav>
    //     </div>
    //   </div>
    // </div>

    // <Container className='mt-5'>
    //   <Row>
    //     <Col>
    //       <h1>Notifications</h1>
    //       <Form className='mb-4'>
    //         <Row>
    //           <Col>
    //             <Form.Group controlId='filterSite'>
    //               <Form.Label>Filter by Site</Form.Label>
    //               <Form.Control as='select' value={selectedSite} onChange={handleSiteChange}>
    //                 <option value=''>All Sites</option>
    //                 {uniqueSites.map((site, index) => (
    //                   <option key={index} value={site}>
    //                     {site}
    //                   </option>
    //                 ))}
    //               </Form.Control>
    //             </Form.Group>
    //           </Col>
    //           <Col>
    //             <Form.Group controlId='filterCategory'>
    //               <Form.Label>Filter by Category</Form.Label>
    //               <Form.Control as='select' value={selectedCategory} onChange={handleCategoryChange}>
    //                 <option value=''>All Categories</option>
    //                 {uniqueCategories.map((category, index) => (
    //                   <option key={index} value={category}>
    //                     {category}
    //                   </option>
    //                 ))}
    //               </Form.Control>
    //             </Form.Group>
    //           </Col>
    //           <Col>
    //             <Form.Group controlId='filterType'>
    //               <Form.Label>Filter by Type</Form.Label>
    //               <Form.Control as='select' value={selectedType} onChange={handleTypeChange}>
    //                 <option value=''>All Types</option>
    //                 {uniqueTypes.map((type, index) => (
    //                   <option key={index} value={type}>
    //                     {type}
    //                   </option>
    //                 ))}
    //               </Form.Control>
    //             </Form.Group>
    //           </Col>
    //           <Col>
    //             <Form.Group controlId='sortOptions'>
    //               <Form.Label>Sort by</Form.Label>
    //               <Form.Control as='select' value={sortOption} onChange={handleSortChange}>
    //                 <option value=''>None</option>
    //                 <option value='latest'>Latest</option>
    //                 <option value='earliest'>Earliest</option>
    //                 <option value='A-Z'>A-Z</option>
    //                 <option value='Z-A'>Z-A</option>
    //                 <option value='status'>Status</option>
    //               </Form.Control>
    //             </Form.Group>
    //           </Col>
    //           <Col className='d-flex align-items-end'>
    //             <Button variant='secondary' onClick={handleClearFilters}>
    //               Clear Filters
    //             </Button>
    //           </Col>
    //         </Row>
    //       </Form>
    //       <Table striped bordered hover>
    //         <thead>
    //           <tr>
    //             <th>Content</th>
    //             <th>Status</th>
    //             <th>Time</th>
    //             <th>Category</th>
    //             <th>Site Name</th>
    //             <th>Type</th>
    //             <th>Action</th>
    //           </tr>
    //         </thead>
    //         <tbody>
    //           {currentNotifications.map((notification) => (
    //             <tr key={notification.id}>
    //               <td>{notification.content}</td>
    //               <td>{notification.status}</td>
    //               <td>{notification.time}</td>
    //               <td>{notification.category}</td>
    //               <td>{notification.site_name}</td>
    //               <td>{notification.type}</td>
    //               <td>
    //                 <Button variant='danger' onClick={() => handleDeleteNotification(notification.id)}>
    //                   Delete
    //                 </Button>
    //               </td>
    //             </tr>
    //           ))}
    //         </tbody>
    //       </Table>
    //       <Pagination>
    //         {[...Array(totalPages)].map((_, index) => (
    //           <Pagination.Item key={index + 1} active={index + 1 === currentPage} onClick={() => paginate(index + 1)}>
    //             {index + 1}
    //           </Pagination.Item>
    //         ))}
    //       </Pagination>
    //     </Col>
    //   </Row>
    // </Container>
  );
};

export default Notifications;