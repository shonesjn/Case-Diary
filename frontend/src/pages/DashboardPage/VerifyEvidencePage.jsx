import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import axios from 'axios';
import { logoutUser, auth, db } from '../../services/auth.js';
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
import LiveClock from '../../components/LiveClock.jsx';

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

const Card = styled.section`
  border-radius: 12px;
  border: 1px solid #c6c5d3;
  background-color: #ffffff;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const CardHeader = styled.header`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;

  h1, h2 {
    margin: 0;
    font-family: 'Archivo', sans-serif;
    font-size: 20px;
    line-height: 28px;
    font-weight: 600;
    color: #00055f;
  }

  p {
    margin: 4px 0 0 0;
    font-size: 14px;
    color: #464651;
  }
`;

const GridRow = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;

  @media (min-width: 768px) {
    grid-template-columns: repeat(2, 1fr);
  }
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

  select,
  input {
    width: 100%;
    box-sizing: border-box;
    border-radius: 8px;
    border: 1px solid #c6c5d3;
    background-color: #ffffff;
    padding: 10px 14px;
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

const MetadataPreview = styled.div`
  border-radius: 8px;
  border: 1px solid #c6c5d3;
  background-color: #f5f2fa;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;

  .meta-title {
    font-size: 13px;
    font-weight: 600;
    color: #00055f;
  }

  .meta-line {
    font-family: 'Source Code Pro', monospace;
    font-size: 12px;
    color: #464651;
    word-break: break-all;
  }
`;

const FileDropBox = styled.label`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 22px 16px;
  border-radius: 8px;
  border: 1.5px dashed #767683;
  background-color: #f5f2fa;
  cursor: pointer;
  text-align: center;
  transition: border-color 120ms ease-out, background-color 120ms ease-out;

  &:hover {
    border-color: #00055f;
    background-color: #efedf5;
  }

  .material-symbols-outlined {
    font-size: 28px;
    color: #00055f;
  }

  .file-title {
    font-size: 14px;
    font-weight: 600;
    color: #1b1b21;
  }

  .file-sub {
    font-family: 'Source Code Pro', monospace;
    font-size: 12px;
    color: #464651;
  }

  input {
    display: none;
  }
`;

const PrimaryButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 11px 24px;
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
    opacity: 0.55;
    cursor: not-allowed;
  }
`;

const ResultCard = styled.section`
  border-radius: 12px;
  border: 2px solid ${props => (props.$verified ? '#00332f' : '#ba1a1a')};
  background-color: ${props => (props.$verified ? '#f0faf8' : '#fff5f4')};
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const ResultHeader = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;

  .verdict-row {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .verdict-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 14px;
    border-radius: 9999px;
    font-family: 'Archivo', sans-serif;
    font-size: 14px;
    font-weight: 700;
    background-color: ${props => (props.$verified ? '#00332f' : '#93000a')};
    color: ${props => (props.$verified ? '#80d5cb' : '#ffdad6')};

    .material-symbols-outlined {
      font-size: 18px;
    }
  }

  .verdict-desc {
    font-size: 14px;
    font-weight: 600;
    color: ${props => (props.$verified ? '#00332f' : '#93000a')};
  }

  .timing-pill {
    font-family: 'Source Code Pro', monospace;
    font-size: 12px;
    color: #464651;
  }
`;

const HashCompareGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
`;

const HashBox = styled.div`
  border-radius: 8px;
  border: 1px solid #c6c5d3;
  background-color: #ffffff;
  padding: 12px 16px;
  display: flex;
  flex-direction: column;
  gap: 4px;

  .hash-label {
    font-size: 12px;
    font-weight: 600;
    color: #464651;
  }

  .hash-val {
    font-family: 'Source Code Pro', monospace;
    font-size: 13px;
    color: #1b1b21;
    word-break: break-all;
  }
`;

const ErrorBanner = styled.div`
  border-radius: 8px;
  border: 1px solid #f2b8b5;
  background-color: #ffdad6;
  color: #93000a;
  padding: 14px 16px;
  font-size: 14px;
  font-weight: 500;
`;

const VerifyEvidencePage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [officerAddress, setOfficerAddress] = useState(() => localStorage.getItem('userAddress') || '');
  const [officerName, setOfficerName] = useState('Investigating Officer');
  const [officerEmail, setOfficerEmail] = useState('');

  const [firs, setFirs] = useState([]);
  const [selectedFir, setSelectedFir] = useState(
    location.state?.firNumber ? String(location.state.firNumber) : ''
  );
  const [firEvidence, setFirEvidence] = useState([]);
  const [evidenceIdInput, setEvidenceIdInput] = useState(
    location.state?.evidenceId ? String(location.state.evidenceId) : ''
  );
  const [verifyFile, setVerifyFile] = useState(null);
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState('');
  const [verifyResult, setVerifyResult] = useState(null);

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
    return addr;
  }, []);

  const loadFirs = useCallback(async () => {
    try {
      const addr = await resolveOfficerProfile();
      if (!addr) return;
      const res = await axios.get(`http://localhost:5000/api/case/getFIRsByOfficer?address=${addr}`);
      const list = (res.data?.firs || []).map(String);
      setFirs(list);
      setSelectedFir(prev => (prev && list.includes(prev) ? prev : list[0] || ''));
    } catch (err) {
      console.error('Error loading FIRs:', err);
    }
  }, [resolveOfficerProfile]);

  const loadEvidenceForFir = useCallback(async (firNum) => {
    if (!firNum) {
      setFirEvidence([]);
      return;
    }
    try {
      const res = await axios.get(`http://localhost:5000/api/evidence/fir/${firNum}`);
      const list = res.data?.data || [];
      setFirEvidence(list);
      if (list.length > 0 && !location.state?.evidenceId) {
        setEvidenceIdInput(prev =>
          prev && list.some(e => e.evidenceId === prev) ? prev : list[0].evidenceId
        );
      }
    } catch (err) {
      console.error('Error loading FIR evidence:', err);
      setFirEvidence([]);
    }
  }, [location.state?.evidenceId]);

  useEffect(() => {
    loadFirs();
  }, [loadFirs]);

  useEffect(() => {
    if (selectedFir) {
      loadEvidenceForFir(selectedFir);
    }
  }, [selectedFir, loadEvidenceForFir]);

  const selectedEvidenceMeta = firEvidence.find(
    (item) => String(item.evidenceId) === String(evidenceIdInput.trim())
  );

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    setVerifyError('');
    setVerifyResult(null);

    const trimmedId = evidenceIdInput.trim();
    if (!trimmedId) {
      setVerifyError('Please select or enter an Evidence ID.');
      return;
    }
    if (!verifyFile) {
      setVerifyError('Please upload a file to verify against the blockchain record.');
      return;
    }

    const formData = new FormData();
    formData.append('file', verifyFile);
    if (officerAddress) {
      formData.append('callerAddress', officerAddress);
    }

    setVerifying(true);
    try {
      const response = await axios.post(
        `http://localhost:5000/api/evidence/${encodeURIComponent(trimmedId)}/verify`,
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );
      setVerifyResult(response.data);
    } catch (err) {
      console.error('Error verifying evidence:', err);
      setVerifyError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Verification failed.'
      );
    } finally {
      setVerifying(false);
    }
  };

  const formatAddress = (addr) => {
    if (!addr || addr.length < 12) return addr || 'Not connected';
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  const formatBytes = (bytes) => {
    if (!bytes && bytes !== 0) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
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

            <NavButton type="button" $active onClick={() => navigate('/verify-evidence')}>
              <span className="material-symbols-outlined" aria-hidden="true">fact_check</span>
              <span>Verify Evidence</span>
            </NavButton>

            <NavButton type="button" onClick={() => navigate('/access-logs')}>
              <span className="material-symbols-outlined" aria-hidden="true">description</span>
              <span>Access Logs</span>
            </NavButton>

            <NavButton type="button" onClick={() => navigate('/transfer-case')}>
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
                  <span className="user-sub">{officerEmail || 'Authorized Reviewer'}</span>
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

        <MainContent>
          <Card>
            <CardHeader>
              <div>
                <h1>SHA-256 Evidence Integrity Verification</h1>
                <p>
                  Select registered evidence and upload a file to verify whether its SHA-256 fingerprint matches the immutable blockchain record.
                </p>
              </div>
            </CardHeader>

            <form onSubmit={handleVerifySubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <GridRow>
                <FieldLabel>
                  <span>Filter by FIR</span>
                  <select
                    value={selectedFir}
                    onChange={(e) => setSelectedFir(e.target.value)}
                  >
                    {firs.length === 0 ? (
                      <option value="">No FIRs available</option>
                    ) : (
                      firs.map((f) => (
                        <option key={f} value={f}>
                          FIR #{f}
                        </option>
                      ))
                    )}
                  </select>
                </FieldLabel>

                <FieldLabel>
                  <span>Select Registered Evidence</span>
                  <select
                    value={selectedEvidenceMeta ? selectedEvidenceMeta.evidenceId : ''}
                    onChange={(e) => setEvidenceIdInput(e.target.value)}
                  >
                    {firEvidence.length === 0 ? (
                      <option value="">No registered evidence for this FIR</option>
                    ) : (
                      firEvidence.map((item) => (
                        <option key={item.evidenceId} value={item.evidenceId}>
                          EV-{item.evidenceId} · {item.evidenceType} ({item.fileName})
                        </option>
                      ))
                    )}
                  </select>
                </FieldLabel>
              </GridRow>

              <FieldLabel $mono>
                <span>Evidence ID (or enter manually to test)</span>
                <input
                  type="text"
                  value={evidenceIdInput}
                  onChange={(e) => setEvidenceIdInput(e.target.value)}
                  placeholder="e.g., 1"
                  required
                />
              </FieldLabel>

              {selectedEvidenceMeta && (
                <MetadataPreview>
                  <span className="meta-title">
                    Registered On-Chain Record: EV-{selectedEvidenceMeta.evidenceId} ({selectedEvidenceMeta.evidenceType})
                  </span>
                  <span className="meta-line">File: {selectedEvidenceMeta.fileName}</span>
                  <span className="meta-line">
                    Original SHA-256: {selectedEvidenceMeta.sha256Hash}
                  </span>
                  {selectedEvidenceMeta.transactionHash && (
                    <span className="meta-line">
                      Tx Hash: {selectedEvidenceMeta.transactionHash}
                    </span>
                  )}
                </MetadataPreview>
              )}

              <FileDropBox>
                <span className="material-symbols-outlined" aria-hidden="true">fact_check</span>
                <span className="file-title">
                  {verifyFile ? verifyFile.name : 'Upload File to Verify (Image, PDF, Document, or Video)'}
                </span>
                <span className="file-sub">
                  {verifyFile
                    ? `${verifyFile.type || 'file'} · ${formatBytes(verifyFile.size)}`
                    : 'Computes SHA-256 and compares against the Ganache smart contract'}
                </span>
                <input
                  type="file"
                  accept="image/*,application/pdf,video/*,.doc,.docx,.txt,.csv,.json,.rtf,.odt"
                  onChange={(e) => setVerifyFile(e.target.files?.[0] || null)}
                />
              </FileDropBox>

              {verifyError && <ErrorBanner role="alert">{verifyError}</ErrorBanner>}

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <PrimaryButton type="submit" disabled={verifying}>
                  <span className="material-symbols-outlined" aria-hidden="true">verified_user</span>
                  <span>{verifying ? 'Verifying Hash...' : 'Verify Integrity'}</span>
                </PrimaryButton>
              </div>
            </form>
          </Card>

          {verifyResult && (
            <ResultCard $verified={verifyResult.match}>
              <ResultHeader $verified={verifyResult.match}>
                <div className="verdict-row">
                  <span className="verdict-badge">
                    <span className="material-symbols-outlined" aria-hidden="true">
                      {verifyResult.match ? 'check_circle' : 'dangerous'}
                    </span>
                    <span>{verifyResult.result}</span>
                  </span>
                  <span className="verdict-desc">
                    {verifyResult.match
                      ? `Evidence EV-${verifyResult.evidenceId} matches the original blockchain fingerprint.`
                      : `Tampering detected! Submitted file does not match EV-${verifyResult.evidenceId}.`}
                  </span>
                </div>

                <span className="timing-pill">
                  Hash: {verifyResult.hashTimeMs} ms · Total: {verifyResult.verifyTimeMs} ms
                </span>
              </ResultHeader>

              <HashCompareGrid>
                <HashBox>
                  <span className="hash-label">Evidence ID &amp; FIR</span>
                  <span className="hash-val">
                    EV-{verifyResult.evidenceId} (FIR #{verifyResult.firNumber}) · Submitted: {verifyResult.fileName} ({formatBytes(verifyResult.fileSize)})
                  </span>
                </HashBox>

                <HashBox>
                  <span className="hash-label">Original Registered SHA-256 Hash (Blockchain)</span>
                  <span className="hash-val">{verifyResult.registeredHash}</span>
                </HashBox>

                <HashBox>
                  <span className="hash-label">Newly Calculated SHA-256 Hash (Submitted File)</span>
                  <span className="hash-val">{verifyResult.computedHash}</span>
                </HashBox>
              </HashCompareGrid>
            </ResultCard>
          )}
        </MainContent>
      </Workspace>
    </Shell>
  );
};

export default VerifyEvidencePage;
