import { useState } from "react";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import {login} from "../../../services/operations/authAPI";

const LoginForm = () => {

    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({ email: "", password: "" });

    const { email, password } = formData;

    const navigate = useNavigate();
    const dispatch = useDispatch();

    const handleOnChange = (e) => {
        setFormData((prev) => ({
            ...prev, [e.target.name]: e.target.value
        }));
    };

    const handleOnSubmit = (e) => {
        e.preventDefault();
        dispatch(login(email, password, navigate));
    };

    return (
        <form onSubmit={handleOnSubmit} className="mt-6 flex w-full flex-col gap-y-4">
            <label className="w-full">
                <p className="mb-1 text-[0.875rem] leading-5.5 text-richblack-5"> Email Address <sup className="text-pink-200">*</sup></p>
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

            <label className="relative">
                <p className="mb-1 text-[0.875rem] leading-5.5 text-richblack-5"> Password <sup className="text-pink-200">*</sup></p>
                <input
                    required
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={password}
                    onChange={handleOnChange}
                    placeholder="Enter Password"
                    className="form-style w-full pr-10!"
                />
                <span className="absolute right-3 top-9.5 z-10 cursor-pointer" onClick={() => setShowPassword((prev) => !prev)}>
                    {
                        showPassword ? (
                            <AiOutlineEyeInvisible fontSize={24} fill="#AFB2BF" />
                        ) : (
                            <AiOutlineEye fontSize={24} fill="#AFB2BF" />
                        )
                    }
                </span>
                <Link to="/forgot-password">
                    <p className="mt-1 ml-auto max-w-max text-xs text-blue-100">
                        Forgot Password
                    </p>
                </Link>
            </label>

            <button type="submit" className="mt-6 rounded-lg bg-yellow-50 py-2 px-3 font-medium text-richblack-900">Sign In</button>

            <p className="flex flex-row justify-center items-center text-center text-sm text-richblack-100">
                New User {" "} ?
                <Link to="/signup" className="px-2 font-semibold text-yellow-50 hover:underline" >Sign Up</Link>
            </p>
        </form>
    )
}

export default LoginForm;