import { readData } from "../../utils/fileManager.js";

const FILE = "tasks.json";

export function generateReport() {
  const tasks = readData(FILE) || [];
  const totalTasks = tasks.length;
  const now = new Date();

  let completedTasks = 0;
  let overdueTasks = 0;

  for (const task of tasks) {
    if (task.status === "done") {
      completedTasks++;
    } else if (task.dueDate && new Date(task.dueDate) < now) {
      overdueTasks++;
    }
  }

  const pendingTasks = totalTasks - completedTasks;
  const rate = totalTasks === 0 ? 0 : (completedTasks / totalTasks) * 100;

  return {
    totalTasks,
    completedTasks,
    pendingTasks,
    overdueTasks,
    completionRate: `${rate.toFixed(2)}%`,
  };
}

export function countTasksByPriority() {
  const tasks = readData(FILE) || [];
  const result = {};

  for (const task of tasks) {
    const priority = task.priority || "Unassigned";
    result[priority] = (result[priority] || 0) + 1;
  }

  return result;
}

export function countTasksByStatus() {
  const tasks = readData(FILE) || [];
  const result = {};

  for (const task of tasks) {
    const status = task.status || "Unassigned";
    result[status] = (result[status] || 0) + 1;
  }

  return result;
}
