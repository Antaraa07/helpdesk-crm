import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { dashboardAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import {
  FaTicketAlt,
  FaCheckCircle,
  FaSpinner,
  FaClock,
  FaExclamationTriangle
} from 'react-icons/fa';
import {
  PieChart,
  Pie,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell
} from 'recharts';
import './Dashboard.css';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [agentPerformance, setAgentPerformance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('7d');
  const { user, isAdmin, isAgent } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, [period]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      const [statsRes, analyticsRes] = await Promise.all([
        dashboardAPI.getStats(),
        dashboardAPI.getAnalytics(period)
      ]);

      setStats(statsRes.data.stats);
      setAnalytics(analyticsRes.data.analytics);

      // Fetch agent performance for admin
      if (isAdmin) {
        const perfRes = await dashboardAPI.getAgentPerformance();
        setAgentPerformance(perfRes.data.performance);
      }
    } catch (error) {
      console.error('Dashboard error:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  const statusData = stats?.ticketsByStatus
    ? Object.entries(stats.ticketsByStatus).map(([name, value]) => ({
        name,
        value
      }))
    : [];

  const priorityData = stats?.ticketsByPriority
    ? Object.entries(stats.ticketsByPriority).map(([name, value]) => ({
        name,
        value
      }))
    : [];

  const categoryData = stats?.ticketsByCategory
    ? Object.entries(stats.ticketsByCategory).map(([name, value]) => ({
        name,
        value
      }))
    : [];

  return (
    <div className="dashboard">
      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card total">
          <div className="stat-icon">
            <FaTicketAlt />
          </div>
          <div className="stat-content">
            <h3>Total Tickets</h3>
            <p className="stat-number">{stats?.totalTickets || 0}</p>
          </div>
        </div>

        <div className="stat-card open">
          <div className="stat-icon">
            <FaClock />
          </div>
          <div className="stat-content">
            <h3>Open Tickets</h3>
            <p className="stat-number">{stats?.ticketsByStatus?.Open || 0}</p>
          </div>
        </div>

        <div className="stat-card progress">
          <div className="stat-icon">
            <FaSpinner />
          </div>
          <div className="stat-content">
            <h3>In Progress</h3>
            <p className="stat-number">
              {(stats?.ticketsByStatus?.['In Progress'] || 0) + (stats?.ticketsByStatus?.Assigned || 0)}
            </p>
          </div>
        </div>

        <div className="stat-card resolved">
          <div className="stat-icon">
            <FaCheckCircle />
          </div>
          <div className="stat-content">
            <h3>Resolved</h3>
            <p className="stat-number">
              {(stats?.ticketsByStatus?.Resolved || 0) + (stats?.ticketsByStatus?.Closed || 0)}
            </p>
          </div>
        </div>

        {stats?.avgResolutionTime > 0 && (
          <div className="stat-card resolution">
            <div className="stat-icon">
              <FaExclamationTriangle />
            </div>
            <div className="stat-content">
              <h3>Avg Resolution Time</h3>
              <p className="stat-number">{stats.avgResolutionTime}h</p>
            </div>
          </div>
        )}

        {isAdmin && stats?.unassignedTickets !== undefined && (
          <div className="stat-card unassigned">
            <div className="stat-icon">
              <FaTicketAlt />
            </div>
            <div className="stat-content">
              <h3>Unassigned</h3>
              <p className="stat-number">{stats.unassignedTickets}</p>
            </div>
          </div>
        )}
      </div>

      {/* Charts */}
      <div className="charts-container">
        {/* Period Selector */}
        <div className="period-selector">
          <button
            className={period === '7d' ? 'active' : ''}
            onClick={() => setPeriod('7d')}
          >
            7 Days
          </button>
          <button
            className={period === '30d' ? 'active' : ''}
            onClick={() => setPeriod('30d')}
          >
            30 Days
          </button>
          <button
            className={period === '90d' ? 'active' : ''}
            onClick={() => setPeriod('90d')}
          >
            90 Days
          </button>
        </div>

        {/* Status Distribution */}
        <div className="chart-card">
          <h3>Tickets by Status</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Priority Distribution */}
        <div className="chart-card">
          <h3>Tickets by Priority</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={priorityData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#8884d8">
                {priorityData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Tickets Over Time */}
        {analytics?.ticketsCreated && (
          <div className="chart-card full-width">
            <h3>Tickets Over Time</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analytics.ticketsCreated}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="_id" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="count" stroke="#8884d8" name="Tickets Created" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Category Distribution */}
        {categoryData.length > 0 && (
          <div className="chart-card">
            <h3>Tickets by Category</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={categoryData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" />
                <Tooltip />
                <Bar dataKey="value" fill="#82ca9d" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Agent Performance (Admin Only) */}
      {isAdmin && agentPerformance && agentPerformance.length > 0 && (
        <div className="agent-performance">
          <h3>Agent Performance</h3>
          <div className="performance-grid">
            {agentPerformance.map((agent) => (
              <div key={agent.agent.id} className="performance-card">
                <div className="agent-info">
                  <h4>{agent.agent.name}</h4>
                  <p>{agent.agent.email}</p>
                  {agent.agent.department && <span className="badge">{agent.agent.department}</span>}
                </div>
                <div className="metrics">
                  <div className="metric">
                    <span className="metric-label">Total Assigned</span>
                    <span className="metric-value">{agent.metrics.totalAssigned}</span>
                  </div>
                  <div className="metric">
                    <span className="metric-label">Resolved</span>
                    <span className="metric-value">{agent.metrics.resolved}</span>
                  </div>
                  <div className="metric">
                    <span className="metric-label">In Progress</span>
                    <span className="metric-value">{agent.metrics.inProgress}</span>
                  </div>
                  <div className="metric">
                    <span className="metric-label">Resolution Rate</span>
                    <span className="metric-value">{agent.metrics.resolutionRate}%</span>
                  </div>
                  <div className="metric">
                    <span className="metric-label">Avg Resolution</span>
                    <span className="metric-value">{agent.metrics.avgResolutionTime}h</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Tickets */}
      {stats?.recentTickets && stats.recentTickets.length > 0 && (
        <div className="recent-tickets">
          <h3>Recent Tickets</h3>
          <div className="tickets-list">
            {stats.recentTickets.map((ticket) => (
              <div
                key={ticket._id}
                className="ticket-item"
                onClick={() => navigate(`/tickets/${ticket._id}`)}
              >
                <div className="ticket-header">
                  <span className="ticket-number">{ticket.ticketNumber}</span>
                  <span className={`status-badge ${ticket.status.toLowerCase().replace(' ', '-')}`}>
                    {ticket.status}
                  </span>
                </div>
                <h4>{ticket.title}</h4>
                <div className="ticket-meta">
                  <span className={`priority-badge ${ticket.priority.toLowerCase()}`}>
                    {ticket.priority}
                  </span>
                  <span>{ticket.category}</span>
                  <span>By: {ticket.createdBy?.name}</span>
                  {ticket.assignedTo && <span>Assigned to: {ticket.assignedTo.name}</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;