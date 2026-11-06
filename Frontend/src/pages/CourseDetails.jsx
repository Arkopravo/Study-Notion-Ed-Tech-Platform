import {useDispatch, useSelector} from "react-redux";
import { buyCourse } from "../services/operations/studentFeaturesAPI";
import {useNavigate, useParams} from "react-router-dom";

const CourseDetails = () => {

    const {token} = useSelector((state) => state.auth);
    const {user} = useSelector((state) => state.profile);
    const dispatch = useDispatch();

    const navigate = useNavigate();

    const {courseId} = useParams();
    console.log("Course id -> ", courseId);

    const handleBuyCourse = () => {
        if(token) {
            buyCourse(token, [courseId], user, navigate, dispatch);
            return;
        }
    };

    return (
        <div className='flex items-center'>
            <button onClick={() => handleBuyCourse()} className='bg-yellow-50 p-6 mt-10'>Buy Now</button>
        </div>
    )
}

export default CourseDetails;