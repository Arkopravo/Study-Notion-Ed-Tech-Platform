const RatingAndReview = require("../models/RatingAndReview");
const Course = require("../models/Course");
const mongoose = require("mongoose");

exports.createRating = async (req, res) => {
    try {
        const { courseId, rating, review } = req.body;
        if (!courseId || !rating || !review) {
            return res.status(400).json({
                success: false,
                message: "All fields required",
            });
        }

        const user = req.user.id;

        const courseDetails = await Course.findOne({
            _id: courseId,
            studentsEnrolled: {
                $elemMatch: {
                    $eq: user
                }
            }
        });
        if (!courseDetails) {
            return res.status(400).json({
                success: false,
                message: "Course or user not found",
            });
        }

        const alreadyReviewed = await RatingAndReview.findOne({
            user: user,
            course: courseId
        });
        if (alreadyReviewed) {
            return res.status(403).json({
                success: false,
                message: "One user can only give one rating/review",
            });
        }

        const ratingReview = await RatingAndReview.create({
            rating, review,
            course: courseId,
            user: user
        })
        const updatedCourseDetails = await Course.findByIdAndUpdate(courseId,
            {
                $push: {
                    ratingAndReviews: ratingReview._id
                }
            },
            { returnDocument: 'after' }
        );
        console.log("updated Course Details -> ", updatedCourseDetails);

        return res.status(200).json({
                success: true,
                message: "Rating and Review created successfully",
                data: ratingReview
            });
    } catch (error) {
        console.log("Error at create Rating controller");
        return res.status(500).json({
            success: false,
            message: "Failed to create Rating. Please try again",
            error: error.message
        });
    }
}

exports.getAverageRating = async (req, res) => {
    try {
        const {courseId} = req.body;
        if (!courseId) {
            return res.status(400).json({
                success: false,
                message: "All fields required",
            });
        }

        const result = await RatingAndReview.aggregate([
            {
                $match: {
                    course: new mongoose.Types.ObjectId(courseId),
                }
            },
            {
                $group: {
                    _id: null,
                    averageRating: {
                        $avg: "$rating"
                    }
                }
            }
        ]);
        if (result.length > 0) {
            return res.status(200).json({
                success: true,
                message: "Average rating fetched successfully",
                averageRating: result[0].averageRating,
            });
        }

        return res.status(200).json({
            success: true,
            message: "No ratings found for this course",
            averageRating: 0,
        });
    } catch (error) {
        console.log("Error at getAverage Rating controller");
        return res.status(500).json({
            success: false,
            message: "Failed to get Average Rating. Please try again",
            error: error.message
        });
    }
}

// To do: controller to get all rating review for course using course id

exports.getAllRating = async (req, res) => {
    try {
        const getAllRating = await RatingAndReview.find().sort({rating: "desc"})
                                                        .populate({
                                                            path: "user",
                                                            select: "firstName lastName email image"
                                                        })
                                                        .populate({
                                                            path: "course",
                                                            select: "courseName"
                                                        });
        if(getAllRating.length === 0) {
            return res.status(400).json({
                success: false,
                message: "No ratings found",
                data: getAllRating
            });
        }

        return res.status(200).json({
            success: true,
            message: "All ratings fetched successfully",
            data: getAllRating
        });
    } catch (error) {
        console.log("Error at get All Rating controller");
        return res.status(500).json({
            success: false,
            message: "Failed to get all Rating. Please try again",
            error: error.message
        });
    }
}