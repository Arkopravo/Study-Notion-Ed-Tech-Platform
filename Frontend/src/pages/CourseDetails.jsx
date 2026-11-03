import React from 'react'

const CourseDetails = () => {

    const handleBuyCourse = () => {

    };

    return (
        <div className='flec items-center'>
            <button onClick={() => handleBuyCourse()} className='bg-yellow-50 p-6 mt-10'>Buy Now</button>
        </div>
    )
}

export default CourseDetails;