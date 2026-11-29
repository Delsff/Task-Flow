const { z } = require('zod');

const tagsSchema = z
  .array(z.string().trim().toLowerCase().min(1).max(20))
  .max(5, 'Maximum 5 tags')
  .transform((tags) => [...new Set(tags)]);

const registerSchema = z.object({
  name: z.string().trim().min(2),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(6).max(72),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

const taskFields = {
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(1000),
  status: z.enum(['pending', 'in-progress', 'completed']),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']),
  dueDate: z.coerce.date().nullable(),
  tags: tagsSchema,
};

const createTaskSchema = z.object({
  title: taskFields.title,
  description: taskFields.description.optional(),
  status: taskFields.status.optional(),
  priority: taskFields.priority.optional(),
  dueDate: taskFields.dueDate.optional(),
  tags: taskFields.tags.optional(),
});

const updateTaskSchema = z.object(taskFields).partial();

const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(50),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Enter your current password'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters').max(72),
});

module.exports = {
  registerSchema,
  loginSchema,
  createTaskSchema,
  updateTaskSchema,
  updateProfileSchema,
  changePasswordSchema,
};
