import { useState } from "react";
import { ACCOUNT_TYPE } from "../../../utils/constants";
import Tab from "../../common/Tab"
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";
import toast from "react-hot-toast";
import { setSignupData } from "../../../slices/authSlice";
import { sendotp } from "../../../services/operations/authAPI";


const SignupForm = () => {

    const navigate = useNavigate();
    const dispatch = useDispatch();

    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        confirmPassword: "",
    });
    const { firstName, lastName, email, password, confirmPassword } = formData;

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // student or instructor
    const [accountType, setAccountType] = useState(ACCOUNT_TYPE.STUDENT)
    // data to pass to Tab component
    const tabData = [
        {
            id: 1,
            tabName: "Student",
            type: ACCOUNT_TYPE.STUDENT,
        },
        {
            id: 2,
            tabName: "Instructor",
            type: ACCOUNT_TYPE.INSTRUCTOR,
        },
    ];

    const handleOnSubmit = (e) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            toast.error("Passwords Do Not Match");
            return;
        }

        const signupData = { ...formData, accountType };

        // To be used after otp verification
        dispatch(setSignupData(signupData));
        // Send OTP to user for verification
        dispatch(sendotp(formData.email, navigate));

        // Reset
        setFormData({
            firstName: "",
            lastName: "",
            email: "",
            password: "",
            confirmPassword: ""
        });
        setAccountType(ACCOUNT_TYPE.STUDENT);
    };

    const handleOnChange = (e) => {
        setFormData((prev) => ({
            ...prev, [e.target.name]: e.target.value
        }))
    };

    return (
        <div>
            <Tab tabData={tabData} field={accountType} setField={setAccountType} />

            <form onSubmit={handleOnSubmit} className="flex w-full flex-col gap-y-4">
                <label>
                    <p className="mb-1 text-[0.875rem] leading-5.5 text-richblack-5">
                        First Name <sup className="text-pink-200">*</sup>
                    </p>
                    <input
                        required
                        type="text"
                        name="firstName"
                        value={firstName}
                        onChange={handleOnChange}
                        placeholder="Enter first name"
                        className="form-style w-full"
                    />
                </label>

                <label>
                    <p className="mb-1 text-[0.875rem] leading-5.5 text-richblack-5">
                        Last Name <sup className="text-pink-200">*</sup>
                    </p>
                    <input
                        required
                        type="text"
                        name="lastName"
                        value={lastName}
                        onChange={handleOnChange}
                        placeholder="Enter last name"
                        className="form-style w-full"
                    />
                </label>

                <label>
                    <p className="mb-1 text-[0.875rem] leading-5.5 text-richblack-5">
                        Email Address <sup className="text-pink-200">*</sup>
                    </p>
                    <input
                        required
                        type="text"
                        name="email"
                        value={email}
                        onChange={handleOnChange}
                        placeholder="Enter email address"
                        className="form-style w-full"
                    />
                </label>

                <div className="flex gap-x-4">
                    <label className="relative">
                        <p className="mb-1 text-[0.875rem] leading-5.5 text-richblack-5">
                            Create Password <sup className="text-pink-200">*</sup>
                        </p>
                        <input
                            required
                            type={showPassword ? "text" : "password"}
                            name="password"
                            value={password}
                            onChange={handleOnChange}
                            placeholder="Enter Password"
                            className="form-style w-full pr-10!"
                        />
                        <span
                            onClick={() => setShowPassword((prev) => !prev)}
                            className="absolute right-3 top-9.5 z-10 cursor-pointer"
                        >
                            {
                                showPassword ? (
                                    <AiOutlineEyeInvisible fontSize={24} fill="#AFB2BF" />
                                ) : (
                                    <AiOutlineEye fontSize={24} fill="#AFB2BF" />
                                )
                            }
                        </span>
                    </label>

                    <label className="relative">
                        <p className="mb-1 text-[0.875rem] leading-5.5 text-richblack-5">
                            Confirm Password <sup className="text-pink-200">*</sup>
                        </p>
                        <input
                            required
                            type={showConfirmPassword ? "text" : "password"}
                            name="confirmPassword"
                            value={confirmPassword}
                            onChange={handleOnChange}
                            placeholder="confirm Password"
                            className="form-style w-full pr-10!"
                        />
                        <span
                            onClick={() => setShowConfirmPassword((prev) => !prev)}
                            className="absolute right-3 top-9.5 z-10 cursor-pointer"
                        >
                            {
                                showConfirmPassword ? (
                                    <AiOutlineEyeInvisible fontSize={24} fill="#AFB2BF" />
                                ) : (
                                    <AiOutlineEye fontSize={24} fill="#AFB2BF" />
                                )
                            }
                        </span>
                    </label>
                </div>

                <button typr="submit" className="mt-6 rounded-lg bg-yellow-50 py-2 px-3 font-medium text-richblack-900">Create Account</button>
                <p className="flex flex-row justify-center items-center text-center text-sm text-richblack-100">
                    Already an User {" "} ?
                <Link to="/login" className="px-2 font-semibold text-yellow-50 hover:underline" >Login</Link>
            </p>
            </form>
        </div>
    )
}

export default SignupForm;