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

const ActivityLogContent = styled.div`
    background-color: white;
    border-radius: 10px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
    margin: 0;
    padding: 25px;
    flex: 1;
    overflow-y: auto;
`;

const Title = styled.h2`
    color: #333;
    margin-bottom: 20px;
    font-weight: 600;
`;

const ActivityFilters = styled.div`
    display: flex;
    gap: 15px;
    margin-bottom: 20px;
    
    @media (max-width: 768px) {
        flex-direction: column;
    }
`;

const DateFilter = styled.input`
    padding: 8px 12px;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-size: 14px;
`;

const SearchFilter = styled.input`
    padding: 8px 12px;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-size: 14px;
    flex: 1;
    max-width: 300px;
    
    @media (max-width: 768px) {
        max-width: 100%;
    }
`;

const ActivityTableContainer = styled.div`
    overflow-x: auto;
`;

const ActivityTable = styled.table`
    width: 100%;
    border-collapse: collapse;
    margin-top: 15px;
    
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
    
    td {
        color: #444;
    }
`;

const ActivityLogPage = () => {
    const navigate = useNavigate();
    const [showProfileDropdown, setShowProfileDropdown] = useState(false);

    // Sample activity logs - this would typically come from an API or blockchain
    const activityLogs = [
        // Empty for now, would be populated with real data
    ];

    return (
        <Container>
            <Sidebar>
                <Logo>Case Diary</Logo>
                <nav>
                    <NavList>
                        <NavItem onClick={() => navigate('/dashboard')}>
                            <FaFolder className="icon" /> Cases
                        </NavItem>
                        <NavItem className="active">
                            <FaFileAlt className="icon" /> Activity Log
                        </NavItem>
                        <NavItem onClick={() => navigate('/transfer-case')}>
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

                <ActivityLogContent>
                    <Title>Activity Log</Title>
                    
                    <ActivityFilters>
                        <DateFilter type="date" placeholder="Filter by date" />
                        <SearchFilter type="text" placeholder="Search activities..." />
                    </ActivityFilters>
                    
                    <ActivityTableContainer>
                        <ActivityTable>
                            <thead>
                                <tr>
                                    <th>Timestamp</th>
                                    <th>Action</th>
                                    <th>User</th>
                                    <th>Details</th>
                                </tr>
                            </thead>
                            <tbody>
                                {activityLogs.map(log => (
                                    <tr key={log.id}>
                                        <td>{log.timestamp}</td>
                                        <td>{log.action}</td>
                                        <td>{log.user}</td>
                                        <td>{log.details}</td>
                                    </tr>
                                ))}
                                {activityLogs.length === 0 && (
                                    <tr>
                                        <td colSpan="4" style={{ textAlign: 'center', padding: '20px' }}>
                                            No activity logs found
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </ActivityTable>
                    </ActivityTableContainer>
                </ActivityLogContent>
            </MainContent>
        </Container>
    );
};

export default ActivityLogPage;
