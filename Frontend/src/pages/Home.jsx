import { Link } from "react-router-dom";
import {FaArrowRight} from "react-icons/fa";
import HighlightText from "../components/core/HomePage/HighlightText";
import CTAButton from "../components/core/HomePage/Button";
import Banner from "../assets/Images/banner.mp4";
import CodeBlocks from "../components/core/HomePage/CodeBlocks";
import Footer from "../components/common/Footer";

const Home = () => {
  return (
    <div>
       {/* section 1 */}
       <div className='relative mx-auto flex w-11/12 max-w-maxContent flex-col items-center justify-between gap-8 text-white'>

        {/* Become instructor button */}
        <Link to={"/signup"}>
          <div className="group mx-auto mt-16 w-fit rounded-full bg-richblack-800 p-1 font-bold text-richblack-200 drop-shadow-[0_1.5px_rgba(255,255,255,0.25)] transition-all duration-200 hover:scale-95 hover:drop-shadow-none">
            <div className="flex flex-row items-center gap-2 rounded-full px-10 py-1.25 transition-all duration-200 group-hover:bg-richblack-900">
              <p>Become an Instructor</p> <FaArrowRight/>
            </div>
          </div>
        </Link>

        {/* Heading */}
        <div className="text-center text-4xl font-semibold">
          Empower Your Future with 
          <HighlightText text={"coding skills"} />
        </div>

        {/* Sub-Heading */}
        <div className="-mt-3 w-[90%] text-center text-lg font-bold text-richblack-300">
          With our online coding courses, you can learn at your own pace, from
          anywhere in the world, and get access to a wealth of resources,
          including hands-on projects, quizzes, and personalized feedback from
          instructors.
        </div>

        {/* call to action button */}
        <div className="mt-8 flex flex-row gap-7">
          <CTAButton active={true} linkto={"/signup"}>
            Learn More
          </CTAButton>

          <CTAButton active={false} linkto={"/login"}>
            Book a Demo
          </CTAButton>
        </div>

        {/* Video */}
        <div className="mx-3 my-7 shadow-2xl shadow-blue-200">
          <video  
            className="shadow-[20px_20px_rgba(255,255,255)]"
            muted
            loop
            autoPlay
          >
            <source src={Banner} type="video/mp4"/>
          </video>
        </div>

        {/* code section 1 */}
        <div>
          <CodeBlocks 
            position={"lg:flex-row"} 
            heading={
                      <div className="text-4xl font-semibold">
                        Unlock your
                        <HighlightText text={"coding potential"} /> with our online courses.
                      </div>
                    } 
            subHeading={"Our courses are designed and taught by industry experts who have years of experience in coding and are passionate about sharing their knowledge with you."}
            ctabtn1={{
                btnText: "Try it Yourself",
                link: "/signup",
                active: true,
              }} 
            ctabtn2={{
                btnText: "Learn More",
                link: "/login",
                active: false,
              }} 
            codeblock={`<!DOCTYPE html>\n <html lang="en">\n<head>\n<title>This is myPage</title>\n</head>\n<body>\n<h1><a href="/">Header</a></h1>\n<nav> <a href="/one">One</a> <a href="/two">Two</a> <a href="/three">Three</a>\n</nav>\n</body>`} 
            backgroundGradient={<div className="codeblock1 absolute"></div>} 
            codeColor={"text-yellow-25"} 
          />
        </div>

        {/* code section 2 */}
        <div>
          <CodeBlocks 
            position={"lg:flex-row-reverse"} 
            heading={
                      <div className="w-full text-4xl font-semibold lg:w-[50%]">
                        Start
                        <HighlightText text={"coding in seconds"} />
                      </div>
                    } 
            subHeading={"Go ahead, give it a try. Our hands-on learning environment means you'll be writing real code from your very first lesson."}
            ctabtn1={{
                btnText: "Continue Lesson",
                link: "/signup",
                active: true,
              }} 
            ctabtn2={{
                btnText: "Learn More",
                link: "/login",
                active: false,
              }} 
            codeblock={`import React from "react";\n import CTAButton from "./Button";\nimport TypeAnimation from "react-type";\nimport { FaArrowRight } from "react-icons/fa";\n\nconst Home = () => {\nreturn (\n<div>Home</div>\n)\n}\nexport default Home;`} 
            backgroundGradient={<div className="codeblock2 absolute"></div>} 
            codeColor={"text-white"} 
          />
        </div>
        
       </div>

       {/* section 2 */}

       {/* section 3 */}

       {/* footer */}
       <Footer/>
    </div>
  )
}

export default Home;
