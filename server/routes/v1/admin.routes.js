const express = require('express');
const router = express.Router();

const {
  getAllUsers,
  getUserById,
  updateUserRole,
  deleteUser,
  getStats,
} = require('../../controllers/adminController');
const { protect } = require('../../middleware/authMiddleware');
const { checkRole } = require('../../middleware/roleMiddleware');

/**
 * @swagger
 * tags:
 *   name: Admin
 *   description: Admin-only endpoints for user management and platform stats
 */

// All admin routes require: valid JWT + admin role
router.use(protect, checkRole('admin'));

router.get('/stats',           getStats);
router.get('/users',           getAllUsers);
router.get('/users/:id',       getUserById);
router.patch('/users/:id/role', updateUserRole);
router.delete('/users/:id',    deleteUser);

module.exports = router;
