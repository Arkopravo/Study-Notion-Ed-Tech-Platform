const OTP = require("../models/OTP");
const User = require("../models/User");
const OTPGenerator = require("otp-generator");

const OTP_VALIDITY_MS = 5 * 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;

function createOtp() {
    return OTPGenerator.generate(6, {
        upperCaseAlphabets: false,
        lowerCaseAlphabets: false,
        specialChars: false,
    });
}

function normalizeEmail(email) {
    let newEmail = email.trim().toLowerCase();
    return newEmail;
}

exports.sendOtp = async (req, res) => {
    try {
        const {email} = req.body;
        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required",
            });
        }

        let normalizedEmail = normalizeEmail(email);

        const existingUser = await User.findOne({ email: normalizedEmail });
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists",
            });
        }

        // Remove any previous OTP for this email.
        await OTP.deleteMany({ email: normalizedEmail });

        const otp = createOtp();

        // OTP.create triggers your model's pre-save email hook.
        await OTP.create({ email: normalizedEmail, otp });

        return res.status(200).json({
            success: true,
            message: "OTP sent successfully. Please check your email.",
        });
    } catch (error) {
        console.log("Error at sendOtp at OTP controller: ", error);
        return res.status(500).json({
            success: false,
            message: "Unable to send OTP",
        });
    }
};

exports.verifyOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email and six-digit OTP",
            });
        }

        let normalizedEmail = normalizeEmail(email);

        let otpRecord = await OTP.findOne({ email: normalizedEmail });
        if (!otpRecord) {
            return res.status(400).json({
                success: false,
                message: "OTP not found. Please request a new one.",
            });
        }

        const isExpired = Date.now() - otpRecord.createdAt.getTime() >= OTP_VALIDITY_MS;
        if (isExpired) {
            await OTP.deleteOne({ _id: otpRecord._id });

            return res.status(400).json({
                success: false,
                message: "OTP has expired. Please request a new one.",
            });
        }

        // Reject repeated verification after successful verification.
        if (otpRecord.verifiedAt) {
            return res.status(400).json({
                success: false,
                message: "This OTP has already been used to verify.",
            });
        }

        if(otpRecord.attempts >= MAX_OTP_ATTEMPTS) {
            await OTP.deleteOne({ _id: otpRecord._id });

            return res.status(429).json({
                success: false,
                message: "Too many incorrect attempts. Request a new OTP.",
            });
        }

        if (otpRecord.otp !== otp) {
            otpRecord.attempts += 1;
            await otpRecord.save();

            return res.status(400).json({
                success: false,
                message: "Incorrect OTP",
                remainingAttempts: MAX_OTP_ATTEMPTS - otpRecord.attempts,
            });
        }

        // Mark it verified, but retain it until signup consumes it.
        otpRecord.verifiedAt = new Date();
        await otpRecord.save();

        return res.status(200).json({
            success: true,
            message: "Email verified successfully. You can now sign up.",
        });
    } catch (error) {
        console.error("error at verifyOTP at OTP controller: ", error);

        return res.status(500).json({
            success: false,
            message: "Unable to verify OTP",
        });
    }
}