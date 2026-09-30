const Section = require("../models/Section");
const Course = require("../models/Course");

exports.createSection = async (req, res) => {
    try {
        const {sectionName, courseId} = req.body;
        if(!sectionName || !courseId) {
            return res.status(400).json({
                success: false,
                message: "All fields required."
            })
        }

        const newSection = await Section.create({sectionName});
        const updatedCourse = await Course.findByIdAndUpdate(
            courseId,
            {$push: {
                courseContent: newSection._id,
            }},
            {new: true}
        );


        // Todo: add code to populate section and subsection

        return res.status(200).json({
            success: true,
            message: "Section created successfully",
            updatedCourse
        })
    } catch(error) {
        console.log("Error at create section controller");
        return res.status(500).json({
            success: false,
            message: "Failed to create section. Please try again",
            error: error.message
        })
    }
}

exports.updateSection = async (req, res) => {
    try {
        const {updatedSectionName, sectionId} = req.body;
        if(!updatedSectionName || !sectionId) {
            return res.status(400).json({
                success: false,
                message: "All fields required."
            })
        }

        const updatedSection = await Section.findByIdAndUpdate(
            sectionId,
            {sectionName: updatedSectionName},
            {new: true}
        )

        return res.status(200).json({
            success: true,
            message: "Section updated successfully",
            updatedSection
        })
    } catch(error) {
        console.log("Error at update section controller");
        return res.status(500).json({
            success: false,
            message: "Failed to update section. Please try again",
            error: error.message
        })
    }
} 

exports.deleteSection = async (req, res) => {
    try {
        const { sectionId } = req.params;

        await Section.findByIdAndDelete(sectionId);
           
        return res.status(200).json({
            success: true,
            message: "Section delete successfully",
        })
    } catch(error) {
        console.log("Error at delete section controller");
        return res.status(500).json({
            success: false,
            message: "Failed to delete section. Please try again",
            error: error.message
        })
    }
} 