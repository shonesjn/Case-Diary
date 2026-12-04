import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { FaFolder, FaFileAlt, FaExchangeAlt, FaUser, FaSignOutAlt, FaCaretDown, FaPlus } from 'react-icons/fa';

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

const EvidenceContent = styled.div`
    padding: 25px;
    background-color: white;
    flex: 1;
    overflow-y: auto;
`;

const SectionTitle = styled.h3`
    color: #4BA1DB;
    font-size: 1.2rem;
    margin-bottom: 1.5rem;
    font-weight: 500;
`;

const EvidenceTableContainer = styled.div`
    margin: 20px 0;
    border-radius: 8px;
    overflow: hidden;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;

const EvidenceTable = styled.table`
    width: 100%;
    border-collapse: collapse;
    background-color: white;
    
    th, td {
        padding: 12px 16px;
        text-align: left;
        border-bottom: 1px solid #eee;
    }
    
    th {
        background-color: #f8f9fa;
        font-weight: 500;
        color: #333;
    }
    
    tr:hover {
        background-color: #f8f9fa;
    }
`;

const AddEvidenceButton = styled.button`
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 10px 20px;
    margin-top: 20px;
    background-color: #2a3272;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 14px;
    transition: background-color 0.3s ease;
    
    &:hover {
        background-color: #1e2555;
    }
`;

const AddEvidenceForm = styled.div`
    margin-top: 20px;
    padding: 20px;
    background-color: #f8f9fa;
    border-radius: 8px;
`;

const FormRow = styled.div`
    display: flex;
    gap: 20px;
    margin-bottom: 20px;
    
    @media (max-width: 768px) {
        flex-direction: column;
        gap: 15px;
    }
`;

const FormGroup = styled.div`
    flex: 1;
    
    label {
        display: block;
        margin-bottom: 8px;
        font-weight: 500;
        color: #333;
    }
    
    input, select, textarea {
        width: 100%;
        padding: 8px 12px;
        border: 1px solid #ddd;
        border-radius: 4px;
        font-size: 14px;
        
        &:focus {
            outline: none;
            border-color: #2a3272;
            box-shadow: 0 0 0 2px rgba(42, 50, 114, 0.1);
        }
    }
`;

const ButtonContainer = styled.div`
    display: flex;
    gap: 10px;
    justify-content: flex-end;
    margin-top: 20px;
`;

const SubmitButton = styled.button`
    padding: 12px 25px;
    background-color: #2a3272;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 16px;
    font-weight: 500;
    transition: background-color 0.3s ease;
    
    &:hover {
        background-color: #1e2555;
    }
`;

const CancelButton = styled.button`
    padding: 10px 24px;
    background-color: #e0e0e0;
    color: #333;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 16px;
    font-weight: 500;
    transition: background-color 0.3s ease;
    
    &:hover {
        background-color: #d0d0d0;
    }
`;

const EvidencePage = () => {
    const navigate = useNavigate();
    const [showProfileDropdown, setShowProfileDropdown] = useState(false);
    const [evidenceList, setEvidenceList] = useState([]);
    const [showAddForm, setShowAddForm] = useState(false);
    const [newEvidence, setNewEvidence] = useState({
        evidenceType: '',
        description: '',
        collectionDate: '',
        collectionLocation: '',
        collectedBy: ''
    });

    const handleAddEvidence = () => {
        setShowAddForm(true);
    };

    const handleSubmitEvidence = (e) => {
        e.preventDefault();
        setEvidenceList([...evidenceList, newEvidence]);
        setNewEvidence({
            evidenceType: '',
            description: '',
            collectionDate: '',
            collectionLocation: '',
            collectedBy: ''
        });
        setShowAddForm(false);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setNewEvidence(prev => ({
            ...prev,
            [name]: value
        }));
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
                        <NavItem onClick={() => navigate('/activity-log')}>
                            <FaFileAlt className="icon" /> Activity Log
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
                            onClick={() => navigate('/header-information')}
                        >
                            Header Information
                        </Tab>
                        <Tab 
                            onClick={() => navigate('/offense-details')}
                        >
                            Offense Details
                        </Tab>
                        <Tab 
                            onClick={() => navigate('/investigation-information')}
                        >
                            Investigation Information
                        </Tab>
                        <Tab 
                            className="active"
                            onClick={() => navigate('/evidence')}
                        >
                            Evidence
                        </Tab>
                        <Tab 
                            onClick={() => navigate('/description')}
                        >
                            Description
                        </Tab>
                    </TabNavigation>

                    {/* Evidence Content */}
                    <EvidenceContent>
                        <SectionTitle>Evidence Record</SectionTitle>
                        
                        <EvidenceTableContainer>
                            <EvidenceTable>
                                <thead>
                                    <tr>
                                        <th>Evidence Type</th>
                                        <th>Description</th>
                                        <th>Collection Date</th>
                                        <th>Collection Location</th>
                                        <th>Collected By</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {evidenceList.map((evidence, index) => (
                                        <tr key={index}>
                                            <td>{evidence.evidenceType}</td>
                                            <td>{evidence.description}</td>
                                            <td>{evidence.collectionDate}</td>
                                            <td>{evidence.collectionLocation}</td>
                                            <td>{evidence.collectedBy}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </EvidenceTable>
                        </EvidenceTableContainer>

                        {!showAddForm ? (
                            <AddEvidenceButton onClick={handleAddEvidence}>
                                <FaPlus /> Add Evidence
                            </AddEvidenceButton>
                        ) : (
                            <AddEvidenceForm>
                                <form onSubmit={handleSubmitEvidence}>
                                    <FormRow>
                                        <FormGroup>
                                            <label>Evidence Type</label>
                                            <input
                                                type="text"
                                                name="evidenceType"
                                                value={newEvidence.evidenceType}
                                                onChange={handleChange}
                                                required
                                            />
                                        </FormGroup>
                                        <FormGroup>
                                            <label>Description</label>
                                            <input
                                                type="text"
                                                name="description"
                                                value={newEvidence.description}
                                                onChange={handleChange}
                                                required
                                            />
                                        </FormGroup>
                                    </FormRow>
                                    <FormRow>
                                        <FormGroup>
                                            <label>Collection Date</label>
                                            <input
                                                type="date"
                                                name="collectionDate"
                                                value={newEvidence.collectionDate}
                                                onChange={handleChange}
                                                required
                                            />
                                        </FormGroup>
                                        <FormGroup>
                                            <label>Collection Location</label>
                                            <input
                                                type="text"
                                                name="collectionLocation"
                                                value={newEvidence.collectionLocation}
                                                onChange={handleChange}
                                                required
                                            />
                                        </FormGroup>
                                        <FormGroup>
                                            <label>Collected By</label>
                                            <input
                                                type="text"
                                                name="collectedBy"
                                                value={newEvidence.collectedBy}
                                                onChange={handleChange}
                                                required
                                            />
                                        </FormGroup>
                                    </FormRow>
                                    <ButtonContainer>
                                        <SubmitButton type="submit">
                                            Save
                                        </SubmitButton>
                                    </ButtonContainer>
                                </form>
                            </AddEvidenceForm>
                        )}
                    </EvidenceContent>
                </FormContainer>
            </MainContent>
        </Container>
    );
};

export default EvidencePage;
