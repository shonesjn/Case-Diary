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

const TopActionRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
`;

const FirSelectorCard = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 12px;
  flex: 1;
`;

const FieldLabel = styled.label`
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 14rem;

  span {
    font-size: 14px;
    line-height: 20px;
    font-weight: 600;
    color: #1b1b21;
  }

  select,
  input,
  textarea {
    width: 100%;
    box-sizing: border-box;
    border-radius: 8px;
    border: 1px solid #c6c5d3;
    background-color: #ffffff;
    padding: 10px 14px;
    font-family: 'Recursive', sans-serif;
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

  textarea {
    resize: vertical;
    min-height: 84px;
  }
`;

const PrimaryButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 11px 22px;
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

const OutlineButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border-radius: 8px;
  border: 1px solid #c6c5d3;
  background-color: #ffffff;
  color: #1b1b21;
  font-family: 'Recursive', sans-serif;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;

  .material-symbols-outlined {
    font-size: 16px;
  }

  &:hover {
    background-color: #f5f2fa;
    border-color: #00055f;
  }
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

  h2 {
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

const FormGrid = styled.form`
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;

  @media (min-width: 768px) {
    grid-template-columns: repeat(2, 1fr);
  }

  .full-span {
    grid-column: 1 / -1;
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

const SuccessBanner = styled.div`
  border-radius: 8px;
  border: 1px solid #00332f;
  background-color: #00332f;
  color: #ffffff;
  padding: 14px 18px;
  display: flex;
  flex-direction: column;
  gap: 6px;

  .headline {
    font-size: 14px;
    font-weight: 600;
    color: #80d5cb;
  }

  .meta-line {
    font-family: 'Source Code Pro', monospace;
    font-size: 12px;
    color: #e4e1e9;
    word-break: break-all;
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

const EvidenceTableWrap = styled.div`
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
    padding: 14px 18px;
    font-size: 13px;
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
    padding: 14px 18px;
    font-size: 13px;
    vertical-align: middle;
  }

  .id-cell {
    font-family: 'Source Code Pro', monospace;
    font-weight: 600;
    color: #00055f;
  }

  .hash-cell {
    font-family: 'Source Code Pro', monospace;
    font-size: 12px;
    color: #464651;
  }

  .type-pill {
    display: inline-block;
    padding: 2px 10px;
    border-radius: 9999px;
    background-color: #efedf5;
    color: #00055f;
    font-size: 12px;
    font-weight: 600;
  }

  .empty-cell {
    padding: 28px 16px;
    text-align: center;
    color: #464651;
  }
`;

const EvidencePage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [officerAddress, setOfficerAddress] = useState(() => localStorage.getItem('userAddress') || '');
  const [officerName, setOfficerName] = useState('Investigating Officer');
  const [officerEmail, setOfficerEmail] = useState('');

  const [firs, setFirs] = useState([]);
  const [selectedFir, setSelectedFir] = useState(location.state?.selectedFIR ? String(location.state.selectedFIR) : '');
  const [evidenceList, setEvidenceList] = useState([]);
  const [loadingEvidence, setLoadingEvidence] = useState(false);

  const [file, setFile] = useState(null);
  const [evidenceType, setEvidenceType] = useState('CCTV Footage');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [retrievingId, setRetrievingId] = useState(null);
  const [retrievalStatus, setRetrievalStatus] = useState(null);
  const [regError, setRegError] = useState('');
  const [regResult, setRegResult] = useState(null);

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

  const fetchEvidenceForFir = useCallback(async (firNum) => {
    if (!firNum) {
      setEvidenceList([]);
      return;
    }
    setLoadingEvidence(true);
    try {
      const response = await axios.get(`http://localhost:5000/api/evidence/fir/${firNum}`);
      if (response.data?.success) {
        setEvidenceList(response.data.data || []);
      } else {
        setEvidenceList([]);
      }
    } catch (err) {
      console.error('Error fetching FIR evidence:', err);
      setEvidenceList([]);
    } finally {
      setLoadingEvidence(false);
    }
  }, []);

  const loadOfficerFirs = useCallback(async () => {
    try {
      const addr = await resolveOfficerProfile();
      if (!addr) return;
      const response = await axios.get(`http://localhost:5000/api/case/getFIRsByOfficer?address=${addr}`);
      const list = (response.data?.firs || []).map(String);
      setFirs(list);
      setSelectedFir(prev => (prev && list.includes(prev) ? prev : list[0] || ''));
    } catch (err) {
      console.error('Error fetching FIRs:', err);
    }
  }, [resolveOfficerProfile]);

  useEffect(() => {
    loadOfficerFirs();
  }, [loadOfficerFirs]);

  useEffect(() => {
    if (selectedFir) {
      fetchEvidenceForFir(selectedFir);
    } else {
      setEvidenceList([]);
    }
  }, [selectedFir, fetchEvidenceForFir]);

  const handleRegisterEvidence = async (e) => {
    e.preventDefault();
    setRegError('');
    setRegResult(null);

    if (!selectedFir) {
      setRegError('Please select an existing FIR first.');
      return;
    }
    if (!file) {
      setRegError('Please choose an image, PDF, or video file to upload.');
      return;
    }
    if (!evidenceType.trim() || !description.trim()) {
      setRegError('Please enter both evidence type and description.');
      return;
    }

    const formData = new FormData();
    formData.append('firNumber', selectedFir);
    formData.append('evidenceType', evidenceType.trim());
    formData.append('description', description.trim());
    formData.append('file', file);

    setSubmitting(true);
    try {
      const response = await axios.post('http://localhost:5000/api/evidence/register', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setRegResult(response.data);
      setFile(null);
      setDescription('');
      await fetchEvidenceForFir(selectedFir);
    } catch (err) {
      console.error('Error registering evidence:', err);
      setRegError(
        err.response?.data?.error ||
        err.response?.data?.message ||
        'Failed to register evidence.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetrieveEvidence = async (item) => {
    setRetrievalStatus(null);
    setRetrievingId(item.evidenceId);
    try {
      const url = `http://localhost:5000/api/evidence/${item.evidenceId}/download?address=${encodeURIComponent(officerAddress)}`;
      const response = await fetch(url);
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.message || `Retrieval failed (HTTP ${response.status})`);
      }

      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = item.fileName || `evidence-${item.evidenceId}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(blobUrl);

      setRetrievalStatus({
        type: 'success',
        message: item.ipfsCid
          ? `Retrieved EV-${item.evidenceId} from IPFS (${item.ipfsCid.slice(0, 12)}...${item.ipfsCid.slice(-6)}).`
          : `Retrieved EV-${item.evidenceId}.`
      });
    } catch (err) {
      setRetrievalStatus({
        type: 'error',
        message: err.message || 'Failed to retrieve evidence from IPFS.'
      });
    } finally {
      setRetrievingId(null);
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

            <NavButton type="button" $active onClick={() => navigate('/evidence')}>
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

        <MainContent>
          {/* Select Existing FIR */}
          <TopActionRow>
            <FirSelectorCard>
              <FieldLabel>
                <span>Select Existing FIR</span>
                <select
                  value={selectedFir}
                  onChange={(e) => setSelectedFir(e.target.value)}
                >
                  {firs.length === 0 ? (
                    <option value="">No FIRs found — create one in Cases</option>
                  ) : (
                    firs.map((f) => (
                      <option key={f} value={f}>
                        FIR #{f}
                      </option>
                    ))
                  )}
                </select>
              </FieldLabel>

              <OutlineButton type="button" onClick={() => fetchEvidenceForFir(selectedFir)}>
                <span className="material-symbols-outlined" aria-hidden="true">refresh</span>
                <span>Refresh Evidence</span>
              </OutlineButton>
            </FirSelectorCard>
          </TopActionRow>

          {/* Evidence Registration Form */}
          <Card>
            <CardHeader>
              <div>
                <h2>Register Digital Evidence</h2>
                <p>
                  Files are fingerprinted with SHA-256, encrypted with AES-256-GCM off-chain, and registered on Ganache.
                </p>
              </div>
            </CardHeader>

            <FormGrid onSubmit={handleRegisterEvidence}>
              <FieldLabel>
                <span>Evidence Type</span>
                <input
                  type="text"
                  value={evidenceType}
                  onChange={(e) => setEvidenceType(e.target.value)}
                  placeholder="e.g., CCTV Footage, Photograph, Forensic PDF"
                  required
                />
              </FieldLabel>

              <FieldLabel>
                <span>Selected FIR</span>
                <input
                  type="text"
                  value={selectedFir ? `FIR #${selectedFir}` : 'None selected'}
                  readOnly
                />
              </FieldLabel>

              <FieldLabel className="full-span">
                <span>Evidence Description</span>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe where, when, and how this evidence was collected..."
                  required
                />
              </FieldLabel>

              <div className="full-span">
                <FileDropBox>
                  <span className="material-symbols-outlined" aria-hidden="true">upload_file</span>
                  <span className="file-title">
                    {file ? file.name : 'Choose Evidence File (Image, PDF, or Video)'}
                  </span>
                  <span className="file-sub">
                    {file
                      ? `${file.type || 'file'} · ${formatBytes(file.size)}`
                      : 'Max 50 MB · Encrypted via AES-256-GCM before storage'}
                  </span>
                  <input
                    type="file"
                    accept="image/*,application/pdf,video/*,.doc,.docx,.txt,.csv,.json,.rtf,.odt"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                  />
                </FileDropBox>
              </div>

              {regError && (
                <div className="full-span">
                  <ErrorBanner role="alert">{regError}</ErrorBanner>
                </div>
              )}

              {regResult && (
                <div className="full-span">
                  <SuccessBanner>
                    <span className="headline">
                      Evidence #{regResult.evidenceId} Uploaded to IPFS &amp; Registered On-Chain for FIR #{regResult.firNumber}
                    </span>
                    {regResult.ipfsCid && (
                      <span className="meta-line">
                        IPFS CID ({regResult.ipfsProvider || 'ipfs'}): {regResult.ipfsCid}
                      </span>
                    )}
                    <span className="meta-line">Tx Hash: {regResult.transactionHash}</span>
                    <span className="meta-line">SHA-256: {regResult.sha256Hash}</span>
                  </SuccessBanner>
                </div>
              )}

              <div className="full-span" style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <PrimaryButton type="submit" disabled={submitting || !selectedFir}>
                  <span className="material-symbols-outlined" aria-hidden="true">verified_user</span>
                  <span>{submitting ? 'Uploading to IPFS & Sealing On-Chain...' : 'Register Evidence'}</span>
                </PrimaryButton>
              </div>
            </FormGrid>
          </Card>

          {retrievalStatus && (
            retrievalStatus.type === 'error' ? (
              <ErrorBanner role="alert">{retrievalStatus.message}</ErrorBanner>
            ) : (
              <SuccessBanner>
                <span className="headline">{retrievalStatus.message}</span>
              </SuccessBanner>
            )
          )}

          {/* Registered Evidence List for Selected FIR */}
          <EvidenceTableWrap>
            <div className="scroll-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Evidence ID</th>
                    <th>Type</th>
                    <th>File</th>
                    <th>Description</th>
                    <th>IPFS CID</th>
                    <th>SHA-256 Fingerprint</th>
                    <th>Tx Reference</th>
                    <th>Registered</th>
                    <th style={{ textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingEvidence ? (
                    <tr>
                      <td colSpan={9} className="empty-cell">Loading registered evidence...</td>
                    </tr>
                  ) : evidenceList.length > 0 ? (
                    evidenceList.map((item) => (
                      <tr key={item.evidenceId}>
                        <td className="id-cell">EV-{item.evidenceId}</td>
                        <td>
                          <span className="type-pill">{item.evidenceType}</span>
                        </td>
                        <td>
                          <div>{item.fileName}</div>
                          <div className="hash-cell">{formatBytes(item.fileSize)}</div>
                        </td>
                        <td>{item.description}</td>
                        <td className="hash-cell" title={item.ipfsCid || 'Not available'}>
                          {item.ipfsCid
                            ? `${item.ipfsCid.slice(0, 12)}...${item.ipfsCid.slice(-6)}`
                            : '—'}
                        </td>
                        <td className="hash-cell" title={item.sha256Hash}>
                          {item.sha256Hash.slice(0, 14)}...{item.sha256Hash.slice(-8)}
                        </td>
                        <td className="hash-cell" title={item.transactionHash || ''}>
                          {item.transactionHash
                            ? `${item.transactionHash.slice(0, 10)}...${item.transactionHash.slice(-6)}`
                            : '—'}
                        </td>
                        <td className="hash-cell">
                          {item.registeredAt ? new Date(item.registeredAt * 1000).toLocaleString() : ''}
                        </td>
                        <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                          <OutlineButton
                            type="button"
                            style={{ marginRight: '6px' }}
                            onClick={() =>
                              navigate('/verify-evidence', {
                                state: { firNumber: selectedFir, evidenceId: item.evidenceId }
                              })
                            }
                          >
                            <span className="material-symbols-outlined" aria-hidden="true">fact_check</span>
                            <span>Verify</span>
                          </OutlineButton>
                          <OutlineButton
                            type="button"
                            disabled={retrievingId === item.evidenceId}
                            onClick={() => handleRetrieveEvidence(item)}
                          >
                            <span className="material-symbols-outlined" aria-hidden="true">cloud_download</span>
                            <span>{retrievingId === item.evidenceId ? 'Retrieving...' : 'Retrieve'}</span>
                          </OutlineButton>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={9} className="empty-cell">
                        {selectedFir
                          ? `No evidence registered for FIR #${selectedFir} yet.`
                          : 'Select an FIR to view registered evidence.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </EvidenceTableWrap>
        </MainContent>
      </Workspace>
    </Shell>
  );
};

export default EvidencePage;
