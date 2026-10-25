/* eslint-disable react-hooks/rules-of-hooks */
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { sidebarLinks } from "../../../data/dashboard-links";
import SidebarLink from "./SidebarLink";
import { logout } from "../../../services/operations/authAPI";
import { VscSignOut } from "react-icons/vsc";
import ConfirmationModal from "../../common/confirmationModal";


import { ACCOUNT_TYPE } from "../../../utils/constants";

const Sidebar = () => {

  const { user, loading: profileLoading } = useSelector((state) => state.profile);
  const { loading: authLoading } = useSelector((state) => state.auth);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [confirmationModal, setConfirmationModal] = useState(null);

  if (profileLoading || authLoading) {
    return (
      <div className="grid h-[calc(100vh-3.5rem)] min-w-55 items-center border-r border-r-richblack-700 bg-richblack-800">
        <div className="spinner"></div>
      </div>
    )
  };

  return (
    <div className="flex h-[calc(100vh-3.5rem)] min-w-55 flex-col border-r border-r-richblack-700 bg-richblack-800 py-10">
      <div className="flex flex-col">
        {
          sidebarLinks.map((link) => {

            console.log("Logged-in user:", user);
            console.log("Account type from DB:", user?.accountType);
            console.log("Student constant:", ACCOUNT_TYPE.STUDENT);
            console.log(
              "Account types match:",
              user?.accountType === ACCOUNT_TYPE.STUDENT
            );
            
            if (link.type && user?.accountType !== link.type) return null
            return (
              <SidebarLink key={link.id} link={link} iconName={link.icon} />
            )
          })
        }
      </div>

      <div className="mx-auto mt-6 mb-6 h-px w-10/12 bg-richblack-700" />
      
      <div className="flex flex-col">
        <SidebarLink link={{ name: "Settings", path: "/dashboard/settings" }} iconName="VscSettingsGear" />
        <button
          onClick={() => setConfirmationModal({
            text1: "Are you sure?",
            text2: "You will be logged out of your account.",
            btn1Text: "Logout",
            btn2Text: "Cancel",
            btn1Handler: () => dispatch(logout(navigate)),
            btn2Handler: () => setConfirmationModal(null),
          })}
          className="px-8 py-2 text-sm font-medium text-richblack-300"
        >
          <div className="flex items-center gap-x-2">
            <VscSignOut className="text-lg" />
            <span>Logout</span>
          </div>
        </button>
      </div>
      {confirmationModal && <ConfirmationModal modalData={confirmationModal} />}
    </div>
    
  )
}

export default Sidebar;