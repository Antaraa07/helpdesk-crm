const Activity = require('../models/Activity');

/**
 * Log user activity
 * @param {Object} options - Activity options
 * @param {String} options.action - Action performed
 * @param {String} options.performedBy - User ID who performed the action
 * @param {String} options.entityType - Type of entity (ticket, user, comment)
 * @param {String} options.entityId - ID of the entity
 * @param {Object} options.changes - Changes made (optional)
 * @param {String} options.description - Description of the activity
 * @param {String} options.ipAddress - IP address (optional)
 * @param {String} options.userAgent - User agent (optional)
 */
exports.logActivity = async (options) => {
  try {
    const activity = await Activity.create(options);
    return activity;
  } catch (error) {
    console.error('Error logging activity:', error);
    // Don't throw error to prevent disrupting main operations
    return null;
  }
};

/**
 * Get activity logs with filters
 */
exports.getActivities = async (filters = {}, options = {}) => {
  try {
    const {
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = options;

    const query = { ...filters };
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

    const activities = await Activity.find(query)
      .populate('performedBy', 'name email role')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Activity.countDocuments(query);

    return {
      activities,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        limit: parseInt(limit)
      }
    };
  } catch (error) {
    console.error('Error fetching activities:', error);
    throw error;
  }
};

/**
 * Get activities for a specific entity
 */
exports.getEntityActivities = async (entityType, entityId) => {
  try {
    const activities = await Activity.find({
      entityType,
      entityId
    })
      .populate('performedBy', 'name email role')
      .sort({ createdAt: -1 })
      .limit(50);

    return activities;
  } catch (error) {
    console.error('Error fetching entity activities:', error);
    throw error;
  }
};

/**
 * Delete old activity logs (cleanup)
 */
exports.cleanupOldActivities = async (daysToKeep = 90) => {
  try {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

    const result = await Activity.deleteMany({
      createdAt: { $lt: cutoffDate }
    });

    console.log(`Deleted ${result.deletedCount} old activity logs`);
    return result;
  } catch (error) {
    console.error('Error cleaning up activities:', error);
    throw error;
  }
};