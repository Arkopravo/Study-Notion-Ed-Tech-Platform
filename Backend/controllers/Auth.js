const User = require("../models/User");
const OTP = require("../models/OTP");
const OTPGenerator = require("otp-generator");
const bcrypt = require("bcrypt");
const Profile = require("../models/Profile");

// send OTP
exports.sendOTP = async (req, res) => {
  try {
    const { email } = req.body;

    const checkUserPresent = await User.findOne({ email });
    if (checkUserPresent) {
      return res.status(401).json({
        success: false,
        message: "User exists. Please Login",
      });
    }

    let otp = OTPGenerator.generate(6, {
      upperCaseAlphabets: false,
      lowerCaseAlphabets: false,
      specialChars: false,
    });
    console.log("OTP generated = ", otp);

    // check if this otp already exists
    let result = await OTP.findOne({ otp: otp });
    while (result) {
      otp = OTPGenerator.generate(6, {
        upperCaseAlphabets: false,
        lowerCaseAlphabets: false,
        specialChars: false,
      });
      result = await otp.findOne({ otp: otp });
    }

    const otpPayload = { email, otp };

    const otpBody = await OTP.create(otpPayload);
    console.log("OTP Body = ", otpBody);

    res.status(200).json({
      success: true,
      message: "OTP sent successfully",
      otp,
    });
  } catch (error) {
    console.log("Error at send otp auth controller");
    return res.status(500).json({
      success: false,
      message: "Failed to send OTP. Please try again",
    });
  }
};

// sign up
exports.signUp = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      confirmPassword,
      accountType,
      contactNumber,
      otp,
    } = req.body;
    if (
      !firstName ||
      !lastName ||
      !email ||
      !password ||
      !confirmPassword ||
      !otp ||
      !contactNumber
    ) {
      return res.status(403).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Password and Confirm password doesnot match",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    let existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exixts",
      });
    }

    let recentOTP = await OTP.find({ email: normalizedEmail })
      .sort({ createdAt: -1 })
      .limit(1);
    console.log("Recent OTP = ", recentOTP);
    if (recentOTP.length === 0) {
      return res.status(400).json({
        success: false,
        message: "OTP not found",
      });
    }

    if (otp !== recentOTP.otp) {
      return res.status(400).json({
        success: false,
        message: "OTP doesnot match",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    let profileDetails = await Profile.create({
      gender: null,
      dateOfBirth: null,
      about: null,
      contactNumber: null,
    });

    const user = await User.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      additionalDetails: profileDetails._id,
      accountType,
      contactNumber,
      image: `https://api.dicebear.com/10.x/initials/svg?seed=${firstName} ${lastName}`,
    });

    const safeUser = {
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      accountType: user.accountType,
      additionalDetails: user.additionalDetails,
      contactNumber: user.contactNumber,
      image: user.image,
    };

    // To do: delete otp after expiry

    return res.status(200).json({
      success: true,
      message: "User is registered successfully",
      user: safeUser,
    });
  } catch (error) {
    console.log("Error at send otp auth controller");
    return res.status(500).json({
      success: false,
      message: "Failed to send OTP. Please try again",
    });
  }
};
