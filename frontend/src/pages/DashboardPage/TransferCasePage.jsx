import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import axios from 'axios';
import { logoutUser, auth, db } from '../../services/auth.js';
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
import LiveClock from '../../components/LiveClock.jsx';

// Styled Components matching CaseSecure Transfer Case design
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

const Sidebar = styled.aside`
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

const SidebarTop = styled.div`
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

const Workspace = styled.div`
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

const ProfileWrapper = styled.div`
  position: relative;
`;

const ProfileButton = styled.button`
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

const ProfileDropdown = styled.div`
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

const FormCard = styled.article`
  border-radius: 12px;
  border: 1px solid #c6c5d3;
  background-color: #ffffff;
  padding: 32px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const CardHeader = styled.header`
  display: flex;
  flex-direction: column;
  gap: 4px;

  h1 {
    margin: 0;
    font-family: 'Archivo', sans-serif;
    font-size: 22px;
    line-height: 28px;
    font-weight: 600;
    color: #00055f;
  }

  p {
    margin: 0;
    font-size: 14px;
    line-height: 20px;
    color: #464651;
  }
`;

const TransferForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const FieldLabel = styled.label`
  display: flex;
  flex-direction: column;
  gap: 6px;

  span {
    font-size: 14px;
    line-height: 20px;
    font-weight: 600;
    color: #1b1b21;
  }

  input {
    width: 100%;
    box-sizing: border-box;
    border-radius: 8px;
    border: 1px solid #c6c5d3;
    background-color: #ffffff;
    padding: 12px 16px;
    font-family: ${props => (props.$mono ? "'Source Code Pro', monospace" : "'Recursive', sans-serif")};
    font-size: 14px;
    line-height: 20px;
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

const SuccessBanner = styled.div`
  border-radius: 8px;
  border: 1px solid #00332f;
  background-color: #00332f;
  color: #4ba299;
  padding: 12px 16px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;

  .msg {
    font-size: 14px;
    font-weight: 600;
  }

  .tx {
    font-family: 'Source Code Pro', monospace;
    font-size: 12px;
  }
`;

const ErrorBanner = styled.div`
  border-radius: 8px;
  border: 1px solid #f2b8b5;
  background-color: #ffdad6;
  color: #93000a;
  padding: 12px 16px;
  font-size: 14px;
`;

const SubmitRow = styled.div`
  display: flex;
  justify-content: flex-end;
  padding-top: 8px;
`;

const PrimaryButton = styled.button`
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
  cursor: pointer;

  .material-symbols-outlined {
    font-size: 18px;
  }

  &:hover:not(:disabled) {
    background-color: #182078;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const TableCard = styled.div`
  border-radius: 12px;
  border: 1px solid #c6c5d3;
  background-color: #ffffff;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);

  .scroll-wrap {
    overflow-x: auto;
  }

  table {
    width: 100%;
    text-align: left;
    border-collapse: collapse;
  }

  thead tr {
    background-color: #182078;
    color: #ffffff;
  }

  th {
    padding: 14px 24px;
    font-size: 14px;
    font-weight: 600;
  }

  tbody tr {
    border-bottom: 1px solid #c6c5d3;
    transition: background-color 100ms ease-out;

    &:hover {
      background-color: #f5f2fa;
    }

    &:last-child {
      border-bottom: none;
    }
  }

  td {
    padding: 14px 24px;
    font-size: 14px;
  }

  .fir-cell {
    font-family: 'Source Code Pro', monospace;
    font-size: 13px;
    font-weight: 500;
    color: #00055f;
  }

  .mono-cell {
    font-family: 'Source Code Pro', monospace;
    font-size: 12px;
    color: #464651;
  }

  .status-pill {
    display: inline-block;
    padding: 2px 10px;
    border-radius: 9999px;
    font-size: 12px;
    font-weight: 500;
    background-color: ${props => (props.$approved ? '#00332f' : '#fff3e0')};
    color: ${props => (props.$approved ? '#4ba299' : '#974800')};
  }

  .empty-cell {
    padding: 28px 16px;
    text-align: center;
    color: #464651;
  }
`;

const StatusPill = styled.span`
  display: inline-block;
  padding: 2px 10px;
  border-radius: 9999px;
  font-size: 12px;
  font-weight: 500;
  background-color: ${props => (props.$approved ? '#00332f' : '#fff3e0')};
  color: ${props => (props.$approved ? '#4ba299' : '#974800')};
`;

const TransferCasePage = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('transfer');
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [officerAddress, setOfficerAddress] = useState(() => localStorage.getItem('userAddress') || '');
  const [officerName, setOfficerName] = useState('Investigating Officer');
  const [officerEmail, setOfficerEmail] = useState('');

  const [formData, setFormData] = useState({
    firNumber: '',
    metamaskAddress: '',
    officerName: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [transferError, setTransferError] = useState('');
  const [transferSuccess, setTransferSuccess] = useState(null);
  const [transferRequests, setTransferRequests] = useState([]);
  const [statusLoading, setStatusLoading] = useState(false);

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
        console.warn('Could not load user profile:', err);
      }
    }

    if (addr) setOfficerAddress(addr);
  }, []);

  const loadTransferRequests = useCallback(async () => {
    setStatusLoading(true);
    try {
      const response = await axios.get('http://localhost:5000/api/case/getAllTransferRequests');
      if (response.data?.success && Array.isArray(response.data.data)) {
        setTransferRequests(response.data.data);
      } else {
        setTransferRequests([]);
      }
    } catch (err) {
      console.error('Error fetching transfer requests:', err);
      setTransferRequests([]);
    } finally {
      setStatusLoading(false);
    }
  }, []);

  useEffect(() => {
    resolveOfficerProfile();
    loadTransferRequests();
  }, [resolveOfficerProfile, loadTransferRequests]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTransferError('');
    setTransferSuccess(null);

    const firNum = formData.firNumber.trim();
    const newIO = formData.metamaskAddress.trim();
    const targetName = formData.officerName.trim();

    if (!/^\d+$/.test(firNum) || Number(firNum) <= 0) {
      setTransferError('FIR Number must be a positive integer (e.g., 545).');
      return;
    }

    setSubmitting(true);
    try {
      const response = await axios.post('http://localhost:5000/api/case/requestCaseTransfer', {
        firNumber: firNum,
        newIO
      });

      setTransferSuccess({
        msg: `Transfer requested for FIR #${firNum} to ${targetName || formatAddress(newIO)}.`,
        tx: response.data?.transactionHash || ''
      });
      setFormData({ firNumber: '', metamaskAddress: '', officerName: '' });
      await loadTransferRequests();
    } catch (err) {
      console.error('Error requesting case transfer:', err);
      setTransferError(
        err.response?.data?.error ||
        err.response?.data?.message ||
        'Failed to request case transfer. Ensure the receiving wallet has Role.IO.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const formatAddress = (addr) => {
    if (!addr || addr.length < 12) return addr || 'Not connected';
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  return (
    <Shell>
      {/* Persistent Left Navigation Sidebar */}
      <Sidebar>
        <SidebarTop>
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

            <NavButton type="button" onClick={() => navigate('/access-logs')}>
              <span className="material-symbols-outlined" aria-hidden="true">description</span>
              <span>Access Logs</span>
            </NavButton>

            <NavButton type="button" $active onClick={() => navigate('/transfer-case')}>
              <span className="material-symbols-outlined" aria-hidden="true">swap_horiz</span>
              <span>Transfer Case</span>
            </NavButton>
          </NavList>
        </SidebarTop>

        <NodeStatusFooter>
          <div className="status-row">
            <span className="status-label">Precinct Node</span>
            <span className="status-badge">SYNCED</span>
          </div>
          <span className="block-label">GANACHE :7545 · CHAIN #1337</span>
        </NodeStatusFooter>
      </Sidebar>

      {/* Main Workspace Area */}
      <Workspace>
        {/* Top Header Bar */}
        <TopHeaderBar>
          <LiveClock />

          <ProfileWrapper>
            <ProfileButton
              type="button"
              aria-expanded={showProfileDropdown}
              onClick={() => setShowProfileDropdown(prev => !prev)}
            >
              <span className="material-symbols-outlined" aria-hidden="true">account_circle</span>
              <span>{officerName}</span>
              <span className="material-symbols-outlined" aria-hidden="true">arrow_drop_down</span>
            </ProfileButton>

            {showProfileDropdown && (
              <ProfileDropdown>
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
              </ProfileDropdown>
            )}
          </ProfileWrapper>
        </TopHeaderBar>

        {/* Tabs: Transfer Case / Status */}
        <MainContent>
          <TabBar role="tablist" aria-label="Case Transfer Views">
            <TabButton
              type="button"
              role="tab"
              aria-selected={activeTab === 'transfer'}
              $active={activeTab === 'transfer'}
              onClick={() => setActiveTab('transfer')}
            >
              Transfer Case
            </TabButton>
            <TabButton
              type="button"
              role="tab"
              aria-selected={activeTab === 'status'}
              $active={activeTab === 'status'}
              onClick={() => setActiveTab('status')}
            >
              Status
            </TabButton>
          </TabBar>

          {activeTab === 'transfer' && (
            <FormCard>
              <CardHeader>
                <h1>Transfer Case Details</h1>
                <p>
                  Reassign FIR custody to another investigating officer using their verified MetaMask wallet address.
                </p>
              </CardHeader>

              <TransferForm onSubmit={handleSubmit}>
                <FieldLabel>
                  <span>FIR Number</span>
                  <input
                    type="text"
                    name="firNumber"
                    required
                    value={formData.firNumber}
                    onChange={handleChange}
                    placeholder="Enter FIR Number (e.g. 545)"
                  />
                </FieldLabel>

                <FieldLabel $mono>
                  <span>Officer MetaMask Address</span>
                  <input
                    type="text"
                    name="metamaskAddress"
                    required
                    value={formData.metamaskAddress}
                    onChange={handleChange}
                    placeholder="Enter Officer's MetaMask Address (0x...)"
                  />
                </FieldLabel>

                <FieldLabel>
                  <span>Officer Name</span>
                  <input
                    type="text"
                    name="officerName"
                    required
                    value={formData.officerName}
                    onChange={handleChange}
                    placeholder="Enter Officer's Name"
                  />
                </FieldLabel>

                {transferError && <ErrorBanner role="alert">{transferError}</ErrorBanner>}

                {transferSuccess && (
                  <SuccessBanner>
                    <span className="msg">{transferSuccess.msg}</span>
                    {transferSuccess.tx && (
                      <span className="tx">{formatAddress(transferSuccess.tx)}</span>
                    )}
                  </SuccessBanner>
                )}

                <SubmitRow>
                  <PrimaryButton type="submit" disabled={submitting}>
                    <span className="material-symbols-outlined" aria-hidden="true">swap_horiz</span>
                    <span>{submitting ? 'Submitting...' : 'Transfer Case'}</span>
                  </PrimaryButton>
                </SubmitRow>
              </TransferForm>
            </FormCard>
          )}

          {activeTab === 'status' && (
            <TableCard>
              <div className="scroll-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>FIR No.</th>
                      <th>Requested By</th>
                      <th>New IO Wallet</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {statusLoading ? (
                      <tr>
                        <td colSpan={4} className="empty-cell">Loading on-chain transfer requests...</td>
                      </tr>
                    ) : transferRequests.length > 0 ? (
                      transferRequests.map((req, idx) => (
                        <tr key={`${req.firNumber}-${idx}`}>
                          <td className="fir-cell">FIR #{req.firNumber}</td>
                          <td className="mono-cell">{formatAddress(req.requestedBy)}</td>
                          <td className="mono-cell">{formatAddress(req.newIO)}</td>
                          <td>
                            <StatusPill $approved={req.approved}>
                              {req.approved ? 'Approved' : 'Pending Admin'}
                            </StatusPill>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="empty-cell">
                          No case transfer requests recorded on-chain yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </TableCard>
          )}
        </MainContent>
      </Workspace>
    </Shell>
  );
};

export default TransferCasePage;
