 import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { FaFolder, FaFileAlt, FaExchangeAlt, FaUser, FaSignOutAlt, FaCaretDown, FaPlus, FaTimes } from 'react-icons/fa';
import { logoutUser, auth, db } from "../../services/auth.js";
import { collection, query, where, getDocs, doc, getDoc } from "firebase/firestore";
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
    transition: background-color 0.3s;

    &:hover {
        background-color: #3a4282;
    }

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

const SearchContainer = styled.div`
    margin: 20px 0;
    display: flex;
    align-items: center;
    gap: 10px;
`;

const SearchInput = styled.input`
    flex: 1;
    padding: 12px;
    border: 1px solid #ccc;
    border-radius: 6px;
    font-size: 16px;
    
    &:focus {
        outline: none;
        border-color: #2a3272;
    }
`;

const SearchButton = styled.button`
    padding: 12px 18px;
    background-color: #2a3272;
    color: white;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-size: 16px;
    transition: background 0.3s ease;

    &:hover {
        background-color: #1e2555;
    }
`;

const CasesTable = styled.table`
    width: 100%;
    border-collapse: collapse;
    margin-top: 15px;
    background: white;
    border-radius: 8px;
    overflow: hidden;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
`;

const TableHeader = styled.th`
    padding: 12px 16px;
    text-align: left;
    background-color: #2a3272;
    color: white;
    font-size: 16px;
`;

const TableCell = styled.td`
    padding: 12px 16px;
    text-align: left;
`;

const TableRow = styled.tr`
    &:nth-child(even) {
        background-color: #f8f9fa;
    }

    &:hover {
        background-color: #e0e7ff;
    }
`;

const SelectButton = styled.button`
    padding: 6px 12px;
    background-color: #2a3272;
    color: white;
    border: none;
    border-radius: 5px;
    cursor: pointer;
    font-size: 14px;
    transition: background 0.3s ease;

    &:hover {
        background-color: #1e2555;
    }
`;

const CreateFIRButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background-color: #2a3272;
  color: white;
  border: none;
  border-radius: 5px;
  padding: 10px 16px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.3s;
  margin-bottom: 20px;
  
  &:hover {
    background-color: #1e2555;
  }
  
  .icon {
    font-size: 18px;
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

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 15px;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 5px;
  
  label {
    font-weight: 500;
    color: #333;
  }
  
  input, textarea, select {
    padding: 10px;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-size: 16px;
    
    &:focus {
      outline: none;
      border-color: #2a3272;
    }
  }
  
  textarea {
    min-height: 100px;
    resize: vertical;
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
  margin-top: 10px;
  
  &:hover {
    background-color: #1e2555;
  }
  
  &:disabled {
    background-color: #cccccc;
    cursor: not-allowed;
  }
`;

const DashboardPage = () => {
    const navigate = useNavigate();
    const [showProfileDropdown, setShowProfileDropdown] = useState(false);
    const [currentDateTime, setCurrentDateTime] = useState('');
    const [showCreateFIRModal, setShowCreateFIRModal] = useState(false);
    const [firData, setFIRData] = useState({
        firNumber: '',
        creationDate: new Date().toISOString().split('T')[0]
    });
    const [firs, setFIRs] = useState([
       
    ]);
    useEffect(() => {
        fetchOfficerFIRs();
    }, []);
    

    // Update date and time
    React.useEffect(() => {
        const updateDateTime = () => {
            const now = new Date();
            setCurrentDateTime(now.toLocaleString());
        };
        
        updateDateTime(); // Set initial date/time
        const interval = setInterval(updateDateTime, 60000); // Update every minute
        
        return () => clearInterval(interval); // Clean up interval on component unmount
    }, []);

    const handleSelect = (fir) => {
        navigate('/case-details', { state: { selectedFIR: fir } });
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

    const trimmedFir = (firData.firNumber || "").trim();
    if (!/^\d+$/.test(trimmedFir) || Number(trimmedFir) <= 0) {
        alert("FIR Number must be a positive number (digits only, e.g., 5455). Slashes like 5455/15 are not supported by the smart contract.");
        return;
    }

    try {
        console.log("Creating FIR with number:", trimmedFir);

        // Send only the FIR number (backend should assign creation date)
        const response = await axios.post("http://localhost:5000/api/case/createFIR", {
            firNumber: trimmedFir
        });

        console.log("FIR created successfully:", response.data);

        alert(`FIR ${trimmedFir} created successfully!`);

        // Reset the form
        setFIRData({
            firNumber: '',
            creationDate: new Date().toISOString().split('T')[0]
        });
        setShowCreateFIRModal(false);

    } catch (error) {
        console.error("FIR Creation Error:", error);
        alert("Failed to create FIR. " + (error.response?.data?.error || error.response?.data?.message || "Please try again."));
    }
    fetchOfficerFIRs();
};
const resolveOfficerAddress = async () => {
    let officerAddress = localStorage.getItem("userAddress");
    if (officerAddress) return officerAddress;

    const currentUser = auth.currentUser;
    if (currentUser) {
        try {
            const userDocSnap = await getDoc(doc(db, "users", currentUser.uid));
            if (userDocSnap.exists() && userDocSnap.data().metamaskAddress) {
                officerAddress = userDocSnap.data().metamaskAddress;
                localStorage.setItem("userAddress", officerAddress);
                return officerAddress;
            }
            if (currentUser.email) {
                const q = query(collection(db, "users"), where("email", "==", currentUser.email));
                const snap = await getDocs(q);
                if (!snap.empty && snap.docs[0].data().metamaskAddress) {
                    officerAddress = snap.docs[0].data().metamaskAddress;
                    localStorage.setItem("userAddress", officerAddress);
                    return officerAddress;
                }
            }
        } catch (err) {
            console.warn("Could not fetch MetaMask address from Firestore:", err);
        }
    }

    if (window.ethereum) {
        try {
            const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
            if (accounts && accounts[0]) {
                officerAddress = accounts[0];
                localStorage.setItem("userAddress", officerAddress);
                return officerAddress;
            }
        } catch (err) {
            console.warn("MetaMask connection declined:", err);
        }
    }

    return null;
};

const fetchOfficerFIRs = async () => {
    try {
        const officerAddress = await resolveOfficerAddress();
        if (!officerAddress) {
            alert("Officer address not found. Please connect MetaMask or log in again.");
            return;
        }

        const response = await axios.get(`http://localhost:5000/api/case/getFIRsByOfficer?address=${officerAddress}`);

        if (response.data.success) {
            console.log("FIRs before setting state:", response.data.firs);
            setFIRs(response.data.firs || []); // Store FIRs in state
        } else {
            setFIRs([]);
        }
    } catch (error) {
        if (error.response?.status === 404) {
            setFIRs([]);
            return;
        }
        console.error("Error fetching FIRs:", error);
        alert("Error fetching FIRs. Please try again.");
    }
};

    

    return (
        <Container>
            {/* Sidebar */}
            <Sidebar>
                <Logo>Case Diary</Logo>
                <nav>
                    <NavList>
                        <NavItem><FaFolder className="icon" /> Cases</NavItem>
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
                {/* Header */}
                <Header>
                    <DateTime>{currentDateTime}</DateTime>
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
                                    <span onClick={(e) => {
                                        e.stopPropagation(); // Prevent event bubbling
                                        logoutUser(navigate);
                                    }}>
                                        Logout
                                    </span>
                                </ProfileDropdownItem>
                            </ProfileDropdown>
                        )}
                    </ProfileSection>
                </Header>

                {/* Create FIR Button */}
                <CreateFIRButton onClick={() => setShowCreateFIRModal(true)}>
                    <FaPlus className="icon" /> Create New FIR
                </CreateFIRButton>

                {/* Search Bar */}
                <SearchContainer>
                    <SearchInput type="text" placeholder="Search By FIR No." />
                    <SearchButton>Search</SearchButton>
                </SearchContainer>

                {/* Cases Table */}
                <CasesTable>
                    <thead>
                        <tr>
                            <TableHeader>Sl No.</TableHeader>
                            <TableHeader>FIR No.</TableHeader>
                            <TableHeader>Date</TableHeader>
                            <TableHeader>Action</TableHeader>
                        </tr>
                    </thead>
                    <tbody>
    {firs.map((fir, index) => (
        <TableRow key={index}>  
            <TableCell>{index + 1}</TableCell>
            <TableCell>{fir}</TableCell>  {/* FIR number is directly fir */}
            <TableCell>{fir.date}</TableCell>  {/* Placeholder for Date */}
            <TableCell>
                <SelectButton onClick={() => handleSelect(fir)}>Select</SelectButton>
            </TableCell>
        </TableRow>
    ))}
</tbody>

                </CasesTable>
                
                {/* Create FIR Modal */}
                {showCreateFIRModal && (
                    <Modal>
                        <ModalContent>
                            <ModalHeader>
                                <h3>Create New FIR</h3>
                                <CloseButton onClick={() => setShowCreateFIRModal(false)}>
                                    <FaTimes />
                                </CloseButton>
                            </ModalHeader>
                            
                            <Form onSubmit={handleCreateFIR}>
                                <FormGroup>
                                    <label>FIR Number</label>
                                    <input 
                                        type="text" 
                                        name="firNumber" 
                                        value={firData.firNumber}
                                        onChange={handleInputChange}
                                        placeholder="e.g., 5455 (numbers only)"
                                        required
                                    />
                                </FormGroup>
                                
                                <FormGroup>
                                    <label>Date of Creation</label>
                                    <input 
                                        type="date" 
                                        name="creationDate" 
                                        value={firData.creationDate}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </FormGroup>
                                
                                <SubmitButton type="submit">Create FIR</SubmitButton>
                            </Form>
                        </ModalContent>
                    </Modal>
                )}
            </MainContent>
        </Container>
    );
};

export default DashboardPage;
