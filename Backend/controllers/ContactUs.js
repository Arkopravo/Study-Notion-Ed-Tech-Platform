const { contactUsEmail } = require("../mail/templates/contactFormRes");
const mailSender = require("../utils/mailSender");

exports.contactUsController = async (req, res) => {
  try {
    const { email, firstname, lastname, message, phoneNo, countrycode } =
      req.body;
    if (
      !email ||
      !message ||
      !phoneNo ||
      !countrycode ||
      !firstname ||
      !lastname
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields required. Please try again",
      });
    }
    console.log("Req.body -> ", req.body);

    const emailResponse = await mailSender(
      email,
      "Your Data send successfully",
      contactUsEmail(email, firstname, lastname, message, phoneNo, countrycode),
    );
    console.log("Email Response ", emailResponse);
    return res.json({
      success: true,
      message: "Email send successfully",
    });
  } catch (error) {
    console.log("Error at contact Us controller");
    return res.status(500).json({
      success: false,
      message: "Failed to contact Us. Please try again",
      error: error.message,
    });
  }
};
