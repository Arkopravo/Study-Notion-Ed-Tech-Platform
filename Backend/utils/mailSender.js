// const nodemailer = require("nodemailer");

// const mailSender = async (email, title, body) => {
//     try {
//         let transporter = nodemailer.createTransport({
//             host: process.env.SMTP_HOST,
//             auth: {
//                 user: process.env.SMTP_USER,
//                 pass: process.env.SMTP_PASS,
//             },
//         });

//         let info = await transporter.sendMail({
//             from: `Ed-Tech Platform || ${process.env.SMTP_USER}`, // sender address
//             to: `${email}`, // list of recipients
//             subject: `${title}`, // subject line
//             html: `${body}`, // HTML body
//         })

//         console.log("Info -> ", info);
//         return info;
//     } catch (error) {
//         console.error("Error while sending mail at mailSender: ", error);
//         throw error;
//     }
// };

// module.exports = mailSender;








const mailSender = async (email, title, body) => {
    try {
        const response = await fetch(
            "https://api.brevo.com/v3/smtp/email",
            {
                method: "POST",
                headers: {
                    "accept": "application/json",
                    "api-key": process.env.BREVO_API_KEY,
                    "content-type": "application/json",
                },
                body: JSON.stringify({
                    sender: {
                        name: "StudyNotion",
                        email: process.env.BREVO_SENDER_EMAIL,
                    },
                    to: [
                        {
                            email: email,
                        },
                    ],
                    subject: title,
                    htmlContent: body,
                }),
            }
        );

        const result = await response.json();

        if (!response.ok) {
            console.error("Brevo API Error:", result);
            throw new Error(
                result.message || "Email sending failed"
            );
        }

        console.log("Email sent successfully:", result.messageId);

        return result;

    } catch (error) {
        console.error("Error while sending mail:", error);
        throw error;
    }
};

module.exports = mailSender;
