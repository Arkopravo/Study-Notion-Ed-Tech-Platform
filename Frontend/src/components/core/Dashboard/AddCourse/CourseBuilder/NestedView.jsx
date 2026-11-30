import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RxDropdownMenu } from "react-icons/rx";
import { MdEdit } from "react-icons/md";
import { RiDeleteBin6Line } from "react-icons/ri";
import { AiFillCaretDown } from "react-icons/ai";
import { FaPlus } from "react-icons/fa";
import SubSectionModal from './SubSectionModal';
import ConfirmationModal from '../../../../common/ConfirmationModal';
import { deleteSection, deleteSubSection } from '../../../../../services/operations/courseDetailsAPI';
import { setCourse } from '../../../../../slices/courseSlice';

const NestedView = ({ handleChangeEditSectionName }) => {

    const { course } = useSelector((state) => state.course);
    const { token } = useSelector((state) => state.auth);

    const dispatch = useDispatch();

    const [addSubSection, setAddSubsection] = useState(null);
    const [viewSubSection, setViewSubSection] = useState(null);
    const [editSubSection, setEditSubSection] = useState(null);
    // to keep track of confirmation modal
    const [confirmationModal, setConfirmationModal] = useState(null);

    const handleDeleleSection = async (sectionId) => {
        const result = await deleteSection({sectionId, courseId: course._id, token});
        if(result) {
            dispatch(setCourse(result));
        }
        setConfirmationModal(null);
    };

    const handleDeleteSubSection = async (subSectionId, sectionId) => {
        const result = await deleteSubSection({subSectionId, sectionId, token});
        if(result) {
            // update course structure
            const updatedCourseContent = course.courseContent.map((section) => section._id === sectionId ? result : section);
            const updatedCourse = {...course, courseContent: updatedCourseContent};
            dispatch(setCourse(updatedCourse));
        }
        setConfirmationModal(null);
    };


    return (
        <div>
            <div className='rounded-lg bg-richblack-700 p-6 px-8' id="nestedViewContainer">
                {
                    course?.courseContent?.map((section) => (
                        <details key={section._id} open>
                            <summary className='flex cursor-pointer border-b-richblack-600 border-b-2 py-2 items-center justify-between'>
                                <div className='flex items-center gap-x-3'>
                                    <RxDropdownMenu className="text-2xl text-richblack-50"/>
                                    <p className='font-semibold text-richblack-50'>{section?.sectionName}</p>
                                </div>

                                <div className='flex items-center gap-x-3'>
                                    <button
                                        onClick={() => handleChangeEditSectionName(section._id, section.sectionName)}
                                    >
                                        <MdEdit className="text-xl text-richblack-300"/>
                                    </button>
                                    <button
                                        onClick={() => setConfirmationModal({
                                            text1: "Delete this Section?",
                                            text2: "All the lectures in this section will be deleted",
                                            btn1Handler: () => handleDeleleSection(section._id),
                                            btn1Text: "Delete",
                                            btn2Handler: () => setConfirmationModal(null),
                                            btn2Text: "Cancel",
                                        })}
                                    >
                                        <RiDeleteBin6Line className="text-xl text-richblack-300"/>
                                    </button>
                                    <span className='font-medium text-richblack-300'>|</span>
                                    <AiFillCaretDown className='text-xl text-richblack-300' />
                                </div>
                            </summary>

                            <div className='px-6 pb-4'>
                                {/* Render all the subsections within a section */}
                                {
                                    section?.subSection?.map((data) => (
                                        <div 
                                            key={data?._id}
                                            onClick={() => setViewSubSection(data)} 
                                            className='flex cursor-pointer items-center justify-between gap-x-3 border-b-2 border-b-richblack-600'
                                        >
                                            <div className='flex items-center gap-x-3 py-2'>
                                                <RxDropdownMenu className='text-2xl text-richblack-50'/>
                                                <p className='font-semibold text-richblack-50'>{data.title}</p>
                                            </div>  

                                            <div
                                                onClick={(e) => e.stopPropagation()} 
                                                className='flex items-center gap-x-3'
                                            >
                                                <button
                                                    onClick={() => setEditSubSection({...data, sectionId: section._id})}
                                                >
                                                    <MdEdit className="text-xl text-richblack-300"/>
                                                </button>
                                                <button
                                                    onClick={() => setConfirmationModal({
                                                        text1: "Delete this Sub-Section?",
                                                        text2: "This lecture will be Deleted",
                                                        btn1Text: "Delete",
                                                        btn2Text: "Cancel",
                                                        btn1Handler: () => handleDeleteSubSection(data._id, section._id),
                                                        btn2Handler: () => setConfirmationModal(null)
                                                    })}
                                                >
                                                    <RiDeleteBin6Line className="text-xl text-richblack-300"/>
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                }
                                {/* Add new lecture to Section */}
                                <button
                                    onClick={() => setAddSubsection(section._id)}
                                    className='mt-3 flex items-center gap-x-1 text-yellow-50'
                                >
                                    <FaPlus className='text-lg' />
                                    <p>Add Lecture</p>
                                </button>
                            </div>
                        </details>
                    ))
                }
            </div>
            {/* Modal Display */}
            {
                addSubSection ? (
                    <SubSectionModal modalData={addSubSection} setModalData={setAddSubsection} add={true}/>
                ) : viewSubSection ? (
                    <SubSectionModal modalData={viewSubSection} setModalData={setViewSubSection} view={true}/>
                ) : editSubSection ? (
                    <SubSectionModal modalData={editSubSection} setModalData={setEditSubSection} edit={true}/>
                ) : (
                    <></>
                )
            }

            {/* Confirmation modal */}
            {
                confirmationModal ? (<ConfirmationModal modalData={confirmationModal} />) : (<></>)
            }
        </div>
    ) 
}

export default NestedView;