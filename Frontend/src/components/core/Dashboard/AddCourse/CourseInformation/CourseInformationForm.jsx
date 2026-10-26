import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { HiOutlineCurrencyRupee } from "react-icons/hi";
import { fetchCourseCategories } from "../../../../../services/operations/courseDetailsAPI";
import ChipInput from "./ChipInput";
import Upload from "../Upload";
import { useDispatch, useSelector } from "react-redux";
import RequirementsField from "./RequirementsField";
import IconBtn from "../../../../common/IconBtn";
import { MdNavigateNext } from "react-icons/md";
import { setStep } from "../../../../../slices/courseSlice";

const CourseInformationForm = () => {

    const { register, handleSubmit, setValue, getValues, formState: { errors } } = useForm();

    const [loading, setLoading] = useState(false);
    const [courseCategories, setCourseCategories] = useState([]);

    const {course, editCourse} = useSelector((state) => state.course);
    const dispatch = useDispatch();

    useEffect(() => {
        const getCategories = async () => {
            setLoading(true);
            const categories = await fetchCourseCategories();

            if (categories.length > 0) {
                setCourseCategories(categories);
            }

            setLoading(false);
        }

        getCategories();

        // if form is in edit mode
        if(editCourse) {
            setValue("courseTitle", course.courseName)
            setValue("courseShortDesc", course.courseDescription)
            setValue("coursePrice", course.price)
            setValue("courseTags", course.tag)
            setValue("courseBenefits", course.whatYouWillLearn)
            setValue("courseCategory", course.category)
            setValue("courseRequirements", course.instructions)
            setValue("courseImage", course.thumbnail)
        };
    }, []);

    const onSubmit = async (data) => {

    };

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-8 rounded-md border border-richblack-700 bg-richblack-800 p-6"
        >
            {/* Course Title */}
            <div className="flex flex-col space-y-2">
                <label htmlFor="courseTitle" className="text-sm text-richblack-5">Course Title <sup className="text-pink-200">*</sup></label>
                <input
                    id="courseTitle"
                    placeholder="Enter Course Title"
                    {...register("courseTitle", { required: true })}
                    className="form-style w-full"
                />
                {
                    errors.courseTitle && (
                        <span className="ml-2 text-xs tracking-wide text-pink-200">Course Title Required</span>
                    )
                }
            </div>

            {/* Course Short Description */}
            <div className="flex flex-col space-y-2">
                <label htmlFor="courseShortDesc" className="text-sm text-richblack-5">Course Short Description <sup className="text-pink-200">*</sup></label>
                <textarea
                    id="courseShortDesc"
                    placeholder="Enter Description"
                    {...register("courseShortDesc", { required: true })}
                    className="form-style resize-x-none min-h-32.5 w-full"
                />
                {
                    errors.courseTitle && (
                        <span className="ml-2 text-xs tracking-wide text-pink-200">Course Description Required</span>
                    )
                }
            </div>

            {/* Course Price */}
            <div className="flex flex-col space-y-2">
                <label htmlFor="coursePrice" className="text-sm text-richblack-5">Course Price <sup className="text-pink-200">*</sup></label>
                <div className="relative">
                    <input
                        id="coursePrice"
                        placeholder="Enter Course Price"
                        {...register("coursePrice", { required: true, valueAsNumber: true, pattern: { value: /^(0|[1-9]\d*)(\.\d+)?$/ } })}
                        className="form-style w-full pl-12!"
                    />
                    <HiOutlineCurrencyRupee className="absolute left-3 top-1/2 inline-block -translate-y-1/2 text-2xl text-richblack-400" />
                </div>
                {
                    errors.courseTitle && (
                        <span className="ml-2 text-xs tracking-wide text-pink-200">Course Price is required</span>
                    )
                }
            </div>

            {/* Course Category */}
            <div className="flex flex-col space-y-2">
                <label className="text-sm text-richblack-5" htmlFor="courseCategory">Course Category <sup className="text-pink-200">*</sup></label>
                <select
                    {...register("courseCategory", { required: true })}
                    id="courseCategory"
                    defaultValue=""
                    className="form-style w-full"
                >
                    <option value="" disabled>Choose Category</option>
                    {
                        !loading && (
                            courseCategories.map((category, index) => (
                                <option key={index} value={category?._id}>
                                    {category?.name}
                                </option>
                            ))
                        )
                    }
                </select>
                {
                    errors.courseCategory && (
                        <span className="ml-2 text-xs tracking-wide text-pink-200">
                            Course Category is required
                        </span>
                    )
                }
            </div>

            {/* Course Tags */}
            <ChipInput
                label="Tags"
                name="courseTags"
                placeholder="Enter Tags and press Enter"
                register={register}
                errors={errors}
                setValue={setValue}
                getValues={getValues}
            />

            {/* Course Thumbnail Image */}
            <Upload
                name="courseImage"
                label="Course Thumbnail"
                register={register}
                setValue={setValue}
                errors={errors}
                editData={editCourse ? course?.thumbnail : null}
            />

            {/* Benefits of the course */}
            <div className="">
                <label className="text-sm text-richblack-5" htmlFor="courseBenefits">Benefits of the course <sup className="text-pink-200">*</sup></label>
                <textarea
                id="courseBenefits"
                placeholder="Enter benefits of the course"
                {...register("courseBenefits", { required: true })}
                className="form-style resize-x-none min-h-32.5 w-full"
                />
                {
                    errors.courseBenefits && (
                    <span className="ml-2 text-xs tracking-wide text-pink-200">
                        Benefits of the course is required
                    </span>
                    )
                }
            </div>

            {/* Requirements/Instructions */}
            <RequirementsField
                name="courseRequirements"
                label="Requirements/Instructions"
                register={register}
                setValue={setValue}
                errors={errors}
                getValues={getValues}
            />

            {/* Next Button */}
            <div className="flex justify-end gap-x-2">
                {
                    editCourse && (
                        <button
                            onClick={() => dispatch(setStep(2))}
                            disabled={loading}
                            className={`flex cursor-pointer items-center gap-x-2 rounded-md bg-richblack-300 py-2 px-5 font-semibold text-richblack-900`}
                        >
                            Continue Without Saving
                        </button>
                    )
                }

                <IconBtn
                    disabled={loading}
                    text={!editCourse ? "Next" : "Save Changes"}
                >
                    <MdNavigateNext/>
                </IconBtn>
            </div>
        </form>
    )
}

export default CourseInformationForm;