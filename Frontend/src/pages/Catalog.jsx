import { useEffect, useState } from 'react';
import { useSelector } from "react-redux";
import { apiConnector } from '../services/apiConnector';
import { categories } from '../services/apis';
import { useParams } from "react-router-dom";
import { getCatalogPageData } from '../services/operations/pageAndComponentDatas';
import Error from "./Error";
import Footer from "../components/common/Footer";
import Course_Slider from '../components/core/Catalog/Course_Slider';
import Course_Card from '../components/core/Catalog/Course_Card';

const Catalog = () => {

  const [catalogPageData, setCatalogPageData] = useState(null);
  const [categoryId, setCategoryId] = useState("");
  const [active, setActive] = useState(1);

  const { loading } = useSelector((state) => state.profile);

  const { catalogName } = useParams();


  useEffect(() => {
    const getCategory = async () => {
      const response = await apiConnector("GET", categories.CATEGORIES_API);
      console.log("CATEGORIES_API response -> ", response);

      // const category_id = response?.data?.data.filter((ct) => ct.name.split(" ").join("-").toLowerCase() === catalogName)[0]._id;
      // console.log("Category_id -> ", category_id);
      // setCategoryId(category_id);

      const category = response?.data?.data.find((category) => category.name.split(" ").join("-").toLowerCase() === catalogName);
      setCategoryId(category._id);      
    }
    getCategory();
  }, [catalogName]);

  useEffect(() => {
    if (!categoryId) {
      return;
    }

    const getCategoryDetails = async () => {
      try {
        const response = await getCatalogPageData(categoryId);
        console.log("getCatalogPageData response -> ", response);
        
        setCatalogPageData(response);
      } catch (error) {
        console.log("Error -> ", error);
      }
    }
    getCategoryDetails();
  }, [categoryId]);

  // console.log("catalogPageData............................ -> ", catalogPageData)

  if (loading || !catalogPageData) {
    return (
      <div className='grid min-h-[calc(100vh-3.5rem)] place-items-center'>
        <div className='Spinner'></div>
      </div>
    )
  }
  if (!loading && !catalogPageData.success) {
    return <Error />
  }

  return (
    <div>
      {/* Hero Section */}
      <div className='box-content bg-richblack-800 px-4'>
        <div className='mx-auto flex min-h-65 max-w-maxContentTab flex-col justify-center gap-4 lg:max-w-maxContent'>
          <p className='text-sm text-richblack-300'>
            {`/ Home / catalog / `}
            <span className='text-yellow-25'>{catalogPageData?.selectedCategoryName}</span>
          </p>
          <p className='text-3xl text-richblack-5'>{catalogPageData?.selectedCourses?.[0]?.courseName}</p>
          <p className='max-w-217.5 text-richblack-200'>{catalogPageData?.selectedCourses?.[0]?.courseDescription}</p>
        </div>
      </div>

      {/* Section 1 */}
      <div className='mx-auto box-content w-full max-w-maxContentTab px-4 py-12 lg:max-w-maxContent'>
        <div className='section_heading'>Courses to get you started</div>
        <div className='my-4 flex border-b border-b-richblack-600 text-sm'>
          <p 
            className={`px-4 py-2 cursor-pointer ${active === 1 ? "border-b border-b-yellow-25 text-yellow-25" : "text-richblack-50"}`}
            onClick={() => setActive(1)}
          >
            Most Popular
          </p>
          <p
            className={`px-4 py-2 cursor-pointer ${active === 2 ? "border-b border-b-yellow-25 text-yellow-25" : "text-richblack-50"}`}
            onClick={() => setActive(2)}
          >
            New
          </p>
        </div>

        <div>
          <Course_Slider courses={catalogPageData?.selectedCourses} />
        </div>
      </div>

      {/* Section 2 */}
      <div className='mx-auto box-content w-full max-w-maxContentTab px-4 py-12 lg:max-w-maxContent'>
        <div className='section_heading'>
          Top Courses in {catalogPageData?.differentCourses?.[0]?.courseName}
        </div>

        <div className='py-8'>
          <Course_Slider courses={catalogPageData?.differentCourses} />
        </div>
      </div>

      {/* Section 3 */}
      <div className='mx-auto box-content w-full max-w-maxContentTab px-4 py-12 lg:max-w-maxContent'>
        <div className='section_heading'> Frequently Bought </div>
        <div className='py-8'>
          <div className='grid grid-cols-1 gap-6 lg:grid-cols-2'>
            {
              catalogPageData?.mostSellingCourses?.slice(0, 4).map((course, i) => (
                <Course_Card course={course} key={i} Height={"h-[400px]"} />
              ))
            }
          </div>
        </div>
      </div>

      <Footer/>
    </div>
  )
}

export default Catalog;
