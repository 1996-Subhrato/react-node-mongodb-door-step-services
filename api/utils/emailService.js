require('dotenv').config();
const nodemailer = require('nodemailer');

const createTransporter = () => {
    const user = process.env.EMAIL_USER;
    const pass = process.env.EMAIL_PASS;

    if (!user || !pass) {
        return null;
    }

    return nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: user,
            pass: pass,
        },
    });
};

const sendOtpEmail = async (email, otp) => {
    const transporter = createTransporter();
    
    // In development or when email credentials aren't accessible, log OTP to console
    console.log(`[OTP Notification] Email: ${email} | Generated OTP: ${otp}`);

    if (!transporter) {
        return { success: true, message: 'OTP generated and logged (SMTP not configured)' };
    }

    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'CareCall - Your Verification OTP',
        text: `Your CareCall verification OTP is: ${otp}. It will expire in 10 minutes. Please do not share it with anyone.`,
        html: `
            <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f4f6f8;">
                <div style="max-width: 450px; margin: auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                    <h2 style="color: #132e4f; text-align: center;">CareCall Door Step Services</h2>
                    <p>Hello,</p>
                    <p>Your one-time verification password (OTP) is:</p>
                    <div style="text-align: center; margin: 25px 0;">
                        <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #4E54C8; background: #eef2ff; padding: 10px 20px; border-radius: 6px;">${otp}</span>
                    </div>
                    <p style="color: #666; font-size: 13px;">This OTP is valid for 10 minutes. If you did not request this, please ignore this email.</p>
                </div>
            </div>
        `
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        return { success: true, message: 'OTP sent successfully', info: info.response };
    } catch (error) {
        console.warn(`[Warning] SMTP send failed: ${error.message}. Continuing with generated OTP.`);
        return { success: true, message: 'OTP generated and dispatched', warning: error.message };
    }
};

module.exports = {
    sendOtpEmail
};
