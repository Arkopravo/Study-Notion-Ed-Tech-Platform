// express rate limit

const rateLimit = require("express-rate-limit");

exports.loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,   // 15 minutes in milliseconds
    limit: 10, // maximum of 10 login requests per IP
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many login attempts. Try again later."
    }
});

exports.otpLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many OTP attempts. Try again later."
    }
});














// upstash ratelimit

// const { Ratelimit } = require("@upstash/ratelimit");
// const redis = require("../config/redis");

// const loginRateLimit = new Ratelimit({
//     redis,
//     limiter: Ratelimit.slidingWindow(10, "15 m"),
//     prefix: "study-notion:login",
// });

// const otpRateLimit = new Ratelimit({
//     redis,
//     limiter: Ratelimit.slidingWindow(5, "15 m"),
//     prefix: "study-notion:otp",
// });

// function createRateLimiter(limiter, message) {
//     return async (req, res, next) => {
//         try {
//             const { success, reset } = await limiter.limit(req.ip);

//             if (!success) {
//                 const retryAfter = Math.max(
//                     1,
//                     Math.ceil((reset - Date.now()) / 1000)
//                 );

//                 res.set("Retry-After", String(retryAfter));
//                 return res.status(429).json({
//                     success: false,
//                     message,
//                 });
//             }

//             return next();
//         } catch (error) {
//             console.error("Redis rate-limit check failed:", error);
//             return res.status(503).json({
//                 success: false,
//                 message: "Rate limiting is temporarily unavailable. Please try again.",
//             });
//         }
//     };
// }

// exports.loginLimiter = createRateLimiter(
//     loginRateLimit,
//     "Too many login attempts. Try again later."
// );

// exports.otpLimiter = createRateLimiter(
//     otpRateLimit,
//     "Too many OTP attempts. Try again later."
// );