const { sequelize } = require("../config/db")
const Sequelize = require("sequelize"); 
const Task = require("../models/taskModel")
const { Op } = require("sequelize");

async function createTask(req, res) {
    try {
        const { title, description, startDate, endDate } = req.body;

        if (!title || !description || !startDate || !endDate) {
            return res.status(400).json({
                success: false,
                msg: "All fields are required"
            });
        }

        if (new Date(endDate) < new Date(startDate)) {
            return res.status(400).json({
                success: false,
                msg: "End date should be greater than start date"
            });
        }

        const existingTask = await Task.findOne({
            where: { title }
        });

        if (existingTask) {
            return res.status(400).json({
                success: false,
                msg: "Task with this title already exists"
            });
        }

        const task = await Task.create({
            title,
            description,
            startDate,
            endDate,
            userId: req.user.id
        });

        res.status(201).json({
            success: true,
            msg: "Task created successfully",
            task
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            msg: "Server Error"
        });
    }
}


async function getAllTasks(req, res) {
    try {

        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;

        const search = req.query.search || "";

        let whereCondition = {
            title: {
                [Op.like]: `%${search}%`
            }
        };

        // User ko sirf uske tasks dikhenge
        if (req.user.role !== "admin") {
            whereCondition.userId = req.user.id;
        }

        const { count, rows } = await Task.findAndCountAll({
            where: whereCondition,
            limit,
            offset
        });

        res.status(200).send({
            success: true,
            totalTasks: count,
            totalPages: Math.ceil(count / limit),
            currentPage: page,
            tasks: rows
        });

    } catch (error) {
        console.log(error);
        res.status(500).send({
            msg: "Server Error"
        });
    }
}
// GET /task?page=1&limit=5,GET /task?search=node,GET /task?page=1&limit=5&search=node


async function getTaskByID(req, res) {
    const ID = req.params.ID
    try {
        const task = await Task.findByPk(ID)
        if (!task) {
            return res.status(400).send({ msg: "task not found", success: false })
        }
        res.status(200).send({ task: task, success: true })
    } catch (error) {
        res.status(500).send({ msg: "Server Error" })
    }
}


async function updateStatus(req, res) {
    const ID = req.params.ID
    const status = req.body.status
    try {
        statuArr = ["Pending", "Inprogress", "Completed"]
        if (!statuArr.includes(status)) {
            return res.status(400).send({ msg: "Data not found", success: false })
        }
        const taskForStatusUpdate = await Task.findByPk(ID)
        // console.log(taskForStatusUpdate)
        if (!taskForStatusUpdate) {
            return res.status(400).send({ msg: "Task not found", success: false })
        }

        await taskForStatusUpdate.update({ status: status })
        res.status(200).send({ msg: "Task status updated successfully" })


    } catch (error) {
        console.log(error)
        res.status(500).send({ msg: "Server error" })
    }
}

async function updateTask(req, res) {
    const ID = req.params.ID

    try {
        const taskForUpdate = await Task.findByPk(ID)
        // console.log(taskForUpdate)
        if (!taskForUpdate) {
            return res.status(400).send({ msg: "Task not found", success: false })
        }
        // add code for date validation 

        const startDate = req.body.startDate || taskForUpdate.startDate;
        const endDate = req.body.endDate || taskForUpdate.endDate;

        if (new Date(endDate) < new Date(startDate)) {
            return res.status(400).send({
                msg: "End date should be greater than start date",
                success: false
            });
        }

        await taskForUpdate.update({
            title: req.body.title || taskForUpdate.title,
            description: req.body.description || taskForUpdate.description,
            status: req.body.status || taskForUpdate.status,
            startDate: req.body.startDate || taskForUpdate.startDate,
            endDate: req.body.endDate || taskForUpdate.endDate
        })
        res.status(200).send({ msg: "Task updated successfully", success: true })

    } catch (error) {
        console.log(error)
        res.status(500).send({ msg: "Server error" })
    }
}
async function deleteTask(req, res) {
    const ID = req.params.ID
    try {
        const taskForDelete = await Task.findByPk(ID)
        console.log(taskForDelete)
        if (!taskForDelete) {
            return res.status(400).send({ msg: "Task not found", success: false })
        }
        await taskForDelete.destroy()
        // Task.destroy({where:{id:ID}})
        res.status(200).send({ msg: "Task deleted successfully" })

    } catch (error) {
        console.log(error)
        res.status(500).send({ msg: "Server error" })
    }
}

async function getTaskByStatus(req, res) {
    try {
        const { status } = req.query

        const validStatus = ["Pending", "Inprogress", "Completed"]
        if (!status || !validStatus.includes(status)) {
            return res.status(400).send({ msg: "Invalid Status" })
        }
        const tasks = await Task.findAll({ where: { status } });
        if (!tasks.length) {
            return res.status(400).send({ msg: "Task not found", success: false })
        }
        res.status(200).send({ success: true, count: tasks.length, data: tasks });

    } catch (error) {
        console.log(error)
        res.status(500).send({ msg: "Server error" })

    }
}

async function getTasksBySelectedMonth(req, res) {
    try {
        const { month } = req.query;

        if (!month) {
            return res.status(400).send({ msg: "Month is required", success: false });
        }

        const tasks = await Task.findAll();

        const filteredTasks = tasks.filter(task =>
            new Date(task.createdAt).getMonth() + 1 === Number(month)
        );

        res.status(200).send({ count: filteredTasks.length, data: filteredTasks, success: true });

    } catch (error) {
        console.log(error);
        res.status(500).send({ msg: "Server error", success: false });
    }
}

async function getTotalTasks(req, res) {
    try {
        const totalTasks = await Task.count();

        res.status(200).send({ msg: "get total task", totalTasks, success: true });
    } catch (error) {
        console.log(error);
        res.status(500).send({ msg: "Server Error", success: false });
    }
}

async function getTotalCompletedTask(req, res) {
    try {
        const totalCompletedTask = await Task.count({
            where: { status: "Completed" }
        });

        res.status(200).send({ msg: "Total Completed Task", totalCompletedTask, success: true });
    } catch (error) {
        console.log(error);
        res.status(500).send({ msg: "Server Error", success: false });
    }
}

async function getTotalInprogressTask(req, res) {
    try {
        const totalInprogressTask = await Task.count({
            where: { status: "Inprogress" }
        });

        res.status(200).send({ msg: "Total Inprogress Task", totalInprogressTask, success: true });
    } catch (error) {
        console.log(error);
        res.status(500).send({ msg: "Server Error", success: false });
    }
}

async function getDashboardCount(req, res) {
    try {

        let whereCondition = {};

        if (req.user.role !== "admin") {
            whereCondition.userId = req.user.id;
        }

        const total = await Task.count({
            where: whereCondition
        });

        const pending = await Task.count({
            where: {
                ...whereCondition,
                status: "Pending"
            }
        });

        const inprogress = await Task.count({
            where: {
                ...whereCondition,
                status: "Inprogress"
            }
        });

        const completed = await Task.count({
            where: {
                ...whereCondition,
                status: "Completed"
            }
        });

        res.status(200).json({
            success: true,
            total,
            pending,
            inprogress,
            completed
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            msg: "Server Error"
        });
    }
}

async function getTasksPerMonth(req, res) {
  try {
    const data = await Task.findAll({
      attributes: [
        [
          Sequelize.fn(
            "DATE_FORMAT",
            Sequelize.col("createdAt"),
            "%Y-%m"
          ),
          "month"
        ],
        [Sequelize.fn("COUNT", Sequelize.col("id")), "count"],
      ],
      group: ["month"],
      order: [["month", "ASC"]],
      raw: true
    });

    // 🔥 convert string count → number
    const formatted = data.map(item => ({
      month: item.month,
      count: Number(item.count)
    }));

    res.status(200).json({
      success: true,
      data: formatted
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      msg: "Server error"
    });
  }
}


module.exports = {
    createTask,
    getAllTasks,
    getTaskByID,
    updateStatus,
    updateTask,
    deleteTask,
    getTaskByStatus,
    getTasksBySelectedMonth,
    getTotalTasks,
    getTotalCompletedTask,
    getTotalInprogressTask,
    getDashboardCount,
    getTasksPerMonth 
}

