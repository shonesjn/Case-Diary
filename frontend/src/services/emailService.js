import emailjs from 'emailjs-com';

// Initialize EmailJS directly (replace with your actual EmailJS credentials)
const EMAILJS_USER_ID = "c3VjV6GxiglASbrIv"; // Your EmailJS User ID
const EMAILJS_SERVICE_ID = "service_u0ujy9b"; // Your EmailJS Service ID
const EMAILJS_TEMPLATE_ID = "template_7dgn76j"; // Your EmailJS Template ID

// Initialize EmailJS with your User ID
emailjs.init(EMAILJS_USER_ID);

export const sendEmailWithOTP = async (email, otp) => {
  try {
    // Prepare template parameters
    const templateParams = {
      to_email: email,
      otp: otp,
      to_name: email.split('@')[0], // Extract part of email as the name
    };

    // Send email using EmailJS
    const response = await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams);

    console.log('Email sent successfully:', response);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    if (error.text) {
      console.error('Error details:', error.text);
    }
    return false; // Return false to handle errors gracefully
  }
};
