// const Category = require("../models/Category");
// const { setCache, getCache, deleteCache } = require("../utils/cache");

// exports.createCategory = async (req, res) => {
//     try {
//         const { name, description } = req.body;
//         if (!name) {
//             return res.status(400).json({
//                 success: false,
//                 message: "All fields required",
//             });
//         }

//         const CategoryDetails = await Category.create({
//             name: name,
//             description: description,
//         });
//         console.log("Category Details -> ", CategoryDetails);

//         // Invalidate Redis cache
//         await deleteCache(cacheKey);

//         return res.status(200).json({
//             success: true,
//             message: "Category created successfully",
//             CategoryDetails,
//         });
//     } catch (error) {
//         console.log("Error at create Category controller");
//         return res.status(500).json({
//             success: false,
//             message: "Failed to create Category. Please try again",
//             error: error.message,
//         });
//     }
// };

// exports.showAllCategories = async (req, res) => {
//     try {
//         // const allCategories = await Category.find(
//         //     {},
//         //     { name: true, description: true }
//         // );

//         // redis cache
//         const cacheKey = "categories:all";
//         // Check Redis cache
//         const cachedCategories = await getCache(cacheKey);
//         // If cache exists, return cached data
//         if (cachedCategories !== null) {
//             console.log("Category Cache HIT");

//             return res.status(200).json({
//                 success: true,
//                 message: "All Categories fetched successfully",
//                 data: JSON.parse(cachedCategories), // Redis stores the cached data as a string. However, Category.find() returns MongoDB documents.
//                 source: "redis cache",
//             });
//         }
//         console.log("Category Cache MISS");


//         const allCategories = await Category.find();


//         // Store the result in Redis
//         await setCache(
//             cacheKey,
//             JSON.stringify(allCategories),  // Redis stores the cached data as a string. However, Category.find() returns MongoDB documents.
//             300
//         );



//         return res.status(200).json({
//             success: true,
//             message: "All Category fetched successfully",
//             data: allCategories,
//         });
//     } catch (error) {
//         console.log("Error at show All Categories controller");
//         return res.status(500).json({
//             success: false,
//             message: "Failed to show All Categories. Please try again",
//             error: error.message,
//         });
//     }
// };

// exports.categoryPageDetails = async (req, res) => {
//     try {
//         const { categoryId } = req.body;

//         // Get courses for the specified category
//         const selectedCategory = await Category.findById(categoryId)
//             .populate({
//                 path: "course",
//                 populate: [{ path: "ratingAndReviews" }, { path: "instructor" }],
//                 // match: {status: "Published"}
//             })
//             .exec();
//         console.log("Selected Category -> ", selectedCategory);
//         if (!selectedCategory) {
//             console.log("Category not found.");
//             return res.status(404).json({
//                 success: false,
//                 message: "Selected Category not found",
//             });
//         }
//         // Handle the case when there are no courses
//         if (selectedCategory.course.length === 0) {
//             console.log("No courses found for the selected category.");
//             return res.status(404).json({
//                 success: false,
//                 message: "No courses found for the selected category.",
//             });
//         }

//         const selectedCourses = selectedCategory.course;

//         // Get courses for other categories
//         const categoriesExceptSelected = await Category.find({
//             _id: { $ne: categoryId },
//         }).populate({
//             path: "course",
//             populate: [{ path: "ratingAndReviews" }, { path: "instructor" }],
//             // match: {status: "Published"}
//         }).exec();
//         let differentCourses = [];
//         for (const category of categoriesExceptSelected) {
//             differentCourses.push(...category.course);
//         }

//         // Get top-selling courses across all categories
//         const allCategories = await Category.find().populate({
//             path: "course",
//             populate: [{ path: "ratingAndReviews" }, { path: "instructor" }],
//             // match: {status: "Published"}
//         }).exec();
//         const allCourses = allCategories.flatMap((category) => category.course);
//         const mostSellingCourses = allCourses
//             .sort((a, b) => b.sold - a.sold)
//             .slice(0, 10);

//         res.status(200).json({
//             success: true,
//             selectedCategoryName: selectedCategory.name,
//             selectedCourses: selectedCourses,
//             differentCourses: differentCourses,
//             mostSellingCourses: mostSellingCourses,
//         });
//     } catch (error) {
//         console.log("Error at category Page Details controller");
//         return res.status(500).json({
//             success: false,
//             message: "Failed to show category Page Details. Please try again",
//             error: error.message,
//         });
//     }
// };











const Category = require("../models/Category");
const { setCache, getCache, deleteCache } = require("../utils/cache");

const CATEGORIES_CACHE_KEY = "categories:all";

exports.createCategory = async (req, res) => {
    try {
        const { name, description } = req.body;

        if (!name) {
            return res.status(400).json({
                success: false,
                message: "All fields required",
            });
        }

        const categoryDetails = await Category.create({
            name,
            description,
        });

        await deleteCache(CATEGORIES_CACHE_KEY);

        return res.status(200).json({
            success: true,
            message: "Category created successfully",
            categoryDetails,
        });
    } catch (error) {
        console.error("Error at create Category controller:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create Category. Please try again",
        });
    }
};

exports.showAllCategories = async (req, res) => {
    try {
        const cachedCategories = await getCache(CATEGORIES_CACHE_KEY);

        if (cachedCategories !== null && cachedCategories !== undefined) {
            try {
                const categories =
                    typeof cachedCategories === "string"
                        ? JSON.parse(cachedCategories)
                        : cachedCategories;

                if (Array.isArray(categories)) {
                    return res.status(200).json({
                        success: true,
                        message:
                            categories.length > 0
                                ? "All Categories fetched successfully"
                                : "No categories found",
                        data: categories,
                        source: "redis cache",
                    });
                }

                console.warn("Invalid Redis cache format for categories.");
            } catch (cacheError) {
                console.error("Could not parse cached categories:", cacheError);
            }

            await deleteCache(CATEGORIES_CACHE_KEY);
        }

        const categories = await Category.find();

        await setCache(
            CATEGORIES_CACHE_KEY,
            JSON.stringify(categories),
            300
        );

        return res.status(200).json({
            success: true,
            message:
                categories.length > 0
                    ? "All Categories fetched successfully"
                    : "No categories found",
            data: categories,
            source: "database",
        });
    } catch (error) {
        console.error("Error at show All Categories controller:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to show All Categories. Please try again",
        });
    }
};

exports.categoryPageDetails = async (req, res) => {
    try {
        const { categoryId } = req.body;

        const selectedCategory = await Category.findById(categoryId)
            .populate({
                path: "course",
                populate: [
                    { path: "ratingAndReviews" },
                    { path: "instructor" },
                ],
            })
            .exec();

        if (!selectedCategory) {
            return res.status(404).json({
                success: false,
                message: "Selected Category not found",
            });
        }

        if (selectedCategory.course.length === 0) {
            return res.status(404).json({
                success: false,
                message: "No courses found for the selected category.",
            });
        }

        const selectedCourses = selectedCategory.course;

        const categoriesExceptSelected = await Category.find({
            _id: { $ne: categoryId },
        })
            .populate({
                path: "course",
                populate: [
                    { path: "ratingAndReviews" },
                    { path: "instructor" },
                ],
            })
            .exec();

        const differentCourses = [];
        for (const category of categoriesExceptSelected) {
            differentCourses.push(...category.course);
        }

        const allCategories = await Category.find()
            .populate({
                path: "course",
                populate: [
                    { path: "ratingAndReviews" },
                    { path: "instructor" },
                ],
            })
            .exec();

        const allCourses = allCategories.flatMap((category) => category.course);
        const mostSellingCourses = allCourses
            .sort((a, b) => b.sold - a.sold)
            .slice(0, 10);

        return res.status(200).json({
            success: true,
            selectedCategoryName: selectedCategory.name,
            selectedCourses,
            differentCourses,
            mostSellingCourses,
        });
    } catch (error) {
        console.error("Error at category Page Details controller:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to show category Page Details. Please try again",
        });
    }
};