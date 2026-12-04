import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { FaFolder, FaFileAlt, FaExchangeAlt, FaUser, FaSignOutAlt, FaCaretDown } from 'react-icons/fa';

// Styled Components
const Container = styled.div`
    display: flex;
    height: 100vh;
    overflow: hidden;
    font-family: 'Poppins', sans-serif;
`;

const Sidebar = styled.aside`
    width: 210px;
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
    overflow: hidden;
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

const FormContainer = styled.div`
    background-color: white;
    border-radius: 10px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
    margin: 0;
    overflow: hidden;
    height: calc(100vh - 140px);
    display: flex;
    flex-direction: column;
`;

const TabNavigation = styled.div`
    display: flex;
    background-color: #f8f9fa;
    border-bottom: 1px solid #ddd;
    padding: 0;
    margin: 0;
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

const FormContent = styled.div`
    padding: 25px;
    background-color: white;
    flex: 1;
    overflow-y: auto;
`;

const Section = styled.div`
    margin-bottom: 30px;
    padding: 20px;
    background-color: #f8f9fa;
    border-radius: 8px;
    
    h3 {
        color: #004080;
        margin-bottom: 20px;
        font-size: 18px;
        font-weight: 500;
    }
`;

const FormGroup = styled.div`
    margin-bottom: 20px;
    
    label {
        display: block;
        margin-bottom: 8px;
        font-weight: 500;
        color: #333;
    }
    
    input, select, textarea {
        width: 100%;
        padding: 10px;
        border: 1px solid #ddd;
        border-radius: 5px;
        font-size: 14px;
        font-family: inherit;
        
        &:read-only, &[readonly] {
            background-color: #f8f9fa;
            cursor: not-allowed;
            font-family: monospace;
            color: #666;
        }
    }
    
    textarea {
        resize: vertical;
        min-height: 100px;
    }
    
    select {
        cursor: pointer;
        
        option[value="urgent"] {
            color: #e74c3c;
        }
        
        option[value="normal"] {
            color: #3498db;
        }
        
        option[value="low"] {
            color: #27ae60;
        }
    }
`;

const FormActions = styled.div`
    margin-top: 30px;
    text-align: right;
    
    @media (max-width: 768px) {
        text-align: center;
    }
`;

const SubmitButton = styled.button`
    padding: 12px 24px;
    background-color: #004080;
    color: white;
    border: none;
    border-radius: 5px;
    font-size: 16px;
    cursor: pointer;
    transition: background-color 0.3s;
    
    &:hover {
        background-color: #005bb5;
    }
    
    @media (max-width: 768px) {
        width: 100%;
    }
`;

const StatusTableContainer = styled.div`
    margin-top: 20px;
    overflow-x: auto;
`;

const StatusTable = styled.table`
    width: 100%;
    border-collapse: collapse;
    margin-top: 10px;
    
    th, td {
        padding: 12px;
        text-align: left;
        border-bottom: 1px solid #eee;
    }
    
    th {
        background-color: #f8f9fa;
        font-weight: 500;
    }
`;

const StatusBadge = styled.span`
    padding: 6px 12px;
    border-radius: 20px;
    font-size: 14px;
    font-weight: 500;
    
    &.status-approved {
        background-color: #e9f7ef;
        color: #27ae60;
    }
    
    &.status-rejected {
        background-color: #fde8e8;
        color: #e74c3c;
    }
    
    &.status-pending {
        background-color: #fef5e7;
        color: #f39c12;
    }
`;

const TransferCasePage = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('transfer');
    const [formData, setFormData] = useState({
        firNumber: '',
        metamaskAddress: '',
        officerName: '',
    });
    const [showProfileDropdown, setShowProfileDropdown] = useState(false);

    // Mock transfer status data
    const [transferStatuses] = useState([
        {
            firNumber: "FIR001",
            officerName: "Inspector Kumar",
            requestDate: "2024-03-15",
            status: "Pending"
        },
        {
            firNumber: "FIR002",
            officerName: "Officer Singh",
            requestDate: "2024-03-14",
            status: "Approved"
        }
    ]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log("Transfer initiated:", formData);
    };

    const getStatusColor = (status) => {
        switch(status.toLowerCase()) {
            case 'approved':
                return 'status-approved';
            case 'rejected':
                return 'status-rejected';
            case 'pending':
                return 'status-pending';
            default:
                return '';
        }
    };

    return (
        <Container>
            <Sidebar>
                <Logo>Case Diary</Logo>
                <nav>
                    <NavList>
                        <NavItem onClick={() => navigate('/dashboard')}>
                            <FaFolder className="icon" /> Cases
                        </NavItem>
                        <NavItem onClick={() => navigate('/access-logs')}>
                            <FaFileAlt className="icon" /> Access Logs
                        </NavItem>
                        <NavItem className="active">
                            <FaExchangeAlt className="icon" /> Transfer Case
                        </NavItem>
                    </NavList>
                </nav>
            </Sidebar>

            <MainContent>
                <Header>
                    <DateTime>Date and Time</DateTime>
                    <ProfileSection>
                        <ProfileButton
                            onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                        >
                            <FaUser className="profile-icon" />
                            <span>Investigating Officer</span>
                            <FaCaretDown />
                        </ProfileButton>
                        {showProfileDropdown && (
                            <ProfileDropdown>
                                <ProfileDropdownItem onClick={() => navigate('/')}>
                                    <FaSignOutAlt className="icon" />
                                    <span>Logout</span>
                                </ProfileDropdownItem>
                            </ProfileDropdown>
                        )}
                    </ProfileSection>
                </Header>

                <FormContainer>
                    {/* Tab Navigation */}
                    <TabNavigation>
                        <Tab 
                            className={activeTab === 'transfer' ? 'active' : ''}
                            onClick={() => setActiveTab('transfer')}
                        >
                            Transfer Case
                        </Tab>
                        <Tab 
                            className={activeTab === 'status' ? 'active' : ''}
                            onClick={() => setActiveTab('status')}
                        >
                            Status
                        </Tab>
                    </TabNavigation>

                    {/* Content based on active tab */}
                    {activeTab === 'transfer' ? (
                        <FormContent>
                            <Section>
                                <h3>Transfer Case Details</h3>
                                <form onSubmit={handleSubmit}>
                                    <FormGroup>
                                        <label>FIR Number</label>
                                        <input 
                                            type="text" 
                                            name="firNumber"
                                            value={formData.firNumber}
                                            onChange={handleChange}
                                            placeholder="Enter FIR Number"
                                            required
                                        />
                                    </FormGroup>
                                    <FormGroup>
                                        <label>Officer MetaMask Address</label>
                                        <input 
                                            type="text"
                                            name="metamaskAddress"
                                            value={formData.metamaskAddress}
                                            onChange={handleChange}
                                            placeholder="Enter Officer's MetaMask Address"
                                            required
                                        />
                                    </FormGroup>
                                    <FormGroup>
                                        <label>Officer Name</label>
                                        <input 
                                            type="text"
                                            name="officerName"
                                            value={formData.officerName}
                                            onChange={handleChange}
                                            placeholder="Enter Officer's Name"
                                            required
                                        />
                                    </FormGroup>
                                    <FormActions>
                                        <SubmitButton type="submit">
                                            Transfer Case
                                        </SubmitButton>
                                    </FormActions>
                                </form>
                            </Section>
                        </FormContent>
                    ) : (
                        <FormContent>
                            <Section>
                                <h3>Transfer Status</h3>
                                <StatusTableContainer>
                                    <StatusTable>
                                        <thead>
                                            <tr>
                                                <th>FIR Number</th>
                                                <th>Officer Name</th>
                                                <th>Request Date</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {transferStatuses.map((item, index) => (
                                                <tr key={index}>
                                                    <td>{item.firNumber}</td>
                                                    <td>{item.officerName}</td>
                                                    <td>{item.requestDate}</td>
                                                    <td>
                                                        <StatusBadge className={getStatusColor(item.status)}>
                                                            {item.status}
                                                        </StatusBadge>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </StatusTable>
                                </StatusTableContainer>
                            </Section>
                        </FormContent>
                    )}
                </FormContainer>
            </MainContent>
        </Container>
    );
};

export default TransferCasePage;
