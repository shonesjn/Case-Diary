import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { registerUser, auth } from '../../services/auth';
import { sendOTPToEmail, verifyOTP } from '../../services/firebaseOtpService';
import { signOut } from "firebase/auth";
import axios from "axios"; 

// Styled Components
const Container = styled.div`
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 100vh;
    background-color: #1a237e;
    padding: 1rem;
`;

const SignupBox = styled.div`
    background-color: white;
    padding: 2rem;
    border-radius: 8px;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
    width: 100%;
    max-width: 400px;
    text-align: center;
`;

const Title = styled.h2`
    margin-bottom: 2rem;
    color: #1a237e;
    font-size: 2rem;
    text-align: center;
`;

const Form = styled.form`
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
`;

const InputGroup = styled.div`
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    background-color: #f8f9fa;
    border: 1px solid #ddd;
    border-radius: 5px;
    padding: 10px;
    height: 45px;
    box-sizing: border-box;
    position: relative;
`;

const Input = styled.input`
    border: none;
    background: none;
    width: 100%;
    padding: 5px;
    outline: none;
    font-size: 16px;
    height: 100%;

    &:disabled {
        opacity: 0.7;
        cursor: not-allowed;
    }
`;

const Select = styled.select`
    border: none;
    background: none;
    width: 100%;
    padding: 5px;
    outline: none;
    font-size: 16px;
    height: 100%;
    appearance: none;
    -webkit-appearance: none;
    -moz-appearance: none;
    cursor: pointer;
    color: #333;

    &:focus {
        outline: none;
    }
`;

const SelectWrapper = styled(InputGroup)`
    &::after {
        content: "▼";
        font-size: 12px;
        color: #002855;
        position: absolute;
        right: 15px;
        top: 50%;
        transform: translateY(-50%);
        pointer-events: none;
    }

    option {
        background-color: white;
        color: #333;
        padding: 10px;
    }
`;

const ErrorMessage = styled.span`
    color: #dc3545;
    font-size: 14px;
    margin-top: 5px;
    display: block;
    text-align: left;
    position: absolute;
    top: 100%;
    left: 0;
`;

const GeneralError = styled.div`
    color: #dc3545;
    margin-bottom: 1rem;
    text-align: center;
`;

const PrimaryButton = styled.button`
    width: 100%;
    padding: 0.75rem;
    background-color: #1a237e;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 1.1rem;
    font-weight: 500;
    transition: background-color 0.2s ease;

    &:hover {
        background-color: #3949ab;
    }

    &:disabled {
        background-color: #9fa8da;
        cursor: not-allowed;
    }
`;

const ResendButton = styled.button`
    width: 100%;
    margin-top: 10px;
    padding: 12px;
    background-color: #ff9800;
    color: white;
    border: none;
    border-radius: 5px;
    font-size: 16px;
    cursor: pointer;
    transition: background-color 0.3s;
    margin-bottom: 10px;

    &:hover {
        background-color: #f57c00;
    }

    &:disabled {
        background-color: #ccc;
        cursor: not-allowed;
    }
`;

const LoginLink = styled.p`
    text-align: center;
    margin-top: 20px;
    color: #666;

    span {
        color: #1a237e;
        cursor: pointer;
        text-decoration: underline;
        font-weight: bold;
        padding-left: 5px;

        &:hover {
            color: #3949ab;
        }
    }
`;

const OtpMessage = styled.p`
    margin-top: 15px;
    color: #4CAF50;
    font-size: 0.9rem;
    text-align: center;
`;

const ButtonGroup = styled.div`
    display: flex;
    flex-direction: column;
    gap: 10px;
`;

const SignupPage = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        metamaskAddress: '',
        role: 'Officer' // Default role
    });
    const [errors, setErrors] = useState({});
    const [otp, setOtp] = useState('');
    const [otpSent, setOtpSent] = useState(false);
    const [showOtpField, setShowOtpField] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [resendDisabled, setResendDisabled] = useState(false);
    const [devOtp, setDevOtp] = useState('');
    const [emailError, setEmailError] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevState => ({
            ...prevState,
            [name]: value
        }));
    };

    const validateForm = () => {
        let tempErrors = {};
        if (!formData.username) tempErrors.username = 'Username is required';
        if (!formData.email) {
            tempErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            tempErrors.email = 'Email is invalid';
        }
        if (!formData.password) {
            tempErrors.password = 'Password is required';
        } else if (formData.password.length < 6) {
            tempErrors.password = 'Password must be at least 6 characters';
        }
        if (formData.password !== formData.confirmPassword) {
            tempErrors.confirmPassword = 'Passwords do not match';
        }
        if (!formData.metamaskAddress) tempErrors.metamaskAddress = 'MetaMask address is required';
        if (!formData.role) tempErrors.role = 'Role is required';

        setErrors(tempErrors);
        return Object.keys(tempErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        setIsSubmitting(true);
        try {
            if (showOtpField) {
                // Verify OTP before registering the user
                const otpResult = await verifyOTP(formData.email, otp);
                if (!otpResult?.success) {
                    setErrors(prevErrors => ({ ...prevErrors, otp: otpResult?.message || 'Invalid or expired OTP.' }));
                    return;
                }

                // Store address & assign role on blockchain before Firebase auth state triggers App redirect
                localStorage.setItem("userAddress", formData.metamaskAddress.trim());
                await assignRoleOnBlockchain();

                // Register user in Firebase Auth + Firestore
                await registerUser(
                    formData.username,
                    formData.email,
                    formData.password,
                    formData.metamaskAddress.trim(),
                    formData.role
                );

                await signOut(auth);
                navigate('/login'); // Redirect to login after successful signup
            } else {
                // Send OTP if not already sent
                await sendOtp();
            }
        } catch (error) {
            console.error("Error:", error);
            const friendlyMessage =
                error?.code === 'auth/email-already-in-use'
                    ? 'This email is already registered in Firebase. Please log in instead, or use a different email (e.g. name+test@gmail.com).'
                    : error.message;
            setErrors(prevErrors => ({ ...prevErrors, general: friendlyMessage }));
        } finally {
            setIsSubmitting(false);
        }
    };

    // Function to assign role on blockchain
    const assignRoleOnBlockchain = async () => {
        try {
            // Mapping role names to the correct enum values
            const roleMapping = { "Officer": 1, "Court": 2, "1": 1, "2": 2 };
            const blockchainRole = roleMapping[formData.role]; // Convert role string to enum value
    
            console.log("Sending role assignment request with:", {
                metamaskAddress: formData.metamaskAddress, 
                role: blockchainRole
            });
    
            const response = await axios.post("http://localhost:5000/api/case/assignRoleOnSignup", {
                metamaskAddress: formData.metamaskAddress,
                role: blockchainRole
            });
    
            console.log("Role assigned successfully:", response.data);
        } catch (error) {
            console.error("Blockchain Role Assignment Error:", error);
            setErrors(prevErrors => ({
                ...prevErrors,
                general: error.response?.data?.message || "Failed to assign role on blockchain."
            }));
        }
    };
    

    const sendOtp = async () => {
        if (!validateForm()) return;
        try {
            setIsSubmitting(true);
            const response = await sendOTPToEmail(formData.email);
            if (response?.success) {
                setOtpSent(true);
                setShowOtpField(true);
                setDevOtp(response.devOtp || '');
                setEmailError(response.emailError || '');
                setResendDisabled(true);
                setTimeout(() => setResendDisabled(false), 60000); // Enable resend after 60 sec
            } else {
                setErrors(prevErrors => ({ ...prevErrors, email: response?.message || 'Failed to send OTP. Try again.' }));
            }
        } catch (error) {
            console.error("OTP Error:", error);
            setErrors(prevErrors => ({ ...prevErrors, email: 'Failed to send OTP. Try again.' }));
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Container>
            <SignupBox>
                <Title>Create Account</Title>
                {errors.general && <GeneralError>{errors.general}</GeneralError>}
                
                <Form onSubmit={handleSubmit}>
                    <InputGroup>
                        <Input
                            type="text"
                            name="username"
                            placeholder="Username"
                            value={formData.username}
                            onChange={handleChange}
                        />
                        {errors.username && <ErrorMessage>{errors.username}</ErrorMessage>}
                    </InputGroup>

                    <InputGroup>
                        <Input
                            type="email"
                            name="email"
                            placeholder="Email"
                            value={formData.email}
                            onChange={handleChange}
                            disabled={showOtpField} // Disable email field after OTP is sent
                        />
                        {errors.email && <ErrorMessage>{errors.email}</ErrorMessage>}
                    </InputGroup>

                    <InputGroup>
                        <Input
                            type="password"
                            name="password"
                            placeholder="Password"
                            value={formData.password}
                            onChange={handleChange}
                        />
                        {errors.password && <ErrorMessage>{errors.password}</ErrorMessage>}
                    </InputGroup>

                    <InputGroup>
                        <Input
                            type="password"
                            name="confirmPassword"
                            placeholder="Confirm Password"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                        />
                        {errors.confirmPassword && <ErrorMessage>{errors.confirmPassword}</ErrorMessage>}
                    </InputGroup>

                    <InputGroup>
                        <Input
                            type="text"
                            name="metamaskAddress"
                            placeholder="MetaMask Address"
                            value={formData.metamaskAddress}
                            onChange={handleChange}
                        />
                        {errors.metamaskAddress && <ErrorMessage>{errors.metamaskAddress}</ErrorMessage>}
                    </InputGroup>

                    <SelectWrapper>
                        <Select 
                            name="role" 
                            value={formData.role} 
                            onChange={handleChange}
                        >
                            <option value="Officer">Officer</option>
                            <option value="Court">Court</option>
                            
                        </Select>
                        {errors.role && <ErrorMessage>{errors.role}</ErrorMessage>}
                    </SelectWrapper>

                    {showOtpField && (
                        <InputGroup>
                            <Input
                                type="text"
                                name="otp"
                                placeholder="Enter OTP"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                required
                            />
                            {errors.otp && <ErrorMessage>{errors.otp}</ErrorMessage>}
                        </InputGroup>
                    )}

                    {!showOtpField ? (
                        <PrimaryButton 
                            type="button" 
                            onClick={sendOtp} 
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? 'Sending OTP...' : 'Send OTP'}
                        </PrimaryButton>
                    ) : (
                        <ButtonGroup>
                            <PrimaryButton 
                                type="submit" 
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? 'Verifying...' : 'Verify & Sign Up'}
                            </PrimaryButton>
                            <ResendButton 
                                type="button" 
                                onClick={sendOtp} 
                                disabled={resendDisabled}
                            >
                                {resendDisabled ? 'Resend in 60s' : 'Resend OTP'}
                            </ResendButton>
                        </ButtonGroup>
                    )}
                </Form>

                <LoginLink>
                    Already have an account? <span onClick={() => navigate('/')}>Login</span>
                </LoginLink>
                {otpSent && (
                    <OtpMessage>
                        {devOtp
                            ? `Dev OTP: ${devOtp}${emailError ? ` (EmailJS: ${emailError})` : ''}`
                            : 'OTP sent to your email. Check inbox/spam.'}
                    </OtpMessage>
                )}
            </SignupBox>
        </Container>
    );
};

export default SignupPage;
