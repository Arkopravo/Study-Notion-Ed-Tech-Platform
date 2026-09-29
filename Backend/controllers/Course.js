const Course = require("../models/Course");
const Tag = require("../models/Tag");
const User = require("../models/User");
const { uploadImageToCloudinary } = require("../utils/imageUploader");
require("dotenv").config();


exports.createCourse = async (req, res) => {
    try {
        //  fetch details
        const {courseName, courseDescription, whatYouWillLearn, price, tag} = req.body;
        const thumbnail = req.files.thumbnail;
        if (!courseName || !courseDescription || !whatYouWillLearn || !price || !tag || !thumbnail) {
            return res.status(400).json({
                success: false,
                message: "All fields required",
            });
        }

        // find user and validate
        const userId = req.user.id;
        const instructorDetails = await User.findById(userId);
        if (!instructorDetails) {
            return res.status(400).json({
                success: false,
                message: "Instructor not found",
            });
        }
        console.log("Instructor Details -> ", instructorDetails);

        // find tag and validate
        const tagDetails = await Tag.findById(tag);
        if(!tagDetails) {
            return res.status(400).json({
                success: false,
                message: "Tag not found",
            });
        }
        console.log("Tag Details -> ", tagDetails);

        // upload image to cloudinary
        const thumbnailImage = await uploadImageToCloudinary(thumbnail, process.env.FOLDER_NAME);

        // creatte entry for new course
        const newCourse = await Course.create({
            courseName,
            courseDescription,
            instructor: instructorDetails._id,
            whatYouWillLearn: whatYouWillLearn,
            price,
            tag: tagDetails._id,
            thumbnail: thumbnailImage.secure_url
        })

        // add the new user to schema of the instructor
        await User.findByIdAndUpdate(
            {_id: instructorDetails},
            {$push: {courses: newCourse._id}},
            {new: true}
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
                studentsEnrolled: true,
            },
        )
        .populate("instructor").exec();

        return res.status(200).json({
            success: true,
            message: "All  courses fetched",
            data: allCourse,
        });
    } catch (error) {
        console.log("Error at get All Courses controller");
        return res.status(500).json({
            success: false,
            message: "Failed to get All Course. Please try again",
        });
    }
};
