require("dotenv").config();
const express = require("express");


const app = express();
app.use(express.json());

const cors = require("cors");
const allowedOrigins = [
    "http://localhost:5173",
    "https://study-notion-ed-tech-platform-lovat.vercel.app",
];

app.use(cors({
    origin: allowedOrigins,
    credentials: true,
}));

const userRoutes = require("./routes/User");
const profileRoutes = require("./routes/Profile");
const courseRoutes = require("./routes/Course");
const paymentRoutes = require("./routes/Payment");
const contactUsRoute = require("./routes/Contact");
const {cloudinaryConnect} = require("./config/cloudinary");
const db = require("./config/database");
const cookieParser = require("cookie-parser");

const fileUpload = require("express-fileupload");

const securityMiddleware = require("./middlewares/security");
const os = require("node:os");


app.use(securityMiddleware);

const PORT = process.env.PORT || 4000;

app.use(cookieParser());

// app.use(
//     cors({
//         origin: process.env.FRONTEND_URL,
//         credentials: true
//     })
// )


// app.use(
//     fileUpload({
//         useTempFiles: true,
//         tempFileDir: "/tmp/"
//     })
// )

app.use(fileUpload({
    useTempFiles: true,
    tempFileDir: os.tmpdir(),
}));

db.connect();
cloudinaryConnect();

// Routes
app.use("/api/v1/auth", userRoutes);
app.use("/api/v1/profile", profileRoutes);
app.use("/api/v1/course", courseRoutes);
app.use("/api/v1/payment", paymentRoutes);
app.use("/api/v1/reach", contactUsRoute);


app.get("/", (req, res) => {
    return res.json({
        success: true,
        message: "Your server is up and running..."
    })
});

app.listen(PORT, () => {
    console.log(`App is listening at ${PORT}`);
});