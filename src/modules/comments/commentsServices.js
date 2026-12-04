import { generateId } from "../../utils/idGenerator.js";

import { logActivity } from "../../utils/activityLog.js";

import { readData, writeData } from "../../utils/fileManager.js";
import { isNotEmpty } from "../../utils/validator.js";

export function getComments(taskId) {
    const comments = readData("comments.json");

    return comments.filter(comment => comment.taskId === taskId);
}

//----------------------------------------------------------------------------------------------------------


export function addComment({ taskId, userId, text }) {
    if (
        !isNotEmpty(taskId) ||
        !isNotEmpty(userId) ||
        !isNotEmpty(text)
    ) {
        throw new Error("Task ID, User ID, and comment text are required.");
    }
    const comments = readData("comments.json");

    const newComment = {
        id: generateId("C", comments),
        taskId,
        userId,
        text,
        timestamp: new Date().toISOString()
    };

    comments.push(newComment);

    const saved = writeData("comments.json", comments);

    if (!saved) {
        throw new Error("Failed to save comment.");
    }

    logActivity({
        userId,
        taskId,
        action: "COMMENT_ADDED",
        details: `User added a comment to task ${taskId}`
    });

    return newComment;

}
//----------------------------------------------------------------------------------------------------------

export function getTaskHistory(taskId) {
    const activities = readData("activityLog.json");

    return activities.filter(activity => activity.taskId === taskId);
}

//------------------------------------------------------------------------------------------------------------

export function getActivityLog({ userId, projectId } = {}) {
    const activities = readData("activityLog.json");

    return activities.filter(activity => {
        return (
            (!userId || activity.userId === userId) &&
            (!projectId || activity.projectId === projectId)
        );
    });
}





