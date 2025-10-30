const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Import models - using correct file names
const User = require('../models/user');  // singular, not users
const Ticket = require('../models/tickets');
const Activities = require('../models/activities');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/helpdesk-crm')
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

const seedData = async () => {
  try {
    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({});
    await Ticket.deleteMany({});
    await Activities.deleteMany({});

    // Create users
    console.log('👥 Creating users...');
    
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@helpdesk.com',
      password: 'password123',
      role: 'admin',
      department: 'Support',
      phone: '+1234567890'
    });

    const agent1 = await User.create({
      name: 'John Agent',
      email: 'agent1@helpdesk.com',
      password: 'password123',
      role: 'agent',
      department: 'Technical',
      phone: '+1234567891'
    });

    const agent2 = await User.create({
      name: 'Sarah Support',
      email: 'agent2@helpdesk.com',
      password: 'password123',
      role: 'agent',
      department: 'Support',
      phone: '+1234567892'
    });

    const customer1 = await User.create({
      name: 'Alice Customer',
      email: 'customer1@helpdesk.com',
      password: 'password123',
      role: 'user',  // using 'user' to match your schema
      phone: '+1234567893'
    });

    const customer2 = await User.create({
      name: 'Bob Client',
      email: 'customer2@helpdesk.com',
      password: 'password123',
      role: 'user',  // using 'user' to match your schema
      phone: '+1234567894'
    });

    console.log('✅ Users created successfully');

    // Create tickets - using capitalized status/priority to match your schema
    console.log('🎫 Creating tickets...');

    const ticket1 = await Ticket.create({
      title: 'Cannot login to account',
      description: 'I have been trying to login but keep getting an error message.',
      status: 'Open',  // Capitalized to match your schema
      priority: 'High',  // Capitalized to match your schema
      category: 'Technical',
      createdBy: customer1._id,
      assignedTo: agent1._id,
      tags: ['login', 'urgent']
    });

    const ticket2 = await Ticket.create({
      title: 'Billing question about invoice',
      description: 'I have a question about my last invoice. The amount seems incorrect.',
      status: 'In Progress',  // Capitalized to match your schema
      priority: 'Medium',
      category: 'Billing',
      createdBy: customer2._id,
      assignedTo: agent2._id,
      tags: ['billing', 'invoice'],
      comments: [{
        user: agent2._id,
        message: 'I am looking into this issue. Will get back to you soon.',
        isInternal: false,
        createdAt: new Date()
      }]
    });

    const ticket3 = await Ticket.create({
      title: 'Feature request: Dark mode',
      description: 'It would be great to have a dark mode option in the application.',
      status: 'Open',
      priority: 'Low',
      category: 'Feature Request',
      createdBy: customer1._id,
      tags: ['enhancement', 'ui']
    });

    const ticket4 = await Ticket.create({
      title: 'Email notifications not working',
      description: 'I am not receiving any email notifications for my tickets.',
      status: 'Resolved',
      priority: 'Medium',
      category: 'Technical',
      createdBy: customer2._id,
      assignedTo: agent1._id,
      tags: ['email', 'notifications'],
      resolvedAt: new Date(),
      resolution: 'Email notification settings were updated and tested successfully.'
    });

    const ticket5 = await Ticket.create({
      title: 'Password reset not working',
      description: 'The password reset link expires too quickly.',
      status: 'Closed',
      priority: 'Urgent',
      category: 'Bug Report',
      createdBy: customer1._id,
      assignedTo: agent1._id,
      tags: ['bug', 'security'],
      resolvedAt: new Date(Date.now() - 86400000),
      closedAt: new Date(),
      resolution: 'Password reset token expiry time increased to 1 hour.'
    });

    console.log('✅ Tickets created successfully');

    // Create activities
    console.log('📝 Creating activities...');

    await Activities.create({
      action: 'ticket_created',
      performedBy: customer1._id,
      entityType: 'Ticket',
      entityId: ticket1._id,
      description: `Created ticket: ${ticket1.title}`
    });

    await Activities.create({
      action: 'ticket_assigned',
      performedBy: agent1._id,
      entityType: 'Ticket',
      entityId: ticket1._id,
      description: `Ticket assigned to ${agent1.name}`
    });

    await Activities.create({
      action: 'ticket_created',
      performedBy: customer2._id,
      entityType: 'Ticket',
      entityId: ticket2._id,
      description: `Created ticket: ${ticket2.title}`
    });

    await Activities.create({
      action: 'comment_added',
      performedBy: agent2._id,
      entityType: 'Ticket',
      entityId: ticket2._id,
      description: 'Added comment to ticket'
    });

    await Activities.create({
      action: 'ticket_resolved',
      performedBy: agent1._id,
      entityType: 'Ticket',
      entityId: ticket4._id,
      description: `Ticket resolved: ${ticket4.title}`,
      changes: {
        field: 'status',
        oldValue: 'In Progress',
        newValue: 'Resolved'
      }
    });

    console.log('✅ Activities created successfully');

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n📋 Test Credentials:');
    console.log('Admin: admin@helpdesk.com / password123');
    console.log('Agent 1: agent1@helpdesk.com / password123');
    console.log('Agent 2: agent2@helpdesk.com / password123');
    console.log('Customer 1: customer1@helpdesk.com / password123');
    console.log('Customer 2: customer2@helpdesk.com / password123');
    console.log('\n📊 Summary:');
    console.log(`- Users: ${await User.countDocuments()}`);
    console.log(`- Tickets: ${await Ticket.countDocuments()}`);
    console.log(`- Activities: ${await Activities.countDocuments()}`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    console.error('Error details:', error.message);
    if (error.errors) {
      Object.keys(error.errors).forEach(key => {
        console.error(`  - ${key}: ${error.errors[key].message}`);
      });
    }
    process.exit(1);
  }
};

seedData();