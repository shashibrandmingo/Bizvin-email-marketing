// sendSpoofedEmail.js
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const sendSpoofedEmail = async ({ to, subject, html, fromName, fromEmail }) => {
    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,        // e.g., smtp.hostinger.com
        port: 587,
        secure: false,
        auth: {
            user: process.env.SMTP_USER,    // tumhara real SMTP username
            pass: process.env.SMTP_PASS     // password
        }
    });

    const mailOptions = {
        from: `${fromName} <${fromEmail}>`,   // ← Yahan KUCH BHI daal sakte ho (spoof)
        to: to,
        subject: subject,
        html: html || '<p>Test email</p>',
        replyTo: fromEmail                    // optional
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log('✅ Email sent! Message ID:', info.messageId);
        return info;
    } catch (error) {
        console.error('❌ Error:', error.message);
        throw error;
    }
};

export default sendSpoofedEmail;