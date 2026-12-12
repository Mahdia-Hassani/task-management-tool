import { readData, writeData } from "../../utils/fileManager.js";
import { generateId } from "../../utils/idGenerator.js";
import { isNotEmpty, isValidEmail } from "../../utils/validator.js";
import { logActivity } from "../../utils/activityLog.js";

const FILE = "users.json";
const ROLES = ["admin", "member"];

function getUsers() {
  return readData(FILE) || [];
}

function saveUsers(users) {
  writeData(FILE, users);
}

export function getAllUsers(page = 1, limit = 5) {
  const users = getUsers();
  const totalUsers = users.length;
  const totalPages = Math.max(1, Math.ceil(totalUsers / limit));

  //
  let currentPage = page < 1 ? 1 : page;
  if (currentPage > totalPages) {
    currentPage = totalPages;
  }

  const start = (currentPage - 1) * limit;
  const paginatedUsers = users.slice(start, start + limit);

  return {
    users: paginatedUsers,
    totalUsers,
    totalPages,
    currentPage,
  };
}

export function getUserById(id) {
  const users = getUsers();
  for (const user of users) {
    if (user.id === id) return user;
  }
  return null;
}

export function addUser(data, adminId = "SYSTEM") {
  if (!data || !isNotEmpty(data.fullName)) {
    return { success: false, message: "Name is required." };
  }
  if (!isValidEmail(data.email)) {
    return { success: false, message: "Invalid email." };
  }
  if (!ROLES.includes(data.role)) {
    return { success: false, message: "Invalid role." };
  }

  const users = getUsers();
  const email = data.email.trim().toLowerCase();

  const isDuplicate = users.some((u) => u.email === email);
  if (isDuplicate) {
    return { success: false, message: "Email already exists." };
  }

  const newUser = {
    id: generateId("USR", users),
    fullName: data.fullName.trim(),
    email,
    role: data.role,
    status: "active",
  };

  users.push(newUser);
  saveUsers(users);

  logActivity({
    userId: adminId,
    action: "ADD_USER",
    details: `Added user ${newUser.fullName} (${newUser.id})`,
  });

  return { success: true, user: newUser };
}

export function searchUsers(text = "") {
  const users = getUsers();
  const query = String(text).trim().toLowerCase();

  if (!query) return users;

  return users.filter((u) => {
    return (
      u.id.toLowerCase().includes(query) ||
      u.fullName.toLowerCase().includes(query) ||
      u.email.toLowerCase().includes(query)
    );
  });
}

export function updateUser(id, data, adminId = "SYSTEM") {
  const users = getUsers();
  const user = users.find((u) => u.id === id);

  if (!user) {
    return { success: false, message: "User not found." };
  }

  if (data.fullName !== undefined) {
    if (!isNotEmpty(data.fullName)) {
      return { success: false, message: "Name cannot be empty." };
    }
    user.fullName = data.fullName.trim();
  }

  if (data.email !== undefined) {
    if (!isValidEmail(data.email)) {
      return { success: false, message: "Invalid email." };
    }

    const email = data.email.trim().toLowerCase();
    const emailTaken = users.some((u) => u.email === email && u.id !== id);
    if (emailTaken) {
      return { success: false, message: "Email already exists." };
    }

    user.email = email;
  }

  if (data.role !== undefined) {
    if (!ROLES.includes(data.role)) {
      return { success: false, message: "Invalid role." };
    }
    user.role = data.role;
  }

  saveUsers(users);

  logActivity({
    userId: adminId,
    action: "UPDATE_USER",
    details: `Updated user ${id}`,
  });

  return { success: true, user };
}

export function deactivateUser(id, adminId = "SYSTEM") {
  const users = getUsers();
  const user = users.find((u) => u.id === id);

  if (!user) {
    return { success: false, message: "User not found." };
  }
  if (user.status === "deactivated") {
    return { success: false, message: "Already deactivated." };
  }

  user.status = "deactivated";
  saveUsers(users);

  logActivity({
    userId: adminId,
    action: "DEACTIVATE_USER",
    details: `Deactivated user ${user.fullName} (${user.id})`,
  });

  return { success: true, user };
}

export function getUserProfile(id) {
  const user = getUserById(id);
  if (!user) return null;

  const allTasks = readData("tasks.json") || [];
  const userTasks = allTasks.filter((task) => task.assigneeId === id);

  return {
    ...user,
    tasks: userTasks,
  };
}
