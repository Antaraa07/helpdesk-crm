// backend/middleware/validation.js
const { body, param, validationResult } = require('express-validator');
const mongoose = require('mongoose');

// ✅ Validate Mongo ID
exports.validateMongoId = param('id').custom(value => {
  if (!mongoose.Types.ObjectId.isValid(value)) {
    throw new Error('Invalid MongoDB ID');
  }
  return true;
});

// ✅ Ticket creation validation
exports.validateTicketCreation = [
  body('title').notEmpty().withMessage('Title is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Invalid priority'),
];

// ✅ Ticket update validation
exports.validateTicketUpdate = [
  body('title').optional().notEmpty().withMessage('Title cannot be empty'),
  body('status')
    .optional()
    .isIn(['open', 'in-progress', 'resolved', 'closed'])
    .withMessage('Invalid status value'),
];

// ✅ Comment validation
exports.validateComment = [
  body('comment').notEmpty().withMessage('Comment text is required'),
];

// ✅ Handle validation errors
exports.handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};
