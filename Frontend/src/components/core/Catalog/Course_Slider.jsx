import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination, FreeMode } from 'swiper/modules';
import Course_Card from './Course_Card';
import 'swiper/css';
import 'swiper/css/free-mode';
import 'swiper/css/pagination';

const Course_Slider = ({ courses }) => {
    return (
        <div>
            {
                courses.length ? (
                    <Swiper
                        slidesPerView={1}
                        spaceBetween={25}
                        loop={true}
                        modules={[FreeMode, Pagination]}
                        breakpoints={{
                            1024: {
                                slidesPerView: 3,
                            }
                        }}
                        className='max-h-120'
                    >
                        {
                            courses.map((course, i) => (
                                <SwiperSlide key={i}>
                                    {
                                        <Course_Card course={course} Height={"h-[250px]"} />
                                    }
                                </SwiperSlide>
                            ))
                        }
                    </Swiper>
                ) : (
                    <p className="text-xl text-richblack-5">No Courses Found</p>
                )
            }
        </div>
    )
}

export default Course_Slider;