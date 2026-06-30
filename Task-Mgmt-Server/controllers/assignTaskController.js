const AssignTask = require('../models/assignTaskModel')
const Task = require('../models/taskModel')
const User = require('../models/userModel')

async function assignTaskToUser(req, res) {
  const { taskID, userIDs } = req.body;

  try {
    if (!taskID || !userIDs || userIDs.length === 0) {
      return res.status(400).send({
        success: false,
        msg: "Task ID and User IDs are required",
      });
    }

    const task = await Task.findByPk(taskID);

    if (!task) {
      return res.status(404).send({
        success: false,
        msg: "Task not found",
      });
    }

    const assignedUsers = [];

    for (const userID of userIDs) {
      const user = await User.findByPk(userID);

      if (!user) continue;

      const exists = await AssignTask.findOne({
        where: {
          taskID,
          userID,
        },
      });

      if (!exists) {
        await AssignTask.create({
          taskID,
          userID,
        });

        assignedUsers.push(userID);
      }
    }

    return res.status(201).send({
      success: true,
      msg: "Task assigned successfully",
      assignedUsers,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).send({
      success: false,
      msg: error.message,
    });
  }
}

async function getAllAssignTable(req, res) {
    try {
        assignRecords = await AssignTask.findAll()
        res.status(200).send({ assignRecords: assignRecords, success: true })
    } catch (error) {
        console.log(error)
        res.status(500).send({ msg: "Server error" })
    }
}

async function getTasksByUSer(req, res) {
    try {

        const userID = req.user.id;

        const assignments = await AssignTask.findAll({
            where: { userID },
            include: [
                {
                    model: Task,
                    attributes: [
                        "id",
                        "title",
                        "description",
                        "status",
                        "startDate",
                        "endDate"
                    ]
                }
            ]
        });

        const tasks = assignments.map(item => item.Task);

        res.status(200).json({
            success: true,
            tasks
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            msg: "Server Error"
        });
    }
}

async function getTaskWithUsers(req, res) {
    const taskID = req.params.TASKID;
    try {
        const assignments = await AssignTask.findAll({
            where: {
                taskID: taskID,
            },
            include: [
                {
                    model: User,
                    where: {
                        role: "user",
                    },
                    attributes: ["id", "name", "email"],
                },
                {
                    model: Task
                },
            ],
        });

        const result = {
    task: {
        id: assignments[0].Task.id,
        title: assignments[0].Task.title,
        description: assignments[0].Task.description,
        status: assignments[0].Task.status,
        startDate: assignments[0].Task.startDate,
        endDate: assignments[0].Task.endDate,
    },
    users: assignments.map((item) => ({
        id: item.User.id,
        name: item.User.name,
        email: item.User.email,
    })),
};

        res.status(200).send({ details: result, success: true })

    } catch (error) {
    console.error("ERROR:", error);
    res.status(500).send({
        success: false,
        error: error.message,
    });
}
}

module.exports = {
    assignTaskToUser, getAllAssignTable,
    getTasksByUSer, getTaskWithUsers
}