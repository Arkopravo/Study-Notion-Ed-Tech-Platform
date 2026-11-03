const instance = require("../config/razorpay");
const Course = require("../models/Course");
const crypto = require("crypto");
const User = require("../models/User");
const mailSender = require("../utils/mailSender");
const mongoose = require("mongoose");
const {
    courseEnrollmentEmail,
} = require("../mail/templates/courseEnrollmentEmail");
const { paymentSuccessEmail } = require("../mail/templates/paymentSuccessEmail");
const CourseProgress = require("../models/CourseProgress");

// Capture the payment and initiate the Razorpay order
exports.capturePayment = async (req, res) => {
    const { courses } = req.body;
    const userId = req.user.id;
    if (courses.length === 0) {
        return res.json({ 
            success: false, 
            message: "Please Provide Course ID" 
        })
    };

    let total_amount = 0;

    for (const course_id of courses) {
        let course;
        try {
            // Find the course by its ID
            course = await Course.findById(course_id)

            // If the course is not found, return an error
            if (!course) {
                return res.status(200).json({ 
                    success: false, 
                    message: "Could not find the Course" 
                })
            };

            // Check if the user is already enrolled in the course
            const uid = new mongoose.Types.ObjectId(userId);
            if (course.studentsEnrolled.includes(uid)) {
                return res.status(200).json({ 
                    success: false, 
                    message: "Student is already Enrolled" 
                })
            };

            // Add the price of the course to the total amount
            total_amount += course.price
        } catch (error) {
            console.log(error);
            return res.status(500).json({ 
                success: false, 
                message: error.message 
            });
        }
    }

    const options = {
        amount: total_amount * 100,
        currency: "INR",
        receipt: Math.random(Date.now()).toString(),
    }

    try {
        // Initiate the payment using Razorpay
        const paymentResponse = await instance.orders.create(options);
        console.log(paymentResponse);
        res.json({
            success: true,
            data: paymentResponse,
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ 
            success: false, 
            message: "Could not initiate order." 
        });
    }
}

// verify the payment
exports.verifyPayment = async (req, res) => {
    const razorpay_order_id = req.body?.razorpay_order_id
    const razorpay_payment_id = req.body?.razorpay_payment_id
    const razorpay_signature = req.body?.razorpay_signature
    const courses = req.body?.courses

    const userId = req.user.id

    if (
        !razorpay_order_id ||
        !razorpay_payment_id ||
        !razorpay_signature ||
        !courses ||
        !userId
    ) {
        return res.status(200).json({ success: false, message: "Payment Failed" })
    }

    let body = razorpay_order_id + "|" + razorpay_payment_id

    const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_SECRET)
        .update(body.toString())
        .digest("hex")

    if (expectedSignature === razorpay_signature) {
        await enrollStudents(courses, userId, res)
        return res.status(200).json({ success: true, message: "Payment Verified" })
    }

    return res.status(200).json({ success: false, message: "Payment Failed" })
}

// Send Payment Success Email
exports.sendPaymentSuccessEmail = async (req, res) => {
    const { orderId, paymentId, amount } = req.body

    const userId = req.user.id

    if (!orderId || !paymentId || !amount || !userId) {
        return res
            .status(400)
            .json({ success: false, message: "Please provide all the details" })
    }

    try {
        const enrolledStudent = await User.findById(userId);

        await mailSender(
            enrolledStudent.email,
            `Payment Received`,
            paymentSuccessEmail(
                `${enrolledStudent.firstName} ${enrolledStudent.lastName}`,
                amount / 100,
                orderId,
                paymentId
            )
        )
    } catch (error) {
        console.log("error in sending mail", error)
        return res
            .status(400)
            .json({ success: false, message: "Could not send email" })
    }
}

// enroll the student in the courses
const enrollStudents = async (courses, userId, res) => {
    if (!courses || !userId) {
        return res
            .status(400)
            .json({ success: false, message: "Please Provide Course ID and User ID" })
    }

    for (const courseId of courses) {
        try {
            // Find the course and enroll the student in it
            const enrolledCourse = await Course.findOneAndUpdate(
                { _id: courseId },
                { $push: { studentsEnrolled: userId } },
                { returnDocument: 'after' }
            )

            if (!enrolledCourse) {
                return res
                    .status(500)
                    .json({ success: false, error: "Course not found" })
            }
            console.log("Updated course: ", enrolledCourse)

            const courseProgress = await CourseProgress.create({
                courseID: courseId,
                userId: userId,
                completedVideos: [],
            })
            // Find the student and add the course to their list of enrolled courses
            const enrolledStudent = await User.findByIdAndUpdate(
                userId,
                {
                    $push: {
                        courses: courseId,
                        courseProgress: courseProgress._id,
                    },
                },
                { returnDocument: 'after' }
            )

            console.log("Enrolled student: ", enrolledStudent)
            // Send an email notification to the enrolled student
            const emailResponse = await mailSender(
                enrolledStudent.email,
                `Successfully Enrolled into ${enrolledCourse.courseName}`,
                courseEnrollmentEmail(
                    enrolledCourse.courseName,
                    `${enrolledStudent.firstName} ${enrolledStudent.lastName}`
                )
            )

            console.log("Email sent successfully: ", emailResponse.response)
        } catch (error) {
            console.log(error)
            return res.status(400).json({ success: false, error: error.message })
        }
    }
}















// const instance = require("../config/razorpay.js");
// const Course = require("../models/Course.js");
// const User = require("../models/User");
// const mailSender = require("../utils/mailSender");
// const { paymentSuccessEmail } = require("../mail/templates/paymentSuccessEmail");
// const mongoose = require("mongoose");
// const crypto = require("crypto");

// // Todo: import mail template after creating mail/template folder

// // To do: check if this function can also be named as createOrder / createPaymentOrder
// exports.capturePayment = async (req, res) => {
//     try {
//         // fetch course id and user id
//         const { course_Id } = req.body;
//         const userId = req.user.id;
//         // validate
//         if (!course_Id) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Provide valid Course id",
//             })
//         }

//         // find course from db and validate
//         let course = await Course.findById(course_Id);
//         if (!course) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Course not found",
//             })
//         }

//         // check if user already paid for the same course
//         // because userId from payload is string and user from models is objectid
//         // so convert it to objectID
//         const uid = new mongoose.Types.ObjectId(userId);
//         if (course.studentsEnrolled.includes(uid)) {
//             return res.status(200).json({
//                 success: false,
//                 message: "Student already enrolled in this course",
//             })
//         }

//         // order create
//         let amount = course.price;
//         let currency = "INR";

//         let options = {
//             amount: amount * 100,
//             currency,
//             receipt: Math.random(Date.now()).toString(),
//             notes: {
//                 courseId: course_Id,
//                 userId
//             }
//         };
//         const paymentResponse = await instance.orders.create(options);
//         console.log("Payment response -> ", paymentResponse);

//         // returns response
//         return res.status(200).json({
//             success: true,
//             message: "Captured payment Successfully",
//             courseName: course.courseName,
//             courseDescription: course.courseDescription,
//             thumbnail: course.thumbnail,
//             orderId: paymentResponse.id,
//             currency: paymentResponse.currency,
//             amount: paymentResponse.amount
//         })
//     } catch (error) {
//         console.log("Error at capture payment in Payment controller");
//         return res.status(500).json({
//             success: false,
//             message: "Failed to capture payment",
//             error: error.message
//         })
//     }
// }

// exports.verifyPayment = async (req, res) => {
//     try {
//         const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
//         const signature = req.headers["x-razorpay-signature"];

//         const shasum = crypto.createHmac("sha256", webhookSecret);
//         shasum.update(JSON.stringify(req.body));
//         const digest = shasum.digest("hex");

//         if (signature !== digest) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Invalid signature"
//             });
//         }

//         console.log("Payment is authorized");
//         const {courseId, userId} = req.body.payload.payment.entity.notes;
//         const enrolledCourse = await Course.findByIdAndUpdate(
//                                                                 courseId,
//                                                                 {
//                                                                     $push: {
//                                                                         studentsEnrolled: userId,
//                                                                     },
//                                                                 },
//                                                                 {new: true},
//                                                             );
//         if(!enrolledCourse) {
//             return res.status(500).json({
//                 success: false,
//                 message: "Course not found",
//             })
//         }
//         console.log("Enrolled Course -> ", enrolledCourse);

//         const enrolledStudent = await User.findByIdAndUpdate(
//                                                                 userId,
//                                                                 {
//                                                                     $push: {
//                                                                         courses: courseId
//                                                                     }
//                                                                 },
//                                                                 {new: true}
//                                                             );
//         if(!enrolledStudent) {
//             return res.status(500).json({
//                 success: false,
//                 message: "Student not found",
//             })
//         }
//         console.log("enrolled Student -> ", enrolledStudent);

//         const emailResponse = await mailSender (
//                                                     enrolledStudent.email,
//                                                     "Congratulations, you are onboarded",
//                                                     `Congratulations, you are onboarded to ${enrolledCourse.courseName} course`
//                                                 );
//         console.log("Email response -> ", emailResponse);

//         return res.status(200).json({
//             success: true,
//             message: "Signature verified successfully and course added"
//         });

//     } catch (error) {
//         console.log("Error at verify Signature in Payment controller");
//         return res.status(500).json({
//             success: false,
//             message: "Failed to verify Signature",
//             error: error.message
//         })
//     }
// }

// // Send Payment Success Email
// exports.sendPaymentSuccessEmail = async (req, res) => {
//   const { orderId, paymentId, amount } = req.body

//   const userId = req.user.id

//   if (!orderId || !paymentId || !amount || !userId) {
//     return res
//       .status(400)
//       .json({ success: false, message: "Please provide all the details" })
//   }

//   try {
//     const enrolledStudent = await User.findById(userId)

//     await mailSender(
//       enrolledStudent.email,
//       `Payment Received`,
//       paymentSuccessEmail(
//         `${enrolledStudent.firstName} ${enrolledStudent.lastName}`,
//         amount / 100,
//         orderId,
//         paymentId
//       )
//     )
//   } catch (error) {
//     console.log("error in sending mail", error)
//     return res
//       .status(400)
//       .json({ success: false, message: "Could not send email" })
//   }
// }

// // enroll the student in the courses
// exports.enrollStudents = async (courses, userId, res) => {
//   if (!courses || !userId) {
//     return res
//       .status(400)
//       .json({ success: false, message: "Please Provide Course ID and User ID" })
//   }

//   for (const courseId of courses) {
//     try {
//       // Find the course and enroll the student in it
//       const enrolledCourse = await Course.findOneAndUpdate(
//         { _id: courseId },
//         { $push: { studentsEnrolled: userId } },
//         { new: true }
//       )

//       if (!enrolledCourse) {
//         return res
//           .status(500)
//           .json({ success: false, error: "Course not found" })
//       }
//       console.log("Updated course: ", enrolledCourse)

//       const courseProgress = await CourseProgress.create({
//         courseID: courseId,
//         userId: userId,
//         completedVideos: [],
//       })
//       // Find the student and add the course to their list of enrolled courses
//       const enrolledStudent = await User.findByIdAndUpdate(
//         userId,
//         {
//           $push: {
//             courses: courseId,
//             courseProgress: courseProgress._id,
//           },
//         },
//         { new: true }
//       )

//       console.log("Enrolled student: ", enrolledStudent)
//       // Send an email notification to the enrolled student
//       const emailResponse = await mailSender(
//         enrolledStudent.email,
//         `Successfully Enrolled into ${enrolledCourse.courseName}`,
//         courseEnrollmentEmail(
//           enrolledCourse.courseName,
//           `${enrolledStudent.firstName} ${enrolledStudent.lastName}`
//         )
//       )

//       console.log("Email sent successfully: ", emailResponse.response)
//     } catch (error) {
//       console.log(error)
//       return res.status(400).json({ success: false, error: error.message })
//     }
//   }
// }