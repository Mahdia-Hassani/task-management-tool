import readline from "readline/promises";
import { stdin as input, stdout as output } from "process";
import * as users from "./modules/users/userService.js";
import * as projects from "./modules/projects/projectsServices.js";
import * as tasks from "./modules/tasks/taskServices.js";
import * as workflow from "./modules/workflow/workflowServices.js";
import * as comments from "./modules/comments/commentsServices.js";
import * as search from "./modules/search/searchServices.js";
import * as reports from "./modules/reports/reportsServices.js";

const rl = readline.createInterface({ input, output });
let me = null;

async function start() {
  if (users.getAllUsers().totalUsers === 0) {
    users.addUser({
      fullName: "Admin",
      email: "admin@company.com",
      role: "admin",
    });
  }

  while (!me) {
    const id = (
      await rl.question("Enter Email or ID (admin@company.com): ")
    ).trim();
    me = users
      .searchUsers(id)
      .find((u) => u.email === id.toLowerCase() || u.id === id.toUpperCase());
    if (!me) console.log("User not found!");
  }

  console.log(`\nWelcome ${me.fullName} (${me.role})!`);

  while (me) {
    console.log("\n--- MAIN MENU ---");
    console.log("1. Show Users         2. Add User");
    console.log("3. Show Projects      4. Add Project");
    console.log("5. Add Project Member");
    console.log("6. Show Tasks         7. Add Task");
    console.log("8. Move Task Status   9. Show Kanban Board");
    console.log("10. Add Comment       11. Show Comments");
    console.log("12. Search Tasks      13. View Reports");
    console.log("0. Exit");

    const c = (await rl.question("Select option: ")).trim();

    try {
      if (c === "1") {
        console.table(users.getAllUsers().users);
      } else if (c === "2") {
        const fullName = await rl.question("Full Name: ");
        const email = await rl.question("Email: ");
        const role = await rl.question("Role (admin/member): ");
        console.log(users.addUser({ fullName, email, role }, me.id));
      } else if (c === "3") {
        console.table(projects.getAllProjects());
      } else if (c === "4") {
        const name = await rl.question("Project Name: ");
        const description = await rl.question("Description: ");
        const startDate = await rl.question("Start Date (YYYY-MM-DD): ");
        console.log(projects.createProject({ name, description, startDate }));
      } else if (c === "5") {
        const projectId = await rl.question("Project ID (e.g. PRJ-0001): ");
        const userId = await rl.question("User ID (e.g. USR-0002): ");
        console.log(
          projects.addMemberToProject(projectId.trim(), userId.trim()),
        );
      } else if (c === "6") {
        console.table(tasks.getAllTasks());
      } else if (c === "7") {
        const projectId = await rl.question("Project ID (e.g. PRJ-0001): ");
        const title = await rl.question("Task Title: ");
        const description = await rl.question("Description: ");
        const priority = await rl.question(
          "Priority (low/medium/high/urgent): ",
        );
        const dueDate = await rl.question("Due Date (YYYY-MM-DD): ");
        const assigneeId = await rl.question(
          "Assignee User ID (e.g. USR-0002): ",
        );
        console.log(
          tasks.createTask({
            projectId,
            title,
            description,
            priority,
            dueDate,
            assigneeId,
          }),
        );
      } else if (c === "8") {
        const taskId = await rl.question("Task ID (e.g. TSK-0001): ");
        const newStatus = await rl.question(
          "New Status (in-progress/review/done): ",
        );
        workflow.moveTask(taskId.trim(), newStatus.trim());
      } else if (c === "9") {
        const projectId = await rl.question("Project ID (e.g. PRJ-0001): ");
        workflow.renderKanbanBoard(projectId.trim());
      } else if (c === "10") {
        const taskId = await rl.question("Task ID (e.g. TSK-0001): ");
        const text = await rl.question("Comment text: ");
        console.log(
          comments.addComment({ taskId: taskId.trim(), userId: me.id, text }),
        );
      } else if (c === "11") {
        const taskId = await rl.question("Task ID (e.g. TSK-0001): ");
        console.table(comments.getComments(taskId.trim()));
      } else if (c === "12") {
        const keyword = await rl.question("Enter keyword to search: ");
        console.table(search.searchTasks(keyword));
      } else if (c === "13") {
        console.log("\n--- General Report ---");
        console.log(reports.generateReport());
        console.log("\n--- Tasks by Priority ---");
        console.table(reports.countTasksByPriority());
        console.log("\n--- Tasks by Status ---");
        console.table(reports.countTasksByStatus());
      } else if (c === "0") {
        rl.close();
        process.exit(0);
      } else {
        console.log("Invalid option.");
      }
    } catch (e) {
      console.log("Error:", e.message);
    }
  }
}

start();
