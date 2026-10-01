const Profile = require("../models/Profile");
const User = require("../models/User");

exports.updateProfile = async (req, res) => {
    try {
        const { dateOfBirth = "", gender, about = "", contactNumber } = req.body;
        const id = req.user.id;
        if (!contactNumber || !gender || !id) {
            return res.status(400).json({
                success: false,
                message: "All fields erequired",
            });
        }

        const userDetails = await User.findById(id);
        if (!userDetails) { 
            return res.status(404).json({ 
                success: false, 
                message: "User not found", 
            }); 
        }
        const profileId = await Profile.findById(userDetails.additionalDetails);
        if (!profileDetails) { 
            return res.status(404).json({ 
                success: false, 
                message: "Profile not found", 
            }); 
        }

        const profileDetails = await Profile.findById(profileId);
        profileDetails.dateOfBirth = dateOfBirth;
        profileDetails.about = about;
        profileDetails.gender = gender;
        profileDetails.contactNumber = contactNumber;
        await profileDetails.save();

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully.",
            profileDetails,
        });
    } catch (error) {
        console.log("Error at update profile controller");
        return res.status(500).json({
            success: false,
            message: "Failed to update profile. Please try again",
            error: error.message,
        });
    }
};

exports.deleteAccount = async (req, res) => {
    try {
        const id = req.user.id;

        const userDetails = await User.findById(id);
        if (!userDetails) {
            return res.status(404).json({ 
                success: false, 
                message: "User not found" 
            });
        }

        await Profile.findByIdAndDelete({_id: userDetails.additionalDetails});

        await User.findByIdAndDelete({_id: id});

        // To do: unenroll user from enrolled courses
        // To do: schedule delete task
        // To do: cronjob - schedule task

        return res.status(200).json({
            success: true,
            message: "Account deleted successfully.",
        });
    } catch (error) {
        console.log("Error at delete Account controller");
        return res.status(500).json({
            success: false,
            message: "Failed to delete Account. Please try again",
            error: error.message,
        });
    }
};

exports.getAllUserDetails = async (req, res) => {
    try {
        const id = req.user.id;
        const userDetails = await User.findById(id).populate("additionalDetails").exec();
        return res.status(200).json({
            success: true,
            message: "User data fetched successfully",
            data: userDetails,
        })
    } catch(error) {
        console.log("Error at get All User Details controller");
        return res.status(500).json({
            success: false,
            message: "Failed to get all user details. Please try again",
            error: error.message,
        });
    }
}