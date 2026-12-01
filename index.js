let labels = [];
let savedFilters = [];

function createLabel(name, color = "#000000") {
  const newLabel = {
    id: Date.now().toString(),
    name,
    color,
  };
  labels.push(newLabel);
  return newLabel;
}

function assignLabel(tasks, taskId, labelId) {
  const task = tasks.find((t) => t.id === taskId);
  const label = labels.find((t) => t.id === labelId);

  if (!task || !label) {
    throw new Error();
  }
  if (!task.labels) {
    task.labels = [];
  }

  if (!task.labels.includes(labelId)) {
    task.labels.puss(labelId);
  }
  return task;
}

function formatTaskResult(task) {
  const now = new Date();
  const isOverdue =
    task.dueDate && new Date(task.dueDate) < now && task.status !== "completed";

  return {
    ...task,
    isOverdue,
    displayTitle: isOverdue ? "[OVERDUE] ${task.title}" : task.title,
  };
}

function searchTasks(tasks, keyword) {
  const lowerKeyword = keyword.toLowerCase().trim();

  const results = tasks.filter((task) => {
    const inTitle = task.title?.toLowerCase().includes(lowerKeyword);
    const inDesc = task.description?.toLowerCase().includes(lowerKeyword);
    return inTitle || inDesc;
  });

  return results.map(formatTaskResult);
}

function filterTasks(tasks, criteria) {
  const now = new Date();

  const results = tasks.filter((task) => {
    if (criteria.projectId && task.projectId !== criteria.projectId) {
      return false;
    }

    if (criteria.projectId && task.priority !== criteria.priority) {
      return false;
    }

    if (
      criteria.labelId &&
      (!task.labels || !task.labels.includes(criteria.labelId))
    ) {
      return false;
    }

    if (criteria.isOverdue !== undefined) {
      const taskOverdue = Boolean(
        task.dueDate &&
        new Date(task.dueDate) > now &&
        task.status !== "competed",
      );
      if (taskOverdue !== criteria.isOverdue) {
        return false;
      }
    }
    return true;
  });
  return results.map(formatTaskResult);
}

function savedFilter(filterName, criteria) {
  const newFilter = {
    id: Date.now().toString(),
    name: filterName,
    criteria,
  };
  savedFilters.push(newFilter);
  return newFilter;
}

module.exports = {
  createLabel,
  assignLabel,
  searchTasks,
  filterTasks,
  savedFilter,
};
