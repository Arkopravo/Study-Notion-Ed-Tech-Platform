import { useState } from "react";
import { useSelector } from "react-redux";
import InstructorChart from "./InstructorDashboard/InstructorChart";

const Instructor = () => {

  const { user } = useSelector((state) => state.profile);

  const [loading, setLoading] = useState(false);
  const [courses, setCourses] = useState([]);
  const [instructorData, setInstructorData] = useState(null);

  const totalAmount = instructorData?.reduce((acc, curr) => acc + curr.totalAmountGenerated, 0);
  const totalStudents = instructorData?.reduce((acc, curr) => acc + curr.totaStudentsEnrolled, 0);

  return (
    <div>
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-richblack-5">Hi {user?.firstName}</h1>
        <p className="ont-medium text-richblack-200">Let's start something new</p>
      </div>

      {
        loading ? (
          <div className="spinner"></div>
        ) : courses.length > 0 ? (
          <div>
            <div className="my-4 flex h-112.5 space-x-4">
              {/* Render chart / graph */}
              {
                totalAmount > 0 || totalStudents > 0 ? (
                  <InstructorChart courses={instructorData} />
                ) : (
                  <div className="flex-1 rounded-md bg-richblack-800 p-6">
                    <p className="text-lg font-bold text-richblack-5">Visualize</p>
                    <p className="mt-4 text-xl font-medium text-richblack-50">Not Enough Data To Visualize</p>
                  </div>
                )
              }

              {
                {/* Total Statistics */ }
              }
            </div>
          </div>
        ) : (
          <div></div>
        )
      }
    </div>
  )
}

export default Instructor;