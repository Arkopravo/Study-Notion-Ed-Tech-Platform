const jwt = require("jsonwebtoken");
require("dotenv").config();
const User = require("../models/User");


exports.auth = async (req, res, next) => {
    try {
        const token = req.cookies?.token || req.body?.token || req.header("Authorization").replace("Bearer ", "");
        if(!token) {
            return res.status(401).json({
                success: false,
                message: "Token not found"
            })
        };

        // verify token using JWT_SECRET
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if(!decoded) {
            return res.status(401).json({
                success: false,
                message: "Token invalid. JWT cant verify"
            })
        };
        console.log("Decoded = ", decoded);
        req.user = decoded;

        next();
    } catch (error) {
        console.log("Error at auth middleware");
        return res.status(500).json({
            success: false,
            message: "Failed to authorize at middleware. Please try again",
        });
    }
}

