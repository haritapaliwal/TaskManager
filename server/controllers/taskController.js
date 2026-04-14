const Task = require('../models/Task');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// ─── GET /api/v1/tasks ────────────────────────────────────────────────────────
/**
 * @swagger
 * /api/v1/tasks:
 *   get:
 *     summary: Get tasks (own tasks for users; all tasks for admins)
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [todo, in-progress, done]
 *       - in: query
 *         name: priority
 *         schema:
 *           type: string
 *           enum: [low, medium, high]
 *     responses:
 *       200:
 *         description: Paginated task list
 */
const getTasks = asyncHandler(async (req, res) => {
  // ── Pagination ──────────────────────────────────────────────────────────────
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
  const skip = (page - 1) * limit;

  // ── Filtering ───────────────────────────────────────────────────────────────
  const filter = {};

  // Regular users only see their own tasks; admins see all
  if (req.user.role !== 'admin') {
    filter.owner = req.user._id;
  }

  if (req.query.status) filter.status = req.query.status;
  if (req.query.priority) filter.priority = req.query.priority;

  // ── Query ───────────────────────────────────────────────────────────────────
  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .populate('owner', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Task.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
    data: tasks,
  });
});

// ─── POST /api/v1/tasks ───────────────────────────────────────────────────────
/**
 * @swagger
 * /api/v1/tasks:
 *   post:
 *     summary: Create a new task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title]
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [todo, in-progress, done]
 *               priority:
 *                 type: string
 *                 enum: [low, medium, high]
 *     responses:
 *       201:
 *         description: Task created
 */
const createTask = asyncHandler(async (req, res) => {
  const { title, description, status, priority } = req.body;

  const task = await Task.create({
    title,
    description,
    status,
    priority,
    owner: req.user._id,
  });

  res.status(201).json({ success: true, data: task });
});

// ─── PUT /api/v1/tasks/:id ────────────────────────────────────────────────────
/**
 * @swagger
 * /api/v1/tasks/{id}:
 *   put:
 *     summary: Update a task (owner or admin)
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               status:
 *                 type: string
 *               priority:
 *                 type: string
 *     responses:
 *       200:
 *         description: Task updated
 *       403:
 *         description: Not authorized to update this task
 *       404:
 *         description: Task not found
 */
const updateTask = asyncHandler(async (req, res, next) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    return next(new AppError('Task not found.', 404));
  }

  // Only owner or admin can update
  if (task.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new AppError('You are not authorized to update this task.', 403));
  }

  const { title, description, status, priority } = req.body;
  if (title !== undefined) task.title = title;
  if (description !== undefined) task.description = description;
  if (status !== undefined) task.status = status;
  if (priority !== undefined) task.priority = priority;

  await task.save();

  res.status(200).json({ success: true, data: task });
});

// ─── DELETE /api/v1/tasks/:id ─────────────────────────────────────────────────
/**
 * @swagger
 * /api/v1/tasks/{id}:
 *   delete:
 *     summary: Soft-delete a task (owner or admin)
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Task deleted (soft)
 *       403:
 *         description: Not authorized
 *       404:
 *         description: Task not found
 */
const deleteTask = asyncHandler(async (req, res, next) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    return next(new AppError('Task not found.', 404));
  }

  if (task.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new AppError('You are not authorized to delete this task.', 403));
  }

  // Soft delete — mark as deleted, do NOT remove from DB
  task.isDeleted = true;
  await task.save();

  res.status(200).json({ success: true, message: 'Task deleted successfully.' });
});

// ─── GET /api/v1/tasks/:id ────────────────────────────────────────────────────
/**
 * @swagger
 * /api/v1/tasks/{id}:
 *   get:
 *     summary: Get a single task by ID
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Task data
 *       404:
 *         description: Task not found
 */
const getTaskById = asyncHandler(async (req, res, next) => {
  const task = await Task.findById(req.params.id).populate('owner', 'name email');

  if (!task) {
    return next(new AppError('Task not found.', 404));
  }

  // Non-admins can only view their own tasks
  if (task.owner._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new AppError('You are not authorized to view this task.', 403));
  }

  res.status(200).json({ success: true, data: task });
});

module.exports = { getTasks, createTask, updateTask, deleteTask, getTaskById };
