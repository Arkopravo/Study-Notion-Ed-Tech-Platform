import { Link } from "react-router-dom";
import {FaArrowRight} from "react-icons/fa";
import HighlightText from "../components/core/HomePage/HighlightText";

const Home = () => {
  return (
    <div>
       {/* section 1 */}
       <div className='relative mx-auto flex flex-col w-11/12 items-center text-white justify-between'>

        <Link to={"/signup"}>
          <div className="group mt-16 p-1 mx-auto rounded-full font-bold bg-richblack-800 text-richblack-200 transition-all duration-200 hover:scale-95 w-fit">
            <div className="group-hover:bg-richblack-900 flex items-center gap-2 rounded-full px-10 py-1.25 transition-all duration-200">
              <p>Become an Instructor</p> <FaArrowRight/>
            </div>
          </div>
        </Link>

        <div>
          Empower Your Future with 
          <HighlightText text={"coding skills"} />
        </div>

       </div>

       {/* section 2 */}

       {/* section 3 */}

       {/* footer */}
    </div>
  )
}

export default Home;
