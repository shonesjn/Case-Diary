require('dotenv').config();
const express = require('express');
const cors = require('cors');
const caseDiaryRoutes = require('./routes/caseDiaryRoutes');
const evidenceRoutes = require('./routes/evidenceRoutes');

const app = express();

app.use(express.json());
app.use(cors()); // Allow frontend to communicate with backend
app.use('/api/case', caseDiaryRoutes);
app.use('/api/evidence', evidenceRoutes);

const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');
const admin = require('firebase-admin');
const crypto = require('crypto');

// Initialize Firebase Admin SDK
const serviceAccount = require("./serviceAccountKey.json"); // Ensure this file exists
admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: "https://your-project-id.firebaseio.com" // Replace with your actual database URL
});

const db = admin.firestore();

app.use(cors());
app.use(bodyParser.json());

// In-memory OTP storage (in production, use a database)
const otpStore = {};

// Configure nodemailer
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
    }
});

// Generate a random 6-digit OTP
function generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

// Send OTP endpoint
app.post('/send-otp', async (req, res) => {
    try {
        const { email } = req.body;
        
        if (!email) {
            return res.status(400).json({ error: 'Email is required' });
        }

        // Generate OTP
        const otp = generateOTP();
        
        // Store OTP with expiry (15 minutes)
        otpStore[email] = {
            otp,
            expiry: Date.now() + 15 * 60 * 1000 // 15 minutes
        };

        // Email content
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'Your OTP for Case Diary System',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
                    <h2 style="color: #1a237e;">Case Diary System - OTP Verification</h2>
                    <p>Your One-Time Password (OTP) for verification is:</p>
                    <h1 style="color: #1a237e; font-size: 32px; letter-spacing: 5px; text-align: center; margin: 30px 0; padding: 10px; background-color: #f5f5f5; border-radius: 5px;">${otp}</h1>
                    <p>This OTP is valid for 15 minutes.</p>
                    <p>If you did not request this OTP, please ignore this email.</p>
                    <p style="margin-top: 30px; font-size: 12px; color: #757575;">This is an automated email. Please do not reply.</p>
                </div>
            `
        };

        // Send email
        await transporter.sendMail(mailOptions);

        res.status(200).json({ message: 'OTP sent successfully to your email' });
    } catch (error) {
        console.error('Error sending OTP:', error);
        res.status(500).json({ error: 'Failed to send OTP' });
    }
});

// Verify OTP endpoint
app.post('/verify-otp', (req, res) => {
    try {
        const { email, otp } = req.body;
        
        if (!email || !otp) {
            return res.status(400).json({ error: 'Email and OTP are required' });
        }

        // Check if OTP exists and is valid
        const otpData = otpStore[email];
        
        if (!otpData) {
            return res.status(400).json({ error: 'No OTP found for this email' });
        }
        
        if (Date.now() > otpData.expiry) {
            delete otpStore[email]; // Clean up expired OTP
            return res.status(400).json({ error: 'OTP has expired' });
        }
        
        if (otpData.otp !== otp) {
            return res.status(400).json({ error: 'Invalid OTP' });
        }
        
        // OTP is valid, clean up
        delete otpStore[email];
        
        res.status(200).json({ message: 'OTP verified successfully' });
    } catch (error) {
        console.error('Error verifying OTP:', error);
        res.status(500).json({ error: 'Failed to verify OTP' });
    }
});

// User registration endpoint
app.post('/register', (req, res) => {
    try {
        const { username, email, password, metamaskAddress, role } = req.body;
        
        // In a real application, you would save this data to a database
        console.log('Registering user:', { username, email, metamaskAddress, role });
        
        res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        console.error('Error registering user:', error);
        res.status(500).json({ error: 'Failed to register user' });
    }
});

// Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
