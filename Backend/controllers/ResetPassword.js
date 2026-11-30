const User = require("../models/User");
const mailSender = require("../utils/mailSender");
const crypto = require('crypto');
const bcrypt = require('bcrypt');
require("dotenv").config();


exports.resetPasswordToken = async (req, res) => {
    try {
        const email = req.body.email;
        if (!email) {
            return res.status(403).json({
                success: false,
                message: "All fields are required",
            });
        }

        let normalizeEmail = email.trim().toLowerCase();
        const existingUser = await User.findOne({ email: normalizeEmail })
        if (!existingUser) {
            return res.status(403).json({
                success: false,
                message: "No user found. Please SignUp",
            });
        }

        const token = crypto.randomBytes(20).toString("hex");
        const updatedDetails = await User.findOneAndUpdate(
            { email: normalizeEmail },
            {
                token: token,
                resetPasswordExpires: Date.now() + 60 * 60 * 1000,
            },
            { returnDocument: 'after' }
        );

        // To Do: change the front end url to env file and use process.env
        // const url = `http://localhost:5173/update-password/${token}`;
        const url = `${process.env.FRONTEND_URL}/update-password/${token}`;

        await mailSender(normalizeEmail, "Password reset link", `Link: ${url}`);

        return res.status(200).json({
            success: true,
            message: "email sent for password reset",
        });
    } catch (error) {
        console.log("Error at resetPasswordToken controller");
        return res.status(500).json({
            success: false,
            message: "Failed to generate reset Password Token. Please try again",
            error: error.message
        });
    }
}

exports.resetPassword = async (req, res) => {
    try {
        const {password, confirmPassword, token} = req.body;
        if (!password || !confirmPassword || !token) {
            return res.status(400).json({
                success: false,
                message: "All fields are required",
            });
        }

        if(password !== confirmPassword) {
            return res.status(403).json({
                success: false,
                message: "password and confirmPassword does not match",
            });
        }

        const userDetails = await User.findOne({ token: token })
        if (!userDetails) {
            return res.status(403).json({
                success: false,
                message: "Token is invalid",
            });
        }

        if(Date.now() > userDetails.resetPasswordExpires) {
            return res.status(403).json({
                success: false,
                message: "Token is expired",
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        await User.findOneAndUpdate(
                                        {token: token},
                                        {password: hashedPassword},
                                        {new: true}
                                    )

        await mailSender(userDetails.email, "Password changed", "Password changed Successfully");

        return res.status(200).json({
            success: true,
            message: "password reset successful",
        });
    } catch (error) {
        console.log("Error at resetPassword controller");
        return res.status(500).json({
            success: false,
            message: "Failed to reset Password. Please try again",
            error: error.message
        });
    }
}