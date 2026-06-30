const express = require('express')
const router = express.Router()
const {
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
 } = require("../controllers/taskController")
const { auth, admin } = require('../middleware/auth')


router.post('/create', auth, admin, createTask)
router.get('/getAll', auth, getAllTasks)
router.get('/getTask/:ID', auth, getTaskByID)
router.patch('/updateStatus/:ID', admin, updateStatus)
router.put('/updateTask/:ID', auth, admin, updateTask)
router.delete('/delete/:ID', auth, admin, deleteTask)
router.get('/getTaskByStatus', auth, getTaskByStatus)
// http://localhost:5004/task/getTaskByStatus?status=Inprogress
router.get('/getTasksBySelectedMonth', auth,  getTasksBySelectedMonth)
// http://localhost:5004/task/getTasksBySelectedMonth?month=6
router.get('/getTotalTasks', auth,  getTotalTasks)
router.get('/getTotalCompletedTask', auth,  getTotalCompletedTask)
router.get('/getTotalInprogressTask', auth,  getTotalInprogressTask)
router.get("/dashboard-count", auth, getDashboardCount);
router.get("/tasks-per-month", getTasksPerMonth);
module.exports = router;


// http://localhost:5004/task/create
