import { useState, useEffect } from "react";
import { Container, Row, Col, Form, Button, Table, Card, Badge, Pagination } from "react-bootstrap";

const getStatusBadge = (status) => {
  switch (status) {
    case "pending":
      return <Badge bg='warning'>Pending</Badge>;
    case "in progress":
      return <Badge bg='primary'>In Progress</Badge>;
    case "completed":
      return <Badge bg='success'>Completed</Badge>;
    case "failed":
      return <Badge bg='danger'>Failed</Badge>;
    default:
      return <Badge bg='secondary'>{status}</Badge>;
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
      const tasksResponse = await fetch("YOUR_API_URL/tasks");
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
      (selectedStatus ? queueItems.some((queue) => queue.status === selectedStatus) : true) &&
      (selectedDate ? new Date(task.createdAt).toISOString().split("T")[0] === selectedDate : true)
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
    <Container className='mt-5'>
      <Row>
        <Col>
          <h1>Tasks</h1>
          <Form className='mb-4'>
            <Row>
              <Col>
                <Form.Group controlId='filterStatus'>
                  <Form.Label>Filter by Status</Form.Label>
                  <Form.Control as='select' value={selectedStatus} onChange={handleStatusChange}>
                    <option value=''>All Statuses</option>
                    <option value='pending'>Pending</option>
                    <option value='in progress'>In Progress</option>
                    <option value='completed'>Completed</option>
                    <option value='failed'>Failed</option>
                  </Form.Control>
                </Form.Group>
              </Col>
              <Col>
                <Form.Group controlId='filterDate'>
                  <Form.Label>Filter by Date</Form.Label>
                  <Form.Control type='date' value={selectedDate} onChange={handleDateChange} />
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
          {currentTasks.map((task) => (
            <Card key={task.id} className='mb-3'>
              <Card.Header>
                {task.name} - {task.createdAt.toLocaleString()}
              </Card.Header>
              <Card.Body>
                <Table striped bordered hover>
                  <thead>
                    <tr>
                      <th>Status</th>
                      <th>Updated At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {taskQueue
                      .filter((queue) => queue.task_id === task.id)
                      .map((queue) => (
                        <tr key={queue.id}>
                          <td>{getStatusBadge(queue.status)}</td>
                          <td>{queue.updatedAt.toLocaleString()}</td>
                        </tr>
                      ))}
                  </tbody>
                </Table>
              </Card.Body>
            </Card>
          ))}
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
