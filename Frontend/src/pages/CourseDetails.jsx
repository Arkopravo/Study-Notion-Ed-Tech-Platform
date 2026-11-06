import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { fetchCourseDetails } from "../services/operations/courseDetailsAPI";
import GetAvgRating from "../utils/avgRating";
import RatingStars from "../components/common/RatingStars";
import { BiInfoCircle } from "react-icons/bi";
import { formatDate } from "../services/formatDate";
import { HiOutlineGlobeAlt } from "react-icons/hi";
import CourseDetailsCard from "../components/core/Course/CourseDetailsCard";
import ReactMarkdown from "react-markdown";



const CourseDetails = () => {

    const { user, loading } = useSelector((state) => state.profile);
    const { token } = useSelector((state) => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { courseId } = useParams();

    const [response, setResponse] = useState(null);
    const [confirmationModal, setConfirmationModal] = useState(null);

    useEffect(() => {
        ; (async () => {
            try {
                const responseFromAPI = await fetchCourseDetails(courseId);
                console.log("fetching course details -> ", responseFromAPI)
                setResponse(responseFromAPI);
            } catch (error) {
                console.log("Error at fetching course details -> ", error);
            }
        })();
    }, [courseId]);

    console.log("Response outside useeffect -> ", response);

    if (!response) {
        return <div className="spinner"></div>;
    }

    const { _id: course_id, thumbnail, courseName, courseDescription, price, whatYouWillLearn, courseContent, ratingAndReviews, instructor, studentsEnrolled, createdAt } = response.data;

    // const [avgReviewCount, setAvgReviewCount] = useState(0);
    // useEffect(() => {
    //     const count = GetAvgRating(ratingAndReviews);
    //     setAvgReviewCount(count);
    // }, [response]);

    const avgReviewCount = GetAvgRating(ratingAndReviews);


    // const [totalNoOfLectures, setTotalNoOfLectures] = useState(0);
    // useEffect(() => {
    //     let lectures = 0;
    //     response?.data?.courseContent.forEach((sec) => {
    //         lectures += sec.subSection.length || 0;
    //     });
    //     setTotalNoOfLectures(lectures);
    // }, [response]);

    let lectures = 0;
    const totalNoOfLectures = response?.data?.courseContent?.reduce(
        (acc, sec) => acc + (sec.subSection?.length || 0),
        0
    ) || 0;






    const handleBuyCourse = () => {

    };

    return (
        <>
            <div className="relative w-full bg-richblack-800">
                {/* Hero Section */}
                <div className="">
                    <div className="">
                        <div className="">
                            <div className=""></div>
                            <img src={thumbnail} alt="course thumbnail" className="" />
                        </div>

                        <div className="">
                            <div>
                                <p className="">{courseName}</p>
                            </div>

                            <p className="">{courseDescription}</p>

                            <div className="">
                                <span className="">{avgReviewCount}</span>
                                <RatingStars Review_Count={avgReviewCount} Star_Size={24} />
                                <span>{`(${ratingAndReviews.length} reviews)`}</span>
                                <span>{`${studentsEnrolled.length} students enrolled`}</span>
                            </div>

                            <div>
                                <p>Created By {`${instructor.firstName} ${instructor.lastName}`}</p>
                            </div>

                            <div>
                                <p className="">
                                    {" "} <BiInfoCircle /> Created at {formatDate(createdAt)}
                                </p>
                                <p className="">
                                    {" "} <HiOutlineGlobeAlt /> English
                                </p>
                            </div>
                        </div>

                        <div className="">
                            <p className="">Rs. {price}</p>
                            <button className="yellowButton" onClick={handleBuyCourse}>Buy Now</button>
                            <button className="blackButton">Add to Cart</button>
                        </div>
                    </div>

                    {/* Courses Card */}
                    <div className="">
                        <CourseDetailsCard course={response.data} setConfirmationModal={setConfirmationModal} handleBuyCourse={handleBuyCourse} />
                    </div>
                </div>
            </div>

            <div className="">
                <div className="">
                    {/* What you will learn section */}
                    <div className="">
                        <p className="">What You'll Learn</p>
                        <div className="">
                            <ReactMarkdown>{whatYouWillLearn}</ReactMarkdown>
                        </div>
                    </div>

                    {/* Course Content Section */}
                    <div className="">
                        <div className="">
                            <p className="">Course Content</p>
                            <div className="">
                                <div className="">
                                    <span>{courseContent?.length} section(s)</span>
                                    <span>{totalNoOfLectures} lecture(s)</span>
                                    <span>{}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default CourseDetails;