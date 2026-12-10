function generateReport(tasks) {
  if (!tasks || tasks.length === 0) {
    return {
      totalTasks: 0,
      completedTasks: 0,
      pendingTasks: 0,
      overdueTasks: 0,
      completionRate: "0.00%",
    };
  }

  let completed = 0;
  let pending = 0;
  let overdue = 0;
  const today = new Date();

  for (let i = 0; i < tasks.length; i++) {
    const item = tasks[i];

    if (item.status === "completed") {
      completed++;
    } else if (item.status === "pending") {
      pending++;
    }

    if (
      item.dueDate &&
      new Date(item.dueDate) < today &&
      item.status !== "completed"
    ) {
      overdue++;
    }
  }

  const rate = (completed / tasks.length) * 100;

  return {
    totalTasks: tasks.length,
    completedTasks: completed,
    pendingTasks: pending,
    overdueTasks: overdue,
    completionRate: rate.toFixed(2) + "%",
  };
}

function countTasksByPriority(tasks) {
  const report = {};
  if (!tasks) return report;

  for (const task of tasks) {
    const p = task.priority ? task.priority : "Unassigned";
    if (report[p]) {
      report[p] += 1;
    } else {
      report[p] = 1;
    }
  }
  return report;
}

function countTasksByStatus(tasks) {
  const counts = {};
  if (!tasks) return counts;

  for (let i = 0; i < tasks.length; i++) {
    let status = tasks[i].status;
    if (!status) {
      status = "Unassigned";
    }

    if (!counts[status]) {
      counts[status] = 0;
    }
    counts[status]++;
  }
  return counts;
}

module.exports = {
  generateReport: generateReport,
  countTasksByPriority: countTasksByPriority,
  countTasksByStatus: countTasksByStatus,
};
