import { readData, writeData } from "../../utils/fileManager.js";
import { logActivity } from "../../utils/activityLog.js";

// task statuses
const STATUSES = ["todo", "in-progress", "review", "done"];

const ALLOWED_TRANSITIONS = {
    "todo": ["in-progress"],
    "in-progress": ["todo", "review"],
    "review": ["in-progress", "done"],
    "done": ["review"]
};

function getAllTasks() {
    try {
        const tasks = readData("tasks.json");

        if (!Array.isArray(tasks)) {
            return [];
        }

        return tasks;
    } catch (error) {
        console.error("Error reading tasks:", error.message);
        return [];
    }
}

function saveTasks(tasks) {
    try {
        writeData("tasks.json", tasks);
        return true;
    } catch (error) {
        console.error("Error saving tasks:", error.message);
        return false;
    }
}

// Find tasks with their ID
function findTask(taskId, tasks) {
    return tasks.find(task => task.id === taskId);
}

// Record workflow
function recordWorkflowActivity(task, action, details) {
    try {
        logActivity({
            userId: null,
            projectId: task.projectId,
            taskId: task.id,
            action: action,
            details: details,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error("Activity logging error:", error.message);
    }
}

// 1. Change a task status
export function moveTask(taskId, newStatus) {
    const tasks = getAllTasks();

    const task = findTask(taskId, tasks);

    if (!task) {
        console.log("Task not found.");
        return false;
    }

    if (!STATUSES.includes(newStatus)) {
        console.log("Invalid status.");
        return false;
    }

    if (task.isBlocked === true) {
        console.log("This task is blocked. Unblock it first.");
        return false;
    }

    const currentStatus = task.status;

    // Check if transition is allowed
    if (!ALLOWED_TRANSITIONS[currentStatus] ||
        !ALLOWED_TRANSITIONS[currentStatus].includes(newStatus)) {

        console.log(
            `Cannot move task from ${currentStatus} to ${newStatus}.`
        );

        return false;
    }

    // Update status
    task.status = newStatus;

    // completion time
    if (newStatus === "done") {
        task.completedAt = new Date().toISOString();
    } else {
        task.completedAt = null;
    }

    if (!saveTasks(tasks)) {
        return false;
    }

    recordWorkflowActivity(
        task,
        "TASK_MOVED",
        `Task moved from ${currentStatus} to ${newStatus}`
    );

    console.log(`Task ${taskId} moved to ${newStatus}.`);

    return true;
}

// 2. Block a task 
export function blockTask(taskId, reason) {
    const tasks = getAllTasks();

    const task = findTask(taskId, tasks);

    if (!task) {
        console.log("Task not found.");
        return false;
    }

    if (!reason || reason.trim() === "") {
        console.log("Please provide a reason for blocking the task.");
        return false;
    }

    if (task.isBlocked === true) {
        console.log("This task is already blocked.");
        return false;
    }

    task.isBlocked = true;
    task.blockReason = reason.trim();

    if (!saveTasks(tasks)) {
        return false;
    }

    recordWorkflowActivity(
        task,
        "TASK_BLOCKED",
        `Task blocked: ${task.blockReason}`
    );

    console.log(`Task ${taskId} has been blocked.`);

    return true;
}

// 3. Unblock a task
export function unblockTask(taskId) {
    const tasks = getAllTasks();

    const task = findTask(taskId, tasks);

    if (!task) {
        console.log("Task not found.");
        return false;
    }

    if (task.isBlocked !== true) {
        console.log("This task is not blocked.");
        return false;
    }

    const previousReason = task.blockReason;

    task.isBlocked = false;
    task.blockReason = "";

    if (!saveTasks(tasks)) {
        return false;
    }

    recordWorkflowActivity(
        task,
        "TASK_UNBLOCKED",
        `Task unblocked. Previous reason: ${previousReason}`
    );

    console.log(`Task ${taskId} has been unblocked.`);

    return true;
}

// 4. Get tasks by status
export function getTasksByStatus(projectId, status, userId) {
    const tasks = getAllTasks();

    if (status && !STATUSES.includes(status)) {
        console.log("Invalid status.");
        return [];
    }

    return tasks.filter(task => {
        const matchesProject =
            !projectId || task.projectId === projectId;

        const matchesStatus =
            !status || task.status === status;

        const matchesUser =
            !userId || task.assigneeId === userId;

        return matchesProject && matchesStatus && matchesUser;
    });
}

// 5. Get tasks for a particular user
export function getTasksByUser(userId, status) {
    return getTasksByStatus(null, status, userId);
}

// 6. Count tasks in each status
export function getStatusCounts(projectId) {
    const tasks = getTasksByStatus(projectId);

    const counts = {
        todo: 0,
        "in-progress": 0,
        review: 0,
        done: 0
    };

    tasks.forEach(task => {
        if (Object.prototype.hasOwnProperty.call(counts, task.status)) {
            counts[task.status]++;
        }
    });

    return counts;
}

// 7. Kanban board for a project
export function getBoard(projectId) {
    const board = {
        todo: [],
        "in-progress": [],
        review: [],
        done: []
    };

    const tasks = getTasksByStatus(projectId);

    tasks.forEach(task => {
        if (board[task.status]) {
            board[task.status].push(task);
        }
    });

    return board;
}

// 8. Display the Kanban board in the console
export function renderKanbanBoard(projectId) {
    const board = getBoard(projectId);

    console.log("\n==============================================");
    console.log("              KANBAN BOARD");
    console.log("==============================================");

    const columns = [
        { status: "todo", title: "TO DO" },
        { status: "in-progress", title: "IN PROGRESS" },
        { status: "review", title: "REVIEW" },
        { status: "done", title: "DONE" }
    ];

    columns.forEach(column => {
        const tasks = board[column.status];

        console.log(`\n--- ${column.title} (${tasks.length}) ---`);

        if (tasks.length === 0) {
            console.log("No tasks available.");
        } else {
            tasks.forEach((task, index) => {
                console.log(`${index + 1}. ${task.title}`);
                console.log(`   ID: ${task.id}`);
                console.log(`   Priority: ${task.priority || "N/A"}`);
                console.log(`   Assignee: ${task.assigneeId || "Unassigned"}`);

                if (task.isBlocked) {
                    console.log(`   BLOCKED: ${task.blockReason}`);
                }
            });
        }
    });

    console.log("\n==============================================");

    return board;
}

// 9. Display tasks for a user by status
export function renderUserTasks(userId) {
    console.log(`\nTasks assigned to user: ${userId}`);

    STATUSES.forEach(status => {
        const tasks = getTasksByUser(userId, status);

        console.log(`\n${status.toUpperCase()} (${tasks.length})`);

        if (tasks.length === 0) {
            console.log("No tasks.");
        } else {
            tasks.forEach(task => {
                console.log(`- ${task.id}: ${task.title}`);
            });
        }
    });
}
