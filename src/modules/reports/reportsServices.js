import { readData } from "../../utils/fileManager.js";

export function generateReport() {
  const tasks = readData("tasks.json") || [];
  const totalTasks = tasks.length;

  const completedTasks = tasks.filter((task) => task.status === "done").length;

  const pendingTasks = tasks.filter((task) => task.status !== "done").length;

  const overdueTasks = tasks.filter(
    (task) =>
      task.dueDate &&
      new Date(task.dueDate) < new Date() &&
      task.status !== "done",
  ).length;

  const completionRate =
    totalTasks === 0 ? 0 : (completedTasks / totalTasks) * 100;

  return {
    totalTasks,
    completedTasks,
    pendingTasks,
    overdueTasks,
    completionRate: `${completionRate.toFixed(2)}%`,
  };
}

export function countTasksByPriority() {
  const tasks = readData("tasks.json") || [];
  return tasks.reduce((report, task) => {
    const priority = task.priority || "Unassigned";
    report[priority] = (report[priority] || 0) + 1;
    return report;
  }, {});
}

export function countTasksByStatus() {
  const tasks = readData("tasks.json") || [];
  return tasks.reduce((report, task) => {
    const status = task.status || "Unassigned";
    report[status] = (report[status] || 0) + 1;
    return report;
  }, {});
}
