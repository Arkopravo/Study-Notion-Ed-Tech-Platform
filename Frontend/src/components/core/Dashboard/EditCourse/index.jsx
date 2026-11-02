import { useDispatch, useSelector } from "react-redux";
import RenderSteps from "../AddCourse/RenderSteps";
import { useEffect, useState } from "react";
import { getFullDetailsOfCourse } from "../../../../services/operations/courseDetailsAPI";
import { useParams } from "react-router-dom";
import { setCourse, setEditCourse } from "../../../../slices/courseSlice";


export default function EditCourse () {
    
    const {course} = useSelector((state) => state.course);
    const {token} = useSelector((state) => state.auth);

    const {courseId} = useParams();

    const dispatch = useDispatch();

    const [loading, setLoading] = useState(false);

    useEffect(() => {
        ;(async () => {
            setLoading(true);
            const result = await getFullDetailsOfCourse(courseId, token);
            if(result?.courseDetails) {
                dispatch(setEditCourse(true));
                dispatch(setCourse(result?.courseDetails));
            }
            setLoading(false);
        })()
    }, []);

    if(loading) {
        return (
            <div className="grid flex-1 place-items-center">
                <div className="spinner"></div>
            </div>
        )
    }

    return (
        <div>
            <h1 className="mb-14 text-3xl font-medium text-richblack-5">Edit Course</h1>
            <div className="mx-auto max-w-150">
                {
                    course ? 
                    (
                        <RenderSteps />
                    ) : (
                        <p className="mt-14 text-center text-3xl font-semibold text-richblack-100">Course Not Found</p>
                    )
                }
            </div>
        </div>
    )
};