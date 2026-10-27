/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
import { MdClear } from "react-icons/md"; 
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";


const RequirementsField = ({ name, label, register, setValue, errors, getValues, }) => {

    const [requirement, setRequirement] = useState("");
    const [requirementList, setRequirementList] = useState([]);

    const {editCourse, course} = useSelector((state) =>state.course);

    useEffect(() => {
        if(editCourse) {
            setRequirementList(course?.instructions);
        }
        register(name, { required: true, validate: (value) => value.length > 0 });
    }, []);

    useEffect(() => {
        setValue(name, requirementList)
    }, [requirementList])

    const handleAddRequirement = () => {
        if(requirement) {
            setRequirementList([...requirementList, requirement]);
            setRequirement("");
        }
    };

    const handleRemoveRequirement = (index) => {
        let updatedRequirements = [...requirementList];
        updatedRequirements.splice(index, 1);
        setRequirementList(updatedRequirements);
    };

    return (
        <div className="flex flex-col space-y-2">
            <label className="text-sm text-richblack-5" htmlFor={name}>
                {label} <sup className="text-pink-200">*</sup>
            </label>

            <div className="flex flex-col items-start space-y-2">
                <input
                    type="text"
                    id={name}
                    value={requirement}
                    onChange={(e) => setRequirement(e.target.value)}
                    className="form-style w-full h-12"
                />
                <button
                    type="button"
                    onClick={handleAddRequirement}
                    className="font-semibold text-yellow-50 cursor-pointer"
                >
                    Add
                </button>
            </div>

            {
                requirementList.length > 0 && (
                    <ul className="mt-2 list-inside list-disc">
                        {
                            requirementList.map((requirement, index) => (
                                <li key={index} className="flex items-center text-richblack-5">
                                    <span>{requirement}</span>
                                    <button
                                        className="ml-2 cursor-pointer rounded-md p-2 text-pure-greys-300 transition-all duration-200 hover:bg-red-600! hover:text-white"
                                        type="button"
                                        onClick={() => handleRemoveRequirement(index)}
                                    >
                                        <MdClear />
                                    </button>
                                </li>
                            ))
                        }
                    </ul>
                )
            }
            {
                errors[name] && (
                    <span className="ml-2 text-xs tracking-wide text-pink-200">
                        {label} is required
                    </span>
                )
            }
        </div>
    )
}

export default RequirementsField;