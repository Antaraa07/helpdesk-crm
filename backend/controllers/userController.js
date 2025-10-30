// controllers/userController.js

// Temporary fake data for testing
const users = [
  { _id: '1', name: 'Admin User', role: 'admin' },
  { _id: '2', name: 'Support Agent', role: 'agent' },
  { _id: '3', name: 'Customer User', role: 'user' }
];

exports.getAllUsers = (req, res) => {
  res.json(users);
};

exports.getUserById = (req, res) => {
  const user = users.find(u => u._id === req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
};

exports.updateUser = (req, res) => {
  res.json({ message: `User ${req.params.id} updated` });
};

exports.deleteUser = (req, res) => {
  res.json({ message: `User ${req.params.id} deleted` });
};

exports.getAgents = (req, res) => {
  const agents = users.filter(u => u.role === 'agent');
  res.json(agents);
};
