import { readData, writeData } from "../../utils/fileManager.js";
import { generateId } from "../../utils/idGenerator.js";

export function createLabel(name, color = "#330808") {
  const labels = readData("labels.json") || [];
  const newLabel = {
    id: generateId("LBL", labels),
    name: name.trim(),
    color,
  };
  labels.push(newLabel);
  writeData("labels.json", labels);
  return newLabel;
}

export function assignLabel(taskId, labelId) {
  const tasks = readData("tasks.json") || [];
  const labels = readData("labels.json") || [];

  const task = tasks.find((t) => t.id === taskId);
  const label = labels.find((l) => l.id === labelId);

  if (!task || !label) {
    throw new Error("Task or Label not found.");
  }
  if (!task.labels) {
    task.labels = [];
  }

  if (!task.labels.includes(labelId)) {
    task.labels.push(labelId);
    writeData("tasks.json", tasks);
  }
  return task;
}

function formatTaskResult(task) {
  const now = new Date();
  const isOverdue =
    task.dueDate && new Date(task.dueDate) < now && task.status !== "done";

  return {
    ...task,
    isOverdue,
    displayTitle: isOverdue ? `[OVERDUE] ${task.title}` : task.title,
  };
}

export function searchTasks(keyword) {
  const tasks = readData("tasks.json") || [];
  const lowerKeyword = keyword.toLowerCase().trim();

  const results = tasks.filter((task) => {
    const inTitle =
      task.title && task.title.toLowerCase().includes(lowerKeyword);
    const inDesc =
      task.description && task.description.toLowerCase().includes(lowerKeyword);
    return inTitle || inDesc;
  });

  return results.map(formatTaskResult);
}

export function filterTasks(criteria) {
  const tasks = readData("tasks.json") || [];
  const now = new Date();

  const results = tasks.filter((task) => {
    if (criteria.priority && task.priority !== criteria.priority) {
      return false;
    }

    if (criteria.projectId && task.projectId !== criteria.projectId) {
      return false;
    }

    if (criteria.status && task.status !== criteria.status) {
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
        task.dueDate && new Date(task.dueDate) < now && task.status !== "done",
      );
      if (taskOverdue !== criteria.isOverdue) {
        return false;
      }
    }
    return true;
  });

  return results.map(formatTaskResult);
}

export function saveFilter(filterName, criteria) {
  const savedFilters = readData("savedFilters.json") || [];
  const newFilter = {
    id: generateId("FLT", savedFilters),
    name: filterName.trim(),
    criteria,
  };
  savedFilters.push(newFilter);
  writeData("savedFilters.json", savedFilters);
  return newFilter;
}

export function runSavedFilter(filterName) {
  const savedFilters = readData("savedFilters.json") || [];
  const found = savedFilters.find(
    (f) => f.name.toLowerCase() === filterName.trim().toLowerCase(),
  );
  if (!found) {
    throw new Error("Saved filter not found.");
  }
  return filterTasks(found.criteria);
}
