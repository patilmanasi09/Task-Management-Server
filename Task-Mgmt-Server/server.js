const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { connectDB } = require("./config/db");

const taskRouter = require("./routes/taskRoute");
const userRouter = require("./routes/userRoute");
const assignTaskRoute = require("./routes/assignTaskRoute");

const app = express();
const port = process.env.PORT || 5003;

connectDB();

app.use(express.json());
app.use(cors());

app.use("/uploads", express.static("uploads"));

app.use("/task", taskRouter);
app.use("/user", userRouter);
app.use("/assign-task", assignTaskRoute);

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});