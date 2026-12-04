import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { FaExchangeAlt, FaUserShield, FaUserCheck, FaUserSlash, FaSignOutAlt, FaUser, FaCaretDown, FaTimes, FaExclamationTriangle } from 'react-icons/fa';
import { getAuth, onAuthStateChanged, signOut } from 'firebase/auth';
import Web3 from 'web3';

// Styled Components
const Container = styled.div`
  display: flex;
  height: 100vh;
  overflow: hidden;
  font-family: 'Poppins', sans-serif;
`;

const Sidebar = styled.aside`
  width: 250px;
  background-color: #2a3272;
  color: white;
  padding-top: 15px;
  display: flex;
  flex-direction: column;
`;

const Logo = styled.div`
  font-size: 24px;
  font-weight: bold;
  padding: 15px 0 30px 25px;
`;

const NavList = styled.ul`
  list-style-type: none;
  padding: 0;
  width: 100%;
`;

const NavItem = styled.li`
  display: flex;
  align-items: center;
  padding: 12px 25px;
  margin: 8px 0;
  font-size: 16px;
  cursor: pointer;
  transition: background 0.3s ease;

  &:hover {
    background-color: #3a4282;
  }

  &.active {
    background-color: #004080;
  }

  .icon {
    margin-right: 12px;
    font-size: 20px;
  }
`;

const MainContent = styled.div`
  flex: 1;
  padding: 20px;
  background-color: #f4f4f4;
  height: 100vh;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
`;

const Header = styled.header`
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #2a3272;
  color: white;
  padding: 15px 20px;
  border-radius: 5px;
  margin-bottom: 20px;
`;

const DateTime = styled.div`
  font-size: 16px;
`;

const ProfileSection = styled.div`
  position: relative;
`;

const ProfileButton = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  
  .profile-icon {
    font-size: 18px;
  }
`;

const ProfileDropdown = styled.div`
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 5px;
  background-color: white;
  border-radius: 5px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  min-width: 180px;
  z-index: 1000;
`;

const ProfileDropdownItem = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 15px;
  color: #333;
  cursor: pointer;
  transition: background-color 0.3s;

  &:hover {
    background-color: #f5f5f5;
  }

  .icon {
    font-size: 16px;
  }
`;

const ContentContainer = styled.div`
  background-color: white;
  border-radius: 10px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 25px;
  margin-bottom: 20px;
  flex: 1;
`;

const TabNavigation = styled.div`
  display: flex;
  background-color: #f8f9fa;
  border-bottom: 1px solid #ddd;
  margin-bottom: 20px;
`;

const Tab = styled.div`
  padding: 15px 20px;
  cursor: pointer;
  border-bottom: 3px solid transparent;
  font-weight: 500;
  transition: all 0.3s ease;
  color: #666;
  
  &.active {
    border-bottom: 3px solid #004080;
    color: #004080;
    background-color: white;
  }
  
  &:hover:not(.active) {
    background-color: #e0e7ff;
  }
`;

const SectionTitle = styled.h2`
  color: #2a3272;
  margin-bottom: 20px;
  font-size: 24px;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  margin-top: 20px;
  
  th, td {
    padding: 12px 15px;
    text-align: left;
    border-bottom: 1px solid #eee;
  }
  
  th {
    background-color: #f8f9fa;
    font-weight: 500;
    color: #333;
  }
  
  tr:hover {
    background-color: #f5f5f5;
  }
`;

const ActionButton = styled.button`
  padding: 8px 12px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
  margin-right: 8px;
  transition: background-color 0.3s;
  
  &.approve {
    background-color: #4caf50;
    color: white;
    
    &:hover {
      background-color: #388e3c;
    }
  }
  
  &.reject {
    background-color: #f44336;
    color: white;
    
    &:hover {
      background-color: #d32f2f;
    }
  }
  
  &.add {
    background-color: #2196f3;
    color: white;
    
    &:hover {
      background-color: #1976d2;
    }
  }
  
  &.remove {
    background-color: #ff9800;
    color: white;
    
    &:hover {
      background-color: #f57c00;
    }
  }
  
  &:disabled {
    background-color: #ccc;
    cursor: not-allowed;
  }
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-width: 500px;
  margin: 0 auto;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  
  label {
    font-weight: 500;
    color: #333;
  }
  
  input {
    padding: 10px;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-size: 16px;
    
    &:focus {
      outline: none;
      border-color: #2a3272;
    }
  }
`;

const SubmitButton = styled.button`
  padding: 12px;
  background-color: #2a3272;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.3s;
  
  &:hover {
    background-color: #3a4282;
  }
  
  &:disabled {
    background-color: #9fa8da;
    cursor: not-allowed;
  }
`;

const StatusBadge = styled.span`
  display: inline-block;
  padding: 5px 10px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 500;
  
  &.pending {
    background-color: #fff3e0;
    color: #ff9800;
  }
  
  &.approved {
    background-color: #e8f5e9;
    color: #4caf50;
  }
  
  &.rejected {
    background-color: #ffebee;
    color: #f44336;
  }
  
  &.active {
    background-color: #e8f5e9;
    color: #4caf50;
  }
  
  &.inactive {
    background-color: #ffebee;
    color: #f44336;
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 40px 0;
  color: #666;
  
  p {
    margin-top: 10px;
    font-size: 16px;
  }
`;

const Modal = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
`;

const ModalContent = styled.div`
  background-color: white;
  border-radius: 8px;
  padding: 25px;
  width: 90%;
  max-width: 600px;
  max-height: 80vh;
  overflow-y: auto;
  position: relative;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #eee;
  
  h3 {
    margin: 0;
    color: #2a3272;
    font-size: 1.5rem;
  }
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #666;
  
  &:hover {
    color: #333;
  }
`;

const WarningMessage = styled.div`
  background-color: #fff3e0;
  border-left: 4px solid #ff9800;
  padding: 15px;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  
  .icon {
    color: #ff9800;
    font-size: 20px;
    margin-right: 10px;
  }
  
  p {
    margin: 0;
    color: #333;
  }
`;

const SelectOfficer = styled.select`
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  margin-bottom: 20px;
  font-size: 16px;
  
  &:focus {
    outline: none;
    border-color: #2a3272;
  }
`;

const AdminDashboardPage = () => {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('ioStatus');
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [currentDateTime, setCurrentDateTime] = useState('');
  const [user, setUser] = useState(null);
  const [showReassignModal, setShowReassignModal] = useState(false);
  const [selectedOfficer, setSelectedOfficer] = useState(null);
  const [selectedNewOfficer, setSelectedNewOfficer] = useState('');
  
  // Mock data for demonstration
  const [caseTransfers, setCaseTransfers] = useState([
    { 
      id: 1, 
      firNumber: 'FIR001', 
      currentIO: { name: 'Officer John Smith', address: '0x1234...5678' }, 
      newIO: { name: 'Officer Sarah Johnson', address: '0x8765...4321' }, 
      requestDate: '2025-03-25', 
      status: 'pending' 
    },
    { 
      id: 2, 
      firNumber: 'FIR002', 
      currentIO: { name: 'Officer Michael Brown', address: '0x2345...6789' }, 
      newIO: { name: 'Officer Emily Davis', address: '0x9876...5432' }, 
      requestDate: '2025-03-24', 
      status: 'approved' 
    },
    { 
      id: 3, 
      firNumber: 'FIR003', 
      currentIO: { name: 'Officer Robert Wilson', address: '0x3456...7890' }, 
      newIO: { name: 'Officer Jennifer Lee', address: '0x0987...6543' }, 
      requestDate: '2025-03-23', 
      status: 'rejected' 
    }
  ]);
  
  const [admins, setAdmins] = useState([
    { id: 1, address: '0x1111...2222', name: 'Admin 1', addedDate: '2025-01-15' },
    { id: 2, address: '0x3333...4444', name: 'Admin 2', addedDate: '2025-02-20' }
  ]);
  
  const [signupRequests, setSignupRequests] = useState([
    { id: 1, address: '0x5555...6666', role: 'Officer', requestDate: '2025-03-28', status: 'pending' },
    { id: 2, address: '0x7777...8888', role: 'Judge', requestDate: '2025-03-27', status: 'pending' },
    { id: 3, address: '0x9999...0000', role: 'Admin', requestDate: '2025-03-26', status: 'pending' }
  ]);
  
  const [officers, setOfficers] = useState([
    { id: 1, address: '0xaaaa...bbbb', name: 'Officer John Smith', status: 'active' },
    { id: 2, address: '0xcccc...dddd', name: 'Officer Emily Davis', status: 'active' },
    { id: 3, address: '0xeeee...ffff', name: 'Officer Robert Wilson', status: 'inactive' }
  ]);
  
  // Mock data for FIRs assigned to officers
  const [officerFIRs, setOfficerFIRs] = useState([
    { id: 1, firNumber: 'FIR001', officerId: 3, caseTitle: 'Theft Case', dateAssigned: '2025-01-15' },
    { id: 2, firNumber: 'FIR002', officerId: 3, caseTitle: 'Assault Investigation', dateAssigned: '2025-02-10' },
    { id: 3, firNumber: 'FIR003', officerId: 1, caseTitle: 'Fraud Case', dateAssigned: '2025-03-05' },
    { id: 4, firNumber: 'FIR004', officerId: 2, caseTitle: 'Property Dispute', dateAssigned: '2025-03-20' }
  ]);
  
  const [newAdminAddress, setNewAdminAddress] = useState('');
  const [removeAdminAddress, setRemoveAdminAddress] = useState('');

  useEffect(() => {
    // Update date and time
    const updateDateTime = () => {
      const now = new Date();
      setCurrentDateTime(now.toLocaleString());
    };
    
    updateDateTime();
    const interval = setInterval(updateDateTime, 60000); // Update every minute
    
    // Check authentication status
    const auth = getAuth();
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUser(user);
      } else {
        navigate('/login');
      }
    });
    
    // Connect to blockchain and load data (placeholder for actual implementation)
    const loadBlockchainData = async () => {
      try {
        // Implementation would go here
        console.log('Loading blockchain data...');
      } catch (error) {
        console.error('Error loading blockchain data:', error);
      }
    };
    
    loadBlockchainData();
    
    return () => {
      clearInterval(interval);
      unsubscribe();
    };
  }, [navigate]);

  const handleLogout = async () => {
    try {
      const auth = getAuth();
      await signOut(auth);
      navigate('/login');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const handleCaseTransferAction = (id, action) => {
    setCaseTransfers(prevTransfers => 
      prevTransfers.map(transfer => 
        transfer.id === id ? { ...transfer, status: action === 'approve' ? 'approved' : 'rejected' } : transfer
      )
    );
  };

  const handleSignupAction = (id, action) => {
    setSignupRequests(prevRequests => 
      prevRequests.map(request => 
        request.id === id ? { ...request, status: action === 'approve' ? 'approved' : 'rejected' } : request
      )
    );
  };

  const handleOfficerStatusToggle = (id) => {
    setOfficers(prevOfficers => 
      prevOfficers.map(officer => 
        officer.id === id ? { ...officer, status: officer.status === 'active' ? 'inactive' : 'active' } : officer
      )
    );
  };

  const handleAddAdmin = (e) => {
    e.preventDefault();
    if (newAdminAddress.trim()) {
      const newAdmin = {
        id: admins.length + 1,
        address: newAdminAddress,
        name: `Admin ${admins.length + 1}`,
        addedDate: new Date().toISOString().split('T')[0]
      };
      setAdmins([...admins, newAdmin]);
      setNewAdminAddress('');
    }
  };

  const handleRemoveAdmin = (e) => {
    e.preventDefault();
    if (removeAdminAddress.trim()) {
      setAdmins(admins.filter(admin => admin.address !== removeAdminAddress));
      setRemoveAdminAddress('');
    }
  };
  
  const openReassignModal = (officer) => {
    setSelectedOfficer(officer);
    setShowReassignModal(true);
  };
  
  const closeReassignModal = () => {
    setShowReassignModal(false);
    setSelectedOfficer(null);
    setSelectedNewOfficer('');
  };
  
  const handleReassignCases = () => {
    if (selectedOfficer && selectedNewOfficer) {
      // Update FIRs to new officer
      setOfficerFIRs(prevFIRs => 
        prevFIRs.map(fir => 
          fir.officerId === selectedOfficer.id ? { ...fir, officerId: parseInt(selectedNewOfficer) } : fir
        )
      );
      closeReassignModal();
    }
  };
  
  const getOfficerFIRs = (officerId) => {
    return officerFIRs.filter(fir => fir.officerId === officerId);
  };

  const renderCaseTransferSection = () => (
    <>
      <SectionTitle>Case Transfer Requests</SectionTitle>
      {caseTransfers.length > 0 ? (
        <Table>
          <thead>
            <tr>
              <th>FIR Number</th>
              <th>Current IO</th>
              <th>New IO</th>
              <th>Request Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {caseTransfers.map(transfer => (
              <tr key={transfer.id}>
                <td>{transfer.firNumber}</td>
                <td>{transfer.currentIO.name}</td>
                <td>{transfer.newIO.name}</td>
                <td>{transfer.requestDate}</td>
                <td>
                  <StatusBadge className={transfer.status}>
                    {transfer.status.charAt(0).toUpperCase() + transfer.status.slice(1)}
                  </StatusBadge>
                </td>
                <td>
                  {transfer.status === 'pending' && (
                    <>
                      <ActionButton 
                        className="approve"
                        onClick={() => handleCaseTransferAction(transfer.id, 'approve')}
                      >
                        Approve
                      </ActionButton>
                      <ActionButton 
                        className="reject"
                        onClick={() => handleCaseTransferAction(transfer.id, 'reject')}
                      >
                        Reject
                      </ActionButton>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      ) : (
        <EmptyState>
          <p>No case transfer requests available</p>
        </EmptyState>
      )}
    </>
  );

  const renderAdminsSection = () => (
    <>
      <SectionTitle>Manage Admins</SectionTitle>
      <Form onSubmit={handleAddAdmin}>
        <FormGroup>
          <label>Add New Admin</label>
          <input 
            type="text" 
            placeholder="MetaMask Address"
            value={newAdminAddress}
            onChange={(e) => setNewAdminAddress(e.target.value)}
            required
          />
        </FormGroup>
        <SubmitButton type="submit">Add Admin</SubmitButton>
      </Form>
      
      
      
      <Table style={{ marginTop: '30px' }}>
        <thead>
          <tr>
            <th>Address</th>
            <th>Name</th>
            <th>Added Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {admins.map(admin => (
            <tr key={admin.id}>
              <td>{admin.address}</td>
              <td>{admin.name}</td>
              <td>{admin.addedDate}</td>
              <td>
                <ActionButton 
                  className="remove"
                  onClick={() => setAdmins(admins.filter(a => a.id !== admin.id))}
                >
                  Remove
                </ActionButton>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </>
  );

  const renderSignupsSection = () => (
    <>
      <SectionTitle>Signup Requests</SectionTitle>
      {signupRequests.length > 0 ? (
        <Table>
          <thead>
            <tr>
              <th>Address</th>
              <th>Role</th>
              <th>Request Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {signupRequests.map(request => (
              <tr key={request.id}>
                <td>{request.address}</td>
                <td>{request.role}</td>
                <td>{request.requestDate}</td>
                <td>
                  <StatusBadge className={request.status}>
                    {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                  </StatusBadge>
                </td>
                <td>
                  {request.status === 'pending' && (
                    <>
                      <ActionButton 
                        className="approve"
                        onClick={() => handleSignupAction(request.id, 'approve')}
                      >
                        Approve
                      </ActionButton>
                      <ActionButton 
                        className="reject"
                        onClick={() => handleSignupAction(request.id, 'reject')}
                      >
                        Reject
                      </ActionButton>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      ) : (
        <EmptyState>
          <p>No signup requests available</p>
        </EmptyState>
      )}
    </>
  );

  const renderIOStatusSection = () => (
    <>
      <SectionTitle>IO Status Management</SectionTitle>
      {officers.length > 0 ? (
        <Table>
          <thead>
            <tr>
              <th>Address</th>
              <th>Name</th>
              <th>Status</th>
              <th>Assigned Cases</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {officers.map(officer => {
              const officerCases = getOfficerFIRs(officer.id);
              return (
                <tr key={officer.id}>
                  <td>{officer.address}</td>
                  <td>{officer.name}</td>
                  <td>
                    <StatusBadge className={officer.status}>
                      {officer.status.charAt(0).toUpperCase() + officer.status.slice(1)}
                    </StatusBadge>
                  </td>
                  <td>{officerCases.length}</td>
                  <td>
                    <ActionButton 
                      className={officer.status === 'active' ? 'reject' : 'approve'}
                      onClick={() => handleOfficerStatusToggle(officer.id)}
                    >
                      {officer.status === 'active' ? 'Deactivate' : 'Activate'}
                    </ActionButton>
                    
                    {officer.status === 'inactive' && officerCases.length > 0 && (
                      <ActionButton 
                        className="add"
                        onClick={() => openReassignModal(officer)}
                        style={{ marginLeft: '8px', backgroundColor: 'blue', color: 'white' }}
                      >
                        Reassign Cases
                      </ActionButton>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      ) : (
        <EmptyState>
          <p>No officers available</p>
        </EmptyState>
      )}
      
      {/* Case Reassignment Modal */}
      {showReassignModal && selectedOfficer && (
        <Modal>
          <ModalContent>
            <ModalHeader>
              <h3>Reassign Cases</h3>
              <CloseButton onClick={closeReassignModal}>
                <FaTimes />
              </CloseButton>
            </ModalHeader>
            
            <WarningMessage>
              <FaExclamationTriangle className="icon" />
              <p>You are about to reassign all cases from <strong>{selectedOfficer.name}</strong> to another officer.</p>
            </WarningMessage>
            
            <h4>Cases to be reassigned:</h4>
            <Table>
              <thead>
                <tr>
                  <th>FIR Number</th>
                  <th>Case Title</th>
                  <th>Date Assigned</th>
                </tr>
              </thead>
              <tbody>
                {getOfficerFIRs(selectedOfficer.id).map(fir => (
                  <tr key={fir.id}>
                    <td>{fir.firNumber}</td>
                    <td>{fir.caseTitle}</td>
                    <td>{fir.dateAssigned}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
            
            <h4>Select new Investigating Officer:</h4>
            <SelectOfficer 
              value={selectedNewOfficer} 
              onChange={(e) => setSelectedNewOfficer(e.target.value)}
            >
              <option value="">Select an officer</option>
              {officers
                .filter(o => o.id !== selectedOfficer.id && o.status === 'active')
                .map(officer => (
                  <option key={officer.id} value={officer.id}>
                    {officer.name}
                  </option>
                ))
              }
            </SelectOfficer>
            
            <ActionButton 
              className="approve" 
              onClick={handleReassignCases}
              disabled={!selectedNewOfficer}
              style={{ width: '100%' }}
            >
              Confirm Reassignment
            </ActionButton>
          </ModalContent>
        </Modal>
      )}
    </>
  );

  return (
    <Container>
      <Sidebar>
        <Logo>Admin Dashboard</Logo>
        <NavList>
          <NavItem 
            className={activeSection === 'caseTransfer' ? 'active' : ''}
            onClick={() => setActiveSection('caseTransfer')}
          >
            <FaExchangeAlt className="icon" /> Case Transfer
          </NavItem>
          <NavItem 
            className={activeSection === 'admins' ? 'active' : ''}
            onClick={() => setActiveSection('admins')}
          >
            <FaUserShield className="icon" /> Admins
          </NavItem>
          <NavItem 
            className={activeSection === 'signups' ? 'active' : ''}
            onClick={() => setActiveSection('signups')}
          >
            <FaUserCheck className="icon" /> Signups
          </NavItem>
          <NavItem 
            className={activeSection === 'ioStatus' ? 'active' : ''}
            onClick={() => setActiveSection('ioStatus')}
          >
            <FaUserSlash className="icon" /> IO Status
          </NavItem>
        </NavList>
      </Sidebar>

      <MainContent>
        <Header>
          <DateTime>{currentDateTime}</DateTime>
          <ProfileSection>
            <ProfileButton
              onClick={() => setShowProfileDropdown(!showProfileDropdown)}
            >
              <FaUser className="profile-icon" />
              <span>Admin</span>
              <FaCaretDown />
            </ProfileButton>
            {showProfileDropdown && (
              <ProfileDropdown>
                <ProfileDropdownItem onClick={handleLogout}>
                  <FaSignOutAlt className="icon" />
                  <span>Logout</span>
                </ProfileDropdownItem>
              </ProfileDropdown>
            )}
          </ProfileSection>
        </Header>

        <ContentContainer>
          <TabNavigation>
            <Tab 
              className={activeSection === 'caseTransfer' ? 'active' : ''}
              onClick={() => setActiveSection('caseTransfer')}
            >
              Case Transfer
            </Tab>
            <Tab 
              className={activeSection === 'admins' ? 'active' : ''}
              onClick={() => setActiveSection('admins')}
            >
              Admins
            </Tab>
            <Tab 
              className={activeSection === 'signups' ? 'active' : ''}
              onClick={() => setActiveSection('signups')}
            >
              Signups
            </Tab>
            <Tab 
              className={activeSection === 'ioStatus' ? 'active' : ''}
              onClick={() => setActiveSection('ioStatus')}
            >
              IO Status
            </Tab>
          </TabNavigation>

          {activeSection === 'caseTransfer' && renderCaseTransferSection()}
          {activeSection === 'admins' && renderAdminsSection()}
          {activeSection === 'signups' && renderSignupsSection()}
          {activeSection === 'ioStatus' && renderIOStatusSection()}
        </ContentContainer>
      </MainContent>
    </Container>
  );
};

export default AdminDashboardPage;
