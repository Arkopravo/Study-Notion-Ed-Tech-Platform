const User = require("../models/User");
const OTP = require("../models/OTP");
const OTPGenerator = require('otp-generator');

// send OTP
exports.sendOTP = async(req, res) => {
    try {
        const {email} = req.body;

        const checkUserPresent = await User.findOne({email});
        if(checkUserPresent) {
            return res.status(401).json({
                success: false, 
                message: "User exists. Please Login"
            })
        }

        let otp = OTPGenerator.generate(6, {
            upperCaseAlphabets: false,
            lowerCaseAlphabets: false,
            specialChars: false
        });
        console.log("OTP generated = ",otp);

        // check if this otp already exists
        const result = await OTP.findOne({otp: otp});
        while(result) {
            otp = OTPGenerator.generate(6, {
                upperCaseAlphabets: false,
                lowerCaseAlphabets: false,
                specialChars: false
            });
            result = await otp.findOne({otp: otp});
        }

        const otpPayload = {email, otp};

        const otpBody = await OTP.create(otpPayload);
        console.log("OTP Body = ", otpBody);

        res.status(200).json({
            success: true, 
            message: "OTP sent successfully",
            otp
        })
    } catch(error) {
        console.log("Error at send otp auth controller");
        return res.status(500).json({
            success: false, 
            message: "Failed to send OTP. Please try again"
        })
    }
}