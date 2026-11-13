const Profile = require("../models/Profile");
const User = require("../models/User");
const Course = require("../models/Course");
const { uploadImageToCloudinary } = require("../utils/imageUploader");
const { convertSecondsToDuration } = require("../utils/secToDuration");
require("dotenv").config();
const CourseProgress = require("../models/CourseProgress");

exports.updateProfile = async (req, res) => {
  try {
    const { dateOfBirth = "", gender, about = "", contactNumber } = req.body;
    const id = req.user.id;
    if (!contactNumber || !gender || !id) {
      return res.status(400).json({
        success: false,
        message: "All fields erequired",
      });
    }

    const userDetails = await User.findById(id);
    if (!userDetails) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    const profileId = await Profile.findById(userDetails.additionalDetails);
    if (!profileId) {
      return res.status(404).json({
        success: false,
        message: "Profile not found",
      });
    }

    const profileDetails = await Profile.findById(profileId);
    profileDetails.dateOfBirth = dateOfBirth;
    profileDetails.about = about;
    profileDetails.gender = gender;
    profileDetails.contactNumber = contactNumber;
    await profileDetails.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      profileDetails,
    });
  } catch (error) {
    console.log("Error at update profile controller");
    return res.status(500).json({
      success: false,
      message: "Failed to update profile. Please try again",
      error: error.message,
    });
  }
};

exports.deleteAccount = async (req, res) => {
  try {
    const id = req.user.id;

    const userDetails = await User.findById(id);
    if (!userDetails) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    await Profile.findByIdAndDelete({ _id: userDetails.additionalDetails });

    await User.findByIdAndDelete({ _id: id });

    // To do: unenroll user from enrolled courses
    // To do: schedule delete task
    // To do: cronjob - schedule task

    return res.status(200).json({
      success: true,
      message: "Account deleted successfully.",
    });
  } catch (error) {
    console.log("Error at delete Account controller");
    return res.status(500).json({
      success: false,
      message: "Failed to delete Account. Please try again",
      error: error.message,
    });
  }
};

exports.getUserDetails = async (req, res) => {
  try {
    const id = req.user.id;
    const userDetails = await User.findById(id).populate("additionalDetails").exec();
    return res.status(200).json({
      success: true,
      message: "User data fetched successfully",
      data: userDetails,
    })
  } catch (error) {
    console.log("Error at get All User Details controller");
    return res.status(500).json({
      success: false,
      message: "Failed to get all user details. Please try again",
      error: error.message,
    });
  }
}

exports.updateDisplayPicture = async (req, res) => {
  try {
    const displayPicture = req.files?.displayPicture
    const userId = req.user.id

    console.log("process.env.FOLDER_NAME =", process.env.FOLDER_NAME);
    const image = await uploadImageToCloudinary(displayPicture, process.env.FOLDER_NAME);
    console.log("Image -> ", image);

    const updatedProfile = await User.findByIdAndUpdate(
      { _id: userId },
      { image: image.secure_url },
      { returnDocument: 'after' }
    )
    return res.status(200).json({
      success: true,
      message: `Image Updated successfully`,
      data: updatedProfile,
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

exports.getEnrolledCourses = async (req, res) => {
  try {
    const userId = req.user.id;

    let userDetails = await User.findOne({
                                          _id: userId,
                                        }).populate({
                                            path: "courses",
                                            populate: {
                                              path: "courseContent",
                                              populate: {
                                                path: "subSection",
                                              },
                                            },
                                          }).exec();
    if (!userDetails) {
      return res.status(400).json({
        success: false,
        message: `Could not find user with id: ${userDetails}`,
      })
    }
    userDetails = userDetails.toObject();

    console.log("userDetails -> ", userDetails);

    let SubsectionLength = 0;
    for (let i = 0; i < userDetails.courses.length; i++) {

      let totalDurationInSeconds = 0;
      SubsectionLength = 0;
      
      for (let j = 0; j < userDetails.courses[i].courseContent.length; j++) {
        totalDurationInSeconds += userDetails.courses[i].courseContent[j].subSection.reduce((acc, curr) => acc + parseInt(curr.timeDuration), 0);
        userDetails.courses[i].totalDuration = convertSecondsToDuration(totalDurationInSeconds);
        SubsectionLength += userDetails.courses[i].courseContent[j].subSection.length;
      };

      let courseProgressCount = await CourseProgress.findOne({
        courseID: userDetails.courses[i]._id,
        userId: userId,
      });

      courseProgressCount = courseProgressCount?.completedVideos.length;
      if (SubsectionLength === 0) {
        userDetails.courses[i].progressPercentage = 100;
      } else {
        // To make it up to 2 decimal point
        const multiplier = Math.pow(10, 2)
        userDetails.courses[i].progressPercentage =
          Math.round(
            (courseProgressCount / SubsectionLength) * 100 * multiplier
          ) / multiplier
      }
    }

    return res.status(200).json({
      success: true,
      data: userDetails.courses,
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// exports.instructorDashboard = async (req, res) => {
//   try {
//     const courseDetails = await Course.find({ instructor: req.user.id })

//     const courseData = courseDetails.map((course) => {
//       const totalStudentsEnrolled = course.studentsEnrolled.length
//       const totalAmountGenerated = totalStudentsEnrolled * course.price

//       // Create a new object with the additional fields
//       const courseDataWithStats = {
//         _id: course._id,
//         courseName: course.courseName,
//         courseDescription: course.courseDescription,
//         // Include other course properties as needed
//         totalStudentsEnrolled,
//         totalAmountGenerated,
//       }

//       return courseDataWithStats
//     })

//     res.status(200).json({ courses: courseData })
//   } catch (error) {
//     console.error(error)
//     res.status(500).json({ message: "Server Error" })
//   }
// }


exports.instructorDashboard = async (req, res) => {
  try {
    const courseDetails = await Course.find({
      instructor: req.user.id,
    });

    const courseData = courseDetails.map((course) => {
      const totalStudentsEnrolled = course.studentsEnrolled.length;
      const totalAmountGenerated =
        totalStudentsEnrolled * course.price;

      return {
        _id: course._id,
        courseName: course.courseName,
        courseDescription: course.courseDescription,
        totalStudentsEnrolled,
        totalAmountGenerated,
      };
    });

    return res.status(200).json({
      success: true,
      data: courseData,
      message: "Instructor Dashboard Data fetched successfully",
    });

  } catch (error) {
    console.error("INSTRUCTOR DASHBOARD ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Could not fetch instructor dashboard data",
    });
  }
};
