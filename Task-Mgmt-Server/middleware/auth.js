const jwt = require("jsonwebtoken");
require("dotenv").config();

const auth = (req, res, next) => {
    try {
        let token = req.headers.authorization;

        if (!token) {
            return res.status(401).json({
                success: false,
                msg: "Please Login",
            });
        }

        if (!token.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                msg: "Invalid Token",
            });
        }

        token = token.split(" ")[1];

        const decoded = jwt.verify(token, process.env.SECRET_KEY);

        req.user = {
            id: decoded.id,
            role: decoded.role,
        };

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            msg: "Invalid or Expired Token",
        });
    }
};

const admin = (req, res, next) => {
    if (req.user.role === "admin") {
        next();
    } else {
        return res.status(403).json({
            success: false,
            msg: "Not Authorized",
        });
    }
};

module.exports = { auth, admin };