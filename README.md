# Task Management Tool

A console-based Task Management System built with Node.js (ES6+ Modules) and JSON files for data persistence. This project was developed collaboratively by a team of 7 students without using any external npm packages, frameworks, or databases.

## Project Overview

This application helps a software development team organize users, projects, tasks, workflows, comments, search filters, and reports directly through the command-line interface. Each team member developed an independent module while following shared data structures and a branch-based Git workflow.

## Key Features

- **User Management:** Register users with `admin` or `member` roles, search by name, email, or ID, paginate user lists, update user details, and deactivate inactive accounts.
- **Project Management:** Create projects, manage project members, archive completed projects, and view project overviews.
- **Task Management:** Create, update, assign, sort, and delete tasks while validating active user and project membership.
- **Workflow & Kanban Board:** Move tasks across statuses (`todo` -> `in-progress` -> `review` -> `done`), block/unblock tasks with reasons, and render a terminal Kanban board.
- **Comments & Activity Log:** Add comments to tasks and maintain a complete audit log of user and system actions.
- **Search, Filter & Labels:** Create custom labels, attach them to tasks, perform keyword searches, apply multi-criteria filters, and save reusable filters.
- **Reports & Analytics:** Track completed tasks, average completion time, overdue tasks, user workload, label distribution, and top contributors.

## Technologies Used

- **Runtime:** Node.js (ES Modules)
- **Built-in Modules:** `fs`, `path`, `readline/promises`
- **Storage:** Local JSON files (`src/data/`)
- **Version Control:** Git & GitHub

## Repository Structure

```text
task-management-tool/
├── src/
│   ├── app.js
│   ├── modules/
│   │   ├── users/
│   │   ├── projects/
│   │   ├── tasks/
│   │   ├── workflow/
│   │   ├── comments/
│   │   ├── search/
│   │   └── reports/
│   ├── utils/
│   │   ├── fileManager.js
│   │   ├── idGenerator.js
│   │   ├── validator.js
│   │   ├── dateHelper.js
│   │   └── activityLog.js
│   └── data/
├── .gitignore
├── index.js
├── package.json
└── README.md
```

## How to Run

1. Make sure **Node.js** (v18 or higher) is installed on your computer.
2. Clone the repository:
   ```bash
   git clone https://github.com/Mahdia-Hassani/task-management-tool.git
   ```
3. Navigate into the project folder:
   ```bash
   cd task-management-tool
   ```
4. Run the application:
   ```bash
   node src/app.js
   ```
5. Log in using the default admin account:
   - **Email:** `admin@company.com`

## Team Members & Responsibilities

| Developer                       | Module                              | Branch                        |
| :------------------------------ | :---------------------------------- | :---------------------------- |
| **Mahdia Hassani** (Team Lead)  | User Management & Main Console Menu | `feature/user-management`     |
| **Shafiqa Mateen** (Developer2) | Project Management & Login          | `feature/project-management`  |
| **Sahar Satar** (Developer 3)   | Task Management                     | `feature/task-management`     |
| **Mahdia Noori** (Developer 4)  | Workflow & Kanban Board             | `feature/workflow-management` |
| **Saliha Ibrahimi**(Developer5) | Comments & Activity Log             | `feature/comments-activity`   |
| **Fatima Sultani**(Developer 6) | Search, Filter & Labels             | `feature/search-filters`      |
| **Lima Karmand** (Developer 7)  | Reports & Analytics                 | `feature/reports-analytics`   |
