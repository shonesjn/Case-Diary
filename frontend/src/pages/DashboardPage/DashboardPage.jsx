import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { logoutUser, auth, db } from "../../services/auth.js";
import { collection, query, where, getDocs, doc, getDoc } from "firebase/firestore";
import axios from "axios";
import LiveClock from "../../components/LiveClock.jsx";

// Light Ledger Styled Components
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
  transition: opacity 100ms ease-out;

  .material-symbols-outlined {
    font-size: 18px;
  }

  &:hover {
    opacity: 0.94;
  }

  &:focus-visible {
    outline: none;
    box-shadow: 0 0 0 2px #ffffff;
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
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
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
`;

const ActionBar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
`;

const CreateFIRButton = styled.button`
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
  transition: background-color 100ms ease-out;

  .material-symbols-outlined {
    font-size: 18px;
  }

  &:hover {
    background-color: #182078;
  }

  &:focus-visible {
    outline: none;
    box-shadow: 0 0 0 2px #00055f;
  }
`;

const CountBadge = styled.span`
  font-family: 'Source Code Pro', monospace;
  font-size: 11px;
  line-height: 16px;
  font-weight: 500;
  color: #464651;
`;

const SearchRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const SearchInputWrap = styled.div`
  position: relative;
  flex: 1;
  display: flex;
  align-items: center;

  .search-icon {
    position: absolute;
    left: 12px;
    font-size: 18px;
    color: #767683;
    pointer-events: none;
  }

  input {
    width: 100%;
    box-sizing: border-box;
    border-radius: 8px;
    border: 1px solid #c6c5d3;
    background-color: #ffffff;
    padding: 12px 16px 12px 40px;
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
`;

const SearchButton = styled.button`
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
  transition: background-color 100ms ease-out;

  &:hover {
    background-color: #182078;
  }
`;

const TableCard = styled.section`
  border-radius: 12px;
  border: 1px solid #c6c5d3;
  background-color: #ffffff;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
`;

const TableWrap = styled.div`
  overflow-x: auto;
`;

const CasesTable = styled.table`
  width: 100%;
  text-align: left;
  border-collapse: collapse;

  thead tr {
    background-color: #182078;
    color: #ffffff;
  }

  th {
    padding: 14px 24px;
    font-size: 14px;
    line-height: 20px;
    font-weight: 600;
    letter-spacing: 0.1px;
  }

  tbody tr {
    border-bottom: 1px solid #c6c5d3;
    transition: background-color 100ms ease-out;
  }

  tbody tr:last-child {
    border-bottom: none;
  }
`;

const TableRow = styled.tr`
  background-color: ${props => (props.$selected ? '#f5f2fa' : '#ffffff')};

  &:hover {
    background-color: #f5f2fa;
  }

  td {
    padding: 14px 24px;
    font-size: 14px;
    line-height: 20px;
  }

  .mono-cell {
    font-family: 'Source Code Pro', monospace;
    font-size: 13px;
    font-weight: 500;
    color: #1b1b21;
  }

  .fir-cell {
    font-family: 'Source Code Pro', monospace;
    font-size: 13px;
    font-weight: 500;
    color: #00055f;
  }

  .text-cell {
    color: #1b1b21;
  }

  .action-cell {
    text-align: right;
    white-space: nowrap;
  }
`;

const StatusPill = styled.span`
  display: inline-block;
  padding: 2px 10px;
  border-radius: 9999px;
  font-size: 12px;
  font-weight: 500;
  background-color: ${props => {
    if (props.$status === 'Transferred') return '#00332f';
    if (props.$status === 'Transfer Pending') return '#fff3e0';
    if (props.$status === 'Closed') return '#e3e1f0';
    return '#182078';
  }};
  color: ${props => {
    if (props.$status === 'Transferred') return '#4ba299';
    if (props.$status === 'Transfer Pending') return '#974800';
    if (props.$status === 'Closed') return '#464651';
    return '#ffffff';
  }};
`;

const SelectButton = styled.button`
  padding: 6px 16px;
  border-radius: 8px;
  border: none;
  background-color: #00055f;
  color: #ffffff;
  font-family: 'Recursive', sans-serif;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  margin-left: 8px;

  &:hover {
    background-color: #182078;
  }
`;

const OutlineButton = styled.button`
  padding: 6px 14px;
  border-radius: 8px;
  border: 1px solid #c6c5d3;
  background-color: #ffffff;
  color: #1b1b21;
  font-family: 'Recursive', sans-serif;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  margin-left: 8px;

  &:hover {
    background-color: #f5f2fa;
    border-color: #00055f;
  }
`;

const DetailPanel = styled.section`
  border-radius: 12px;
  border: 1px solid #c6c5d3;
  background-color: #ffffff;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
`;

const DetailHeader = styled.header`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #c6c5d3;

  .left-meta {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .title-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .fir-title {
    font-family: 'Archivo', sans-serif;
    font-size: 22px;
    line-height: 28px;
    font-weight: 600;
    color: #00055f;
  }

  .status-pill {
    padding: 2px 10px;
    border-radius: 9999px;
    background-color: #00332f;
    color: #4ba299;
    font-size: 12px;
    font-weight: 500;
  }

  .subtitle {
    font-size: 14px;
    color: #464651;
  }

  .right-meta {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .merkle-tag {
    font-family: 'Source Code Pro', monospace;
    font-size: 11px;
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

const EntriesBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;

  h3 {
    margin: 0;
    font-family: 'Archivo', sans-serif;
    font-size: 16px;
    line-height: 24px;
    font-weight: 600;
    color: #1b1b21;
  }
`;

const EntryList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const EntryCard = styled.li`
  border-radius: 8px;
  border: 1px solid #c6c5d3;
  background-color: #f5f2fa;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;

  .entry-top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .entry-station {
    font-size: 12px;
    font-weight: 600;
    color: #00055f;
  }

  .entry-meta {
    font-family: 'Source Code Pro', monospace;
    font-size: 11px;
    color: #464651;
  }

  .entry-brief {
    margin: 0;
    font-size: 14px;
    line-height: 20px;
    color: #1b1b21;
  }

  .entry-actions {
    display: flex;
    justify-content: flex-end;
    margin-top: 4px;
  }
`;

const DetailActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid #c6c5d3;
`;

const SecondaryCTA = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 24px;
  border-radius: 8px;
  border: none;
  background-color: #974800;
  color: #ffffff;
  font-family: 'Recursive', sans-serif;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;

  .material-symbols-outlined {
    font-size: 18px;
  }

  &:hover {
    opacity: 0.94;
  }
`;

const EmptyBox = styled.div`
  padding: 28px 16px;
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
  line-height: 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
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

  h2 {
    margin: 0;
    font-family: 'Archivo', sans-serif;
    font-size: 22px;
    line-height: 28px;
    font-weight: 600;
    color: #00055f;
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

  input {
    border-radius: 8px;
    border: 1px solid #c6c5d3;
    background-color: #ffffff;
    padding: 10px 16px;
    font-family: 'Recursive', sans-serif;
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

const SubmitFIRButton = styled.button`
  padding: 10px 24px;
  border-radius: 8px;
  border: none;
  background-color: #00055f;
  color: #ffffff;
  font-family: 'Recursive', sans-serif;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    background-color: #182078;
  }
`;

const DashboardPage = () => {
  const navigate = useNavigate();
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [showCreateFIRModal, setShowCreateFIRModal] = useState(false);
  const [officerAddress, setOfficerAddress] = useState(() => localStorage.getItem('userAddress') || '');
  const [officerName, setOfficerName] = useState('Investigating Officer');
  const [officerEmail, setOfficerEmail] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFirNo, setSelectedFirNo] = useState(null);
  const [selectedEntries, setSelectedEntries] = useState([]);
  const [entriesLoading, setEntriesLoading] = useState(false);
  const [firError, setFirError] = useState('');
  const [firData, setFIRData] = useState({
    firNumber: '',
    creationDate: new Date().toISOString().split('T')[0]
  });
  const [firs, setFIRs] = useState([]);
  const [transferMap, setTransferMap] = useState({});
  const [closedFirs, setClosedFirs] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('closedFirs') || '{}');
    } catch {
      return {};
    }
  });

  const resolveOfficerAddress = useCallback(async () => {
    let addr = localStorage.getItem('userAddress');
    const currentUser = auth.currentUser;

    if (currentUser) {
      if (currentUser.email) setOfficerEmail(currentUser.email);
      try {
        const userDocSnap = await getDoc(doc(db, 'users', currentUser.uid));
        if (userDocSnap.exists()) {
          const data = userDocSnap.data();
          if (data.username) setOfficerName(data.username);
          if (!addr && data.metamaskAddress) {
            addr = data.metamaskAddress;
            localStorage.setItem('userAddress', addr);
          }
        }
        if (!addr && currentUser.email) {
          const q = query(collection(db, 'users'), where('email', '==', currentUser.email));
          const snap = await getDocs(q);
          if (!snap.empty) {
            const data = snap.docs[0].data();
            if (data.username) setOfficerName(data.username);
            if (data.metamaskAddress) {
              addr = data.metamaskAddress;
              localStorage.setItem('userAddress', addr);
            }
          }
        }
      } catch (err) {
        console.warn('Could not fetch MetaMask address from Firestore:', err);
      }
    }

    if (!addr && window.ethereum) {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        if (accounts && accounts[0]) {
          addr = accounts[0];
          localStorage.setItem('userAddress', addr);
        }
      } catch (err) {
        console.warn('MetaMask connection declined:', err);
      }
    }

    if (addr) {
      setOfficerAddress(addr);
    }
    return addr;
  }, []);

  const fetchEntriesForFir = useCallback(async (firNumber) => {
    if (!firNumber) {
      setSelectedEntries([]);
      return;
    }
    setEntriesLoading(true);
    try {
      const response = await axios.get(`http://localhost:5000/api/case/getCaseDiaryEntries/${firNumber}`);
      if (response.data.success && Array.isArray(response.data.data)) {
        setSelectedEntries(response.data.data);
      } else {
        setSelectedEntries([]);
      }
    } catch (error) {
      console.error('Error fetching diary entries:', error);
      setSelectedEntries([]);
    } finally {
      setEntriesLoading(false);
    }
  }, []);

  const fetchOfficerFIRs = useCallback(async () => {
    setFirError('');
    try {
      const addr = await resolveOfficerAddress();
      if (!addr) {
        setFirError('Officer wallet address not found. Please connect MetaMask or log in again.');
        return;
      }

      const [firsRes, transfersRes] = await Promise.all([
        axios.get(`http://localhost:5000/api/case/getFIRsByOfficer?address=${addr}`),
        axios.get('http://localhost:5000/api/case/getAllTransferRequests').catch(() => ({ data: { data: [] } }))
      ]);

      const tMap = {};
      const requests = transfersRes?.data?.data || [];
      requests.forEach((r) => {
        tMap[String(r.firNumber)] = r;
      });
      setTransferMap(tMap);

      if (firsRes.data.success) {
        if (firsRes.data.effectiveAddress && firsRes.data.effectiveAddress.toLowerCase() !== addr.toLowerCase()) {
          localStorage.setItem('userAddress', firsRes.data.effectiveAddress);
          setOfficerAddress(firsRes.data.effectiveAddress);
        }
        setFIRs(firsRes.data.firs || []);
      } else {
        setFIRs([]);
        setFirError(firsRes.data.message || 'Failed to load FIRs.');
      }
    } catch (error) {
      if (error.response?.status === 404) {
        setFIRs([]);
        return;
      }
      console.error('Error fetching FIRs:', error);
      const isNetworkErr = !error.response;
      setFirError(
        isNetworkErr
          ? 'Cannot connect to backend server (http://localhost:5000). Make sure Ganache (:7545) and the backend (:5000) are running.'
          : (error.response?.data?.error || error.response?.data?.message || 'Error fetching FIRs.')
      );
    }
  }, [resolveOfficerAddress]);

  useEffect(() => {
    fetchOfficerFIRs();
  }, [fetchOfficerFIRs]);

  useEffect(() => {
    if (selectedFirNo) {
      fetchEntriesForFir(selectedFirNo);
    }
  }, [selectedFirNo, fetchEntriesForFir]);

  const handleSelect = (fir) => {
    navigate('/case-details', { state: { selectedFIR: fir } });
  };

  const handleOpenDetailDrawer = (fir) => {
    setSelectedFirNo(fir);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFIRData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCreateFIR = async (e) => {
    e.preventDefault();

    const trimmedFir = (firData.firNumber || '').trim();
    if (!/^\d+$/.test(trimmedFir) || Number(trimmedFir) <= 0) {
      alert('FIR Number must be a positive number (digits only, e.g., 5455). Slashes like 5455/15 are not supported by the smart contract.');
      return;
    }

    try {
      const response = await axios.post('http://localhost:5000/api/case/createFIR', {
        firNumber: trimmedFir
      });

      console.log('FIR created successfully:', response.data);
      alert(`FIR ${trimmedFir} created successfully!`);

      if (response.data?.signerAddress) {
        localStorage.setItem('userAddress', response.data.signerAddress);
        setOfficerAddress(response.data.signerAddress);
      }

      setFIRData({
        firNumber: '',
        creationDate: new Date().toISOString().split('T')[0]
      });
      setShowCreateFIRModal(false);
      setSelectedFirNo(trimmedFir);
      await fetchOfficerFIRs();
    } catch (error) {
      console.error('FIR Creation Error:', error);
      alert('Failed to create FIR. ' + (error.response?.data?.error || error.response?.data?.message || 'Please try again.'));
    }
  };

  const formatAddress = (addr) => {
    if (!addr || addr.length < 12) return addr || 'Not connected';
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  const getFirStatus = (fir) => {
    const key = String(fir);
    if (closedFirs[key]) return 'Closed';
    const transfer = transferMap[key];
    if (transfer) {
      return transfer.approved ? 'Transferred' : 'Transfer Pending';
    }
    return 'On-Chain';
  };

  const toggleCloseFir = (fir) => {
    const key = String(fir);
    setClosedFirs(prev => {
      const next = { ...prev, [key]: !prev[key] };
      if (!next[key]) delete next[key];
      localStorage.setItem('closedFirs', JSON.stringify(next));
      return next;
    });
  };

  const filteredFIRs = firs.filter((fir) => {
    const q = searchQuery.trim().toLowerCase();
    return !q || String(fir).toLowerCase().includes(q);
  });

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
            <NavButton type="button" $active onClick={() => navigate('/dashboard')}>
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

        {/* Cases Main View */}
        <MainContent>
          {/* Action Bar + Quick Count */}
          <ActionBar>
            <CreateFIRButton type="button" onClick={() => setShowCreateFIRModal(true)}>
              <span className="material-symbols-outlined" aria-hidden="true">add</span>
              <span>Create New FIR</span>
            </CreateFIRButton>

            <CountBadge>
              {filteredFIRs.length} {filteredFIRs.length === 1 ? 'CASE ON LEDGER' : 'CASES ON LEDGER'}
            </CountBadge>
          </ActionBar>

          {/* Search Bar */}
          <SearchRow>
            <SearchInputWrap>
              <span className="material-symbols-outlined search-icon" aria-hidden="true">search</span>
              <input
                type="search"
                placeholder="Search By FIR No. (e.g. 545)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </SearchInputWrap>
            <SearchButton type="button" onClick={fetchOfficerFIRs}>
              Search
            </SearchButton>
          </SearchRow>

          {firError && (
            <ErrorBanner role="alert">
              <span>{firError}</span>
              <OutlineButton type="button" onClick={fetchOfficerFIRs}>
                Retry
              </OutlineButton>
            </ErrorBanner>
          )}

          {/* FIR Data Table */}
          <TableCard>
            <TableWrap>
              <CasesTable>
                <thead>
                  <tr>
                    <th>Sl No.</th>
                    <th>FIR No.</th>
                    <th>Officer Wallet</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredFIRs.length > 0 ? (
                    filteredFIRs.map((fir, idx) => {
                      const status = getFirStatus(fir);
                      return (
                        <TableRow key={fir} $selected={String(fir) === String(selectedFirNo)}>
                          <td className="mono-cell">{idx + 1}</td>
                          <td className="fir-cell">#{fir}</td>
                          <td className="text-cell">{formatAddress(officerAddress)}</td>
                          <td>
                            <StatusPill $status={status}>{status}</StatusPill>
                          </td>
                          <td className="action-cell">
                            <OutlineButton type="button" onClick={() => handleOpenDetailDrawer(fir)}>
                              Inspect
                            </OutlineButton>
                            <SelectButton type="button" onClick={() => handleSelect(fir)}>
                              Select
                            </SelectButton>
                          </td>
                        </TableRow>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={5}>
                        <EmptyBox>
                          {firs.length === 0
                            ? 'No FIRs created yet. Click "Create New FIR" to register one on-chain.'
                            : `No FIR matching "${searchQuery}".`}
                        </EmptyBox>
                      </td>
                    </tr>
                  )}
                </tbody>
              </CasesTable>
            </TableWrap>
          </TableCard>

          {/* Interactive FIR Case Diary Detail Drawer */}
          {selectedFirNo && (
            <DetailPanel>
              <DetailHeader>
                <div className="left-meta">
                  <div className="title-row">
                    <span className="fir-title">FIR #{selectedFirNo}</span>
                    <StatusPill $status={getFirStatus(selectedFirNo)}>
                      {getFirStatus(selectedFirNo)}
                    </StatusPill>
                  </div>
                  <span className="subtitle">Case Diary entries recorded on CaseDiarySystem</span>
                </div>

                <div className="right-meta">
                  <span className="merkle-tag">IO: {formatAddress(officerAddress)}</span>
                  <CloseIconBtn
                    type="button"
                    aria-label="Close case diary details"
                    onClick={() => setSelectedFirNo(null)}
                  >
                    <span className="material-symbols-outlined" aria-hidden="true">close</span>
                  </CloseIconBtn>
                </div>
              </DetailHeader>

              <EntriesBlock>
                <h3>On-Chain Case Diary Entries</h3>
                {entriesLoading ? (
                  <EmptyBox>Loading on-chain entries...</EmptyBox>
                ) : selectedEntries.length > 0 ? (
                  <EntryList>
                    {selectedEntries.map((entry, idx) => (
                      <EntryCard key={`${entry.caseDiaryNumber}-${idx}`}>
                        <div className="entry-top">
                          <span className="entry-station">
                            {entry.policeStationName || 'Police Station'}
                            {entry.policeStationDistrict ? ` · ${entry.policeStationDistrict}` : ''}
                          </span>
                          <span className="entry-meta">
                            Diary #{entry.caseDiaryNumber}
                            {entry.caseReportedDate ? ` · ${String(entry.caseReportedDate).slice(0, 10)}` : ''}
                          </span>
                        </div>
                        <p className="entry-brief">
                          {entry.briefOfCase || entry.statementDescription || 'No brief recorded.'}
                        </p>
                        <div className="entry-actions">
                          <SelectButton
                            type="button"
                            onClick={() =>
                              navigate('/case-diary-details', {
                                state: {
                                  firNumber: selectedFirNo,
                                  caseDiaryNumber: entry.caseDiaryNumber,
                                  caseDiaryIndex: idx
                                }
                              })
                            }
                          >
                            View Full Diary
                          </SelectButton>
                        </div>
                      </EntryCard>
                    ))}
                  </EntryList>
                ) : (
                  <EmptyBox>No case diary entries recorded for this FIR yet.</EmptyBox>
                )}
              </EntriesBlock>

              <DetailActions>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <OutlineButton type="button" onClick={() => handleSelect(selectedFirNo)}>
                    Open Full Case Page
                  </OutlineButton>
                  <OutlineButton type="button" onClick={() => toggleCloseFir(selectedFirNo)}>
                    {closedFirs[String(selectedFirNo)] ? 'Reopen Case' : 'Mark Closed'}
                  </OutlineButton>
                </div>
                <SecondaryCTA
                  type="button"
                  onClick={() => navigate('/add-case-diary', { state: { selectedFIR: selectedFirNo } })}
                >
                  <span className="material-symbols-outlined" aria-hidden="true">verified_user</span>
                  <span>+ Add Case Diary</span>
                </SecondaryCTA>
              </DetailActions>
            </DetailPanel>
          )}
        </MainContent>
      </Workspace>

      {/* Create New FIR Modal */}
      {showCreateFIRModal && (
        <ModalOverlay>
          <ModalCard>
            <ModalHeader>
              <h2>Create New FIR</h2>
              <CloseIconBtn
                type="button"
                aria-label="Close modal"
                onClick={() => setShowCreateFIRModal(false)}
              >
                <span className="material-symbols-outlined" aria-hidden="true">close</span>
              </CloseIconBtn>
            </ModalHeader>

            <ModalForm onSubmit={handleCreateFIR}>
              <ModalField>
                <span>FIR No.</span>
                <input
                  type="text"
                  name="firNumber"
                  value={firData.firNumber}
                  onChange={handleInputChange}
                  placeholder="e.g., 5455 (numbers only)"
                  required
                />
              </ModalField>

              <ModalField>
                <span>Date of Creation</span>
                <input
                  type="date"
                  name="creationDate"
                  value={firData.creationDate}
                  onChange={handleInputChange}
                  required
                />
              </ModalField>

              <ModalActions>
                <CancelButton type="button" onClick={() => setShowCreateFIRModal(false)}>
                  Cancel
                </CancelButton>
                <SubmitFIRButton type="submit">
                  Register &amp; Seal FIR
                </SubmitFIRButton>
              </ModalActions>
            </ModalForm>
          </ModalCard>
        </ModalOverlay>
      )}
    </Shell>
  );
};

export default DashboardPage;
