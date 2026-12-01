import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import axios from 'axios';
import { logoutUser, auth, db } from '../../services/auth.js';
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
import LiveClock from '../../components/LiveClock.jsx';

// Styled Components matching CaseSecure Access Logs design
const Shell = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #fbf8ff;
  color: #1b1b21;
  font-family: 'Recursive', sans-serif;
  -webkit-font-smoothing: antialiased;

  @media (min-width: 768px) {
    flex-direction: row;
  }
`;

const CommandRail = styled.aside`
  width: 100%;
  flex-shrink: 0;
  background-color: #182078;
  color: #ffffff;
  padding: 24px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 32px;
  box-sizing: border-box;

  @media (min-width: 768px) {
    width: 16rem;
  }
`;

const RailTop = styled.div`
  display: flex;
  flex-direction: column;
  gap: 32px;
`;

const BrandRow = styled.div`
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
`;

const BrandSubtitle = styled.span`
  font-size: 12px;
  line-height: 16px;
  font-weight: 500;
  letter-spacing: 0.2px;
  color: #bdc2ff;
`;

const NavList = styled.nav`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const NavButton = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  border-radius: 8px;
  border: none;
  font-family: 'Recursive', sans-serif;
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  letter-spacing: 0.1px;
  text-align: left;
  cursor: pointer;
  transition: background-color 100ms ease-out, color 100ms ease-out;

  background-color: ${props => (props.$active ? '#00055f' : 'transparent')};
  color: ${props => (props.$active ? '#ffffff' : '#bdc2ff')};

  .material-symbols-outlined {
    font-size: 18px;
  }

  &:hover {
    background-color: ${props => (props.$active ? '#00055f' : 'rgba(0, 5, 95, 0.6)')};
    color: #ffffff;
  }
`;

const NodeStatusFooter = styled.div`
  padding-top: 16px;
  border-top: 1px solid rgba(132, 141, 231, 0.25);
  display: flex;
  flex-direction: column;
  gap: 4px;

  .status-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
  }

  .status-label {
    font-size: 12px;
    line-height: 16px;
    font-weight: 500;
    color: #bdc2ff;
  }

  .status-badge {
    font-family: 'Source Code Pro', monospace;
    font-size: 11px;
    line-height: 16px;
    font-weight: 500;
    color: #4ba299;
  }

  .block-label {
    font-family: 'Source Code Pro', monospace;
    font-size: 11px;
    line-height: 16px;
    color: #bdc2ff;
  }
`;

const MainSurface = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 24px;
  min-width: 0;
  box-sizing: border-box;
`;

const TopHeaderBar = styled.header`
  position: relative;
  z-index: 20;
  border-radius: 12px;
  background-color: #182078;
  color: #ffffff;
  padding: 16px 24px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
`;

const OfficerMenuWrapper = styled.div`
  position: relative;
`;

const OfficerMenuButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 8px;
  border: none;
  background-color: #00055f;
  color: #ffffff;
  font-family: 'Recursive', sans-serif;
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  cursor: pointer;

  .material-symbols-outlined {
    font-size: 18px;
  }

  &:hover {
    opacity: 0.94;
  }
`;

const OfficerDropdown = styled.div`
  position: absolute;
  right: 0;
  top: 100%;
  margin-top: 8px;
  width: 16rem;
  border-radius: 12px;
  border: 1px solid #c6c5d3;
  background-color: #ffffff;
  color: #1b1b21;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.16);
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  z-index: 50;

  .user-meta {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding-bottom: 8px;
    border-bottom: 1px solid #c6c5d3;
  }

  .user-name {
    font-size: 14px;
    font-weight: 600;
    color: #1b1b21;
  }

  .user-sub {
    font-family: 'Source Code Pro', monospace;
    font-size: 11px;
    color: #464651;
    word-break: break-all;
  }

  .wallet-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    padding: 4px 0;
  }

  .wallet-label {
    font-size: 12px;
    font-weight: 500;
    color: #464651;
  }

  .wallet-addr {
    font-family: 'Source Code Pro', monospace;
    font-size: 11px;
    color: #00055f;
  }

  .logout-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding-top: 8px;
    border-top: 1px solid #c6c5d3;
    background: none;
    border-left: none;
    border-right: none;
    border-bottom: none;
    color: #ba1a1a;
    font-family: 'Recursive', sans-serif;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    text-align: left;

    .material-symbols-outlined {
      font-size: 18px;
    }

    &:hover {
      text-decoration: underline;
    }
  }
`;

const MainContent = styled.main`
  display: flex;
  flex-direction: column;
  gap: 24px;
  flex: 1;
`;

const TabBar = styled.div`
  display: flex;
  align-items: center;
  gap: 24px;
  border-bottom: 1px solid #c6c5d3;
`;

const TabButton = styled.button`
  padding: 0 8px 12px 8px;
  background: none;
  border: none;
  border-bottom: 2px solid ${props => (props.$active ? '#00055f' : 'transparent')};
  font-family: 'Recursive', sans-serif;
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  color: ${props => (props.$active ? '#00055f' : '#464651')};
  cursor: pointer;
  transition: color 100ms ease-out, border-color 100ms ease-out;

  &:hover {
    color: ${props => (props.$active ? '#00055f' : '#1b1b21')};
  }
`;

const PanelStack = styled.section`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const FirCard = styled.article`
  border-radius: 12px;
  border: 1px solid #c6c5d3;
  background-color: #ffffff;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const FirCardTop = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;

  .left-col {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .meta-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

  .fir-id {
    font-family: 'Archivo', sans-serif;
    font-size: 16px;
    line-height: 24px;
    font-weight: 600;
    color: #1b1b21;
  }

  .fir-sub {
    font-size: 14px;
    color: #464651;
  }

  .auth-count {
    font-family: 'Source Code Pro', monospace;
    font-size: 11px;
    color: #464651;
  }
`;

const PrimaryButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: ${props => (props.$compact ? '8px 16px' : '10px 16px')};
  border-radius: 8px;
  border: none;
  background-color: #00055f;
  color: #ffffff;
  font-family: 'Recursive', sans-serif;
  font-size: ${props => (props.$compact ? '12px' : '14px')};
  font-weight: 600;
  cursor: pointer;

  .material-symbols-outlined {
    font-size: ${props => (props.$compact ? '16px' : '18px')};
  }

  &:hover:not(:disabled) {
    background-color: #182078;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const AccessTableWrap = styled.div`
  border-radius: 8px;
  border: 1px solid #c6c5d3;
  background-color: #f5f2fa;
  overflow: hidden;

  .scroll-wrap {
    overflow-x: auto;
  }

  table {
    width: 100%;
    text-align: left;
    border-collapse: collapse;
  }

  thead tr {
    background-color: #efedf5;
    color: #464651;
  }

  th {
    padding: 10px 16px;
    font-size: 12px;
    font-weight: 500;
  }

  tbody tr {
    border-top: 1px solid #c6c5d3;
  }

  td {
    padding: 12px 16px;
    font-size: 14px;
  }

  .wallet-cell {
    font-family: 'Source Code Pro', monospace;
    font-size: 12px;
    color: #00055f;
  }

  .role-pill {
    display: inline-block;
    padding: 2px 8px;
    border-radius: 9999px;
    background-color: #efedf5;
    color: #1b1b21;
    font-size: 12px;
    font-weight: 500;
  }

  .tx-cell {
    font-family: 'Source Code Pro', monospace;
    font-size: 12px;
    color: #464651;
  }

  .empty-cell {
    padding: 16px;
    text-align: center;
    font-size: 14px;
    color: #464651;
  }
`;

const RevokeButton = styled.button`
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px solid rgba(186, 26, 26, 0.4);
  background-color: transparent;
  color: #ba1a1a;
  font-family: 'Recursive', sans-serif;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;

  &:hover:not(:disabled) {
    background-color: #ffdad6;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const OtherFirCard = styled.article`
  border-radius: 12px;
  border: 1px solid #c6c5d3;
  background-color: #ffffff;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;

  .left-col {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .top-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .fir-id {
    font-family: 'Archivo', sans-serif;
    font-size: 16px;
    font-weight: 600;
    color: #1b1b21;
  }

  .role-badge {
    padding: 2px 10px;
    border-radius: 9999px;
    background-color: #00332f;
    color: #4ba299;
    font-size: 12px;
    font-weight: 500;
  }

  .owner-text {
    font-size: 14px;
    color: #464651;
  }

  .right-col {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 6px;
  }

  .tx-text {
    font-family: 'Source Code Pro', monospace;
    font-size: 12px;
    color: #00055f;
  }
`;

const EmptyBox = styled.div`
  border-radius: 12px;
  border: 1px solid #c6c5d3;
  background-color: #ffffff;
  padding: 32px 16px;
  text-align: center;
  color: #464651;
  font-size: 14px;
`;

const ErrorBanner = styled.div`
  border-radius: 8px;
  border: 1px solid #f2b8b5;
  background-color: #ffdad6;
  color: #93000a;
  padding: 12px 16px;
  font-size: 14px;
`;

const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 50;
  background-color: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
`;

const ModalCard = styled.div`
  width: 100%;
  max-width: 28rem;
  border-radius: 12px;
  border: 1px solid #c6c5d3;
  background-color: #ffffff;
  padding: 32px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.25);
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const ModalHeader = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;

  .title-col {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  h2 {
    margin: 0;
    font-family: 'Archivo', sans-serif;
    font-size: 22px;
    line-height: 28px;
    font-weight: 600;
    color: #00055f;
  }

  .fir-tag {
    font-family: 'Source Code Pro', monospace;
    font-size: 12px;
    color: #464651;
  }
`;

const CloseIconBtn = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 8px;
  border: none;
  background: transparent;
  color: #464651;
  cursor: pointer;

  &:hover {
    background-color: #efedf5;
  }
`;

const ModalForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const ModalField = styled.label`
  display: flex;
  flex-direction: column;
  gap: 6px;

  span {
    font-size: 14px;
    font-weight: 600;
    color: #1b1b21;
  }

  input, select {
    border-radius: 8px;
    border: 1px solid #c6c5d3;
    background-color: #ffffff;
    padding: 10px 16px;
    font-family: ${props => (props.$mono ? "'Source Code Pro', monospace" : "'Recursive', sans-serif")};
    font-size: 14px;
    color: #1b1b21;

    &::placeholder {
      color: #767683;
    }

    &:focus {
      outline: none;
      border-color: #00055f;
      box-shadow: 0 0 0 2px rgba(0, 5, 95, 0.2);
    }
  }
`;

const ModalActions = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  padding-top: 8px;
`;

const CancelButton = styled.button`
  padding: 10px 16px;
  border-radius: 8px;
  border: 1px solid #c6c5d3;
  background-color: #ffffff;
  color: #1b1b21;
  font-family: 'Recursive', sans-serif;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    background-color: #f5f2fa;
  }
`;

const AccessLogsPage = () => {
  const navigate = useNavigate();
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [activeTab, setActiveTab] = useState('myFirs');
  const [officerAddress, setOfficerAddress] = useState(() => localStorage.getItem('userAddress') || '');
  const [officerName, setOfficerName] = useState('Investigating Officer');
  const [officerEmail, setOfficerEmail] = useState('');

  const [myFirs, setMyFirs] = useState([]);
  const [otherFirs, setOtherFirs] = useState([]);
  const [expandedMap, setExpandedMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');

  const [grantModalFir, setGrantModalFir] = useState(null);
  const [grantWallet, setGrantWallet] = useState('');
  const [grantNote, setGrantNote] = useState('');
  const [grantSubmitting, setGrantSubmitting] = useState(false);
  const [grantError, setGrantError] = useState('');

  const resolveOfficerProfile = useCallback(async () => {
    let addr = localStorage.getItem('userAddress') || '';
    const currentUser = auth.currentUser;

    if (currentUser) {
      if (currentUser.email) setOfficerEmail(currentUser.email);
      try {
        const snap = await getDoc(doc(db, 'users', currentUser.uid));
        if (snap.exists()) {
          const data = snap.data();
          if (data.username) setOfficerName(data.username);
          if (!addr && data.metamaskAddress) {
            addr = data.metamaskAddress;
            localStorage.setItem('userAddress', addr);
          }
        } else if (currentUser.email) {
          const q = query(collection(db, 'users'), where('email', '==', currentUser.email));
          const qSnap = await getDocs(q);
          if (!qSnap.empty) {
            const data = qSnap.docs[0].data();
            if (data.username) setOfficerName(data.username);
            if (!addr && data.metamaskAddress) {
              addr = data.metamaskAddress;
              localStorage.setItem('userAddress', addr);
            }
          }
        }
      } catch (err) {
        console.warn('Could not load user profile from Firestore:', err);
      }
    }

    if (addr) setOfficerAddress(addr);
    return addr;
  }, []);

  const loadAccessData = useCallback(async () => {
    setLoading(true);
    setPageError('');
    try {
      const addr = await resolveOfficerProfile();
      if (!addr) {
        setPageError('Officer wallet address not found. Please connect MetaMask or log in again.');
        setLoading(false);
        return;
      }

      const [firsRes, logsRes] = await Promise.all([
        axios.get(`http://localhost:5000/api/case/getFIRsByOfficer?address=${addr}`),
        axios.get(`http://localhost:5000/api/case/getAccessLogs/${addr}`)
      ]);

      const firNumbers = firsRes.data?.firs || [];
      const firAccess = logsRes.data?.firAccess || {};
      const grantedToMe = logsRes.data?.grantedToMe || [];

      const enriched = firNumbers.map((num) => ({
        number: String(num),
        accessList: firAccess[String(num)] || []
      }));

      setMyFirs(enriched);
      setOtherFirs(grantedToMe);
      if (enriched.length > 0) {
        setExpandedMap(prev => (Object.keys(prev).length === 0 ? { [enriched[0].number]: true } : prev));
      }
    } catch (err) {
      console.error('Error loading access logs:', err);
      setPageError(
        err.response?.data?.error ||
        err.response?.data?.message ||
        'Cannot connect to backend server (http://localhost:5000).'
      );
    } finally {
      setLoading(false);
    }
  }, [resolveOfficerProfile]);

  useEffect(() => {
    loadAccessData();
  }, [loadAccessData]);

  const handleOpenGrantModal = (firNumber) => {
    setGrantModalFir(firNumber);
    setGrantWallet('');
    setGrantNote('');
    setGrantError('');
  };

  const handleGrantSubmit = async (e) => {
    e.preventDefault();
    const targetWallet = grantWallet.trim();
    if (!grantModalFir || !targetWallet) return;

    setGrantSubmitting(true);
    setGrantError('');
    try {
      await axios.post('http://localhost:5000/api/case/grantAccessToFIR', {
        firNumber: grantModalFir,
        user: targetWallet
      });
      setExpandedMap(prev => ({ ...prev, [grantModalFir]: true }));
      setGrantModalFir(null);
      await loadAccessData();
    } catch (err) {
      console.error('Error granting access:', err);
      setGrantError(
        err.response?.data?.error ||
        err.response?.data?.message ||
        'Failed to grant access. Ensure the target wallet is registered as IO or Judge.'
      );
    } finally {
      setGrantSubmitting(false);
    }
  };

  const handleRevokeAccess = async (firNumber, targetWallet) => {
    try {
      await axios.post('http://localhost:5000/api/case/revokeAccessToFIR', {
        firNumber,
        user: targetWallet
      });
      await loadAccessData();
    } catch (err) {
      console.error('Error revoking access:', err);
      alert(err.response?.data?.error || err.response?.data?.message || 'Failed to revoke access.');
    }
  };

  const formatAddress = (addr) => {
    if (!addr || addr.length < 12) return addr || 'Not connected';
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  return (
    <Shell>
      {/* Persistent Left Navigation Sidebar */}
      <CommandRail>
        <RailTop>
          <BrandRow>
            <BrandIconBox>
              <span className="material-symbols-outlined" aria-hidden="true">shield_lock</span>
            </BrandIconBox>
            <BrandText>
              <BrandTitle>Case Diary</BrandTitle>
              <BrandSubtitle>CaseSecure Ledger</BrandSubtitle>
            </BrandText>
          </BrandRow>

          <NavList aria-label="Case Diary Navigation">
            <NavButton type="button" onClick={() => navigate('/dashboard')}>
              <span className="material-symbols-outlined" aria-hidden="true">folder_open</span>
              <span>Cases</span>
            </NavButton>

            <NavButton type="button" onClick={() => navigate('/evidence')}>
              <span className="material-symbols-outlined" aria-hidden="true">verified_user</span>
              <span>Evidence Vault</span>
            </NavButton>

            <NavButton type="button" onClick={() => navigate('/verify-evidence')}>
              <span className="material-symbols-outlined" aria-hidden="true">fact_check</span>
              <span>Verify Evidence</span>
            </NavButton>

            <NavButton type="button" $active onClick={() => navigate('/access-logs')}>
              <span className="material-symbols-outlined" aria-hidden="true">description</span>
              <span>Access Logs</span>
            </NavButton>

            <NavButton type="button" onClick={() => navigate('/transfer-case')}>
              <span className="material-symbols-outlined" aria-hidden="true">swap_horiz</span>
              <span>Transfer Case</span>
            </NavButton>
          </NavList>
        </RailTop>

        <NodeStatusFooter>
          <div className="status-row">
            <span className="status-label">Precinct Node</span>
            <span className="status-badge">SYNCED</span>
          </div>
          <span className="block-label">GANACHE :7545 · CHAIN #1337</span>
        </NodeStatusFooter>
      </CommandRail>

      {/* Main Workspace Area */}
      <MainSurface>
        {/* Top Header Bar */}
        <TopHeaderBar>
          <LiveClock />

          <OfficerMenuWrapper>
            <OfficerMenuButton
              type="button"
              aria-expanded={showProfileDropdown}
              onClick={() => setShowProfileDropdown(prev => !prev)}
            >
              <span className="material-symbols-outlined" aria-hidden="true">account_circle</span>
              <span>{officerName}</span>
              <span className="material-symbols-outlined" aria-hidden="true">arrow_drop_down</span>
            </OfficerMenuButton>

            {showProfileDropdown && (
              <OfficerDropdown>
                <div className="user-meta">
                  <span className="user-name">{officerName}</span>
                  <span className="user-sub">{officerEmail || 'Investigating Officer'}</span>
                </div>
                <div className="wallet-row">
                  <span className="wallet-label">MetaMask</span>
                  <span className="wallet-addr">{formatAddress(officerAddress)}</span>
                </div>
                <button
                  type="button"
                  className="logout-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    logoutUser(navigate);
                  }}
                >
                  <span className="material-symbols-outlined" aria-hidden="true">logout</span>
                  <span>Sign Out</span>
                </button>
              </OfficerDropdown>
            )}
          </OfficerMenuWrapper>
        </TopHeaderBar>

        {/* Tabs & Panels */}
        <MainContent>
          <TabBar role="tablist" aria-label="FIR Access Scope">
            <TabButton
              type="button"
              role="tab"
              aria-selected={activeTab === 'myFirs'}
              $active={activeTab === 'myFirs'}
              onClick={() => setActiveTab('myFirs')}
            >
              My FIRs
            </TabButton>
            <TabButton
              type="button"
              role="tab"
              aria-selected={activeTab === 'otherFirs'}
              $active={activeTab === 'otherFirs'}
              onClick={() => setActiveTab('otherFirs')}
            >
              Other FIRs
            </TabButton>
          </TabBar>

          {pageError && <ErrorBanner role="alert">{pageError}</ErrorBanner>}

          {activeTab === 'myFirs' && (
            <PanelStack>
              {loading ? (
                <EmptyBox>Loading your on-chain FIR permissions...</EmptyBox>
              ) : myFirs.length > 0 ? (
                myFirs.map((fir) => {
                  const isExpanded = Boolean(expandedMap[fir.number]);
                  return (
                    <FirCard key={fir.number}>
                      <FirCardTop>
                        <div className="left-col">
                          <div className="meta-row">
                            <span className="fir-id">FIR #{fir.number}</span>
                            <span className="fir-sub">Owner: {formatAddress(officerAddress)}</span>
                            <span className="auth-count">· {fir.accessList.length} authorized</span>
                          </div>
                          <div>
                            <PrimaryButton
                              type="button"
                              $compact
                              onClick={() =>
                                setExpandedMap(prev => ({
                                  ...prev,
                                  [fir.number]: !prev[fir.number]
                                }))
                              }
                            >
                              <span className="material-symbols-outlined" aria-hidden="true">
                                {isExpanded ? 'expand_less' : 'visibility'}
                              </span>
                              <span>{isExpanded ? 'Hide Access Details' : 'Show Access Details'}</span>
                            </PrimaryButton>
                          </div>
                        </div>

                        <PrimaryButton type="button" onClick={() => handleOpenGrantModal(fir.number)}>
                          <span className="material-symbols-outlined" aria-hidden="true">person_add</span>
                          <span>Grant Access</span>
                        </PrimaryButton>
                      </FirCardTop>

                      {isExpanded && (
                        <AccessTableWrap>
                          <div className="scroll-wrap">
                            <table>
                              <thead>
                                <tr>
                                  <th>Role</th>
                                  <th>Wallet</th>
                                  <th>Block</th>
                                  <th>Tx Hash</th>
                                  <th style={{ textAlign: 'right' }}>Control</th>
                                </tr>
                              </thead>
                              <tbody>
                                {fir.accessList.length > 0 ? (
                                  fir.accessList.map((entry) => (
                                    <tr key={entry.wallet}>
                                      <td>
                                        <span className="role-pill">{entry.role}</span>
                                      </td>
                                      <td className="wallet-cell">{formatAddress(entry.wallet)}</td>
                                      <td className="tx-cell">#{entry.blockNumber}</td>
                                      <td className="tx-cell">{formatAddress(entry.txHash)}</td>
                                      <td style={{ textAlign: 'right' }}>
                                        <RevokeButton
                                          type="button"
                                          onClick={() => handleRevokeAccess(fir.number, entry.wallet)}
                                        >
                                          Revoke
                                        </RevokeButton>
                                      </td>
                                    </tr>
                                  ))
                                ) : (
                                  <tr>
                                    <td colSpan={5} className="empty-cell">
                                      No external officers or judges currently granted access to FIR #{fir.number}.
                                    </td>
                                  </tr>
                                )}
                              </tbody>
                            </table>
                          </div>
                        </AccessTableWrap>
                      )}
                    </FirCard>
                  );
                })
              ) : (
                <EmptyBox>No FIRs found for your officer wallet yet. Create an FIR from Cases first.</EmptyBox>
              )}
            </PanelStack>
          )}

          {activeTab === 'otherFirs' && (
            <PanelStack>
              {loading ? (
                <EmptyBox>Loading shared FIRs...</EmptyBox>
              ) : otherFirs.length > 0 ? (
                otherFirs.map((fir) => (
                  <OtherFirCard key={`${fir.firNumber}-${fir.txHash}`}>
                    <div className="left-col">
                      <div className="top-row">
                        <span className="fir-id">FIR #{fir.firNumber}</span>
                        <span className="role-badge">{fir.role}</span>
                      </div>
                      <span className="owner-text">Owner: {formatAddress(fir.owner)}</span>
                    </div>
                    <div className="right-col">
                      <span className="tx-text">{formatAddress(fir.txHash)}</span>
                      <PrimaryButton
                        type="button"
                        $compact
                        onClick={() => navigate('/case-details', { state: { selectedFIR: fir.firNumber } })}
                      >
                        Open Case
                      </PrimaryButton>
                    </div>
                  </OtherFirCard>
                ))
              ) : (
                <EmptyBox>No other FIRs have granted access to your wallet yet.</EmptyBox>
              )}
            </PanelStack>
          )}
        </MainContent>
      </MainSurface>

      {/* Grant Access Modal */}
      {grantModalFir && (
        <ModalOverlay>
          <ModalCard>
            <ModalHeader>
              <div className="title-col">
                <h2>Grant Access</h2>
                <span className="fir-tag">FIR #{grantModalFir}</span>
              </div>
              <CloseIconBtn
                type="button"
                aria-label="Close modal"
                onClick={() => setGrantModalFir(null)}
              >
                <span className="material-symbols-outlined" aria-hidden="true">close</span>
              </CloseIconBtn>
            </ModalHeader>

            <ModalForm onSubmit={handleGrantSubmit}>
              <ModalField>
                <span>Officer or Judge Note (Optional)</span>
                <input
                  type="text"
                  value={grantNote}
                  onChange={(e) => setGrantNote(e.target.value)}
                  placeholder="e.g., Judge / Co-Investigator"
                />
              </ModalField>

              <ModalField $mono>
                <span>Target MetaMask Wallet</span>
                <input
                  type="text"
                  required
                  value={grantWallet}
                  onChange={(e) => setGrantWallet(e.target.value)}
                  placeholder="0x90F8bf6A479f320ead074411a4B0e7944Ea8c9C1"
                />
              </ModalField>

              {grantError && <ErrorBanner role="alert">{grantError}</ErrorBanner>}

              <ModalActions>
                <CancelButton type="button" onClick={() => setGrantModalFir(null)}>
                  Cancel
                </CancelButton>
                <PrimaryButton type="submit" disabled={grantSubmitting}>
                  <span className="material-symbols-outlined" aria-hidden="true">key</span>
                  <span>{grantSubmitting ? 'Granting...' : 'Sign & Grant Access'}</span>
                </PrimaryButton>
              </ModalActions>
            </ModalForm>
          </ModalCard>
        </ModalOverlay>
      )}
    </Shell>
  );
};

export default AccessLogsPage;
