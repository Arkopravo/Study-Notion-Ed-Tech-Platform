const User = require("../models/User");
const OTP = require("../models/OTP");
// const OTPGenerator = require("otp-generator");
const bcrypt = require("bcrypt");
const Profile = require("../models/Profile");
const jwt = require("jsonwebtoken");
const mailSender = require("../utils/mailSender");
const { passwordUpdate } = require("../mail/templates/passwordUpdate");


const isProduction = process.env.NODE_ENV === "production";

const authCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  path: "/",
};


// send OTP
// exports.sendOTP = async (req, res) => {
//   try {
//     const { email } = req.body;
//     if (!email) {
//       return res.status(400).json({
//         success: false,
//         message: "Email is required",
//       });
//     }
//     const normalizeEmail = email.trim().toLowerCase();

//     const checkUserPresent = await User.findOne({ email: normalizeEmail });
//     if (checkUserPresent) {
//       return res.status(401).json({
//         success: false,
//         message: "User exists. Please Login",
//       });
//     }

//     let otp = OTPGenerator.generate(6, {
//       upperCaseAlphabets: false,
//       lowerCaseAlphabets: false,
//       specialChars: false,
//     });
//     console.log("OTP generated = ", otp);

//     // check if this otp already exists
//     let result = await OTP.findOne({ otp: otp });
//     while (result) {
//       otp = OTPGenerator.generate(6, {
//         upperCaseAlphabets: false,
//         lowerCaseAlphabets: false,
//         specialChars: false,
//       });
//       result = await OTP.findOne({ otp: otp });
//     }
//     console.log("Result -> ", result);

//     const otpPayload = { email: normalizeEmail, otp };

//     const otpBody = await OTP.create(otpPayload);
//     console.log("OTP Body = ", otpBody);

//     res.status(200).json({
//       success: true,
//       message: "OTP sent successfully",
//       otp,
//     });
//   } catch (error) {
//     console.log("Error at send otp auth controller");
//     return res.status(500).json({
//       success: false,
//       message: "Failed to send OTP. Please try again",
//       error: error.message,
//     });
//   }
// };

// sign up
const allowedRoles = ["Student", "Instructor"];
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
    } = req.body;
    if (
      !firstName ||
      !lastName ||
      !email ||
      !password ||
      !confirmPassword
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

    if (!allowedRoles.includes(accountType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid account type."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    let existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists",
      });
    }

    // let recentOTP = await OTP.find({ email: normalizedEmail })
    //   .sort({ createdAt: -1 })
    //   .limit(1);
    // console.log("Recent OTP = ", recentOTP);
    // if (recentOTP.length === 0) {
    //   return res.status(400).json({
    //     success: false,
    //     message: "OTP not found",
    //   });
    // }

    // if (otp !== recentOTP[0].otp) {
    //   return res.status(400).json({
    //     success: false,
    //     message: "OTP doesnot match",
    //   });
    // }

    let otpRecord = await OTP.findOne({ email: normalizedEmail });
    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        message: "OTP not found. Please request a new one.",
      });
    }

    const OTP_VALIDITY_MS = 5 * 60 * 1000;
    const isExpired = Date.now() - otpRecord.createdAt.getTime() >= OTP_VALIDITY_MS;
    if (isExpired) {
      await OTP.deleteOne({ _id: otpRecord._id });

      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please request a new one.",
      });
    }

    if (!otpRecord.verifiedAt) {
      return res.status(400).json({
        success: false,
        message: "Please verify your email before signing up.",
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
      email: normalizedEmail,
      password: hashedPassword,
      additionalDetails: profileDetails._id,
      accountType,
      contactNumber,
      image: `https://api.dicebear.com/10.x/initials/svg?seed=${firstName}%20${lastName}`,
    });

    await OTP.deleteOne({ _id: otpRecord._id });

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

    return res.status(200).json({
      success: true,
      message: "User is registered successfully",
      user: safeUser,
    });
  } catch (error) {
    console.log("Error at Sign up auth controller");
    return res.status(500).json({
      success: false,
      message: "Failed to Sign up. Please try again",
      error: error.message,
    });
  }
};

// login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(403).json({
        success: false,
        message: "All fields are required",
      });
    }

    let normalizeEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizeEmail }).populate(
      "additionalDetails",
    );
    if (!existingUser) {
      return res.status(403).json({
        success: false,
        message: "No user found. Please SignUp",
      });
    }

    let passCheck = await bcrypt.compare(password, existingUser.password);
    if (!passCheck) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // create JWT
    const payload = {
      email: existingUser.email,
      id: existingUser._id,
      accountType: existingUser.accountType,
    };
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: "24h",
    });
    existingUser.token = token;
    existingUser.password = undefined;

    // create cookies
    // const options = {
    //   expires: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    //   httpOnly: true,
    // };

    const options = {
      ...authCookieOptions,
      expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
    };

    return res.cookie("token", token, options).status(200).json({
      success: true,
      token,
      existingUser,
      message: "Logged in successfully",
    });
  } catch (error) {
    console.log("Error at send login auth controller");
    return res.status(500).json({
      success: false,
      message: "Failed to Login. Please try again",
      error: error.message,
    });
  }
};

// change Password
exports.changePassword = async (req, res) => {
  try {
    // get old password, new password, confirm new password
    const { oldPassword, newPassword, confirmNewPassword } = req.body;

    // validation
    if (!oldPassword || !newPassword || !confirmNewPassword) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // check newPassword and confirmNewPassword match
    if (confirmNewPassword !== newPassword) {
      return res.status(400).json({
        success: false,
        message: "newPassword and confirm newPassword doesnot match",
      });
    }

    const userId = req.user.id;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Compare old password with hashed password
    const isPasswordCorrect = await bcrypt.compare(oldPassword, user.password);
    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Old password is incorrect",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();

    // send mail "password updated"
    try {
      const mailResponse = await mailSender(
        user.email,
        passwordUpdate(
          user.email,
          `Password updated successfully for ${user.firstName} ${user.lastName}`,
        ),
      );
      console.log("Password update mail response:", mailResponse);
    } catch (emailError) {
      // Password was already changed successfully
      console.error(
        "Password changed but email could not be sent:",
        emailError,
      );
    }

    // return response
    return res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    console.log("Error at change password auth controller");
    return res.status(500).json({
      success: false,
      message: "Failed to Change password. Please try again",
      error: error.message,
    });
  }
};

// logout
exports.logout = async (req, res) => {
  try {
    // res.clearCookie("token", { httpOnly: true });

    res.clearCookie("token", authCookieOptions);

    return res.status(200).json({
      success: true,
      message: "Logged Out Successfully",
    });
  } catch (error) {
    console.error("Logout error:", error);
    return res.status(500).json({
      success: false,
      message: "Logout failed",
    });
  }
};
