const express = require("express");
const router = express.Router();

const {
    register,
    login,
    getUserInfo,
    updateProfile,
    changePassword,
    getAllUsers,
    totalNumberOfUSers
} = require("../controllers/userController");

const { auth } = require("../middleware/auth");
const uploadImage = require("../middleware/multer");

router.post("/register", uploadImage.single("imgPath"), register);
router.post("/login", login);

router.get("/getUserInfo", auth, getUserInfo);

router.put(
    "/updateProfile",
    auth,
    uploadImage.single("imgPath"),
    updateProfile
);

router.put("/change-password", auth, changePassword);

router.get("/totalNumberOfUsers", totalNumberOfUSers);

router.get("/all-users", auth, getAllUsers);

module.exports = router;