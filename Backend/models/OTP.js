const mongoose = require("mongoose");
const mailSender = require("../utils/mailSender");

const OTPSchema = new mongoose.Schema({
    email: {
        type: String,
        trim: true,
        required: true,
    },
    otp: {
        type: String,
        required: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 5 * 60,
    }
});


//          OTP.create()
//               ↓
//          pre("save") middleware
//               ↓
//          this.email → user@gmail.com
//          this.otp   → 123456
//               ↓
//          sendVerificationEmail()
//               ↓
//          mailSender()
//               ↓
//          Email sent
//               ↓
//          next()
//               ↓
//          OTP saved in MongoDB

// function to send mail
async function sendVerificationEmail(email, otp) {
    try {
        const mailResponse = await mailSender(email, "Verification email from Ed-Tech", otp);
        console.log("mailResponse -> ", mailResponse);
    } catch (error) {
        console.error("Error while sending mail at sendVerificationEmail: ", error);
        throw error;
    }
}

// pre middleware -> runs before db save
OTPSchema.pre("save", async function(next) {
    try {
        await sendVerificationEmail(this.email, this.otp);
        next();
    } catch (error) {
        next(error);
    }
}) 

module.exports = mongoose.model("OTP", OTPSchema);
