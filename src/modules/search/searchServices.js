import { readData, writeData } from "../../utils/fileManager.js";
import { generateId } from "../../utils/idGenerator.js";

export function createLabel(name, color = "#330808") {
  let labels = readData("labels.json") || [];
  let label = {
    id: generateId("LBL", labels),
    name: name.trim(),
    color: color,
  };
  labels.push(label);
  writeData("labels.json", labels);
  return label;
}

export function assignLabel(taskId, labelId) {
  let tasks = readData("tasks.json") || [];
  let labels = readData("labels.json") || [];

  let task = null;
  for (let i = 0; i < tasks.length; i++) {
    if (tasks[i].id === taskId) {
      task = tasks[i];
      break;
    }
  }

  let label = null;
  for (let i = 0; i < labels.length; i++) {
    if (labels[i].id === labelId) {
      label = labels[i];
      break;
    }
  }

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
  let now = new Date();
  let isOverdue =
    task.dueDate && new Date(task.dueDate) < now && task.status !== "done";

  let title = task.title;
  if (isOverdue) {
    title = "[OVERDUE] " + task.title;
  }

  let res = Object.assign({}, task);
  res.isOverdue = isOverdue;
  res.displayTitle = title;

  return res;
}

export function searchTasks(keyword) {
  let tasks = readData("tasks.json") || [];
  let q = keyword.toLowerCase().trim();
  let results = [];

  for (let i = 0; i < tasks.length; i++) {
    let task = tasks[i];
    let inTitle = task.title && task.title.toLowerCase().includes(q);
    let inDesc = task.description && task.description.toLowerCase().includes(q);

    if (inTitle || inDesc) {
      results.push(formatTaskResult(task));
    }
  }

  return results;
}

export function filterTasks(criteria) {
  let tasks = readData("tasks.json") || [];
  let now = new Date();
  let results = [];

  for (let i = 0; i < tasks.length; i++) {
    let task = tasks[i];

    if (criteria.priority && task.priority !== criteria.priority) {
      continue;
    }

    if (criteria.projectId && task.projectId !== criteria.projectId) {
      continue;
    }

    if (criteria.status && task.status !== criteria.status) {
      continue;
    }

    if (
      criteria.labelId &&
      (!task.labels || !task.labels.includes(criteria.labelId))
    ) {
      continue;
    }

    if (criteria.isOverdue !== undefined) {
      let taskOverdue = Boolean(
        task.dueDate && new Date(task.dueDate) < now && task.status !== "done",
      );
      if (taskOverdue !== criteria.isOverdue) {
        continue;
      }
    }

    results.push(formatTaskResult(task));
  }

  return results;
}

export function saveFilter(filterName, criteria) {
  let saved = readData("savedFilters.json") || [];
  let newFilter = {
    id: generateId("FLT", saved),
    name: filterName.trim(),
    criteria: criteria,
  };
  saved.push(newFilter);
  writeData("savedFilters.json", saved);
  return newFilter;
}

export function runSavedFilter(filterName) {
  let saved = readData("savedFilters.json") || [];
  let target = filterName.trim().toLowerCase();
  let found = null;

  for (let i = 0; i < saved.length; i++) {
    if (saved[i].name.toLowerCase() === target) {
      found = saved[i];
      break;
    }
  }

  if (!found) {
    throw new Error("Saved filter not found.");
  }
  return filterTasks(found.criteria);
}
