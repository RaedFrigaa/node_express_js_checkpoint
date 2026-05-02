const Task = require("../models/Task");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");

// @desc    Create a task
// @route   POST /tasks
// @access  Private
exports.createTask = catchAsync(async (req, res, next) => {
  const { title, description } = req.body;

  if (!title) {
    return next(new AppError("Please provide a task title", 400));
  }

  const task = await Task.create({
    title,
    description,
    userId: req.user._id,
  });

  res.status(201).json({
    success: true,
    task,
  });
});

// @desc    Get all tasks for the logged-in user
// @route   GET /tasks
// @access  Private
exports.getTasks = catchAsync(async (req, res, next) => {
  const tasks = await Task.find({ userId: req.user._id }).sort({
    createdAt: -1,
  });

  res.status(200).json({
    success: true,
    count: tasks.length,
    tasks,
  });
});

// @desc    Get a single task
// @route   GET /tasks/:id
// @access  Private
exports.getTask = catchAsync(async (req, res, next) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    return next(new AppError("Task not found", 404));
  }

  // Check if user owns the task
  if (task.userId.toString() !== req.user._id.toString()) {
    return next(new AppError("Not authorized to access this task", 403));
  }

  res.status(200).json({
    success: true,
    task,
  });
});

// @desc    Update a task
// @route   PUT /tasks/:id
// @access  Private
exports.updateTask = catchAsync(async (req, res, next) => {
  let task = await Task.findById(req.params.id);

  if (!task) {
    return next(new AppError("Task not found", 404));
  }

  // Check if user owns the task
  if (task.userId.toString() !== req.user._id.toString()) {
    return next(new AppError("Not authorized to update this task", 403));
  }

  // Update allowed fields
  if (req.body.title !== undefined) {
    task.title = req.body.title;
  }
  if (req.body.description !== undefined) {
    task.description = req.body.description;
  }
  if (req.body.completed !== undefined) {
    task.completed = req.body.completed;
  }

  task = await task.save();

  res.status(200).json({
    success: true,
    task,
  });
});

// @desc    Delete a task
// @route   DELETE /tasks/:id
// @access  Private
exports.deleteTask = catchAsync(async (req, res, next) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    return next(new AppError("Task not found", 404));
  }

  // Check if user owns the task
  if (task.userId.toString() !== req.user._id.toString()) {
    return next(new AppError("Not authorized to delete this task", 403));
  }

  await Task.findByIdAndRemove(req.params.id);

  res.status(200).json({
    success: true,
    message: "Task deleted successfully",
  });
});
