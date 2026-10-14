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



// const subLinks = [
//     {title: "Python", link: "/catalog/python",},
//     {title: "javascript", link: "/catalog/javascript",},
//     {title: "web development", link: "/catalog/web-development",},
//     {title: "Android Development", link: "/catalog/Android Development",},
// ];


const Navbar = () => {

    const location = useLocation();
    const matchRoute = (route) => {
        return matchPath({ path: route }, location.pathname);
    }

    const { token } = useSelector((state) => state.auth);
    const { user } = useSelector((state) => state.profile);
    const { totalItems } = useSelector((state) => state.cart);

    const [subLinks, setSubLinks] = useState([]);
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        (async () => {
            setLoading(true);
            try {
                const result = await apiConnector("GET", categories.CATEGORIES_API);
                console.log("Catalog result -> ", result);
                // setSubLinks(result?.data?.data);    

                const categoryData = result?.data?.data;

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
                                        <div>
                                            <div className={`group relative flex cursor-pointer items-center gap-1 ${matchRoute("/catalog/:catalogName") ? "text-yellow-25" : "text-richblack-25"}`}>
                                                <p>{link.title}</p>
                                                <BsChevronDown />

                                                <div className="invisible absolute left-[50%] top-[50%] z-1000 flex w-50 translate-x-[-50%] translate-y-[3em] flex-col rounded-lg bg-richblack-5 p-4 text-richblack-900 opacity-0 transition-all duration-150 group-hover:visible group-hover:translate-y-[1.65em] group-hover:opacity-100 lg:w-75">
                                                    <div className="absolute left-[50%] top-0 -z-10 h-6 w-6 translate-x-[80%] translate-y-[-40%] rotate-45 select-none rounded bg-richblack-5"></div>
                                                    {/* {
                                                        loading ? (
                                                            <p className="text-center">Loading...</p>
                                                        ) : subLinks.length ? (
                                                            <div>
                                                                {
                                                                    subLinks?.filter((sublink) => sublink?.courses?.length > 0)?.map((sublink, i) => (
                                                                        <Link to={"/"} key={i} className="rounded-lg bg-transparent py-4 pl-4 hover:bg-richblack-50">
                                                                            <p>{sublink.name}</p>
                                                                        </Link>
                                                                    ))

                                                                    // subLinks.map((subLink, i) => (
                                                                    //     <Link to={subLink.link} className="block rounded-lg bg-transparent py-4 pl-4 hover:bg-richblack-50" key={i}>
                                                                    //         <p>{subLink.title}</p>
                                                                    //     </Link>
                                                                    // ))
                                                                }
                                                            </div>
                                                        ) : (
                                                            <div>
                                                                <p className="text-center">No Courses Found</p>
                                                            </div>
                                                        )
                                                    } */}

                                                    {
                                                        loading ? (
                                                            <p className="text-center">Loading...</p>
                                                        ) : subLinks && subLinks.length > 0 ? (
                                                            <div>
                                                                {
                                                                    subLinks.map((sublink, i) => (
                                                                        <Link
                                                                            to={`/catalog/${sublink?.name?.split(" ").join("-").toLowerCase()}`}
                                                                            key={i}
                                                                            className="rounded-lg bg-transparent py-4 pl-4 hover:bg-richblack-50 block"
                                                                        >
                                                                            <p>{sublink.name}</p>
                                                                        </Link>
                                                                    ))
                                                                }
                                                            </div>
                                                        ) : (
                                                            <p className="text-center">No Categories Found</p>
                                                        )
                                                    }
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <Link to={link?.path}>
                                            <p className={`${matchRoute(link?.path) ? "text-yellow-25" : "text-richblack-25"}`}>{link.title}</p>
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
        </div>
    )
}

export default Navbar