import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { FaFolder, FaFileAlt, FaExchangeAlt, FaUser, FaSignOutAlt, FaCaretDown, FaCalendarAlt, FaArrowLeft } from 'react-icons/fa';
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import {  useLocation } from 'react-router-dom';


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

    .icon {
        margin-right: 12px;
        font-size: 20px;
    }
`;

const MainContent = styled.div`
    flex: 1;
    padding: 25px;
    overflow-y: auto;
`;

const Header = styled.header`
    display: flex;
    justify-content: space-between;
    align-items: center;
    background-color: #2a3272;
    color: white;
    padding: 15px 20px;
    border-radius: 10px;
    font-size: 18px;
`;

const DateTime = styled.div`
    /* Date and time styles */
`;

const ProfileSection = styled.div`
    position: relative;
    cursor: pointer;
`;

const ProfileButton = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px;
    border-radius: 5px;

    .profile-icon {
        font-size: 20px;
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
    padding: 0;
    margin-top: 20px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
`;

const TabNavigation = styled.div`
    display: flex;
    background-color: #f8f9fa;
    border-bottom: 1px solid #ddd;
`;

const Tab = styled.div`
    padding: 15px 20px;
    cursor: pointer;
    border-bottom: 3px solid transparent;
    font-weight: 500;
    transition: all 0.3s ease;
    
    &.active {
        border-bottom: 3px solid #2a3272;
        color: #2a3272;
        background-color: white;
    }
    
    &:hover:not(.active) {
        background-color: #e8eaf6;
    }
`;

const FormContent = styled.div`
    padding: 25px;
`;

const FormTitle = styled.h2`
    color: #2a3272;
    margin-bottom: 20px;
    font-size: 22px;
    font-weight: 600;
`;

const FormGroup = styled.div`
    margin-bottom: 20px;
`;

const Label = styled.label`
    display: block;
    margin-bottom: 8px;
    font-weight: 500;
    color: #333;
`;

const Input = styled.input`
    width: 100%;
    padding: 10px;
    border: 1px solid #ddd;
    border-radius: 5px;
    font-size: 16px;
    
    &:focus {
        outline: none;
        border-color: #2a3272;
    }
`;

const TextArea = styled.textarea`
    width: 100%;
    padding: 10px;
    border: 1px solid #ddd;
    border-radius: 5px;
    font-size: 16px;
    min-height: 120px;
    resize: vertical;
    
    &:focus {
        outline: none;
        border-color: #2a3272;
    }
`;

const DatePickerWrapper = styled.div`
    .react-datepicker-wrapper {
        width: 100%;
    }
    
    .react-datepicker__input-container input {
        width: 100%;
        padding: 10px;
        border: 1px solid #ddd;
        border-radius: 5px;
        font-size: 16px;
        
        &:focus {
            outline: none;
            border-color: #2a3272;
        }
    }
`;

const ButtonContainer = styled.div`
    display: flex;
    justify-content: flex-end;
    gap: 15px;
    margin-top: 30px;
`;

const Button = styled.button`
    padding: 10px 20px;
    border: none;
    border-radius: 5px;
    font-size: 16px;
    cursor: pointer;
    transition: background 0.3s;
`;

const CancelButton = styled(Button)`
    background-color: #f2f2f2;
    color: #333;
    
    &:hover {
        background-color: #e0e0e0;
    }
`;

const SubmitButton = styled(Button)`
    background-color: #2a3272;
    color: white;
    
    &:hover {
        background-color: #1e2555;
    }
`;

const AddCaseDiaryPage = () => {
    const navigate = useNavigate();
    const [showProfileDropdown, setShowProfileDropdown] = useState(false);
    const [formData, setFormData] = useState({
        policeStationName: '',
        policeStationDistrict: '',
        caseDiaryNumber: '',
        dateOfOccurrence: null,
        placeOfOccurrence: '',
        caseDiaryCreationDate: null,
        caseReportedDate: null,
        complainantDetails: '',
        accusedDetails: '',
        lostProperty: '',
        lastCaseDiaryDate: null,
        deceasedMissingDetails: '',
        witnessDetails: '',
        placesVisitedDuringInvestigation: '',
        briefOfCase: '',
        statementDescription: ''
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleDateChange = (date, fieldName) => {
        setFormData(prev => ({ ...prev, [fieldName]: date }));
    };
    const location = useLocation();
const selectedFIR = location.state?.selectedFIR;

    const handleSubmit = async (e) => {
        e.preventDefault();
    
        try {
            
            const caseDiaryData = { ...formData };
    
            console.log("Submitting case diary:", caseDiaryData);
            console.log("Selected FIR:", selectedFIR);
console.log("Case Diary Data:", caseDiaryData);
    
            const response = await fetch('http://localhost:5000/api/case/addCaseDiaryEntry', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ firNumber: selectedFIR, formData: caseDiaryData })
            });
    
            const result = await response.json();
            console.log("Response from server:", result);
    
            if (response.ok) {
                alert("Case diary entry added successfully!");
                navigate('/case-details', { state: { selectedFIR } });
            } else {
                alert("Failed to add case diary entry.");
            }
    
        } catch (error) {
            console.error("Error submitting case diary:", error);
            alert("An error occurred while submitting the case diary.");
        }
    };

    const handleCancel = () => {
        navigate('/case-details');
    };

    return (
        <Container>
            {/* Sidebar */}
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
                        <NavItem onClick={() => navigate('/transfer-case')}>
                            <FaExchangeAlt className="icon" /> Transfer Case
                        </NavItem>
                    </NavList>
                </nav>
            </Sidebar>

            {/* Main Content */}
            <MainContent>
                {/* Back Button */}
                <ProfileButton onClick={handleCancel}>
                    <FaArrowLeft className="icon" /> Back to Case Details
                </ProfileButton>
                
                {/* Header */}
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
                                <ProfileDropdownItem>
                                    <FaSignOutAlt className="icon" />
                                    <span onClick={() => navigate('/login')}>Logout</span>
                                </ProfileDropdownItem>
                            </ProfileDropdown>
                        )}
                    </ProfileSection>
                </Header>

                {/* Form */}
                <FormContainer>
                    {/* Tab Navigation */}
                    
                    
                    <FormContent>
                        <FormTitle>Add Case Diary</FormTitle>
                        <form onSubmit={handleSubmit}>
                            <FormGroup>
                                <Label>Police Station Name</Label>
                                <Input name="policeStationName" value={formData.policeStationName} onChange={handleChange} />
                            </FormGroup>
                            <FormGroup>
                                <Label>Police Station District</Label>
                                <Input name="policeStationDistrict" value={formData.policeStationDistrict} onChange={handleChange} />
                            </FormGroup>
                            <FormGroup>
                                <Label>Case Diary Number</Label>
                                <Input name="caseDiaryNumber" value={formData.caseDiaryNumber} onChange={handleChange} />
                            </FormGroup>
                            <FormGroup>
                                <Label>Date of Occurrence</Label>
                                <DatePicker
                                    selected={formData.dateOfOccurrence}
                                    onChange={(date) => handleDateChange(date, 'dateOfOccurrence')}
                                    dateFormat="dd/MM/yyyy"
                                    showYearDropdown
                                    dropdownMode="select"
                                />
                            </FormGroup>
                            <FormGroup>
                                <Label>Place of Occurrence</Label>
                                <Input name="placeOfOccurrence" value={formData.placeOfOccurrence} onChange={handleChange} />
                            </FormGroup>
                            <FormGroup>
                                <Label>Case Diary Creation Date</Label>
                                <DatePicker
                                    selected={formData.caseDiaryCreationDate}
                                    onChange={(date) => handleDateChange(date, 'caseDiaryCreationDate')}
                                    dateFormat="dd/MM/yyyy"
                                    showYearDropdown
                                    dropdownMode="select"
                                />
                            </FormGroup>
                            <FormGroup>
                                <Label>Case Reported Date</Label>
                                <DatePicker
                                    selected={formData.caseReportedDate}
                                    onChange={(date) => handleDateChange(date, 'caseReportedDate')}
                                    dateFormat="dd/MM/yyyy"
                                    showYearDropdown
                                    dropdownMode="select"
                                />
                            </FormGroup>
                            <FormGroup>
                                <Label>Complainant Details</Label>
                                <TextArea name="complainantDetails" value={formData.complainantDetails} onChange={handleChange} rows={3} />
                            </FormGroup>
                            <FormGroup>
                                <Label>Accused Details</Label>
                                <TextArea name="accusedDetails" value={formData.accusedDetails} onChange={handleChange} rows={3} />
                            </FormGroup>
                            <FormGroup>
                                <Label>Lost Property</Label>
                                <TextArea name="lostProperty" value={formData.lostProperty} onChange={handleChange} rows={3} />
                            </FormGroup>
                            <FormGroup>
                                <Label>Last Case Diary Date</Label>
                                <DatePicker
                                    selected={formData.lastCaseDiaryDate}
                                    onChange={(date) => handleDateChange(date, 'lastCaseDiaryDate')}
                                    dateFormat="dd/MM/yyyy"
                                    showYearDropdown
                                    dropdownMode="select"
                                />
                            </FormGroup>
                            <FormGroup>
                                <Label>Deceased/Missing Person Details</Label>
                                <TextArea name="deceasedMissingDetails" value={formData.deceasedMissingDetails} onChange={handleChange} rows={3} />
                            </FormGroup>
                            <FormGroup>
                                <Label>Witness Details</Label>
                                <TextArea name="witnessDetails" value={formData.witnessDetails} onChange={handleChange} rows={3} />
                            </FormGroup>
                            <FormGroup>
                                <Label>Places Visited During Investigation</Label>
                                <TextArea name="placesVisitedDuringInvestigation" value={formData.placesVisitedDuringInvestigation} onChange={handleChange} rows={3} />
                            </FormGroup>
                            <FormGroup>
                                <Label>Brief of Case</Label>
                                <TextArea name="briefOfCase" value={formData.briefOfCase} onChange={handleChange} rows={5} />
                            </FormGroup>
                            <FormGroup>
                                <Label>Statement Description</Label>
                                <TextArea name="statementDescription" value={formData.statementDescription} onChange={handleChange} rows={10} />
                            </FormGroup>
                            <ButtonContainer>
                                <CancelButton type="button" onClick={handleCancel}>Back to Case Details</CancelButton>
                                <SubmitButton type="submit">Submit</SubmitButton>
                            </ButtonContainer>
                        </form>
                    </FormContent>
                </FormContainer>
            </MainContent>
        </Container>
    );
};

export default AddCaseDiaryPage;
