// backend/controllers/dashboardController.js

// Dashboard statistics
exports.getDashboardStats = (req, res) => {
  res.json({
    success: true,
    message: 'Fetched dashboard stats (demo)',
    data: {
      totalTickets: 10,
      openTickets: 5,
      closedTickets: 5
    }
  });
};

// Ticket analytics (demo)
exports.getTicketAnalytics = (req, res) => {
  res.json({
    success: true,
    message: 'Fetched ticket analytics (demo)',
    data: {
      ticketsByCategory: {
        hardware: 4,
        software: 3,
        network: 3
      }
    }
  });
};

// Agent performance (demo)
exports.getAgentPerformance = (req, res) => {
  res.json({
    success: true,
    message: 'Fetched agent performance (demo)',
    data: [
      { agent: 'John Doe', ticketsResolved: 12 },
      { agent: 'Jane Smith', ticketsResolved: 9 }
    ]
  });
};
