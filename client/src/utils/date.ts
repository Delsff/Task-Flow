export const isOverdue = (dueDate?: string | null) =>
  !!dueDate && new Date(dueDate) < new Date(new Date().setHours(0, 0, 0, 0));

export const todayRange = () => {
  const from = new Date();
  from.setHours(0, 0, 0, 0);
  const to = new Date(from);
  to.setDate(to.getDate() + 1);
  return { from: from.toISOString(), to: to.toISOString() };
};
