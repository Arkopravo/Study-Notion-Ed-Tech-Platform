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










const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: 587,
    secure: false,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS?.replace(/\s+/g, ""),
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 20000,
});

const mailSender = async (email, title, body) => {
    try {
        const info = await transporter.sendMail({
            from: `Ed-Tech Platform <${process.env.SMTP_USER}>`,
            to: email,
            subject: title,
            html: body,
        });

        console.log("Email sent:", info.messageId);
        return info;

    } catch (error) {
        console.error("Mail sending failed:", error);
        throw error;
    }
};

module.exports = mailSender;
