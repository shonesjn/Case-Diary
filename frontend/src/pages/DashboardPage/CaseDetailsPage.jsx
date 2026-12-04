import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { FaFolder, FaFileAlt, FaExchangeAlt } from 'react-icons/fa';
import { useLocation } from 'react-router-dom';
import axios from "axios";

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
    margin-bottom: 20px;
`;

const Title = styled.h2`
    margin-bottom: 20px;
    color: #2a3272;
`;

const CaseInfo = styled.div`
    background-color: white;
    padding: 20px;
    border-radius: 8px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
    margin-top: 20px;
`;

const CaseDetail = styled.div`
    display: flex;
    justify-content: space-between;
    margin-bottom: 15px;
`;

const Button = styled.button`
    background-color: #2a3272;
    color: white;
    border: none;
    padding: 10px 15px;
    border-radius: 5px;
    cursor: pointer;
    font-size: 16px;
    
    &:hover {
        background-color: #1e2555;
    }
`;

const AddCaseDiarySection = styled.div`
    margin-top: 20px;
`;

const CaseDetailsPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    console.log("Received FIR from DashboardPage:", location.state?.selectedFIR);

    const [caseDiaryNumbers, setCaseDiaryNumbers] = useState([]);  // Ensure it's always an array

    const fetchCaseDiaryEntries = async (firNumber) => {
        try {
            console.log("Fetching case diary entries for FIR:", firNumber);
            const response = await axios.get(`http://localhost:5000/api/case/getCaseDiaryListForFIR/${firNumber}`);

            if (response.data.success) {
                console.log("Fetched case diary numbers:", response.data.caseDiaryList);
                setCaseDiaryNumbers(response.data.caseDiaryList || []);  // Ensure array
            } else {
                console.error("API returned failure response");
                setCaseDiaryNumbers([]);  // Ensure it's always an array
            }
        } catch (error) {
            console.error("Error fetching case diary entries:", error);
            setCaseDiaryNumbers([]);  // Handle API failures gracefully
        }
    };

    const selectedFIR = location.state?.selectedFIR;
    useEffect(() => {
        if (selectedFIR) {
            fetchCaseDiaryEntries(selectedFIR);
        }
    }, [selectedFIR]);

    const handleViewDetails = (number, index) => {
        navigate('/case-diary-details', {
            state: {
                firNumber: selectedFIR,
                caseDiaryNumber: number,
                caseDiaryIndex: index,
            }
        });
    };

    const handleAddCaseDiary = () => {
        const selectedFIR = location.state?.selectedFIR;
        console.log("Selected FIR:", selectedFIR);
        navigate('/add-case-diary', { state: { selectedFIR } });
    };

    return (
        <Container>
            <Sidebar>
                <Logo>Case Diary</Logo>
                <nav>
                    <NavList>
                        <NavItem onClick={() => navigate('/dashboard')}>
                            <FaFolder className="icon" />Cases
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

            <MainContent>
                <Header>
                    <Title>FIR No. : {selectedFIR || 'N/A'}</Title>
                </Header>
                <CaseInfo>
                    {caseDiaryNumbers.length > 0 ? (  // Prevents undefined error
                        caseDiaryNumbers.map((number, index) => (
                            <CaseDetail key={index}>
                                <span>Case Diary No.: {number}</span>
                                <Button onClick={() => handleViewDetails(number, index)}>View Case Diary</Button>
                            </CaseDetail>

                        ))
                    ) : (
                        <p>No case diaries available.</p>  // Better user feedback
                    )}

                </CaseInfo>

                <AddCaseDiarySection>
                    <Button onClick={handleAddCaseDiary}>
                        + Add New Case Diary
                    </Button>
                </AddCaseDiarySection>
            </MainContent>
        </Container>
    );
};

export default CaseDetailsPage;
