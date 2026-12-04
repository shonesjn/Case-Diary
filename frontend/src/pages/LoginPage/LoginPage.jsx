import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, setPersistence, browserLocalPersistence } from "firebase/auth";
import { getFirestore, collection, query, where, getDocs } from "firebase/firestore";
import { sendOTPToEmail, verifyOTP } from '../../services/firebaseOtpService';
import { loginUser } from '../../services/auth';

// Styled Components
const LoginContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #1a237e;
  padding: 1rem;
`;

const LoginBox = styled.div`
  background-color: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  width: 100%;
  max-width: 400px;
  text-align: center;
  
  h2 {
    margin-bottom: 2rem;
    color: #1a237e;
    font-size: 2rem;
  }
`;

const InputGroup = styled.div`
  margin-bottom: 1.5rem;
  text-align: left;
  
  label {
    display: block;
    margin-bottom: 0.25rem;
    color: #333;
    font-size: 1rem;
    font-weight: 500;
    text-align: left;
    padding: 0;
    border: none;
    background: none;
  }
  
  input {
    width: 100%;
    padding: 0.75rem;
    border: none;
    border-bottom: 1px solid #ccc;
    border-radius: 4px;
    font-size: 1rem;
    
    &:focus {
      outline: none;
      border-bottom-color: #1a237e;
    }
  }
  
  & + & {
    margin-top: 15px;
  }
`;

const LoginButton = styled.button`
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
`;

const MetaMaskButton = styled.button`
  width: 100%;
  margin-top: 10px;
  padding: 0.75rem;
  background-color: #f6851b;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1.1rem;
  font-weight: 500;
  transition: background-color 0.2s ease;
  
  &:hover {
    background-color: #e2761b;
  }
`;

const ResendButton = styled.button`
  width: 100%;
  margin-top: 10px;
  padding: 0.75rem;
  background-color: #ff9800;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 500;
  transition: background-color 0.2s ease;
  margin-bottom: 10px;
  
  &:hover {
    background-color: #f57c00;
  }
  
  &:disabled {
    background-color: #ccc;
    cursor: not-allowed;
  }
`;

const OtpMessage = styled.p`
  margin-top: 15px;
  color: #4CAF50;
  font-size: 0.9rem;
  text-align: center;
`;

const SignupLink = styled.p`
  text-align: center;
  color: #333;
  font-size: 1rem;
  display: block;
  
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

const LoginPage = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [showOtpField, setShowOtpField] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(true);
  const [resendDisabled, setResendDisabled] = useState(false);
  const [devOtp, setDevOtp] = useState('');
  const navigate = useNavigate();
  const auth = getAuth();

  useEffect(() => {
    setPersistence(auth, browserLocalPersistence)
      .then(() => console.log("Session persistence set"))
      .catch((error) => console.error("Persistence error:", error));

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // Check user role in Firestore
        try {
          const db = getFirestore();
          const userQuery = query(collection(db, "users"), where("email", "==", user.email));
          const userSnapshot = await getDocs(userQuery);
          
          if (!userSnapshot.empty) {
            const userData = userSnapshot.docs[0].data();
            const userRole = userData.role;
            
            // Redirect based on role
            if (userRole === 'Admin') {
              navigate('/admin-dashboard');
            } else {
              navigate('/dashboard');
            }
          } else {
            navigate('/dashboard'); // Default fallback
          }
        } catch (error) {
          console.error("Error checking user role:", error);
          navigate('/dashboard'); // Default fallback
        }
      } else {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [auth, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value
    }));
  };

  const resolveUserByIdentifier = async (identifier) => {
    const trimmed = (identifier || '').trim();
    if (!trimmed) return null;

    const db = getFirestore();
    const usersRef = collection(db, "users");
    const field = trimmed.includes('@') ? "email" : "username";
    const userSnapshot = await getDocs(query(usersRef, where(field, "==", trimmed)));

    if (!userSnapshot.empty) {
      return userSnapshot.docs[0].data();
    }
    if (trimmed.includes('@')) {
      return { email: trimmed };
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); // Prevent default form submission

    const userDoc = await resolveUserByIdentifier(formData.username);
    if (!userDoc?.email) {
      alert('Username not found. Please check and try again.');
      return;
    }
    const email = userDoc.email;

    if (showOtpField) {
      const verificationResult = await verifyOTP(email, otp);

      if (!verificationResult.success) {
        alert(verificationResult.message);
        return;
      }

      try {
        const user = await loginUser(email, formData.password);
        if (user) {
          if (userDoc.metamaskAddress && !localStorage.getItem('userAddress')) {
            localStorage.setItem('userAddress', userDoc.metamaskAddress);
          }
          navigate(userDoc.role === 'Admin' ? '/admin-dashboard' : '/dashboard');
        }
      } catch (error) {
        alert("Invalid password or login failed. Please try again.");
        console.error("Login error after OTP verification:", error);
      }
    } else {
      try {
        await signInWithEmailAndPassword(auth, email, formData.password);
        await sendOtp();
      } catch (error) {
        console.error('Login error:', error.message);
        alert('Invalid username or password');
      }
    }
  };

  const sendOtp = async () => {
    if (!formData.username.trim() || !formData.password) {
      alert('Please enter both username (or email) and password first.');
      return;
    }

    const userDoc = await resolveUserByIdentifier(formData.username);
    if (!userDoc?.email) {
      alert('Username not found. Please check and try again.');
      return;
    }

    const response = await sendOTPToEmail(userDoc.email);
    if (response.success) {
      setOtpSent(true);
      setShowOtpField(true);
      setDevOtp(response.devOtp || '');
      setResendDisabled(true);
      setTimeout(() => setResendDisabled(false), 60000);
    } else {
      alert(response.message);
    }
  };

  const [userAddress, setUserAddress] = useState(null);

const connectMetaMask = async () => {
  try {
    if (window.ethereum) {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const address = accounts[0]; // Get the first account
      setUserAddress(address); // Store in state
      localStorage.setItem('userAddress', address); // Store in local storage for persistence
      console.log('Connected to MetaMask:', address);
    } else {
      alert('Please install MetaMask!');
    }
  } catch (error) {
    console.error('Error connecting to MetaMask:', error);
  }
};


  if (loading) {
    return <p>Loading...</p>;
  }

  return (
    <LoginContainer>
      <LoginBox>
        <h2>Login Details</h2>
        <form onSubmit={handleSubmit}>
          <InputGroup>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
              placeholder="Username or Email"
            />
          </InputGroup>
          <InputGroup>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="Password"
            />
          </InputGroup>
          {showOtpField && (
            <InputGroup>
              <input
                type="text"
                id="otp"
                name="otp"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
                placeholder="Enter OTP sent to your email"
              />
            </InputGroup>
          )}
          {!showOtpField ? (
            <LoginButton type="button" onClick={sendOtp}>
              Send OTP
            </LoginButton>
          ) : (
            <>
              <LoginButton type="submit">
                Verify & Login
              </LoginButton>
              <ResendButton 
                type="button" 
                onClick={sendOtp} 
                disabled={resendDisabled}
              >
                {resendDisabled ? 'Resend in 60s' : 'Resend OTP'}
              </ResendButton>
            </>
          )}
          <MetaMaskButton type="button" onClick={connectMetaMask}>
            Connect MetaMask
          </MetaMaskButton>
        </form>
        {otpSent && (
          <OtpMessage>
            {devOtp
              ? `Email delivery unavailable — Dev OTP: ${devOtp}`
              : 'OTP has been sent to your registered email address.'}
          </OtpMessage>
        )}
        <SignupLink>
          Don't have an account? <span onClick={() => navigate('/signup')}>Sign Up</span>
        </SignupLink>
      </LoginBox>
    </LoginContainer>
  );
};

export default LoginPage;
