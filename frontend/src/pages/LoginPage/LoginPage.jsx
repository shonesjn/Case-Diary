import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import axios from 'axios';
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, setPersistence, browserLocalPersistence } from "firebase/auth";
import { getFirestore, collection, query, where, getDocs } from "firebase/firestore";
import { sendOTPToEmail, verifyOTP } from '../../services/firebaseOtpService';
import { loginUser } from '../../services/auth';

// Styled Components matching CaseSecure design tokens
const PageWrapper = styled.div`
  position: relative;
  min-height: 100vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px;
  gap: 24px;
  background-color: #182078;
  color: #1b1b21;
  font-family: 'Recursive', sans-serif;
  -webkit-font-smoothing: antialiased;

  @media (min-width: 768px) {
    padding: 48px;
  }
`;

const BackdropImage = styled.img`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  pointer-events: none;
`;

const BackdropOverlay = styled.div`
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 20% 20%, rgba(132, 141, 231, 0.22), transparent 50%),
    radial-gradient(circle at 80% 80%, rgba(0, 5, 95, 0.5), transparent 55%),
    rgba(24, 32, 120, 0.68);
  pointer-events: none;
`;

const BrandHeader = styled.header`
  position: relative;
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const BrandIconBox = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background-color: #00055f;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(132, 141, 231, 0.3);
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.2);

  .material-symbols-outlined {
    font-size: 22px;
    color: #ffffff;
  }
`;

const BrandText = styled.div`
  display: flex;
  flex-direction: column;
`;

const BrandTitle = styled.span`
  font-family: 'Archivo', sans-serif;
  font-size: 16px;
  line-height: 24px;
  font-weight: 600;
  color: #ffffff;
  letter-spacing: -0.01em;
`;

const BrandSubtitle = styled.span`
  font-family: 'Recursive', sans-serif;
  font-size: 12px;
  line-height: 16px;
  font-weight: 500;
  letter-spacing: 0.2px;
  color: #bdc2ff;
`;

const MainSection = styled.main`
  position: relative;
  z-index: 10;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const LoginCard = styled.article`
  width: 100%;
  max-width: 28rem;
  border-radius: 16px;
  border: 1px solid #c6c5d3;
  background-color: #ffffff;
  padding: 32px;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.14), 0 4px 6px -4px rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
  gap: 24px;
  box-sizing: border-box;
`;

const CardHeader = styled.header`
  display: flex;
  flex-direction: column;
  gap: 4px;

  h2 {
    margin: 0;
    font-family: 'Archivo', sans-serif;
    font-size: 28px;
    line-height: 36px;
    letter-spacing: -0.25px;
    font-weight: 700;
    color: #00055f;
  }

  p {
    margin: 0;
    font-size: 14px;
    line-height: 20px;
    color: #464651;
  }
`;

const StyledForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const FieldLabel = styled.label`
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 100%;
`;

const LabelRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`;

const LabelText = styled.span`
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  letter-spacing: 0.1px;
  color: #1b1b21;
`;

const ForgotLink = styled.button`
  background: none;
  border: none;
  padding: 0;
  font-family: 'Recursive', sans-serif;
  font-size: 12px;
  line-height: 16px;
  font-weight: 500;
  color: #00055f;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }

  &:focus-visible {
    outline: none;
    box-shadow: 0 0 0 2px #00055f;
    border-radius: 4px;
  }
`;

const InputWrapper = styled.div`
  position: relative;
  display: flex;
  align-items: center;

  .input-icon {
    position: absolute;
    left: 12px;
    font-size: 18px;
    color: #767683;
    pointer-events: none;
  }
`;

const StyledInput = styled.input`
  width: 100%;
  box-sizing: border-box;
  border-radius: 8px;
  border: 1px solid #c6c5d3;
  background-color: #ffffff;
  padding: 12px ${props => (props.$hasRightAction ? '48px' : '16px')} 12px 40px;
  font-family: 'Recursive', sans-serif;
  font-size: 14px;
  line-height: 20px;
  color: #1b1b21;
  transition: border-color 100ms ease-out, box-shadow 100ms ease-out;

  &::placeholder {
    color: #767683;
  }

  &:focus {
    outline: none;
    border-color: #00055f;
    box-shadow: 0 0 0 2px rgba(0, 5, 95, 0.2);
  }
`;

const EyeButton = styled.button`
  position: absolute;
  right: 6px;
  width: 36px;
  height: 36px;
  border-radius: 8px;
  border: none;
  background: transparent;
  color: #464651;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 100ms ease-out, color 100ms ease-out;

  .material-symbols-outlined {
    font-size: 18px;
  }

  &:hover {
    background-color: #efedf5;
    color: #1b1b21;
  }

  &:focus-visible {
    outline: none;
    box-shadow: 0 0 0 2px #00055f;
  }
`;

const OtpPanel = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  border-radius: 8px;
  border: 1px solid #c6c5d3;
  background-color: #f5f2fa;
  padding: 16px;
`;

const OtpHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`;

const OtpTitle = styled.span`
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  color: #00055f;
`;

const OtpBadge = styled.span`
  font-family: 'Source Code Pro', monospace;
  font-size: 11px;
  line-height: 16px;
  font-weight: 500;
  color: #464651;
`;

const OtpInput = styled.input`
  width: 100%;
  box-sizing: border-box;
  border-radius: 8px;
  border: 1px solid #c6c5d3;
  background-color: #ffffff;
  padding: 10px 16px;
  font-family: 'Source Code Pro', monospace;
  font-size: 13px;
  line-height: 18px;
  font-weight: 500;
  letter-spacing: 0.14em;
  color: #1b1b21;
  transition: border-color 100ms ease-out, box-shadow 100ms ease-out;

  &::placeholder {
    color: #767683;
  }

  &:focus {
    outline: none;
    border-color: #00055f;
    box-shadow: 0 0 0 2px rgba(0, 5, 95, 0.2);
  }
`;

const OtpHintRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
`;

const OtpHintText = styled.span`
  font-size: 12px;
  line-height: 16px;
  color: #464651;
`;

const DevOtpBanner = styled.div`
  margin-top: 2px;
  padding: 6px 10px;
  border-radius: 6px;
  background-color: #e8f5e9;
  border: 1px solid #a5d6a7;
  color: #1b5e20;
  font-family: 'Source Code Pro', monospace;
  font-size: 12px;
  font-weight: 500;
`;

const ResendLink = styled.button`
  background: none;
  border: none;
  padding: 0;
  font-family: 'Recursive', sans-serif;
  font-size: 12px;
  font-weight: 600;
  color: #00055f;
  cursor: pointer;

  &:hover:not(:disabled) {
    text-decoration: underline;
  }

  &:disabled {
    color: #767683;
    cursor: not-allowed;
  }
`;

const PrimaryButton = styled.button`
  width: 100%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 24px;
  border-radius: 8px;
  border: none;
  background-color: #00055f;
  color: #ffffff;
  font-family: 'Recursive', sans-serif;
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  letter-spacing: 0.1px;
  cursor: pointer;
  transition: background-color 100ms ease-out, opacity 100ms ease-out;

  &:hover {
    background-color: #182078;
  }

  &:active {
    opacity: 0.9;
  }

  &:focus-visible {
    outline: none;
    box-shadow: 0 0 0 2px #ffffff, 0 0 0 4px #00055f;
  }
`;

const Divider = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;

  &::before,
  &::after {
    content: '';
    height: 1px;
    flex: 1;
    background-color: #c6c5d3;
  }

  span {
    font-size: 12px;
    line-height: 16px;
    font-weight: 500;
    color: #464651;
  }
`;

const WalletSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const MetaMaskButton = styled.button`
  width: 100%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 24px;
  border-radius: 8px;
  border: none;
  background-color: #974800;
  color: #ffffff;
  font-family: 'Recursive', sans-serif;
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  letter-spacing: 0.1px;
  cursor: pointer;
  transition: opacity 100ms ease-out;

  .material-symbols-outlined {
    font-size: 18px;
  }

  &:hover {
    opacity: 0.94;
  }

  &:active {
    opacity: 0.88;
  }

  &:focus-visible {
    outline: none;
    box-shadow: 0 0 0 2px #ffffff, 0 0 0 4px #974800;
  }
`;

const WalletStatus = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  border-radius: 8px;
  background-color: #f5f2fa;
  padding: 8px 16px;
  border: 1px solid #c6c5d3;

  .wallet-label {
    font-size: 12px;
    line-height: 16px;
    font-weight: 500;
    color: #464651;
  }

  .wallet-addr {
    font-family: 'Source Code Pro', monospace;
    font-size: 13px;
    line-height: 18px;
    font-weight: 500;
    color: #00055f;
  }
`;

const CardFooter = styled.footer`
  padding-top: 12px;
  border-top: 1px solid #c6c5d3;
  text-align: center;

  p {
    margin: 0;
    font-size: 14px;
    line-height: 20px;
    color: #464651;
  }

  button {
    background: none;
    border: none;
    padding: 0;
    margin-left: 4px;
    font-family: 'Recursive', sans-serif;
    font-size: 14px;
    font-weight: 600;
    color: #00055f;
    cursor: pointer;

    &:hover {
      text-decoration: underline;
    }

    &:focus-visible {
      outline: none;
      box-shadow: 0 0 0 2px #00055f;
      border-radius: 4px;
    }
  }
`;

const LoadingState = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #182078;
  color: #ffffff;
  font-family: 'Recursive', sans-serif;
  font-size: 16px;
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
  const [emailError, setEmailError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showBackdropImg, setShowBackdropImg] = useState(true);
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
      setEmailError(response.emailError || '');
      setResendDisabled(true);
      setTimeout(() => setResendDisabled(false), 60000);
    } else {
      alert(response.message);
    }
  };

  const [userAddress, setUserAddress] = useState(() => localStorage.getItem('userAddress') || null);

  const ensureGanacheNetwork = async () => {
    const ganachChainIdHex = '0x539'; // 1337
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: ganachChainIdHex }],
      });
    } catch (switchError) {
      // 4902 = network not added yet in MetaMask
      if (switchError.code === 4902) {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [
            {
              chainId: ganachChainIdHex,
              chainName: 'Ganache Local',
              rpcUrls: ['http://127.0.0.1:7545'],
              nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 },
            },
          ],
        });
      } else {
        console.warn('Could not switch MetaMask to Ganache Local (1337):', switchError);
      }
    }
  };

  const connectMetaMask = async () => {
    try {
      if (!window.ethereum) {
        alert('Please install the MetaMask browser extension first!');
        return;
      }

      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const address = accounts[0];
      setUserAddress(address);
      localStorage.setItem('userAddress', address);

      await ensureGanacheNetwork();

      // Verify wallet is registered on-chain (IO/Judge or Admin)
      let onChainRole = 0;
      let isAdmin = false;
      try {
        const [roleRes, adminRes] = await Promise.all([
          axios.get(`http://localhost:5000/api/case/userRole/${address}`),
          axios.get('http://localhost:5000/api/case/getAdmins'),
        ]);
        onChainRole = Number(roleRes.data?.role || 0);
        const admins = adminRes.data?.admins || [];
        isAdmin = admins.some((a) => a.toLowerCase() === address.toLowerCase());
      } catch (apiErr) {
        console.warn('Could not verify wallet role against backend:', apiErr);
      }

      if (onChainRole === 0 && !isAdmin) {
        alert(`This MetaMask wallet (${address}) is not registered on the smart contract yet.\nPlease switch to your imported Officer wallet (0x29d4...61c6) in MetaMask, or Sign Up with this address first.`);
        return;
      }

      // Sign a message to prove wallet ownership
      const message = `Sign in to CaseSecure Case Diary\nWallet: ${address}\nTime: ${new Date().toISOString()}`;
      await window.ethereum.request({
        method: 'personal_sign',
        params: [message, address],
      });

      localStorage.setItem('walletAuth', address);
      window.dispatchEvent(new Event('auth-change'));
      navigate(onChainRole === 0 && isAdmin ? '/admin-dashboard' : '/dashboard');
    } catch (error) {
      console.error('Error connecting to MetaMask:', error);
      if (error?.code !== 4001) {
        alert(error?.message || 'Failed to sign in with MetaMask.');
      }
    }
  };

  const formatWalletAddress = (addr) => {
    if (!addr || addr.length < 12) return addr;
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  if (loading) {
    return <LoadingState>Loading CaseSecure...</LoadingState>;
  }

  return (
    <PageWrapper>
      {showBackdropImg && (
        <BackdropImage
          src="https://lh3.googleusercontent.com/aida/ALJJyrDDbq3sXEbV2Po4oqN9qNUnJZnScGrLcfurgFk5erQ4ft0KeajHTwIxOLxAobZEo2n73pJ3U5W4o98ytYfvOdGCz8gYsdVv49VpiaAZa5-ZP1VzvFmPcjOrAk9KRNnCwHIK5pO2g3PqBssO_xWrAMj0mikVJRUwhrGIYbRqI20Wr5NHMwhMGXzg9-JS1A4y0PUYRHagDjQUnXvPzGL3UhN1nBEben5J9rouHtgMIiAnfKDRFgZlJQsV8gjbOq3BNn6b"
          alt=""
          aria-hidden="true"
          onError={() => setShowBackdropImg(false)}
        />
      )}
      <BackdropOverlay aria-hidden="true" />

      <BrandHeader>
        <BrandIconBox>
          <span className="material-symbols-outlined" aria-hidden="true">shield_lock</span>
        </BrandIconBox>
        <BrandText>
          <BrandTitle>CaseSecure</BrandTitle>
          <BrandSubtitle>Blockchain Case Diary</BrandSubtitle>
        </BrandText>
      </BrandHeader>

      <MainSection>
        <LoginCard>
          <CardHeader>
            <h2>Login Details</h2>
            <p>
              Enter your officer credentials to receive a one-time passcode, or connect your MetaMask wallet.
            </p>
          </CardHeader>

          <StyledForm onSubmit={handleSubmit}>
            <FieldLabel htmlFor="username">
              <LabelText>Username or Email</LabelText>
              <InputWrapper>
                <span className="material-symbols-outlined input-icon" aria-hidden="true">badge</span>
                <StyledInput
                  type="text"
                  id="username"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  required
                  autoComplete="username"
                  placeholder="officer.username or email"
                />
              </InputWrapper>
            </FieldLabel>

            <FieldLabel htmlFor="password">
              <LabelRow>
                <LabelText>Password</LabelText>
                <ForgotLink
                  type="button"
                  onClick={() => alert('Please contact your department administrator to reset your password.')}
                >
                  Forgot password?
                </ForgotLink>
              </LabelRow>
              <InputWrapper>
                <span className="material-symbols-outlined input-icon" aria-hidden="true">lock</span>
                <StyledInput
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  $hasRightAction
                />
                <EyeButton
                  type="button"
                  onClick={() => setShowPassword(prev => !prev)}
                  aria-label="Toggle password visibility"
                >
                  <span className="material-symbols-outlined" aria-hidden="true">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </EyeButton>
              </InputWrapper>
            </FieldLabel>

            {showOtpField && (
              <OtpPanel>
                <OtpHeader>
                  <OtpTitle>Enter 6-Digit OTP</OtpTitle>
                  <OtpBadge>Expires 10:00</OtpBadge>
                </OtpHeader>
                <OtpInput
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  id="otp"
                  name="otp"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  required
                  placeholder="Enter 6-digit code"
                />
                <OtpHintRow>
                  <OtpHintText>
                    {otpSent ? 'OTP dispatched to your registered email.' : 'Enter your verification code.'}
                  </OtpHintText>
                  <ResendLink
                    type="button"
                    onClick={sendOtp}
                    disabled={resendDisabled}
                  >
                    {resendDisabled ? 'Resend in 60s' : 'Resend OTP'}
                  </ResendLink>
                </OtpHintRow>
                {devOtp && (
                  <DevOtpBanner>
                    Dev OTP: {devOtp}
                    {emailError ? ` (EmailJS: ${emailError})` : ''}
                  </DevOtpBanner>
                )}
              </OtpPanel>
            )}

            {!showOtpField ? (
              <PrimaryButton type="button" onClick={sendOtp}>
                Send OTP
              </PrimaryButton>
            ) : (
              <PrimaryButton type="submit">
                Verify &amp; Login
              </PrimaryButton>
            )}
          </StyledForm>

          <Divider>
            <span>or sign with wallet</span>
          </Divider>

          <WalletSection>
            <MetaMaskButton type="button" onClick={connectMetaMask}>
              <span className="material-symbols-outlined" aria-hidden="true">account_balance_wallet</span>
              <span>{userAddress ? 'Sign In with MetaMask' : 'Connect MetaMask'}</span>
            </MetaMaskButton>

            {userAddress && (
              <WalletStatus>
                <span className="wallet-label">Connected Wallet</span>
                <span className="wallet-addr">{formatWalletAddress(userAddress)}</span>
              </WalletStatus>
            )}
          </WalletSection>

          <CardFooter>
            <p>
              Don&apos;t have an account?
              <button type="button" onClick={() => navigate('/signup')}>
                Sign Up
              </button>
            </p>
          </CardFooter>
        </LoginCard>
      </MainSection>
    </PageWrapper>
  );
};

export default LoginPage;
