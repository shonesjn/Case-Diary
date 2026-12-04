import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { FaFolder, FaFileAlt, FaExchangeAlt, FaUser, FaSignOutAlt, FaCaretDown, FaPlus, FaTimes } from 'react-icons/fa';

// Styled Components
const Container = styled.div`
    display: flex;
    height: 100vh;
    background-color: #fff;
    font-family: 'Poppins', sans-serif;
`;

const Sidebar = styled.aside`
    width: 240px;
    background-color: #2a3272;
    color: white;
    padding: 25px;
    display: flex;
    flex-direction: column;
    align-items: center;
`;

const Logo = styled.div`
    font-size: 26px;
    font-weight: bold;
    margin-bottom: 30px;
`;

const NavList = styled.ul`
    list-style-type: none;
    padding: 0;
    width: 100%;
`;

const NavItem = styled.li`
    display: flex;
    align-items: center;
    padding: 12px 15px;
    margin: 8px 0;
    font-size: 16px;
    cursor: pointer;
    border-radius: 8px;
    transition: background 0.3s ease;

    &:hover {
        background-color: #3a4282;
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
    border-radius: 10px;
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

    &:hover {
        background-color: #3a4282;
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
        color: #2a3272;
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
        border-bottom: 3px solid #2a3272;
        color: #2a3272;
        background-color: white;
    }
    
    &:hover:not(.active) {
        background-color: #e8eaf6;
    }
`;

const ContentContainer = styled.div`
    padding: 25px;
    background-color: white;
    flex: 1;
    overflow-y: auto;
`;

const FIRList = styled.div`
    display: flex;
    flex-direction: column;
    gap: 15px;
`;

const FIRItem = styled.div`
    padding: 15px;
    border: 1px solid #ddd;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.3s ease;

    &:hover {
        background: #f5f5f5;
    }
`;

const GrantAccessForm = styled.div`
    margin-top: 10px;
    display: flex;
    gap: 10px;
    align-items: center;
`;

const Input = styled.input`
    padding: 8px;
    border: 1px solid #ddd;
    border-radius: 4px;
    flex: 1;
`;

const Button = styled.button`
    padding: 8px 16px;
    background-color: #2a3272;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    transition: background-color 0.3s;

    &:hover {
        background-color: #3a4282;
    }
`;

const OfficerList = styled.div`
    margin-top: 10px;
    padding: 10px;
    background: #f8f9fa;
    border-radius: 4px;
`;

const OfficerItem = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 0;
    border-bottom: 1px solid #eee;

    &:last-child {
        border-bottom: none;
    }
`;

const CaseDiaryList = styled.div`
    margin-top: 10px;
    padding: 10px;
    background: #f8f9fa;
    border-radius: 4px;
`;

const CaseDiaryItem = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 0;
    border-bottom: 1px solid #eee;

    &:last-child {
        border-bottom: none;
    }
`;

const AccessLogsPage = () => {
    const navigate = useNavigate();
    const [showProfileDropdown, setShowProfileDropdown] = useState(false);
    const [activeTab, setActiveTab] = useState('myFirs');

    // Sample data - replace with actual data from your backend
    const [myFirs, setMyFirs] = useState([
        {
            id: 1,
            number: 'FIR-001',
            officers: [
                '0x123...456',
                '0x789...012'
            ]
        },
        {
            id: 2,
            number: 'FIR-002',
            officers: []
        }
    ]);

    const [otherFirs, setOtherFirs] = useState([
        {
            id: 3,
            number: 'FIR-003',
            caseDiaries: [
                { id: 1, title: 'Case Diary 1' },
                { id: 2, title: 'Case Diary 2' }
            ]
        },
        {
            id: 4,
            number: 'FIR-004',
            caseDiaries: []
        }
    ]);

    const [showGrantAccess, setShowGrantAccess] = useState(null);
    const [officerAddress, setOfficerAddress] = useState('');
    const [expandedFir, setExpandedFir] = useState(null);

    const handleGrantAccess = (firId) => {
        setShowGrantAccess(firId);
    };

    const handleSubmitAccess = (firId) => {
        // TODO: Implement actual access granting logic
        const fir = myFirs.find(f => f.id === firId);
        if (fir) {
            setMyFirs(prev => prev.map(f => 
                f.id === firId ? 
                { ...f, officers: [...f.officers, officerAddress] } : 
                f
            ));
            setOfficerAddress('');
            setShowGrantAccess(null);
        }
    };

    const handleRevokeAccess = (firId, officer) => {
        // TODO: Implement actual access revocation logic
        setMyFirs(prev => prev.map(f => 
            f.id === firId ? 
            { ...f, officers: f.officers.filter(o => o !== officer) } : 
            f
        ));
    };

    const handleViewCaseDiary = (caseDiaryId) => {
        // TODO: Implement case diary viewing logic
        console.log('Viewing case diary:', caseDiaryId);
    };

    return (
        <Container>
            {/* Left Sidebar */}
            <Sidebar>
                <Logo>Case Diary</Logo>
                <nav>
                    <NavList>
                        <NavItem onClick={() => navigate('/dashboard')}>
                            <FaFolder className="icon" /> Cases
                        </NavItem>
                        <NavItem onClick={() => navigate('/transfer-case')}>
                            <FaExchangeAlt className="icon" /> Transfer Case
                        </NavItem>
                    </NavList>
                </nav>
            </Sidebar>

            {/* Main Content */}
            <MainContent>
                {/* Top Navigation Bar */}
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

                {/* Form Container */}
                <FormContainer>
                    {/* Tab Navigation */}
                    <TabNavigation>
                        <Tab 
                            className={activeTab === 'myFirs' ? 'active' : ''}
                            onClick={() => setActiveTab('myFirs')}
                        >
                            My FIRs
                        </Tab>
                        <Tab 
                            className={activeTab === 'otherFirs' ? 'active' : ''}
                            onClick={() => setActiveTab('otherFirs')}
                        >
                            Other FIRs
                        </Tab>
                    </TabNavigation>

                    {/* Content Container */}
                    <ContentContainer>
                        {activeTab === 'myFirs' && (
                            <FIRList>
                                {myFirs.map(fir => (
                                    <FIRItem key={fir.id}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <div>{fir.number}</div>
                                            <Button onClick={() => handleGrantAccess(fir.id)}>
                                                Grant Access
                                            </Button>
                                        </div>

                                        {showGrantAccess === fir.id && (
                                            <GrantAccessForm>
                                                <Input
                                                    type="text"
                                                    placeholder="Officer's MetaMask Address"
                                                    value={officerAddress}
                                                    onChange={(e) => setOfficerAddress(e.target.value)}
                                                />
                                                <Button onClick={() => handleSubmitAccess(fir.id)}>Submit</Button>
                                            </GrantAccessForm>
                                        )}

                                        <Button onClick={() => setExpandedFir(expandedFir === fir.id ? null : fir.id)} style={{ marginTop: 10 }}>
                                            {expandedFir === fir.id ? 'Hide' : 'Show'} Access Details
                                        </Button>

                                        {expandedFir === fir.id && (
                                            <OfficerList>
                                                {fir.officers.map((officer, index) => (
                                                    <OfficerItem key={index}>
                                                        <span>{officer}</span>
                                                        <Button onClick={() => handleRevokeAccess(fir.id, officer)}>
                                                            <FaTimes /> Revoke
                                                        </Button>
                                                    </OfficerItem>
                                                ))}
                                            </OfficerList>
                                        )}
                                    </FIRItem>
                                ))}
                            </FIRList>
                        )}

                        {activeTab === 'otherFirs' && (
                            <FIRList>
                                {otherFirs.map(fir => (
                                    <FIRItem key={fir.id}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <div>{fir.number}</div>
                                            <Button onClick={() => setExpandedFir(expandedFir === fir.id ? null : fir.id)}>
                                                {expandedFir === fir.id ? 'Hide' : 'Show'} Case Diaries
                                            </Button>
                                        </div>

                                        {expandedFir === fir.id && (
                                            <CaseDiaryList>
                                                {fir.caseDiaries.map((caseDiary, index) => (
                                                    <CaseDiaryItem key={index}>
                                                        <span>{caseDiary.title}</span>
                                                        <Button onClick={() => handleViewCaseDiary(caseDiary.id)}>
                                                            View
                                                        </Button>
                                                    </CaseDiaryItem>
                                                ))}
                                            </CaseDiaryList>
                                        )}
                                    </FIRItem>
                                ))}
                            </FIRList>
                        )}
                    </ContentContainer>
                </FormContainer>
            </MainContent>
        </Container>
    );
};

export default AccessLogsPage;
