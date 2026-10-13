import { Link, matchPath, useLocation } from "react-router-dom";
import logo from "../../assets/Logo/Logo-Full-Light.png";
import { NavbarLinks } from "../../data/navbar-links";
import { BsChevronDown } from "react-icons/bs"

const Navbar = () => {

    const location = useLocation();
    const matchRoute = (route) => {
        return matchPath({path: route}, location.pathname);
    }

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
                                            </div>
                                        </div>
                                    ) : (
                                        <Link to={link?.path}>
                                            <p className={`${matchRoute(link?.path)? "text-yellow-25" : "text-richblack-25"}`}>{link.title}</p>
                                        </Link>
                                    )
                                }
                            </li>
                        ))}
                    </ul>
                </nav>

                {/* Login/signup/dashboard */}
                <div className="hidden items-center gap-x-4 md:flex">
                    
                </div>

            </div>
        </div>
    )
}

export default Navbar