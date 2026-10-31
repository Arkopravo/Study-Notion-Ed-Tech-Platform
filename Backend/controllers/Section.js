const Section = require("../models/Section");
const Course = require("../models/Course");
const SubSection = require("../models/SubSection");

exports.createSection = async (req, res) => {
    try {
        const { sectionName, courseId } = req.body;
        if (!sectionName || !courseId) {
            return res.status(400).json({
                success: false,
                message: "All fields required."
            })
        }

        const newSection = await Section.create({ sectionName });
        const updatedCourse = await Course.findByIdAndUpdate(
            courseId,
            {
                $push: {
                    courseContent: newSection._id,
                }
            },
            { returnDocument: 'after' }
        )
            .populate({
                path: "courseContent",
                populate: {
                    path: "subSection"
                }
            })
            .exec();

        return res.status(200).json({
            success: true,
            message: "Section created successfully",
            data: updatedCourse
        })
    } catch (error) {
        console.log("Error at create section controller");
        return res.status(500).json({
            success: false,
            message: "Failed to create section. Please try again",
            error: error.message
        })
    }
}

// exports.updateSection = async (req, res) => {
//     try {
//         const { updatedSectionName, sectionId } = req.body;
//         if (!updatedSectionName || !sectionId) {
//             return res.status(400).json({
//                 success: false,
//                 message: "All fields required."
//             })
//         }

//         const updatedSection = await Section.findByIdAndUpdate(
//             sectionId,
//             { sectionName: updatedSectionName },
//             { new: true }
//         )

//         return res.status(200).json({
//             success: true,
//             message: "Section updated successfully",
//             updatedSection
//         })
//     } catch (error) {
//         console.log("Error at update section controller");
//         return res.status(500).json({
//             success: false,
//             message: "Failed to update section. Please try again",
//             error: error.message
//         })
//     }
// }

// exports.deleteSection = async (req, res) => {
//     try {
//         const { sectionId } = req.params;

//         const course = await Course.findOne({ courseContent: sectionId });
//         if (!course) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Course not found",
//             });
//         }

//         await Section.findByIdAndDelete(sectionId);

//         await Course.findByIdAndUpdate(
//             course._id,
//             {
//                 $pull: {
//                     courseContent: sectionId
//                 }
//             },
//             { new: true }
//         );

//         return res.status(200).json({
//             success: true,
//             message: "Section deleted successfully",
//         })
//     } catch (error) {
//         console.log("Error at delete section controller");
//         return res.status(500).json({
//             success: false,
//             message: "Failed to delete section. Please try again",
//             error: error.message
//         })
//     }
// }


exports.updateSection = async (req, res) => {
    try {
        const {sectionName, sectionId, courseId} = req.body;
        if (!sectionName || !sectionId || !courseId) {
            return res.status(400).json({
                success: false,
                message: "sectionName, sectionId, courseId are required."
            })
        }

        const section = await Section.findByIdAndUpdate(
            sectionId, 
            {sectionName}, 
            {new: true}
        );
        if (!section) {
            return res.status(400).json({
                success: false,
                message: "No Section found."
            })
        };

        const course = await Course.findById(courseId).populate({
                                                                    path: "courseContent",
                                                                    populate: {
                                                                        path: "subSection"
                                                                    }
                                                                }).exec();

        res.status(200).json({
            success: true,
            message: "Section updated successfully",
            data: course
        });
    } catch (error) {
        console.log("Error at update section controller");
        return res.status(500).json({
            success: false,
            message: "Failed to update section. Please try again",
            error: error.message
        })
    }
};


exports.deleteSection = async (req, res) => {
    try {
        const { sectionId, courseId } = req.body;
        if (!sectionId || !courseId) {
            return res.status(400).json({
                success: false,
                message: "Section and course Id required",
            });
        }

        const section = await Section.findById(sectionId);
        if (!section) {
            return res.status(404).json({
                success: false,
                message: "section not found",
            });
        }

        await Course.findByIdAndUpdate(
            courseId,
            {
                $pull: {
                    courseContent: sectionId
                }
            },
            { returnDocument: 'after' }
        );

        await SubSection.deleteMany({ _id: { $in: section.subSection } });

        await Section.findByIdAndDelete(sectionId);

        const updatedCourse = await Course.findById(courseId).populate({
            path: "courseContent",
            populate: {
                path: "subSection"
            }
        }).exec();

        return res.status(200).json({
            success: true,
            message: "Section deleted successfully",
            data: updatedCourse
        })
    } catch (error) {
        console.log("Error at delete section controller");
        return res.status(500).json({
            success: false,
            message: "Failed to delete section. Please try again",
            error: error.message
        })
    }
};


exports.getAllSection = async (req, res) => {
    try {
        // const allSections = await Section.find().populate("subSection").exec();   // find -> return an array
        const allSections = await Section.find();
        if (allSections.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Sections not found",
                allSections: []
            });
        }

        return res.status(200).json({
            success: true,
            message: "All sections fetched successfully",
            allSections
        });
    } catch (error) {
        console.log("Error at get all section controller");
        return res.status(500).json({
            success: false,
            message: "Failed to get all sections. Please try again",
        });
    }
};