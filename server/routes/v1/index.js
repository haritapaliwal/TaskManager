const express = require('express');
const router = express.Router();

const authRoutes  = require('./auth.routes');
const taskRoutes  = require('./task.routes');
const adminRoutes = require('./admin.routes');

// Mount each feature's router under its path prefix
router.use('/auth',  authRoutes);
router.use('/tasks', taskRoutes);
router.use('/admin', adminRoutes);

module.exports = router;
