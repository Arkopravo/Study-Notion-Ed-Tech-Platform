import toast from "react-hot-toast";
import { profileEndpoints } from "../apis";
import { setLoading, setUser } from "../../slices/profileSlice";
import { logout } from "./authAPI";
import { apiConnector } from "../apiConnector";

const {
    GET_USER_DETAILS_API,
    GET_USER_ENROLLED_COURSES_API,
    GET_INSTRUCTOR_DATA_API,
} = profileEndpoints;

export function getUserDetails(token, navigate) {
    return async (dispatch) => {
        const toastId = toast.loading("Loading...");
        dispatch(setLoading(true));

        try {
            const response = await apiConnector("GET", GET_USER_DETAILS_API, null, {
                Authorization: `Bearer ${token}`,
            });
            console.log("GET_USER_DETAILS API RESPONSE............", response);

            if (!response.data.success) {
                throw new Error(response.data.message);
            }

            const user = response.data.data;
            const userImage = user.image
                ? user.image
                : `https://api.dicebear.com/10.x/initials/svg?seed=${user.firstName}%20${user.lastName}`;
            dispatch(setUser({ ...user, image: userImage }));
        } catch (error) {
            dispatch(logout(navigate));
            console.log("GET_USER_DETAILS API ERROR............", error);
            toast.error("Could Not Get User Details");
        }
        toast.dismiss(toastId);
        dispatch(setLoading(false));
    };
}

export async function getUserEnrolledCourses(token) {
    const toastId = toast.loading("Loading...");
    let result = [];

    try {
        const response = await apiConnector(
            "GET",
            GET_USER_ENROLLED_COURSES_API,
            null,
            { Authorization: `Bearer ${token}` },
        );
        console.log("GET_USER_ENROLLED_COURSES API RESPONSE............", response);

        if (!response.data.success) {
            throw new Error(response.data.message);
        }
        result = response?.data?.data
    } catch (error) {
        console.log("GET_USER_ENROLLED_COURSES_API API ERROR............", error);
        toast.error("Could Not Get Enrolled Courses");
    }
    toast.dismiss(toastId);
    return result;
};

export async function getInstructorData(token) {
    const toastId = toast.loading("Loading...");
    let result = [];

    try {
        const response = await apiConnector(
            "GET",
            GET_INSTRUCTOR_DATA_API,
            null,
            { Authorization: `Bearer ${token}` },
        );
        console.log("GET_INSTRUCTOR_DATA API RESPONSE............", response);

        if (!response.data.success) {
            throw new Error(response.data.message);
        }
        result = response?.data?.data
    } catch (error) {
        console.log("GET_USER_ENROLLED_COURSES_API API ERROR............", error);
        toast.error("Could Not Get Enrolled Courses");
    }
    toast.dismiss(toastId);
    return result;
};
