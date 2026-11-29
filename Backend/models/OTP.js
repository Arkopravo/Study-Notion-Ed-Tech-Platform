const mongoose = require("mongoose");
const mailSender = require("../utils/mailSender");
const emailTemplate = require("../mail/templates/emailVerificationTemplate");

const OTPSchema = new mongoose.Schema({
    email: {
        type: String,
        lowercase: true,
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
        expires: 5 * 60,    // The document will be automatically deleted after 5 minutes of its creation time
    },
    verifiedAt: {
        type: Date,
        default: null,
    },
    attempts: {
        type: Number,
        default: 0,
    },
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
        const mailResponse = await mailSender(email, "Verification email from Ed-Tech", emailTemplate(otp));
        console.log("mailResponse -> ", mailResponse);
    } catch (error) {
        console.error("Error while sending mail at sendVerificationEmail: ", error);
        throw error;
    }
}

// pre middleware -> runs before db save
// OTPSchema.pre("save", async function(next) {
//     try {
//         console.log("New document saved to database");
//         // Only send an email when a new document is created
//         if (this.isNew) {
//             await sendVerificationEmail(this.email, this.otp);
//         }
//         next();
//     } catch (error) {
//         console.log("Error at pre save otp at db model");
//         console.error("Error: ", error);
//     }
// }) 


OTPSchema.pre("save", async function () {
    try {
        console.log("New document being saved to database.....");

        if (this.isNew) {
            await sendVerificationEmail(this.email, this.otp);
        }

    } catch (error) {
        console.error("Error at pre save OTP:", error);
        throw error;
    }
});

module.exports = mongoose.model("OTP", OTPSchema);
