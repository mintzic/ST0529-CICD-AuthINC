import  { useState } from 'react';
import { Table, Pagination, Container, Row, Col, Form, Button } from 'react-bootstrap';

const initialTasks = [
    { id: 1, content: 'Task 1', status: 'Incomplete', time: '2024-07-01 10:00', category: 'announcement', siteName: 'Site A', type: 'email' },
    { id: 2, content: 'Task 2', status: 'Complete', time: '2024-07-01 11:00', category: 'notice', siteName: 'Site B', type: 'sms' },
    { id: 3, content: 'Task 3', status: 'Incomplete', time: '2024-07-01 12:00', category: 'invite', siteName: 'Site A', type: 'site' },
    { id: 4, content: 'Task 4', status: 'Complete', time: '2024-07-01 13:00', category: 'announcement', siteName: 'Site C', type: 'email' },
    { id: 5, content: 'Task 5', status: 'Incomplete', time: '2024-07-01 14:00', category: 'notice', siteName: 'Site B', type: 'sms' },
    { id: 6, content: 'Task 6', status: 'Complete', time: '2024-07-01 15:00', category: 'invite', siteName: 'Site A', type: 'site' },
    { id: 7, content: 'Task 7', status: 'Incomplete', time: '2024-07-01 16:00', category: 'announcement', siteName: 'Site C', type: 'email' },
    { id: 8, content: 'Task 8', status: 'Complete', time: '2024-07-01 17:00', category: 'notice', siteName: 'Site B', type: 'sms' },
    { id: 9, content: 'Task 9', status: 'Incomplete', time: '2024-07-01 18:00', category: 'invite', siteName: 'Site A', type: 'site' },
    { id: 10, content: 'Task 10', status: 'Complete', time: '2024-07-01 19:00', category: 'announcement', siteName: 'Site C', type: 'email' },
    { id: 11, content: 'Task 11', status: 'Incomplete', time: '2024-07-01 20:00', category: 'notice', siteName: 'Site B', type: 'sms' },
    { id: 12, content: 'Task 12', status: 'Complete', time: '2024-07-01 21:00', category: 'invite', siteName: 'Site A', type: 'site' },
    { id: 13, content: 'Task 13', status: 'Incomplete', time: '2024-07-01 22:00', category: 'announcement', siteName: 'Site C', type: 'email' },
    { id: 14, content: 'Task 14', status: 'Complete', time: '2024-07-01 23:00', category: 'notice', siteName: 'Site B', type: 'sms' },
    // Add more sample tasks as needed
  ];
  

const Tasks = () => {
  const [tasks, setTasks] = useState(initialTasks);
  const [currentPage, setCurrentPage] = useState(1);
  const tasksPerPage = 10;
  const [sortOption, setSortOption] = useState('');

  const [selectedSite, setSelectedSite] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedType, setSelectedType] = useState('');

  const handleSiteChange = (e) => setSelectedSite(e.target.value);
  const handleCategoryChange = (e) => setSelectedCategory(e.target.value);
  const handleTypeChange = (e) => setSelectedType(e.target.value);
  const handleSortChange = (e) => setSortOption(e.target.value);
  const handleClearFilters = () => {
    setSelectedSite('');
    setSelectedCategory('');
    setSelectedType('');
    setSortOption('');
  };

  const handleDeleteTask = (id) => {
    setTasks(tasks.filter(task => task.id !== id));
  };

  // Filter tasks based on selected site, category, and type
  const filteredTasks = tasks.filter((task) => {
    return (
      (selectedSite ? task.siteName === selectedSite : true) &&
      (selectedCategory ? task.category === selectedCategory : true) &&
      (selectedType ? task.type === selectedType : true)
    );
  });

  // Sort tasks based on selected sort option
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    switch (sortOption) {
      case 'latest':
        return new Date(b.time) - new Date(a.time);
      case 'earliest':
        return new Date(a.time) - new Date(b.time);
      case 'A-Z':
        return a.content.localeCompare(b.content);
      case 'Z-A':
        return b.content.localeCompare(a.content);
      case 'status':
        return a.status.localeCompare(b.status);
      default:
        return 0;
    }
  });

  // Get current tasks
  const indexOfLastTask = currentPage * tasksPerPage;
  const indexOfFirstTask = indexOfLastTask - tasksPerPage;
  const currentTasks = sortedTasks.slice(indexOfFirstTask, indexOfLastTask);

  // Change page
  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const totalPages = Math.ceil(sortedTasks.length / tasksPerPage);

  // Get unique site names, categories, and types for filter options
  const uniqueSites = [...new Set(tasks.map(task => task.siteName))];
  const uniqueCategories = [...new Set(tasks.map(task => task.category))];
  const uniqueTypes = [...new Set(tasks.map(task => task.type))];

  return (
    <Container className="mt-5">
      <Row>
        <Col>
          <h1>Tasks</h1>
          <Form className="mb-4">
            <Row>
              <Col>
                <Form.Group controlId="filterSite">
                  <Form.Label>Filter by Site</Form.Label>
                  <Form.Control as="select" value={selectedSite} onChange={handleSiteChange}>
                    <option value="">All Sites</option>
                    {uniqueSites.map((site, index) => (
                      <option key={index} value={site}>{site}</option>
                    ))}
                  </Form.Control>
                </Form.Group>
              </Col>
              <Col>
                <Form.Group controlId="filterCategory">
                  <Form.Label>Filter by Category</Form.Label>
                  <Form.Control as="select" value={selectedCategory} onChange={handleCategoryChange}>
                    <option value="">All Categories</option>
                    {uniqueCategories.map((category, index) => (
                      <option key={index} value={category}>{category}</option>
                    ))}
                  </Form.Control>
                </Form.Group>
              </Col>
              <Col>
                <Form.Group controlId="filterType">
                  <Form.Label>Filter by Type</Form.Label>
                  <Form.Control as="select" value={selectedType} onChange={handleTypeChange}>
                    <option value="">All Types</option>
                    {uniqueTypes.map((type, index) => (
                      <option key={index} value={type}>{type}</option>
                    ))}
                  </Form.Control>
                </Form.Group>
              </Col>
              <Col>
                <Form.Group controlId="sortOptions">
                  <Form.Label>Sort by</Form.Label>
                  <Form.Control as="select" value={sortOption} onChange={handleSortChange}>
                    <option value="">None</option>
                    <option value="latest">Latest</option>
                    <option value="earliest">Earliest</option>
                    <option value="A-Z">A-Z</option>
                    <option value="Z-A">Z-A</option>
                    <option value="status">Status</option>
                  </Form.Control>
                </Form.Group>
              </Col>
              <Col className="d-flex align-items-end">
                <Button variant="secondary" onClick={handleClearFilters}>
                  Clear Filters
                </Button>
              </Col>
            </Row>
          </Form>
          <Table striped bordered hover>
            <thead>
              <tr>
                <th>Content</th>
                <th>Status</th>
                <th>Time</th>
                <th>Category</th>
                <th>Site Name</th>
                <th>Type</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {currentTasks.map((task) => (
                <tr key={task.id}>
                  <td>{task.content}</td>
                  <td>{task.status}</td>
                  <td>{task.time}</td>
                  <td>{task.category}</td>
                  <td>{task.siteName}</td>
                  <td>{task.type}</td>
                  <td>
                    <Button variant="danger" onClick={() => handleDeleteTask(task.id)}>Delete</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
          <Pagination>
            {[...Array(totalPages)].map((_, index) => (
              <Pagination.Item key={index + 1} active={index + 1 === currentPage} onClick={() => paginate(index + 1)}>
                {index + 1}
              </Pagination.Item>
            ))}
          </Pagination>
        </Col>
      </Row>
    </Container>
  );
};

export default Tasks;
