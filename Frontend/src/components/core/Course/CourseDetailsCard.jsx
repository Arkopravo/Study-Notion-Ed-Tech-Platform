import { BsFillCaretRightFill } from "react-icons/bs";
import { FaShareSquare } from "react-icons/fa";
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import copy from "copy-to-clipboard";
import toast from "react-hot-toast";
import {ACCOUNT_TYPE} from "../../../utils/constants";
import { addToCart } from "../../../slices/cartSlice";


const CourseDetailsCard = ({ course, setConfirmationModal, handleBuyCourse, handleAddToCart }) => {
  // console.log("course at CourseDetailsCard...................................", course);
  const { thumbnail, courseName, price, studentsEnrolled, instructions } = course.courseDetails;

  const { user } = useSelector((state) => state.profile);
  // console.log("user at CourseDetailsCard...................................", user);
  const { token } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleShare = () => {
    copy(window.location.href);
    toast.success("Link copied to Clipboard");
  };

  // const handleAddToCart = () => {
  //   if(user && user?.accountType === ACCOUNT_TYPE.INSTRUCTOR) {
  //     toast.error("You are an Instructor. You can't buy Course");
  //     return;
  //   }

  //   if(token) {
  //     dispatch(addToCart(course));
  //     return;
  //   }

  //   setConfirmationModal({
  //     text1: "You are not logged in!",
  //     text2: "Please login to add To Cart",
  //     btn1Text: "Login",
  //     btn2Text: "Cancel",
  //     btn1Handler: () => navigate("/login"),
  //     btn2Handler: () => setConfirmationModal(null),
  //   })
  // };

  return (
    <>
      <div className='bg-richblack-700 text-richblack-5 flex flex-col rounded-md gap-4'>
        {/* Course Image */}
        <img src={thumbnail} alt={courseName} className='max-h-75 min-h-45 w-100 overflow-hidden rounded-2xl object-cover md:max-w-full' />

        <div className='px-4'>
          <div className='space-x-3 pb-4 text-3xl font-semibold'> Rs. {price} </div>

          <div className='flex flex-col gap-4'>
            <button
              className='yellowButton'
              onClick={user && studentsEnrolled.includes(user?._id) ? () => navigate("/dashboard/enrolled-courses") : handleBuyCourse}
            >
              {
                user && studentsEnrolled.includes(user?._id) ? "Go To Course" : "Buy Now"
              }
            </button>

            {
              (!user || !studentsEnrolled.includes(user?._id)) && (
                <button className='blackButton' onClick={handleAddToCart}>Add To Cart</button>
              )
            }
          </div>

          <div>
            <p className='pb-3 pt-6 text-center text-sm text-richblack-25'>30-Day Money Back Gurantee</p>
          </div>

          <div>
            <p className='my-2 text-xl font-semibold'>This Course Includes: </p>
            <div className='flex flex-col gap-3 text-sm text-caribbeangreen-100'>
              {
                instructions?.map((item, i) => (
                  <p className='flex gap-2' key={i}>
                    <BsFillCaretRightFill/>
                    <span>{item}</span>
                  </p>
                ))
              }
            </div>
          </div>

          <div className="text-center">
            <button className="mx-auto flex items-center gap-2 py-6 text-yellow-100" onClick={handleShare}>
              <FaShareSquare size={15} /> Share
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

export default CourseDetailsCard;