import  { useState } from 'react';
import { Table, Pagination, Container, Row, Col, Form, Button } from 'react-bootstrap';

const initialNotifications = [
    { id: 1, content: 'Notification 1', status: 'Unread', time: '2024-07-01 10:00', category: 'announcement', siteName: 'Site A', type: 'email' },
    { id: 2, content: 'Notification 2', status: 'Read', time: '2024-07-01 11:00', category: 'notice', siteName: 'Site B', type: 'sms' },
    { id: 3, content: 'Notification 3', status: 'Unread', time: '2024-07-01 12:00', category: 'invite', siteName: 'Site A', type: 'site' },
    { id: 4, content: 'Notification 4', status: 'Read', time: '2024-07-01 13:00', category: 'announcement', siteName: 'Site C', type: 'email' },
    { id: 5, content: 'Notification 5', status: 'Unread', time: '2024-07-01 14:00', category: 'notice', siteName: 'Site B', type: 'sms' },
    { id: 6, content: 'Notification 6', status: 'Read', time: '2024-07-01 15:00', category: 'invite', siteName: 'Site A', type: 'site' },
    { id: 7, content: 'Notification 7', status: 'Unread', time: '2024-07-01 16:00', category: 'announcement', siteName: 'Site C', type: 'email' },
    { id: 8, content: 'Notification 8', status: 'Read', time: '2024-07-01 17:00', category: 'notice', siteName: 'Site B', type: 'sms' },
    { id: 9, content: 'Notification 9', status: 'Unread', time: '2024-07-01 18:00', category: 'invite', siteName: 'Site A', type: 'site' },
    { id: 10, content: 'Notification 10', status: 'Read', time: '2024-07-01 19:00', category: 'announcement', siteName: 'Site C', type: 'email' },
    { id: 11, content: 'Notification 11', status: 'Unread', time: '2024-07-01 20:00', category: 'notice', siteName: 'Site B', type: 'sms' },
    { id: 12, content: 'Notification 12', status: 'Read', time: '2024-07-01 21:00', category: 'invite', siteName: 'Site A', type: 'site' },
    { id: 13, content: 'Notification 13', status: 'Unread', time: '2024-07-01 22:00', category: 'announcement', siteName: 'Site C', type: 'email' },
    { id: 14, content: 'Notification 14', status: 'Read', time: '2024-07-01 23:00', category: 'notice', siteName: 'Site B', type: 'sms' },
    // Add more sample notifications as needed
  ];
  

const Notifications = () => {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [currentPage, setCurrentPage] = useState(1);
  const notificationsPerPage = 10;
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

  const handleDeleteNotification = (id) => {
    setNotifications(notifications.filter(notification => notification.id !== id));
  };

  // Filter notifications based on selected site, category, and type
  const filteredNotifications = notifications.filter((notification) => {
    return (
      (selectedSite ? notification.siteName === selectedSite : true) &&
      (selectedCategory ? notification.category === selectedCategory : true) &&
      (selectedType ? notification.type === selectedType : true)
    );
  });

  // Sort notifications based on selected sort option
  const sortedNotifications = [...filteredNotifications].sort((a, b) => {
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

  // Get current notifications
  const indexOfLastNotification = currentPage * notificationsPerPage;
  const indexOfFirstNotification = indexOfLastNotification - notificationsPerPage;
  const currentNotifications = sortedNotifications.slice(indexOfFirstNotification, indexOfLastNotification);

  // Change page
  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const totalPages = Math.ceil(sortedNotifications.length / notificationsPerPage);

  // Get unique site names, categories, and types for filter options
  const uniqueSites = [...new Set(notifications.map(notification => notification.siteName))];
  const uniqueCategories = [...new Set(notifications.map(notification => notification.category))];
  const uniqueTypes = [...new Set(notifications.map(notification => notification.type))];

  return (
    <Container className="mt-5">
      <Row>
        <Col>
          <h1>Notifications</h1>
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
              {currentNotifications.map((notification) => (
                <tr key={notification.id}>
                  <td>{notification.content}</td>
                  <td>{notification.status}</td>
                  <td>{notification.time}</td>
                  <td>{notification.category}</td>
                  <td>{notification.siteName}</td>
                  <td>{notification.type}</td>
                  <td>
                    <Button variant="danger" onClick={() => handleDeleteNotification(notification.id)}>Delete</Button>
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

export default Notifications;
