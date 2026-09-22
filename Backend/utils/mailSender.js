const nodemailer = require("nodemailer");
require("dotenv").config();

const mailSender = async (email, title, body) => {
    try {
        let transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });

        let info = await transporter.sendMail({
            from: `Ed-Tech Platform || ${process.env.SMTP_USER}`, // sender address
            to: `${email}`, // list of recipients
            subject: `${title}`, // subject line
            html: `${body}`, // HTML body
        })

        console.log("Info -> ", info);
        return info;
    } catch (error) {
        console.error("Error while sending mail at mailSender: ", error);
        throw error;
    }
};

module.exports = mailSender;