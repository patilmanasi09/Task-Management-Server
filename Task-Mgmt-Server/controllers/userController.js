const User = require('../models/userModel')
const bcryptjs = require('bcryptjs')
const jwt = require('jsonwebtoken')
require('dotenv').config()

const register = async (req, res) => {
    let { name, email, password, contactNumber } = req.body

    try {
        if(!req.file){
            return res.status(400).send({success: false, msg:"Please upload image"})
        }
        const existingUser = await User.findOne({ where: { email: email } })

        if (existingUser) {
          return res.status(409).send({
    msg: "Email already exists",
    success: false
});
        }
        const salt = await bcryptjs.genSaltSync(8)
        console.log(salt, "Salt")
        password = await bcryptjs.hashSync(password, salt)
        console.log(password, "HashPassword")

        let imgPath = `/uploads/users/${req.file.filename}`;

        const newUser = await User.create({ name, email, password, contactNumber, imgPath })
        res.status(201).send({ msg: "Successfully Registered", success: true })

    } catch (error) {
        res.status(500).send({ msg: "Server error", success: false })
    }
}

// let existingUser
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const existingUser = await User.findOne({ where: { email } });

        if (!existingUser) {
            return res.status(401).send({ msg: "User does not exist", success: false });
        }

        if (!existingUser.password) {
            return res.status(500).send({ msg: "User password missing in DB", success: false });
        }

        const isPassCorrect = await bcryptjs.compare(password, existingUser.password);

        if (!isPassCorrect) {
            return res.status(401).send({ msg: "Invalid credentials", success: false });
        }

        const token = jwt.sign(
            { id: existingUser.id, role: existingUser.role },
            process.env.SECRET_KEY,
            { expiresIn: "2h" }
        );

        return res.status(200).send({
            msg: "Logged in successfully",
            success: true,
            token
        });

    } catch (error) {
        console.log("LOGIN ERROR:", error);
        return res.status(500).send({
            msg: "Server error",
            success: false,
            error: error.message
        });
    }
};

const getUserInfo = async (req, res) => {
    try {
        console.log("**********", req.user)
        const loggedUserInstance = await User.findByPk(req.user.id, {
            attributes: { exclude: ["password", "createdAt", "updatedAt"] }
        })

        if (!loggedUserInstance) {
            return res.status(404).send({ msg: "User not found", success: false });
        }

        // 1. Convert the Sequelize instance to a plain JavaScript object
        const loggedUser = loggedUserInstance.toJSON();

        // 2. Initialize the full image URL if the path exists
        if (loggedUser.imgPath) {
            loggedUser.imgPath = "http://localhost:5004" + loggedUser.imgPath;
           }

        // 3. Send the updated loggedUser object in the response
        res.status(200).send({ loggedUser: loggedUser, success: true })

    } catch (error) {
        console.error(error); // Good practice to log the actual error for debugging
        res.status(500).send({ msg: "Server error", success: false })
    }
}

const updateProfile = async (req, res) => {
    try {
        const id = req.user.id;

        const { name, email, contactNumber } = req.body;

        const user = await User.findByPk(id);

        const existingUser = await User.findOne({
    where: {
        email,
    },
});

if (existingUser && existingUser.id !== id) {
    return res.status(409).json({
        success: false,
        msg: "Email already exists",
    });
}

await user.update({
    name,
    email,
    contactNumber,
    imgPath,
});

        if (!user) {
            return res.status(404).json({
                success: false,
                msg: "User not found",
            });
        }

      const imgPath = req.file
  ? `/uploads/users/${req.file.filename}`
  : user.imgPath;

await user.update({
  name,
  email,
  contactNumber,
  imgPath,
});

        res.status(200).json({
            success: true,
            msg: "Profile Updated Successfully",
            user,
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            success: false,
            msg: error.message,
        });
    }
};

// const getAllUsers = async (req, res) => {
//     try {
//         const users = await User.findAll({
//             attributes: { exclude: ["password"] }
//         });

//         res.status(200).send({ msg: "get all users", users, success: true });

//     } catch (error) {
//         console.log(error);
//         res.status(500).send({ msg: "Server error", success: false });
//     }
// };

const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;

    const id = req.user.id; // ✅ from auth middleware

    const user = await User.findByPk(id);

    if (!user) {
      return res.status(404).send({
        msg: "User not found",
        success: false,
      });
    }

    const isMatch = await bcryptjs.compare(oldPassword, user.password);

    if (!isMatch) {
      return res.status(400).send({
        msg: "Old password is incorrect",
        success: false,
      });
    }

    const salt = bcryptjs.genSaltSync(8);
    const hashedPassword = bcryptjs.hashSync(newPassword, salt);

    await user.update({
      password: hashedPassword,
    });

    return res.status(200).send({
      msg: "Password changed successfully",
      success: true,
    });

  } catch (error) {
    console.log(error);

    return res.status(500).send({
      msg: error.message,
      success: false,
    });
  }
};
const totalNumberOfUSers = async (req, res) => {
    try {
        const totalUsers = await User.count();

        res.status(200).send({ msg: "Total Number of Users", totalUsers, success: true });

    } catch (error) {
        console.log(error);
        res.status(500).send({ msg: "Server error", success: false });
    }
};
//show user info to admin


const getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll({
    //   where: {
    //     role: "user",
    //   },
      attributes: {
        exclude: ["password"],
      },
    });

    res.status(200).send({
      success: true,
      users,
    });
  } catch (error) {
    res.status(500).send({
      success: false,
      msg: error.message,
    });
  }
};







module.exports = {
    register,
    login,
    getUserInfo,
    updateProfile,
    // getAllUsers,
    changePassword,
    totalNumberOfUSers,
    getAllUsers,
   
}