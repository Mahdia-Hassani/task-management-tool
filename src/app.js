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

// check if there is the answer or not
async function askRequired(questionText) {
  let answer = "";
  while (!answer) {
    answer = (await rl.question(questionText)).trim();
    if (!answer) {
      console.log("This field cannot be empty. Please enter a value.");
    }
  }
  return answer;
}

async function start() {
  if (users.getAllUsers().totalUsers === 0) {
    users.addUser({
      fullName: "Admin",
      email: "admin@company.com",
      role: "admin",
    });
  }

  while (!me) {
    const id = await askRequired("Enter Email or ID (admin@company.com): ");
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
        const fullName = await askRequired("Full Name: ");
        const email = await askRequired("Email: ");
        const role = await askRequired("Role (admin/member): ");
        const res = users.addUser(
          { fullName, email, role: role.toLowerCase() },
          me.id,
        );
        console.log(
          res.success
            ? `User created! ID: ${res.user.id}`
            : `Error: ${res.message}`,
        );
      } else if (c === "3") {
        console.table(projects.getAllProjects());
      } else if (c === "4") {
        const name = await askRequired("Project Name: ");
        const description = await askRequired("Description: ");
        const startDate = await askRequired("Start Date (YYYY-MM-DD): ");
        const prj = projects.createProject({ name, description, startDate });
        console.log(`Project created! ID: ${prj.id}`);
      } else if (c === "5") {
        const projectId = await askRequired("Project ID (e.g. PRJ-0001): ");
        const userId = await askRequired("User ID (e.g. USR-0002): ");
        projects.addMemberToProject(
          projectId.toUpperCase(),
          userId.toUpperCase(),
        );
        console.log("Member added to project.");
      } else if (c === "6") {
        console.table(tasks.getAllTasks());
      } else if (c === "7") {
        const projectId = await askRequired("Project ID (e.g. PRJ-0001): ");
        const title = await askRequired("Task Title: ");
        const description = await askRequired("Description: ");
        const priority = await askRequired(
          "Priority (low/medium/high/urgent): ",
        );
        const dueDate = await askRequired("Due Date (YYYY-MM-DD): ");
        const assigneeId = await askRequired(
          "Assignee User ID (e.g. USR-0002): ",
        );
        const tsk = tasks.createTask({
          projectId: projectId.toUpperCase(),
          title,
          description,
          priority: priority.toLowerCase(),
          dueDate,
          assigneeId: assigneeId.toUpperCase(),
        });
        console.log(`Task created! ID: ${tsk.id}`);
      } else if (c === "8") {
        const taskId = await askRequired("Task ID (e.g. TSK-0001): ");
        const newStatus = await askRequired(
          "New Status (in-progress/review/done): ",
        );
        workflow.moveTask(taskId.toUpperCase(), newStatus.toLowerCase());
      } else if (c === "9") {
        const projectId = await askRequired("Project ID (e.g. PRJ-0001): ");
        workflow.renderKanbanBoard(projectId.toUpperCase());
      } else if (c === "10") {
        const taskId = await askRequired("Task ID (e.g. TSK-0001): ");
        const text = await askRequired("Comment text: ");
        const cmt = comments.addComment({
          taskId: taskId.toUpperCase(),
          userId: me.id,
          text,
        });
        console.log(`Comment added! ID: ${cmt.id}`);
      } else if (c === "11") {
        const taskId = await askRequired("Task ID (e.g. TSK-0001): ");
        console.table(comments.getComments(taskId.toUpperCase()));
      } else if (c === "12") {
        const keyword = await askRequired("Enter keyword to search: ");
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
