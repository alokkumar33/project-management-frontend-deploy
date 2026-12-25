import { errorHandler } from "../utils/error.js";
import Task from "../models/task.model.js";
import User from "../models/user.model.js";

// Create Task
export const createTask = async (req, res, next) => {
    try {
        const {
            title,
            description,
            priority,
            dueDate,
            assignedTo,
            attachments,
            todoChecklist,
        } = req.body;

        if (!Array.isArray(assignedTo)) {
            return next(
                errorHandler(400, "assignedTo must be an array of user IDs")
            );
        }

        const task = await Task.create({
            title,
            description,
            priority,
            dueDate,
            assignedTo,
            attachments,
            todoChecklist,
            createdBy: req.user.id,
        });

        res.status(201).json({
            message: "Task created successfully",
            task,
        });
    } catch (error) {
        next(error);
    }
};

// Get All Tasks
export const getTasks = async (req, res, next) => {
    try {
        const { status } = req.query;

        let filter = {};

        if (status) {
            filter.status = status;
        }

        // User filter
        const userFilter =
            req.user.role === "admin"
                ? {}
                : { assignedTo: req.user.id };

        // Fetch tasks
        let tasks = await Task.find({
            ...filter,
            ...userFilter,
        })
            .populate("createdBy", "name email profileImageUrl")
            .populate("assignedTo", "name email profileImageUrl");

        // Add completedCount
        tasks = tasks.map((task) => {
            const completedCount = task.todoChecklist.filter(
                (item) => item.completed
            ).length;

            return {
                ...task._doc,
                completedCount,
            };
        });

        // Status summary
        const allTasks = await Task.countDocuments({
            ...userFilter,
        });

        const pendingTasks = await Task.countDocuments({
            ...filter,
            ...userFilter,
            status: "Pending",
        });

        const inProgressTasks = await Task.countDocuments({
            ...filter,
            ...userFilter,
            status: "In Progress",
        });

        const completedTasks = await Task.countDocuments({
            ...filter,
            ...userFilter,
            status: "Completed",
        });

        res.status(200).json({
            tasks,
            statusSummary: {
                all: allTasks,
                pending: pendingTasks,
                inProgress: inProgressTasks,
                completed: completedTasks,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getTaskById = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id)
            .populate("assignedTo", "name email profileImageUrl");

        if (!task) {
            return next(errorHandler(404, "Task not found"));
        }

        res.status(200).json(task);
    } catch (error) {
        next(error);
    }
};

export const updateTask = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return next(errorHandler(404, "Task not found"));
        }

        task.title = req.body.title || task.title;
        task.description = req.body.description || task.description;
        task.priority = req.body.priority || task.priority;
        task.dueDate = req.body.dueDate || task.dueDate;
        task.todoChecklist = req.body.todoChecklist || task.todoChecklist;
        task.attachments = req.body.attachments || task.attachments;

        if (req.body.assignedTo) {
            if (!Array.isArray(req.body.assignedTo)) {
                return next(
                    errorHandler(400, "assignedTo must be an array of user IDs")
                );
            }

            task.assignedTo = req.body.assignedTo;
        }

        const updatedTask = await task.save();

        await updatedTask.populate("createdBy", "name email profileImageUrl");
        await updatedTask.populate("assignedTo", "name email profileImageUrl");

        return res.status(200).json({
            message: "Task updated successfully",
            task: updatedTask,
        });

    } catch (error) {
        next(error);
    }
};

export const deleteTask = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return next(errorHandler(404, "Task not found"));
        }

        await task.deleteOne();

        res.status(200).json({
            message: "Task deleted successfully",
        });
    }catch (error) {    
        next(error);
    }
}

export const updateTaskStatus = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return next(errorHandler(404, "Task not found"));
        }

        const isAssigned = task.assignedTo.some((userId) => userId.toString() === req.user.id.toString());

        if (!isAssigned && req.user.role !== "admin") {
            return next(errorHandler(403, "Unuthorized"));
        }

        task.status = req.body.status || task.status;

        if(task.status === "Completed") {
            task.todoChecklist.forEach((item) => 
                (item.completed = true))
            
        }

        await task.save();

        res.status(200).json({
            message: "Task status updated successfully",
            task,
        });
        
        
    } catch (error) {
        next(error);
    }
}    