const User = require("../models/User");
const mailSender = require("../utils/mailSender");
const crypto = require('crypto');


exports.resetPasswordToken = async(req, res) => {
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

            const token = crypto.randomUUID();
            const updatedDetails = await User.findOneAndUpdate(
                {email: normalizeEmail},
                {
                    token: token,
                    resetPasswordExpires: Date.now() + 5*60*1000,
                },
                {new: true}
            );

            // change the front end url to env file and use process.env
            const url = `http://localhost:3000/update-password/${token}`;

            await mailSender(normalizeEmail, "Password reset link", `Link: ${url}`);

            return res.status(200).json({
            success: true,
            message: "email sent for password reset",
        });
    } catch(error) {
        console.log("Error at resetPasswordToken controller");
        return res.status(500).json({
            success: false,
            message: "Failed to generate reset Password Token. Please try again",
        });
    }
}