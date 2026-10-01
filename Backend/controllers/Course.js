const Course = require("../models/Course");
const Category = require("../models/Category");
const User = require("../models/User");
const { uploadImageToCloudinary } = require("../utils/imageUploader");
require("dotenv").config();


exports.createCourse = async (req, res) => {
    try {
        //  fetch details
        let { courseName, courseDescription, whatYouWillLearn, price, tag, category, status, instructions } = req.body;
        const thumbnail = req.files.thumbnailImage;
        if (!courseName || !courseDescription || !whatYouWillLearn || !price || !tag || !thumbnail || !category) {
            return res.status(400).json({
                success: false,
                message: "All fields required",
            });
        }

        // find user and validate
        const userId = req.user.id;
        const instructorDetails = await User.findById(userId, { accountType: "Instructor" });
        if (!instructorDetails) {
            return res.status(400).json({
                success: false,
                message: "Instructor not found",
            });
        }
        console.log("Instructor Details -> ", instructorDetails);

        if (!status || status === undefined) {
            status = "Draft";
        }

        // find tag and validate
        const categoryDetails = await Category.findById(category);
        if (!categoryDetails) {
            return res.status(400).json({
                success: false,
                message: "category not found",
            });
        }
        console.log("category Details -> ", categoryDetails);

        // upload image to cloudinary
        const thumbnailImage = await uploadImageToCloudinary(thumbnail, process.env.FOLDER_NAME);

        // creatte entry for new course
        const newCourse = await Course.create({
            courseName,
            courseDescription,
            instructor: instructorDetails._id,
            whatYouWillLearn: whatYouWillLearn,
            price,
            tag: tag,
            category: categoryDetails._id,
            status: status,
            instructions: instructions,
            thumbnail: thumbnailImage.secure_url
        });

        // add the new user to schema of the instructor
        await User.findByIdAndUpdate(
            { _id: instructorDetails._id },
            { $push: { courses: newCourse._id } },
            { new: true }
        );
        // Add the new course to the Categories
        await Category.findByIdAndUpdate(
            { _id: category },
            {
                $push: {
                    course: newCourse._id,
                },
            },
            { new: true }
        );

        return res.status(200).json({
            success: true,
            message: "Course created successfully",
            data: newCourse,
        });
    } catch (error) {
        console.log("Error at create course controller");
        return res.status(500).json({
            success: false,
            message: "Failed to create Course. Please try again",
            error: error.message
        });
    }
};

exports.getAllCourses = async (req, res) => {
    try {
        const allCourse = await Course.find(
            {},
            {
                courseName: true,
                price: true,
                thumbnail: true,
                instructor: true,
                ratingAndReviews: true,
                studentsEnroled: true,
            }
        ).populate("instructor").exec();

        return res.status(200).json({
            success: true,
            message: "All  courses fetched successfully",
            data: allCourse,
        });
    } catch (error) {
        console.log("Error at get All Courses controller");
        return res.status(500).json({
            success: false,
            message: "Failed to get All Course. Please try again",
            error: error.message
        });
    }
};

exports.getCourseDetails = async (req, res) => {
    try {
        const {courseId} = req.body;
        if(!courseId) {
            return res.status(400).json({
                success: false,
                message: "Course id required",
            });
        }

        const courseDetails = await Course.findById(courseId)
                                                            .populate({
                                                                path: "instructor",
                                                                populate: {
                                                                    path: "additionalDetails"
                                                                }
                                                            })
                                                            .populate({
                                                                path: "courseContent",
                                                                populate: {
                                                                    path: "subSection"
                                                                }
                                                            })
                                                            .populate("ratingAndReviews")
                                                            .populate("category")
                                                            .populate("studentsEnrolled")
                                                            .exec();

        if(!courseDetails) {
           return res.status(400).json({
                success: false,
                message: "Courses details not found",
                data: courseDetails,
            }); 
        }                                                    
                
        return res.status(200).json({
            success: true,
            message: "Courses details fetched successfully",
            data: courseDetails,
        });
    } catch (error) {
        console.log("Error at get Course details controller");
        return res.status(500).json({
            success: false,
            message: "Failed to get Course details. Please try again",
            error: error.message
        });
    }
}