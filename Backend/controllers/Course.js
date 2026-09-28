const Course = require("../models/Course");
const Tag = require("../models/Tag");
const User = require("../models/User");

exports.createCourse = async (req, res) => {
    try {
       

        return res.status(200).json({
            success: false,
            message: "All tags returned successfully",
            allTags,
        });
    } catch (error) {
        console.log("Error at create Course controller");
        return res.status(500).json({
            success: false,
            message: "Failed to create Course. Please try again",
        });
    }
};
