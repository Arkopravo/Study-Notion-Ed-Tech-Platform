const jwt = require("jsonwebtoken");
const User = require("../models/User");

// exports.auth = async (req, res, next) => {
//     try {
//         const token = req.cookies?.token || req.body?.token || req.header("Authorization").replace("Bearer ", "");
//         if (!token) {
//             return res.status(401).json({
//                 success: false,
//                 message: "Token not found"
//             })
//         };

//         // verify token using JWT_SECRET
//         const decoded = jwt.verify(token, process.env.JWT_SECRET);
//         if (!decoded) {
//             return res.status(401).json({
//                 success: false,
//                 message: "Token invalid. JWT cant verify"
//             })
//         };
//         console.log("Decoded = ", decoded);
//         req.user = decoded;

//         next();
//     } catch (error) {
//         console.log("Error at auth middleware");
//         return res.status(500).json({
//             success: false,
//             message: "Failed to authorize at auth  middleware. Please try again",
//             error: error.message
//         });
//     }
// }



exports.auth = async (req, res, next) => {
    try {
        // Read JWT from HTTP-only cookie
        // http only cookie auth because javascript can read localStorage
        // saves from hackers to run malicious scripts to bypass security
        const token = req.cookies?.token;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Authentication required. Please login."
            });
        }

        // Verify JWT
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        // console.log("Decoded = ", decoded);

        // Fetch user from database
        const user = await User.findById(decoded.id).select("-password");
        // console.log("User at auth middleware -> ", user);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User no longer exists."
            });
        }

        req.user = user;
        next();

    } catch (error) {
        if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired token."
            });
        }

        console.error("Authentication error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};


exports.isStudent = async (req, res, next) => {
    try {
        if (req.user.accountType !== "Student") {
            return res.status(403).json({
                success: false,
                message: "This is a protected route for Student only",
            });
        }

        next();
    } catch (error) {
        console.log("Error at auth middleware");
        return res.status(500).json({
            success: false,
            message: "Failed to authorize at isStudent middleware. Please try again",
            error: error.message
        });
    }
}

exports.isInstructor = async (req, res, next) => {
    try {
        if (req.user.accountType !== "Instructor") {
            return res.status(403).json({
                success: false,
                message: "This is a protected route for Instructor only",
            });
        }

        next();
    } catch (error) {
        console.log("Error at auth middleware");
        return res.status(500).json({
            success: false,
            message: "Failed to authorize at isInstructor middleware. Please try again",
            error: error.message
        });
    }
}

exports.isAdmin = async (req, res, next) => {
    try {
        if (req.user.accountType !== "Admin") {
            return res.status(500).json({
                success: false,
                message: "This is a protected route for Admin only",
            });
        }

        next();
    } catch (error) {
        console.log("Error at auth middleware");
        return res.status(500).json({
            success: false,
            message: "Failed to authorize at isAdmin middleware. Please try again",
            error: error.message
        });
    }
}