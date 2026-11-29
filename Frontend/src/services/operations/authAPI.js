import { toast } from "react-hot-toast";
import { setLoading, setToken } from "../../slices/authSlice";
import { setUser } from "../../slices/profileSlice.js";
import { resetCart } from "../../slices/cartSlice.js";
import { apiConnector } from "../apiConnector.js";
import { endpoints } from "../apis.js";

const {
    SENDOTP_API,
    VERIFYOTP_API,
    SIGNUP_API,
    LOGIN_API,
    RESETPASSTOKEN_API,
    RESETPASSWORD_API,
    LOGOUT_API,
} = endpoints;

export function sendotp(email, navigate) {
    return async (dispatch) => {
        const toastId = toast.loading("Loading...");
        dispatch(setLoading(true));
        try {
            const response = await apiConnector("POST", SENDOTP_API, {
                email,
                // checkUserPresent: true,
            });
            console.log("SENDOTP API RESPONSE............", response);
            console.log(response.data.success);

            if (!response.data.success) {
                throw new Error(response.data.message);
            }

            toast.success("OTP Sent Successfully");
            navigate("/verify-email");
        } catch (error) {
            console.log("SENDOTP API ERROR............", error);
            toast.error("Could Not Send OTP");
        }
        dispatch(setLoading(false));
        toast.dismiss(toastId);
    };
}

export function verifyotp(email, otp) {
    return async (dispatch) => {
        const toastId = toast.loading("Loading...");
        dispatch(setLoading(true));

        try {
            const response = await apiConnector("POST", VERIFYOTP_API, {email, otp});
            if (!response.data.success) {
                throw new Error(response.data.message);
            }
            toast.success("OTP Verified Successfully");
            return true;
        } catch(error) {
            console.log("VERIFYOTP API ERROR............", error);
            toast.error("Could Not Verify OTP");
            return false;
        } finally {
            dispatch(setLoading(false));
            toast.dismiss(toastId);
        }
    }
}

export function signUp(
    accountType,
    firstName,
    lastName,
    email,
    password,
    confirmPassword,
    otp,
    navigate,
) {
    return async (dispatch) => {
        const toastId = toast.loading("Loading...");
        dispatch(setLoading(true));
        try {
            const response = await apiConnector("POST", SIGNUP_API, {
                accountType,
                firstName,
                lastName,
                email,
                password,
                confirmPassword,
                otp,
            });
            console.log("SIGNUP API RESPONSE............", response);
            console.log(response.data.success);

            if (!response.data.success) {
                throw new Error(response.data.message);
            }

            toast.success("Signup Successful");
            navigate("/login");
        } catch (error) {
            console.log("SIGN UP API ERROR............", error);
            toast.error("Could Not Sign Up");
        }
        dispatch(setLoading(false));
        toast.dismiss(toastId);
    };
}

export function login(email, password, navigate) {
    return async (dispatch) => {
        const toastId = toast.loading("Loading...");
        dispatch(setLoading(true));
        try {
            const response = await apiConnector("POST", LOGIN_API, {
                email,
                password,
            });
            console.log("LOGIN API RESPONSE............", response);
            if (!response.data.success) {
                throw new Error(response.data.message);
            }

            toast.success("Login Successful");
            dispatch(setToken(response.data.token));

            const user = response.data.existingUser;
            const userImage = user.image
                ? user.image
                : `https://api.dicebear.com/10.x/initials/svg?seed=${user.firstName}%20${user.lastName}`;
            dispatch(setUser({ ...user, image: userImage }));
            localStorage.setItem("token", JSON.stringify(response.data.token));
            navigate("/dashboard/my-profile");
        } catch (error) {
            console.log("LOGIN API ERROR............", error);
            console.log(
                "Error occured at login auth-> ",
                error?.response?.data?.message || error?.message,
            );
            toast.error("Login Failed");
        }
        dispatch(setLoading(false));
        toast.dismiss(toastId);
    };
}

// export function logout(navigate) {
//     return (dispatch) => {
//         dispatch(setToken(null));
//         dispatch(setUser(null));
//         dispatch(resetCart());
//         localStorage.removeItem("token");
//         localStorage.removeItem("user");
//         toast.success("Logged Out");
//         navigate("/");
//     };
// }

export function resetPassword(password, confirmPassword, token, navigate) {
    return async (dispatch) => {
        const toastId = toast.loading("Loading...");
        dispatch(setLoading(true));
        try {
            const response = await apiConnector("POST", RESETPASSWORD_API, {
                password,
                confirmPassword,
                token,
            });
            console.log("RESETPASSWORD RESPONSE............", response);

            if (!response.data.success) {
                throw new Error(response.data.message);
            }

            toast.success("Password Reset Successfully");
            navigate("/login");
        } catch (error) {
            console.log("RESETPASSWORD ERROR............", error);
            toast.error("Failed To Reset Password");
        }
        toast.dismiss(toastId);
        dispatch(setLoading(false));
    };
}

export function getPasswordResetToken(email, setEmailSent) {
    return async (dispatch) => {
        const toastId = toast.loading("Loading...");
        dispatch(setLoading(true));
        try {
            const response = await apiConnector("POST", RESETPASSTOKEN_API, {
                email,
            });
            console.log("RESETPASSTOKEN RESPONSE............", response);
            if (!response.data.success) {
                throw new Error(response.data.message);
            }
            toast.success("Reset Email Sent");
            setEmailSent(true);
        } catch (error) {
            console.log("RESETPASSWORD ERROR............", error);
            toast.error("Failed To Reset Password");
        }
        toast.dismiss(toastId);
        dispatch(setLoading(false));
    };
}

export function logout(navigate) {
    return async (dispatch) => {
        const toastId = toast.loading("Loading...");
        dispatch(setLoading(true));
        try {
            const response = await apiConnector("POST", LOGOUT_API);
            if (!response.data.success) {
                throw new Error(response.data.message);
            }
        } catch (error) {
            console.error("LOGOUT API ERROR:", error);
            toast.error(error.message || "Logout failed");
        } finally {
            dispatch(setToken(null));
            dispatch(setUser(null));
            dispatch(resetCart());
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            toast.success("Logged Out");
        }
        toast.dismiss(toastId);
        dispatch(setLoading(false));

        setTimeout(() => {
        if (typeof navigate === "function") {
          navigate("/", { replace: true });
        } else {
          window.location.replace("/");
        }
      }, 0);
    };
}
