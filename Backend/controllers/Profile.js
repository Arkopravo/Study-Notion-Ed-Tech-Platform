const Profile = require("../models/Profile");
const User = require("../models/User");

exports.updateProfile = async (req, res) => {
    try {
        const {dateOfBirth="", gender, about="", contactNumber} = req.body;
        const id = req.user.id;
        if(!contactNumber || !gender || !id) {
            return res.status(400).json({
                success: false,
                message: "All fields erequired",
            });
        }

        const userDetails = await User.findById(id);
        const profileId = userDetails.additionalDetails;

        const profileDetails = await Profile.findById(profileId);
        profileDetails.dateOfBirth = dateOfBirth;
        profileDetails.about = about;
        profileDetails.gender = gender;
        profileDetails.contactNumber = contactNumber;
        await profileDetails.save();

        return res.status(200).json({
            success: false,
            message: "Profile updated successfully.",
            profileDetails
        });
    } catch(error) {
        console.log("Error at update profile controller");
        return res.status(500).json({
            success: false,
            message: "Failed to update profile. Please try again",
            error: error.message,
        });
    }
}