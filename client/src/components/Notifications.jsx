import { useState, useEffect } from "react";
import { Table, Pagination, Container, Row, Col, Form, Button } from "react-bootstrap";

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
    <Container className='mt-5'>
      <Row>
        <Col>
          <h1>Notifications</h1>
          <Form className='mb-4'>
            <Row>
              <Col>
                <Form.Group controlId='filterSite'>
                  <Form.Label>Filter by Site</Form.Label>
                  <Form.Control as='select' value={selectedSite} onChange={handleSiteChange}>
                    <option value=''>All Sites</option>
                    {uniqueSites.map((site, index) => (
                      <option key={index} value={site}>
                        {site}
                      </option>
                    ))}
                  </Form.Control>
                </Form.Group>
              </Col>
              <Col>
                <Form.Group controlId='filterCategory'>
                  <Form.Label>Filter by Category</Form.Label>
                  <Form.Control as='select' value={selectedCategory} onChange={handleCategoryChange}>
                    <option value=''>All Categories</option>
                    {uniqueCategories.map((category, index) => (
                      <option key={index} value={category}>
                        {category}
                      </option>
                    ))}
                  </Form.Control>
                </Form.Group>
              </Col>
              <Col>
                <Form.Group controlId='filterType'>
                  <Form.Label>Filter by Type</Form.Label>
                  <Form.Control as='select' value={selectedType} onChange={handleTypeChange}>
                    <option value=''>All Types</option>
                    {uniqueTypes.map((type, index) => (
                      <option key={index} value={type}>
                        {type}
                      </option>
                    ))}
                  </Form.Control>
                </Form.Group>
              </Col>
              <Col>
                <Form.Group controlId='sortOptions'>
                  <Form.Label>Sort by</Form.Label>
                  <Form.Control as='select' value={sortOption} onChange={handleSortChange}>
                    <option value=''>None</option>
                    <option value='latest'>Latest</option>
                    <option value='earliest'>Earliest</option>
                    <option value='A-Z'>A-Z</option>
                    <option value='Z-A'>Z-A</option>
                    <option value='status'>Status</option>
                  </Form.Control>
                </Form.Group>
              </Col>
              <Col className='d-flex align-items-end'>
                <Button variant='secondary' onClick={handleClearFilters}>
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
                  <td>{notification.site_name}</td>
                  <td>{notification.type}</td>
                  <td>
                    <Button variant='danger' onClick={() => handleDeleteNotification(notification.id)}>
                      Delete
                    </Button>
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
