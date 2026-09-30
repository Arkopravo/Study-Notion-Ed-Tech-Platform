const Section = require("../models/Section");
const Subsection = require("../models/SubSection");
const { uploadImageToCloudinary } = require("../utils/imageUploader");
require("dotenv").config();

exports.createSubSection = async (req, res) => {
    try {
        const { sectionId, title, description, timeDuration } = req.body;
        const video = req.files.videoFile;
        if (!sectionId || !title || !description || !timeDuration || !video) {
            return res.status(400).json({
                success: false,
                message: "All fields required",
            });
        }

        const uploadDetails = await uploadImageToCloudinary(
            video,
            process.env.FOLDER_NAME,
        );

        const subSectionDetails = await Subsection.create({
            title: title,
            timeDuration: timeDuration,
            description: description,
            videoUrl: uploadDetails.secure_url,
        });

        const updatedSection = await Section.findByIdAndUpdate(
            sectionId,
            {
                $push: {
                    subSection: subSectionDetails._id,
                },
            },
            { new: true },
        );

        const finalSection = await updatedSection.populate("subSection").exec();

        return res.status(200).json({
            success: true,
            message: "sub section created successfully",
            data: finalSection,
        });
    } catch (error) {
        console.log("Error at create sub section controller");
        return res.status(500).json({
            success: false,
            message: "Failed to create sub section. Please try again",
            error: error.message,
        });
    }
};

exports.updateSubSection = async (req, res) => {
    try {
        const { subSectionId, title, description, timeDuration } = req.body;
        if (!subSectionId) {
            return res.status(400).json({
                success: false,
                message: "All fields required",
            });
        }

        const updatedData = {};
        if (title !== undefined) {
            updatedData.title = title;
        }

        if (description !== undefined) {
            updatedData.description = description;
        }

        if (timeDuration !== undefined) {
            updatedData.timeDuration = timeDuration;
        }

        if (req.files && req.files.videoFile) {
            const video = req.files.videoFile;

            const uploadVideo = await uploadImageToCloudinary(
                video,
                process.env.FOLDER_NAME,
            );
            updatedData.videoUrl = uploadVideo.secure_url;
        }

        const updatedDetails = await Subsection.findByIdAndUpdate(
            subSectionId,
            updatedData,
            { new: true },
        );

        return res.status(200).json({
            success: true,
            message: "sub section updated successfully",
            data: updatedDetails,
        });
    } catch (error) {
        console.log("Error at update sub section controller");
        return res.status(500).json({
            success: false,
            message: "Failed to update sub section. Please try again",
            error: error.message,
        });
    }
};

exports.deleteSubSection = async (req, res) => {
    try {
        const { subSectionId } = req.params;

        await Subsection.findByIdAndDelete(subSectionId);

        const section = await Section.findOne({ subSection: subSectionId });
        if (!section) {
            return res.status(404).json({
                success: false,
                message: "section not found",
            });
        }

        await Section.findByIdAndUpdate(
            section._id,
            {
                $pull: {
                    subSection: subSectionId
                }
            },
            { new: true }
        )

        return res.status(200).json({
            success: true,
            message: "sub section deleted successfully",
        });
    } catch (error) {
        console.log("Error at delete sub section controller");
        return res.status(500).json({
            success: false,
            message: "Failed to delete sub section. Please try again",
            error: error.message,
        });
    }
};

exports.getAllSubSection = async (req, res) => {
    try {
        const getAllSubSectionDetails = await Subsection.find();
        if (getAllSubSectionDetails.length === 0) {
            return res.status(404).json({
                success: false,
                message: "No sub sections found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "All sub sections fetched successfully",
            getAllSubSectionDetails
        })
    } catch (error) {
        console.log("Error at get all sub section controller");
        return res.status(500).json({
            success: false,
            message: "Failed to get all sub section. Please try again",
            error: error.message,
        });
    }
}