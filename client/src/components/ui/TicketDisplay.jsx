import React, { useState, useEffect } from 'react';
import { Ticket } from 'lucide-react';
import axios from 'axios';
import DisplayCard from './displayCard';

const TicketDisplay = () => {
  const [ticketCount, setTicketCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTickets = async () => {
      console.log('React: Starting ticket count fetch');
      try {
        const response = await axios.get('http://localhost:3000/api/s/t');
        console.log('React: Received response:', response.data);
        setTicketCount(response.data.count);
        setLoading(false);
      } catch (err) {
        console.error('React: Error fetching tickets:', err);
        setError(err.message);
        setLoading(false);
      }
    };

    fetchTickets();
  }, []);

  return (
    <DisplayCard
      icon={Ticket}
      title="Tickets Created"
      value={ticketCount}
      loading={loading}
      error={error}
      iconColor="text-blue-600"
      iconBgColor="bg-blue-100"
    />
  );
};

export default TicketDisplay;