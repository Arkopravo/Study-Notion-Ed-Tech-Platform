const RatingAndReview = require("../models/RatingAndReview");
const Course = require("../models/Course");
const mongoose = require("mongoose");
const { getCache, setCache, deleteCache } = require("../utils/cache");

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

        await deleteCache(`averageRating:${courseId}`);
        await deleteCache("ratings:all");
        await deleteCache("courses:all");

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
        const { courseId } = req.body;
        if (!courseId) {
            return res.status(400).json({
                success: false,
                message: "All fields required",
            });
        }

        const cacheKey = `averageRating:${courseId}`;
        const cachedRating = await getCache(cacheKey);
        if (cachedRating !== null) {
            console.log("Average Rating Cache HIT");

            return res.status(200).json({
                success: true,
                message: "Average rating fetched successfully",
                averageRating: JSON.parse(cachedRating),
                source: "redis cache",
            });
        }
        console.log("Average Rating Cache MISS");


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

        const averageRating = result.length > 0
            ? result[0].averageRating
            : 0;


        await setCache(
            cacheKey,
            JSON.stringify(averageRating),
            300
        );

        return res.status(200).json({
            success: true,
            message: result.length > 0
                ? "Average rating fetched successfully"
                : "No ratings found for this course",
            averageRating,
            source: "database",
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

// exports.getAllRating = async (req, res) => {
//     try {

//         const cacheKey = "ratings:all";
//         const cachedRatings = await getCache(cacheKey);

//         if (cachedRatings !== null) {
//             console.log("All Ratings Cache HIT");

//             // return res.status(200).json({
//             //     success: true,
//             //     message: "All ratings fetched successfully",
//             //     data: JSON.parse(cachedRatings),
//             //     source: "redis cache",
//             // });


//             const parsedRatings = JSON.parse(cachedRatings);

//             return res.status(200).json({
//                 success: true,
//                 message: "All ratings fetched successfully",
//                 data: parsedRatings,
//                 source: "redis cache",
//             });
//         }

//         console.log("All Ratings Cache MISS");


//         const getAllRating = await RatingAndReview.find().sort({ rating: "desc" })
//             .populate({
//                 path: "user",
//                 select: "firstName lastName email image"
//             })
//             .populate({
//                 path: "course",
//                 select: "courseName"
//             });
//         if (getAllRating.length === 0) {
//             return res.status(200).json({
//                 success: false,
//                 message: "No ratings found",
//                 data: getAllRating
//             });
//         }

//         await setCache(cacheKey, JSON.stringify(getAllRating), 300)

//         return res.status(200).json({
//             success: true,
//             message: getAllRating.length === 0
//                 ? "No ratings found"
//                 : "All ratings fetched successfully",
//             data: getAllRating,
//             source: "database"
//         });
//     } catch (error) {
//         console.log("Error at get All Rating controller");
//         return res.status(500).json({
//             success: false,
//             message: "Failed to get all Rating. Please try again",
//             error: error.message
//         });
//     }
// }


exports.getAllRating = async (req, res) => {
    const cacheKey = "ratings:all";

    try {
        const cachedRatings = await getCache(cacheKey);

        if (cachedRatings !== null && cachedRatings !== undefined) {
            try {
                const ratings =
                    typeof cachedRatings === "string"
                        ? JSON.parse(cachedRatings)
                        : cachedRatings;

                if (Array.isArray(ratings)) {
                    return res.status(200).json({
                        success: true,
                        message:
                            ratings.length > 0
                                ? "All ratings fetched successfully"
                                : "No ratings found",
                        data: ratings,
                        source: "redis cache",
                    });
                }

                console.warn("Invalid Redis cache format for ratings.");
            } catch (cacheError) {
                console.error("Could not parse cached ratings:", cacheError);
            }

            // Remove invalid cache data and fall back to the database.
            await deleteCache(cacheKey);
        }

        const ratings = await RatingAndReview.find()
            .sort({ rating: "desc" })
            .populate({
                path: "user",
                select: "firstName lastName email image",
            })
            .populate({
                path: "course",
                select: "courseName",
            });

        await setCache(cacheKey, JSON.stringify(ratings), 300);

        return res.status(200).json({
            success: true,
            message:
                ratings.length > 0
                    ? "All ratings fetched successfully"
                    : "No ratings found",
            data: ratings,
            source: "database",
        });
    } catch (error) {
        console.error("Error at get All Rating controller:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to get all ratings. Please try again",
        });
    }
};