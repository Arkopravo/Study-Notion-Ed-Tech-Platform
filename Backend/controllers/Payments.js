const { default: mongoose } = require("mongoose");
const {instance} = require("../config/razorpay");
const Course = requitr("../models/Course.js");
const User = require("../models/User");
const mailSender = require("../utils/mailSender");
// Todo: import mail template after creating mail/template folder

exports.capturePayment = async (req, res) => {
    try {
        // fetch course id and user id
        const {course_Id} = req.body;
        const userId = req.user.id;
        // validate
        if(!course_Id) {
            return res.status(400).json({
                success: false,
                message: "Provide valid Course id",
            })
        }

        // find course from db and validate
        let course = await Course.findById(course_Id);
        if(!course) {
            return res.status(400).json({
                success: false,
                message: "Course not found",
            })
        }

        // check if user already paid for the same course
        // because userId from payload is string and user from models is objectid
        // so convert it to objectID
        const uid = new mongoose.Types.ObjectId(userId);
        if(course.studentsEnrolled.includes(uid)) {
            return res.status(200).json({
                success: false,
                message: "Student already enrolled in this course",
            })
        }

        
    } catch(error) {
        console.log("Error at capture payment in Payment controller");
        return res.status(500).json({
            success: false,
            message: "Failed to capture payment",
            error: error.message
        })
    }
}