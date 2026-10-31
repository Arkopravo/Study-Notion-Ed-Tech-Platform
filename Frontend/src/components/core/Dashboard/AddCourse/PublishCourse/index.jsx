import { useEffect, useState } from "react";
import { useForm } from "react-hook-form"
import IconBtn from "../../../../common/IconBtn";
import { useDispatch, useSelector } from "react-redux";
import { resetCourseState, setStep } from "../../../../../slices/courseSlice";
import {useNavigate} from "react-router-dom";
import {COURSE_STATUS} from "../../../../../utils/constants";
import { editCourseDetails } from "../../../../../services/operations/courseDetailsAPI";

export default function PublishCourse() {

    const [loading, setLoading] = useState(false);

    const {handleSubmit, register, setValue, getValues} = useForm();

    const {token} = useSelector((state) => state.auth);
    const {course} = useSelector((state) => state.course);

    const dispatch = useDispatch();
    const navigate = useNavigate();

    useEffect(() => {
        if(course?.status === COURSE_STATUS.PUBLISHED) {
            setValue("public", true);
        }
    }, []);

    const handleCoursePublish = async () => {
        if(
            (course?.status === COURSE_STATUS.PUBLISHED && getValues("public") === true) ||
            (course?.status === COURSE_STATUS.DRAFT && getValues("public") === false) 
        ){
            goToCourses();
            return;
        }

        const formData = new FormData();
        formData.append("courseId", course._id);

        const courseStatus = getValues("public") ? COURSE_STATUS.PUBLISHED : COURSE_STATUS.DRAFT;
        formData.append("status", courseStatus);
        
        setLoading(true);

        const result = await editCourseDetails(formData, token);
        if(result) {
            goToCourses();
        }

        setLoading(false);
    };

    const goToCourses = () => { 
        dispatch(resetCourseState());
        navigate("/dashboard/my-courses");
    };

    const onSubmit = () => {
        handleCoursePublish();
    };

    const goBack = () => {
        dispatch(setStep(2));
    };

    return (
        <div className="rounded-md border border-richblack-700 p-6 bg-richblack-800">
            <p className="text-2xl font-semibold text-richblack-5">Publish Settings</p>

            <form onSubmit={handleSubmit(onSubmit)}>
                <div className="my-6 mb-8">
                    <label htmlFor="public" className="inline-flex items-center text-lg">
                        <input
                            type="checkbox"
                            id="public"
                            {...register("public")}
                            className="h-4 w-4 rounded bg-richblack-500 text-richblack-400 border-gray-300 focus:ring-2 focus:ring-richblack-5"
                        />
                        <span className="ml-2 text-richblack-400">Make this course public</span>
                    </label>
                </div>

                {/* Next Prev Buttons */}
                <div className="ml-auto flex max-w-max items-center gap-x-4">
                    <button
                        disabled={loading}
                        type="button"
                        onClick={goBack}
                        className="flex cursor-pointer items-center gap-x-2 rounded-md bg-richblack-300 py-2 px-5 font-semibold text-richblack-900"
                    >
                        Back
                    </button>
                    <IconBtn disabled={loading} text="Save Changes" />
                </div>
            </form>
        </div>
    )
};