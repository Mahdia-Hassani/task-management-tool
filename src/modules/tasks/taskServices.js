import { readData, writeData } from "../../utils/fileManager.js";
import { generateId } from "../../utils/idGenerator.js";
import { isNotEmpty, isValidDate, isValidPriority } from "../../utils/validator.js";
import { logActivity } from "../../utils/activityLog.js";

import { getProjectById } from "../projects/projectsServices.js";
import { getUserById } from "../users/userService.js";

const FILE = "tasks.json";



export function getAllTasks() {
    const tasks = readData(FILE);
    return tasks;
}

export function getTaskById(id) {
    const tasks = getAllTasks();
    return tasks.find(task => task.id === id) || null;
}



export function createTask({
  projectId,
  title,
  description,
  priority,
  dueDate,
  assigneeId = null
}) {

  // first step check if the projct exists 
  const project = getProjectById(projectId);

  if (!project) {
    throw new Error("Project not found");
  }

  // second step , check the title
  if (!isNotEmpty(title)) {
    throw new Error("Task title cannot be empty");
  }

  // Third  step , check the description 
  if (!isNotEmpty(description)) {
    throw new Error("Task description cannot be empty");
  }

  // fourth step, to check the priority 
  if (!isValidPriority(priority)) {
    throw new Error("Invalid task priority");
  }

  // fifth step , Validate due date
  if (!isValidDate(dueDate)) {
    throw new Error("Invalid due date");
  }

  // Sixth step,  Validate assigned user
  if (assigneeId !== null) {
    const user = getUserById(assigneeId);

    if (!user) {
      throw new Error("Assigned user not found");
    }
  }

  // Seven step.  Read existing tasks
  const tasks = getAllTasks();

  // step eight  Create new task
  const newTask = {
    id: generateId("TSK", tasks),
    projectId,
    title: title.trim(),
    description: description.trim(),
    priority,
    dueDate,
    assigneeId,
    status: "todo",
    labels: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  // Step 9: Save task
  tasks.push(newTask);
  writeData(FILE, tasks);

  // Step 10: Record activity
  logActivity({
    projectId,
    taskId: newTask.id,
    action: "CREATE_TASK",
    details: `Created task: ${newTask.title}`
  });

  return newTask;
}


export function assignTask(taskId, userId, assignedBy = "SYSTEM") {

  // Find the task
  const tasks = getAllTasks();
  const task = tasks.find(task => task.id === taskId);

  if (!task) {
    throw new Error("Task not found");
  }

  //  Find the project
  const project = getProjectById(task.projectId);

  if (!project) {
    throw new Error("Project not found");
  }

  //  Find the user
  const user = getUserById(userId);

  if (!user) {
    throw new Error("User not found");
  }

  //  Check user status
  if (user.status !== "active") {
    throw new Error("Cannot assign task to an inactive user");
  }

  //  Check project membership
  if (!project.members || !project.members.includes(userId)) {
    throw new Error("User is not a member of this project");
  }

  //  Assign the task
  task.assigneeId = userId;
  task.updatedAt = new Date().toISOString();

  // Save changes
  writeData(FILE, tasks);

  //  Record activity
  logActivity({
    userId: assignedBy,
    projectId: task.projectId,
    taskId: task.id,
    action: "ASSIGN_TASK",
    details: `Task ${task.id} assigned to ${user.fullName}`
  });

  return task;
}

export function updateTask(taskId, updatedData, updatedBy = "SYSTEM") {

  //  Get all tasks
  const tasks = getAllTasks();

  //  Find the task
  const task = tasks.find(task => task.id === taskId);

  if (!task) {
    throw new Error("Task not found");
  }

  //  Validate and update title
  if (updatedData.title !== undefined) {
    if (!isNotEmpty(updatedData.title)) {
      throw new Error("Task title cannot be empty");
    }
    task.title = updatedData.title.trim();
  }

  //  Validate and update description
  if (updatedData.description !== undefined) {
    if (!isNotEmpty(updatedData.description)) {
      throw new Error("Task description cannot be empty");
    }
    task.description = updatedData.description.trim();
  }

  // Validate and update priority
  if (updatedData.priority !== undefined) {
    if (!isValidPriority(updatedData.priority)) {
      throw new Error("Invalid task priority");
    }
    task.priority = updatedData.priority;
  }

  //  Validate and update due date
  if (updatedData.dueDate !== undefined) {
    if (!isValidDate(updatedData.dueDate)) {
      throw new Error("Invalid due date");
    }
    task.dueDate = updatedData.dueDate;
  }

  //  Update timestamp
  task.updatedAt = new Date().toISOString();

  //  Save changes
  writeData(FILE, tasks);

  //  Record activity
  logActivity({
    userId: updatedBy,
    projectId: task.projectId,
    taskId: task.id,
    action: "UPDATE_TASK",
    details: `Updated task: ${task.title}`
  });

  return task;
}

export function deleteTask(taskId, confirmed = false, deletedBy = "SYSTEM") {

  //  Get all tasks
  const tasks = getAllTasks();

  // Find the task
  const task = tasks.find(task => task.id === taskId);

  if (!task) {
    throw new Error("Task not found");
  }

  //  Check confirmation
  if (!confirmed) {
    throw new Error("Task deletion requires confirmation");
  }

  //  Remove the task
  const updatedTasks = tasks.filter(task => task.id !== taskId);

  //  Save changes
  writeData(FILE, updatedTasks);

  //  Record activity
  logActivity({
    userId: deletedBy,
    projectId: task.projectId,
    taskId: task.id,
    action: "DELETE_TASK",
    details: `Deleted task: ${task.title}`
  });

  return task;
}


export function getTasksOfProject(projectId, sortBy = "dueDate") {

  //  Check if project exists
  const project = getProjectById(projectId);

  if (!project) {
    throw new Error("Project not found");
  }

  //  Get all tasks
  const tasks = getAllTasks();

  //  Filter tasks by project ID
  const projectTasks = tasks.filter(
    task => task.projectId === projectId
  );

  //  Sort tasks
  if (sortBy === "dueDate") {
    projectTasks.sort((a, b) =>
      a.dueDate.localeCompare(b.dueDate)
    );

  } else if (sortBy === "priority") {

    const priorityOrder = {
      urgent: 1,
      high: 2,
      medium: 3,
      low: 4
    };

    projectTasks.sort((a, b) =>
      priorityOrder[a.priority] - priorityOrder[b.priority]
    );

  } else {
    throw new Error("Invalid sorting option");
  }

  // Step 5: Return project tasks
  return projectTasks;
}


export function getTaskDetails(taskId) {

  //  Find the task
  const task = getTaskById(taskId);

  if (!task) {
    throw new Error("Task not found");
  }

  //  Get project information
  const project = getProjectById(task.projectId);

  // Get assigned user information
  let assignee = null;

  if (task.assigneeId) {
    assignee = getUserById(task.assigneeId);
  }

  //  Get activity history
  const activityLogs = readData("activityLog.json");

  const taskActivity = activityLogs.filter(
    log => log.taskId === taskId
  );

  //  Return complete task details
  return {
    ...task,
    project,
    assignee,
    activityHistory: taskActivity
  };
}
