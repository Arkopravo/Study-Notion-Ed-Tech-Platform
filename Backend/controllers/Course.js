const Course = require("../models/Course");
const Tag = require("../models/Tag");
const User = require("../models/User");
const {uploadImageToCloudinary} = require("../utils/imageUploader");


exports.createCourse = async (req, res) => {
    try {
       
        
        return res.status(200).json({
            success: true,
            message: "Course created successfully",
            allTags,
        });
    } catch (error) {
        console.log("Error at create course controller");
        return res.status(500).json({
            success: false,
            message: "Failed to create Course. Please try again",
        });
    }
};
