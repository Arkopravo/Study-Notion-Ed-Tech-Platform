import { Link, matchPath, useLocation } from "react-router-dom";
import logo from "../../assets/Logo/Logo-Full-Light.png";
import { NavbarLinks } from "../../data/navbar-links";
import { BsChevronDown } from "react-icons/bs"
import { useSelector } from "react-redux";
import { CiShoppingCart } from "react-icons/ci";
import { ACCOUNT_TYPE } from "../../utils/constants";
import { AiOutlineMenu } from "react-icons/ai";
import ProfileDropdown from "../core/Auth/ProfileDropdown";
import { useEffect, useState } from "react";
import { categories } from "../../services/apis";
import { apiConnector } from "../../services/apiconnector";


const Navbar = () => {

    const location = useLocation();
    const matchRoute = (route) => {
        return matchPath({ path: route }, location.pathname);
    }

    const { token } = useSelector((state) => state.auth);
    const { user } = useSelector((state) => state.profile);
    const { totalItems } = useSelector((state) => state.cart);

    const [loading, setLoading] = useState(false);

    const [subLinks, setSubLinks] = useState([]);
    useEffect(() => {
        (async () => {
            setLoading(true);
            try {
                const result = await apiConnector("GET", categories.CATEGORIES_API);
                console.log("Catalog result -> ", result);
                // setSubLinks(result?.data?.data);    

                const categoryData = result?.data?.data;
                console.log("categoryData -> ", categoryData);

                if (categoryData) {
                    setSubLinks(categoryData)
                    console.log("Sub Links set successfully:", categoryData)
                }
                // console.log("Sub Links -> ", subLinks);
            } catch (error) {
                console.log("Could not fetch Catalog in navbar.", error);
            }
            setLoading(false);
        })();
    }, []);
    console.log("Sub Links -> ", subLinks);

    return (
        <div className={`flex h-14 items-center justify-center border-b border-b-richblack-700 transition-all duration-200 ${location.pathname !== "/" ? "bg-richblack-800" : ""}`}>
            <div className="flex w-11/12 max-w-maxContent items-center justify-between">

                {/* Logo */}
                <Link to="/">
                    <img src={logo} alt="logo" width={160} height={32} loading="lazy" />
                </Link>

                {/* Navigation links */}
                <nav className="hidden md:block">
                    <ul className="flex gap-x-6 text-richblack-25">
                        {NavbarLinks.map((link, index) => (
                            <li key={index}>
                                {
                                    link.title === "Catalog" ? (
                                        <div
                                            className={`group relative flex cursor-pointer items-center gap-1 ${matchRoute("/catalog/:catalogName")
                                                ? "text-yellow-25"
                                                : "text-richblack-25"
                                                }`}
                                        >
                                            <p>{link.title}</p>
                                            <BsChevronDown />

                                            {/* Catalog Dropdown */}
                                            <div
                                                className="
                                                    invisible pointer-events-none
                                                    absolute left-1/2 top-full z-[1000]
                                                    w-52 -translate-x-1/2
                                                    flex-col rounded-lg
                                                    bg-richblack-5 p-3
                                                    text-richblack-900 shadow-lg
                                                    opacity-0
                                                    transition-opacity duration-200 ease-in-out
                                                    group-hover:visible
                                                    group-hover:pointer-events-auto
                                                    group-hover:opacity-100
                                                    lg:w-64
                                                "
                                            >
                                                {/* Dropdown Arrow */}
                                                <div
                                                    className="
                                                        absolute -top-2 left-1/2
                                                        h-4 w-4 -translate-x-1/2
                                                        rotate-45 bg-richblack-5
                                                    "
                                                />

                                                {loading ? (
                                                    <p className="py-3 text-center">
                                                        Loading...
                                                    </p>
                                                ) : subLinks.filter(
                                                    (sublink) => sublink?.course?.length > 0
                                                ).length > 0 ? (
                                                    <div className="relative z-10 flex flex-col gap-1">
                                                        {subLinks
                                                            .filter(
                                                                (sublink) => sublink?.course?.length > 0
                                                            )
                                                            .map((sublink) => (
                                                                <Link
                                                                    to={`/catalog/${sublink.name
                                                                        .split(" ")
                                                                        .join("-")
                                                                        .toLowerCase()}`}
                                                                    key={sublink._id}
                                                                    className="
                                                                        block rounded-md
                                                                        px-4 py-3
                                                                        text-richblack-900
                                                                        transition-colors duration-200
                                                                        hover:bg-richblack-50
                                                                        hover:text-yellow-700
                                                                    "
                                                                >
                                                                    {sublink.name}
                                                                </Link>
                                                            ))}
                                                    </div>
                                                ) : (
                                                    <p className="py-3 text-center">
                                                        No Courses Found
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    ) : (
                                        <Link to={link?.path}>
                                            <p
                                                className={`${matchRoute(link?.path)
                                                    ? "text-yellow-25"
                                                    : "text-richblack-25"
                                                    }`}
                                            >
                                                {link.title}
                                            </p>
                                        </Link>
                                    )

                                }
                            </li>
                        ))}
                    </ul>
                </nav>

                {/* Login/signup/dashboard */}
                <div className="hidden items-center gap-x-4 md:flex">
                    {
                        user && user?.accountType !== ACCOUNT_TYPE.INSTRUCTOR && (
                            <Link to="/dashboard/cart" className="relative">
                                <CiShoppingCart className="text-2xl text-richblack-100" />
                                {
                                    totalItems > 0 && (
                                        <span className="absolute -bottom-2 -right-2 grid h-5 w-5 place-items-center overflow-hidden rounded-full bg-richblack-600 text-center text-xs font-bold text-yellow-100">
                                            {totalItems}
                                        </span>
                                    )
                                }
                            </Link>
                        )
                    }

                    {
                        token === null && (
                            <Link to="/login">
                                <button className="rounded-lg border border-richblack-700 bg-richblack-800 px-3 py-2 text-richblack-100">
                                    Log In
                                </button>
                            </Link>
                        )
                    }

                    {
                        token === null && (
                            <Link to="/signup">
                                <button className="rounded-lg border border-richblack-700 bg-richblack-800 px-3 py-2 text-richblack-100">
                                    Sign Up
                                </button>
                            </Link>
                        )
                    }

                    {token !== null && <ProfileDropdown />}

                </div>

                <button className="mr-4 md:hidden">
                    <AiOutlineMenu fontSize={24} fill="#AFB2BF" />
                </button>

            </div>
        </div >
    )
}

export default Navbar