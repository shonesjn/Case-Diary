import { getFirestore, collection, addDoc, Timestamp, query, where, getDocs, deleteDoc } from "firebase/firestore";
import { sendEmailWithOTP } from '../services/emailService';

const DEV_OTP_STORAGE_KEY = "dev_otp_store";

// Generate a random 6-digit OTP
const generateOTP = () => (100000 + Math.floor(Math.random() * 900000)).toString();

const saveDevOtp = (email, otp) => {
    try {
        const store = JSON.parse(sessionStorage.getItem(DEV_OTP_STORAGE_KEY) || "{}");
        store[email.toLowerCase()] = {
            otp,
            expiresAt: Date.now() + 10 * 60 * 1000
        };
        sessionStorage.setItem(DEV_OTP_STORAGE_KEY, JSON.stringify(store));
    } catch (e) {
        console.warn("Could not save dev OTP to sessionStorage:", e);
    }
};

const verifyDevOtp = (email, userEnteredOTP) => {
    try {
        const store = JSON.parse(sessionStorage.getItem(DEV_OTP_STORAGE_KEY) || "{}");
        const entry = store[email.toLowerCase()];
        if (!entry) return null;
        if (Date.now() > entry.expiresAt) {
            delete store[email.toLowerCase()];
            sessionStorage.setItem(DEV_OTP_STORAGE_KEY, JSON.stringify(store));
            return { success: false, message: "OTP has expired" };
        }
        if (entry.otp !== userEnteredOTP) {
            return { success: false, message: "Invalid OTP" };
        }
        delete store[email.toLowerCase()];
        sessionStorage.setItem(DEV_OTP_STORAGE_KEY, JSON.stringify(store));
        return { success: true, message: "OTP verified successfully" };
    } catch (e) {
        return null;
    }
};

// Store OTP in Firestore (with local dev fallback) and send via EmailJS
export const sendOTPToEmail = async (email) => {
    const otp = generateOTP();
    let storedInFirestore = false;

    try {
        const db = getFirestore();
        const otpRef = collection(db, "public_otps");
        await addDoc(otpRef, {
            email,
            otp: otp.toString(),
            createdAt: Timestamp.now(),
            expiresAt: Timestamp.fromDate(new Date(Date.now() + 10 * 60 * 1000)),
            used: false
        });
        storedInFirestore = true;
    } catch (error) {
        console.warn("Firestore OTP write failed, using local fallback:", error.message);
    }

    // Always store local fallback when Firestore write fails or EmailJS is unavailable
    saveDevOtp(email, otp);

    const emailResult = await sendEmailWithOTP(email, otp);
    const emailSent = typeof emailResult === 'object' ? emailResult.ok : Boolean(emailResult);
    const emailError = typeof emailResult === 'object' ? emailResult.error : '';

    if (emailSent) {
        return {
            success: true,
            emailSent: true,
            message: "OTP sent successfully to your email."
        };
    }

    console.info(`[DEV OTP] EmailJS failed (${emailError}). OTP for ${email}: ${otp} (Firestore stored: ${storedInFirestore})`);
    return {
        success: true,
        emailSent: false,
        emailError,
        devOtp: otp,
        message: "Email service unavailable — use the Dev OTP shown below."
    };
};

// Verify OTP from Firestore or local fallback
export const verifyOTP = async (email, userEnteredOTP) => {
    const trimmedOtp = (userEnteredOTP || "").trim();
    if (!trimmedOtp) {
        return { success: false, message: "Please enter the OTP." };
    }

    try {
        const db = getFirestore();
        const otpRef = collection(db, "public_otps");

        const otpQuery = query(
            otpRef,
            where("email", "==", email),
            where("otp", "==", trimmedOtp),
            where("used", "==", false)
        );

        const querySnapshot = await getDocs(otpQuery);

        if (!querySnapshot.empty) {
            let isValid = false;
            let matchedDoc = null;
            const now = Timestamp.now().toMillis();

            for (const doc of querySnapshot.docs) {
                const data = doc.data();
                if (now < data.expiresAt?.toMillis()) {
                    isValid = true;
                    matchedDoc = doc;
                    break;
                }
            }

            if (isValid && matchedDoc) {
                try {
                    await deleteDoc(matchedDoc.ref);
                } catch (error) {
                    console.warn("Could not delete OTP, but validation successful:", error);
                }
                return { success: true, message: "OTP verified successfully" };
            }
            return { success: false, message: "OTP has expired" };
        }
    } catch (error) {
        console.warn("Firestore OTP verification failed, checking local fallback:", error.message);
    }

    const fallbackResult = verifyDevOtp(email, trimmedOtp);
    if (fallbackResult) {
        return fallbackResult;
    }

    return { success: false, message: "Invalid OTP" };
};
