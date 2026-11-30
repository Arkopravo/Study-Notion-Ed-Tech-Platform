# StudyNotion — Online Learning Management Platform

StudyNotion is a full-stack online learning management platform that connects students and instructors. Students can explore courses, enroll in learning programs, watch lectures and track their progress, while instructors can create and manage courses.

The platform is built using the MERN stack and integrates payment processing, cloud media storage, email services and Redis caching.

## Features

### Student
- Browse available courses and course categories.
- View course details, instructors and ratings.
- Enroll in courses through Razorpay payments.
- Access enrolled courses and watch video lectures.
- Track course completion and learning progress.
- Rate and review courses.
- Manage profile information.

### Instructor
- Create and manage courses.
- Organize courses into sections and subsections.
- Upload course thumbnails and lecture media.
- View instructor-specific courses.
- Manage course content.

### Authentication and Security
- User authentication using JWT.
- Password hashing with bcrypt.
- Email OTP generation and verification.
- Password reset functionality.
- Role-based access control for students, instructors and administrators.
- HTTP security headers using Helmet.
- Rate limiting for login and OTP endpoints.

### Performance
- Redis caching using Upstash Redis.
- Cache expiration using TTL.
- Cache invalidation when courses are created, edited or deleted.
- Cached category and rating data.

### Payments and Communication
- Razorpay payment integration.
- Course enrollment after payment processing.
- Email notifications using Nodemailer.
- Cloudinary integration for media uploads.

## Tech Stack

### Frontend
- React
- Vite
- Redux Toolkit
- React Router
- Tailwind CSS
- Axios
- Chart.js

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcrypt
- Razorpay
- Cloudinary
- Nodemailer
- Upstash Redis
- Helmet

## Project Structure

```text
Study-Notion-Ed-Tech-Platform/
│
├── Backend/
│   ├── config/
│   │   ├── cloudinary.js
│   │   ├── database.js
│   │   ├── razorpay.js
│   │   └── redis.js
│   │
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── mail/
│   │   └── templates/
│   ├── utils/
│   ├── index.js
│   └── package.json
│
├── Frontend/
│   ├── public/
│   ├── src/
│   ├── .env.example
│   └── package.json
│
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js and npm
- MongoDB Atlas account or a local MongoDB instance
- Upstash Redis account
- Cloudinary account
- Razorpay account
- SMTP email credentials

### 1. Clone the repository

```bash
git clone https://github.com/Arkopravo/Study-Notion-Ed-Tech-Platform.git
cd Study-Notion-Ed-Tech-Platform
```

### 2. Install backend dependencies

```bash
cd Backend
npm install
```

### 3. Configure backend environment variables

Create a `.env` file inside the `Backend` directory.

```env
PORT=4000

# MongoDB
MONGODB_URL=your_mongodb_connection_string

# JWT
JWT_SECRET=your_jwt_secret

# Cloudinary
CLOUD_NAME=your_cloudinary_cloud_name
API_KEY=your_cloudinary_api_key
API_SECRET=your_cloudinary_api_secret
FOLDER_NAME=your_cloudinary_folder_name

# Email
SMTP_HOST=your_smtp_host
SMTP_USER=your_email
SMTP_PASS=your_email_app_password

# Razorpay
RAZORPAY_KEY=your_razorpay_key_id
RAZORPAY_SECRET=your_razorpay_secret
RAZORPAY_WEBHOOK_SECRET=your_razorpay_webhook_secret

# Upstash Redis
UPSTASH_REDIS_REST_URL=your_upstash_redis_rest_url
UPSTASH_REDIS_REST_TOKEN=your_upstash_redis_rest_token
```

Use your own credentials. Never commit your `.env` file or expose private credentials in the frontend.

### 4. Start the backend

From the `Backend` directory:

```bash
npm run dev
```

The backend runs on:

```text
http://localhost:4000
```

### 5. Install frontend dependencies

Open another terminal:

```bash
cd Frontend
npm install
```

### 6. Configure frontend environment variables

Create a `.env` file inside the `Frontend` directory.

```env
VITE_BASE_URL=http://localhost:4000/api/v1
VITE_RAZORPAY_KEY_ID=your_razorpay_key_id
```

Only public configuration should be exposed through frontend environment variables. Never include the Razorpay secret, JWT secret or Upstash token in the frontend.

### 7. Start the frontend

```bash
npm run dev
```

The frontend runs on:

```text
http://localhost:5173
```

## API Routes

The backend API uses the `/api/v1` prefix.

| Module | Base Route | Purpose |
|---|---|---|
| Authentication | `/api/v1/auth` | Login, signup, OTP and password management |
| Profile | `/api/v1/profile` | User profile operations |
| Courses | `/api/v1/course` | Course and category management |
| Payments | `/api/v1/payment` | Payment processing |
| Contact | `/api/v1/reach` | Contact form |

### Example Course APIs

```http
GET /api/v1/course/getAllCourses
POST /api/v1/course/getCourseDetails
POST /api/v1/course/getFullCourseDetails
GET /api/v1/course/getInstructorCourses
```

Additional endpoints are available for course creation, editing, sections, subsections, ratings, reviews and course progress.

## Redis Caching

StudyNotion uses Upstash Redis to cache frequently accessed data and reduce repeated database queries.

### Cached Data
- Course listings
- Categories
- Course ratings

### Cache Strategy
- Cache-aside pattern.
- Five-minute TTL for cached course and rating data.
- Cache invalidation after course creation, editing and deletion.
- Cache invalidation after rating changes where applicable.

### Benefits
- Reduces repeated MongoDB queries.
- Improves response time for frequently accessed data.
- Reduces database workload.

## Security

The backend includes:

- JWT-based authentication.
- Password hashing.
- Role-based authorization middleware.
- Helmet security headers.
- Rate limiting for authentication endpoints.
- Environment-based configuration for secrets.


## Learning Outcomes

This project demonstrates practical experience with:

- Full-stack application development.
- REST API design.
- Authentication and authorization.
- MongoDB data modelling.
- Payment gateway integration.
- Cloud media storage.
- Redis caching and cache invalidation.
- Backend security and performance optimization.

## Author

**Arkopravo Ghosh**

- GitHub: https://github.com/Arkopravo
- LinkedIn: https://www.linkedin.com/in/arkopravo-ghosh/
