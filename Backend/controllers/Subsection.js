const Section = require("../models/Section");
const SubSection = require("../models/SubSection");
const { uploadImageToCloudinary } = require("../utils/imageUploader");

exports.createSubSection = async (req, res) => {
    try {
        const { sectionId, title, description } = req.body;
        // const video = req.files.videoFile;
        const video = req.files.video;
        if (!sectionId || !title || !description || !video) {
            return res.status(400).json({
                success: false,
                message: "All fields required",
            });
        }

        const uploadDetails = await uploadImageToCloudinary(
            video,
            process.env.FOLDER_NAME,
        );

        const subSectionDetails = await SubSection.create({
            title: title,
            timeDuration: `${uploadDetails.duration}`,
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
            { returnDocument: 'after' }
        );

        const finalSection = await updatedSection.populate("subSection");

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

// exports.updateSubSection = async (req, res) => {
//     try {
//         const { subSectionId, title, description, timeDuration } = req.body;
//         if (!subSectionId) {
//             return res.status(400).json({
//                 success: false,
//                 message: "All fields required",
//             });
//         }

//         const updatedData = {};
//         if (title !== undefined) {
//             updatedData.title = title;
//         }

//         if (description !== undefined) {
//             updatedData.description = description;
//         }

//         if (timeDuration !== undefined) {
//             updatedData.timeDuration = timeDuration;
//         }

//         if (req.files && req.files.videoFile) {
//             const video = req.files.videoFile;

//             const uploadVideo = await uploadImageToCloudinary(
//                 video,
//                 process.env.FOLDER_NAME,
//             );
//             updatedData.videoUrl = uploadVideo.secure_url;
//         }

//         const updatedDetails = await Subsection.findByIdAndUpdate(
//             subSectionId,
//             updatedData,
//             { new: true },
//         );

//         return res.status(200).json({
//             success: true,
//             message: "sub section updated successfully",
//             data: updatedDetails,
//         });
//     } catch (error) {
//         console.log("Error at update sub section controller");
//         return res.status(500).json({
//             success: false,
//             message: "Failed to update sub section. Please try again",
//             error: error.message,
//         });
//     }
// };

exports.updateSubSection = async (req, res) => {
    try {
        const { sectionId, subSectionId, title, description } = req.body;

        const subSection = await SubSection.findById(subSectionId);

        if (!sectionId) {
            return res.status(400).json({
                success: false,
                message: "sectionId required",
            });
        }

        if (!subSectionId) {
            return res.status(400).json({
                success: false,
                message: "subSectionId required",
            });
        }

        if (title !== undefined) {
            subSection.title = title;
        }

        if (description !== undefined) {
            subSection.description = description;
        }

        if (req.files && req.files.video !== undefined) {
            const video = req.files.video;
            const uploadDetails = await uploadImageToCloudinary(video, process.env.FOLDER_NAME);
            subSection.videoUrl = uploadDetails.secure_url;
            subSection.timeDuration = `${uploadDetails.duration}`;
        }

        await subSection.save();

        // updated Sub section
        const updatedSubSection = await Section.findById(sectionId).populate("subSection");
        console.log("Updated Subsection -> ", updatedSubSection);

        return res.status(200).json({
            success: true,
            message: "Sb section updated successfully",
            data: updatedSubSection,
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

// exports.deleteSubSection = async (req, res) => {
//     try {
//         const { subSectionId } = req.params;

//         await Subsection.findByIdAndDelete(subSectionId);

//         const section = await Section.findOne({ subSection: subSectionId });
//         if (!section) {
//             return res.status(404).json({
//                 success: false,
//                 message: "section not found",
//             });
//         }

//         await Section.findByIdAndUpdate(
//             section._id,
//             {
//                 $pull: {
//                     subSection: subSectionId,
//                 },
//             },
//             { new: true },
//         );

//         return res.status(200).json({
//             success: true,
//             message: "sub section deleted successfully",
//         });
//     } catch (error) {
//         console.log("Error at delete sub section controller");
//         return res.status(500).json({
//             success: false,
//             message: "Failed to delete sub section. Please try again",
//             error: error.message,
//         });
//     }
// };


exports.deleteSubSection = async (req, res) => {
    try {
        const { sectionId, subSectionId } = req.body;
        if (!sectionId || !subSectionId) {
            return res.status(500).json({
                success: false,
                message: "Section and Sub Section Id required",
            });
        }

        // delete from section
        await Section.findByIdAndUpdate(
            { _id: sectionId },
            {
                $pull: {
                    subSection: subSectionId
                }
            }
        );

        const subSection = await SubSection.findByIdAndDelete(subSectionId);
        if (!subSection) {
            return res.status(500).json({
                success: false,
                message: "Sub Section not found",
            });
        }

        const updatedSection = await Section.findById(sectionId).populate("subSection");
        return res.status(200).json({
            success: true,
            message: "sub section deleted successfully",
            data: updatedSection
        });
    } catch (error) {
        console.log("Error at delete sub section controller");
        return res.status(500).json({
            success: false,
            message: "Failed to delete sub section. Please try again",
            error: error.message,
        });
    }
}

exports.getAllSubSection = async (req, res) => {
    try {
        const getAllSubSectionDetails = await SubSection.find();
        if (getAllSubSectionDetails.length === 0) {
            return res.status(404).json({
                success: false,
                message: "No sub sections found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "All sub sections fetched successfully",
            getAllSubSectionDetails,
        });
    } catch (error) {
        console.log("Error at get all sub section controller");
        return res.status(500).json({
            success: false,
            message: "Failed to get all sub section. Please try again",
            error: error.message,
        });
    }
};
