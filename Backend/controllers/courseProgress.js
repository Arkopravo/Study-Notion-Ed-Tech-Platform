const mongoose = require("mongoose");
const SubSection = require("../models/SubSection");
const CourseProgress = require("../models/CourseProgress");
const Course = require("../models/Course");
const User = require("../models/User");

exports.updateCourseProgress = async (req, res) => {
  const { courseId, subsectionId } = req.body;
  const userId = req.user.id;

  try {
    if (
      !mongoose.isValidObjectId(courseId) ||
      !mongoose.isValidObjectId(subsectionId)
    ) {
      return res.status(400).json({ success: false, message: "Invalid course or subsection ID" });
    }

    const user = await User.findById(userId).select("courses courseProgress");
    if (!user || !user.courses.some((enrolledCourseId) => enrolledCourseId.equals(courseId))) {
      return res.status(403).json({ success: false, message: "You are not enrolled in this course" });
    }

    const [subsection, course] = await Promise.all([
      SubSection.findById(subsectionId),
      Course.findOne({ _id: courseId, studentsEnrolled: userId }).populate({
        path: "courseContent",
        select: "subSection",
      }),
    ]);

    if (!subsection) {
      return res.status(404).json({ success: false, message: "Invalid subsection" });
    }
    if (!course) {
      return res.status(403).json({ success: false, message: "You are not enrolled in this course" });
    }

    const subsectionBelongsToCourse = course.courseContent.some((section) =>
      section.subSection.some((courseSubsectionId) => courseSubsectionId.equals(subsection._id))
    );
    if (!subsectionBelongsToCourse) {
      return res.status(404).json({ success: false, message: "Subsection does not belong to this course" });
    }

    let courseProgress = await CourseProgress.findOne({
      courseID: courseId,
      userId: userId,
    });

    if (!courseProgress) {
      const linkedProgressIds = user.courseProgress || [];
      if (linkedProgressIds.length) {
        courseProgress = await CourseProgress.findOne({
          _id: { $in: linkedProgressIds },
          courseID: courseId,
          userId: { $exists: false },
        });
      }

      if (courseProgress) {
        courseProgress.userId = userId;
      } else {
        courseProgress = await CourseProgress.create({
          courseID: courseId,
          userId,
          completedVideos: [],
        });
        await User.updateOne(
          { _id: userId },
          { $addToSet: { courseProgress: courseProgress._id } }
        );
      }
    }

    if (courseProgress.completedVideos.some((completedSubsectionId) =>
      completedSubsectionId.equals(subsection._id)
    )) {
      return res.status(400).json({ success: false, message: "Subsection already completed" });
    }

    courseProgress.completedVideos.push(subsection._id);
    await courseProgress.save();

    return res.status(200).json({ success: true, message: "Course progress updated" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};