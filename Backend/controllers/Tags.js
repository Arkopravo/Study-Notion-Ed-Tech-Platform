const Tag = require("../models/Category");

exports.createTag = async (req, res) => {
    try {
        const { name, description } = req.body;
        if (!name || !description) {
            return res.status(400).json({
                success: false,
                message: "All fields required",
            });
        }

        const tagDetails = await Tag.create({
            name: name,
            description: description
        })
        console.log("tag Details -> ", tagDetails);

        return res.status(200).json({
            success: true,
            message: "Tag creation successfully",
            tagDetails,
        });
    } catch (error) {
        console.log("Error at create Tags controller");
        return res.status(500).json({
            success: false,
            message: "Failed to create tags. Please try again",
            error: error.message
        });
    }
};

exports.showAllTags = async (req, res) => {
    try {
        const allTags = await Tag.find(
            {}, 
            {name: true, description: true}
        );

        return res.status(200).json({
            success: true,
            message: "All tags returned successfully",
            allTags,
        });
    } catch (error) {
        console.log("Error at show All Tags controller");
        return res.status(500).json({
            success: false,
            message: "Failed to show All tags. Please try again",
            error: error.message
        });
    }
};