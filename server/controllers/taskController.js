const Task = require('../models/Task');

const STATUSES = ['pending', 'in-progress', 'completed'];
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'];
const SORT_FIELDS = ['createdAt', 'dueDate', 'title'];

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const parseDate = (value) => {
  if (typeof value !== 'string') return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};
const getTasks = async (req, res) => {
  try {
    const { status, priority, search, sort, order, dueFrom, dueTo, tag } = req.query;
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
    const filter = { user: req.user._id };
    if (STATUSES.includes(status)) filter.status = status;
    if (PRIORITIES.includes(priority)) filter.priority = priority;
    if (typeof search === 'string' && search.trim()) {
      const regex = { $regex: escapeRegex(search.trim()), $options: 'i' };
      filter.$or = [{ title: regex }, { description: regex }];
    }
    if (typeof tag === 'string' && tag.trim()) {
      filter.tags = tag.trim().toLowerCase();
    }
    const from = parseDate(dueFrom);
    const to = parseDate(dueTo);
    if (from || to) {
      filter.dueDate = {};
      if (from) filter.dueDate.$gte = from;
      if (to) filter.dueDate.$lt = to;
    }
    const sortField = SORT_FIELDS.includes(sort) ? sort : 'createdAt';
    const sortDir = order === 'asc' ? 1 : -1;
    const [tasks, total] = await Promise.all([
      Task.find(filter)
        .sort({ [sortField]: sortDir, _id: sortDir })
        .skip((page - 1) * limit)
        .limit(limit),
      Task.countDocuments(filter),
    ]);
    res.status(200).json({
      data: tasks,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving tasks', error: error.message });
  }
};

const getTaskStats = async (req, res) => {
  try {
    const rows = await Task.aggregate([
      { $match: { user: req.user._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const stats = { total: 0, pending: 0, 'in-progress': 0, completed: 0 };
    rows.forEach(({ _id, count }) => {
      stats[_id] = count;
      stats.total += count;
    });
    res.status(200).json(stats);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving stats', error: error.message });
  }
};

const createTask = async (req, res) => {
  try {
    const { title, description, priority, status, dueDate, tags } = req.body;
    const newTask = await Task.create({
      title,
      description,
      priority,
      status,
      dueDate,
      tags,
      user: req.user._id,
    });
    res.status(201).json(newTask);
  } catch (error) {
    res.status(500).json({ message: 'Error creating task', error: error.message });
  }
};

const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You do not have permission to modify this task.' });
    }
    const { title, description, status, priority, dueDate, tags } = req.body;
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (status !== undefined) task.status = status;
    if (priority !== undefined) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = dueDate;
    if (tags !== undefined) task.tags = tags;
    const updatedTask = await task.save();
    res.status(200).json(updatedTask);
  } catch (error) {
    res.status(500).json({ message: 'Error updating task', error: error.message });
  }
};

const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You do not have permission to delete this task.' });
    }
    await task.deleteOne();
    res.status(200).json({ message: 'The task has been successfully deleted.' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting task', error: error.message });
  }
};

const getTags = async (req, res) => {
  try {
    const rows = await Task.aggregate([
      { $match: { user: req.user._id } },
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
      { $limit: 30 },
    ]);
    res.status(200).json(rows.map((r) => ({ tag: r._id, count: r.count })));
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving tags', error: error.message });
  }
};

module.exports = {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  getTaskStats,
  getTags,
};
