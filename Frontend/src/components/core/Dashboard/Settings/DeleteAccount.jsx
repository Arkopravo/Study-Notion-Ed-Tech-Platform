import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { deleteProfile } from '../../../../services/operations/SettingsAPI';
import { FiTrash2 } from 'react-icons/fi';
import ConfirmationModal from '../../../common/ConfirmationModal';
import { useState } from 'react';

const DeleteAccount = () => {

    const { token } = useSelector((state) => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    async function handleDeleteAccount() {
        try {
            await dispatch(deleteProfile(token, navigate));
        } catch (error) {
            console.log("ERROR MESSAGE at DeleteAccount component - ", error.message);
        }
    };

    const [confirmationModal, setConfirmationModal] = useState(null);

    return (
        <div>
            <div className="my-10 flex flex-row gap-x-5 rounded-md border border-pink-700 bg-pink-900 p-8 px-12">
                <div className="flex aspect-square h-14 w-14 items-center justify-center rounded-full bg-pink-700">
                    <FiTrash2 className="text-3xl text-pink-200" />
                </div>
                <div className="flex flex-col space-y-2">
                    <h2 className="text-lg font-semibold text-richblack-5">
                        Delete Account
                    </h2>
                    <div className="w-3/5 text-pink-25">
                        <p>Would you like to delete account?</p>
                        <p>
                            This account may contain Paid Courses. Deleting your account is
                            permanent and will remove all the contain associated with it.
                        </p>
                    </div>

                    <button
                        onClick={() => setConfirmationModal({
                            text1: "Are you sure?",
                            text2: "You will be permanently deleting your account.",
                            btn1Text: "Delete",
                            btn2Text: "Cancel",
                            btn1Handler: handleDeleteAccount,
                            btn2Handler: () => setConfirmationModal(null),
                        })}
                        className='w-fit cursor-pointer rounded-md border border-pink-500 bg-yellow-100 px-4 mt-4 mx-0 py-2 text-sm font-medium italic text-black transition-all duration-200'
                    >
                        I want to delete my account.
                    </button>

                    <div>
                        {confirmationModal && (<ConfirmationModal modalData={confirmationModal} />)}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default DeleteAccount;