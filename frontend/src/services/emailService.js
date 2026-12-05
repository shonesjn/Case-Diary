import emailjs from 'emailjs-com';

// Initialize EmailJS directly
const EMAILJS_USER_ID = "SvCffdBwVmoC25iXD"; // Your EmailJS User ID
const EMAILJS_SERVICE_ID = "service_nwjan4e"; // Your EmailJS Service ID
const EMAILJS_TEMPLATE_ID = "template_t00f0gj"; // Your EmailJS Template ID

// Initialize EmailJS with your User ID
emailjs.init(EMAILJS_USER_ID);

export const sendEmailWithOTP = async (email, otp) => {
  try {
    // Prepare template parameters (include common aliases for EmailJS templates)
    const name = email.split('@')[0];
    const templateParams = {
      to_email: email,
      email: email,
      otp: otp,
      passcode: otp,
      to_name: name,
      name: name,
    };

    // Send email using EmailJS
    const response = await emailjs.send(
      EMAILJS_SERVICE_ID,
      EMAILJS_TEMPLATE_ID,
      templateParams,
      EMAILJS_USER_ID
    );

    console.log('Email sent successfully:', response);
    return { ok: true };
  } catch (error) {
    const errorMsg = error?.text || error?.message || 'Unknown EmailJS error';
    console.error('Error sending email:', errorMsg, error);
    return { ok: false, error: errorMsg };
  }
};
