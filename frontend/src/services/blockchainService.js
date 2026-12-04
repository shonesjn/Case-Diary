import Web3 from 'web3';
import CaseDiarySystemABI from '../contracts/CaseDiarySystem.json';

let web3;
let caseDiaryContract;
let contractAddress = '0xecBAf7ceabcF9710304cb22D7Df6884A81CE6c48'; // Updated contract address

const contractABI = 
[
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "uint256",
				"name": "firNumber",
				"type": "uint256"
			},
			{
				"indexed": false,
				"internalType": "address",
				"name": "grantedTo",
				"type": "address"
			}
		],
		"name": "AccessGranted",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "uint256",
				"name": "firNumber",
				"type": "uint256"
			},
			{
				"indexed": false,
				"internalType": "address",
				"name": "revokedFrom",
				"type": "address"
			}
		],
		"name": "AccessRevoked",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": false,
				"internalType": "address",
				"name": "newAdmin",
				"type": "address"
			}
		],
		"name": "AdminAdded",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": false,
				"internalType": "address",
				"name": "removedAdmin",
				"type": "address"
			}
		],
		"name": "AdminRemoved",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "uint256",
				"name": "firNumber",
				"type": "uint256"
			},
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "caseDiaryNumber",
				"type": "uint256"
			},
			{
				"indexed": false,
				"internalType": "address",
				"name": "createdBy",
				"type": "address"
			}
		],
		"name": "CaseDiaryAdded",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "uint256",
				"name": "firNumber",
				"type": "uint256"
			},
			{
				"indexed": false,
				"internalType": "address",
				"name": "oldIO",
				"type": "address"
			},
			{
				"indexed": false,
				"internalType": "address",
				"name": "newIO",
				"type": "address"
			}
		],
		"name": "CaseTransferApproved",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "uint256",
				"name": "firNumber",
				"type": "uint256"
			},
			{
				"indexed": false,
				"internalType": "address",
				"name": "requestedBy",
				"type": "address"
			},
			{
				"indexed": false,
				"internalType": "address",
				"name": "newIO",
				"type": "address"
			}
		],
		"name": "CaseTransferRequested",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "uint256",
				"name": "firNumber",
				"type": "uint256"
			},
			{
				"indexed": false,
				"internalType": "address",
				"name": "createdBy",
				"type": "address"
			}
		],
		"name": "FIRCreated",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "uint256",
				"name": "firNumber",
				"type": "uint256"
			},
			{
				"indexed": false,
				"internalType": "address",
				"name": "oldIO",
				"type": "address"
			},
			{
				"indexed": false,
				"internalType": "address",
				"name": "newIO",
				"type": "address"
			}
		],
		"name": "IOReassigned",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "address",
				"name": "io",
				"type": "address"
			},
			{
				"indexed": false,
				"internalType": "bool",
				"name": "isSuspendedOrDeceased",
				"type": "bool"
			}
		],
		"name": "IOStatusUpdated",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "address",
				"name": "user",
				"type": "address"
			},
			{
				"indexed": false,
				"internalType": "enum CaseDiarySystem.Role",
				"name": "assignedRole",
				"type": "uint8"
			}
		],
		"name": "SignupApproved",
		"type": "event"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "firNumber",
				"type": "uint256"
			},
			{
				"components": [
					{
						"internalType": "string",
						"name": "policeStationName",
						"type": "string"
					},
					{
						"internalType": "string",
						"name": "policeStationDistrict",
						"type": "string"
					},
					{
						"internalType": "uint256",
						"name": "caseDiaryNumber",
						"type": "uint256"
					},
					{
						"internalType": "string",
						"name": "dateOfOccurrence",
						"type": "string"
					},
					{
						"internalType": "string",
						"name": "placeOfOccurrence",
						"type": "string"
					},
					{
						"internalType": "string",
						"name": "caseDiaryDateTime",
						"type": "string"
					},
					{
						"internalType": "string",
						"name": "caseReportedDate",
						"type": "string"
					},
					{
						"internalType": "string",
						"name": "complainantDetails",
						"type": "string"
					},
					{
						"internalType": "string",
						"name": "accusedDetails",
						"type": "string"
					},
					{
						"internalType": "string",
						"name": "lostProperty",
						"type": "string"
					},
					{
						"internalType": "string",
						"name": "deceasedOrMissingDetails",
						"type": "string"
					},
					{
						"internalType": "string",
						"name": "placesVisited",
						"type": "string"
					},
					{
						"internalType": "string",
						"name": "briefOfCase",
						"type": "string"
					},
					{
						"internalType": "string",
						"name": "statementDescription",
						"type": "string"
					}
				],
				"internalType": "struct CaseDiarySystem.CaseDiaryEntry",
				"name": "entry",
				"type": "tuple"
			}
		],
		"name": "addCaseDiaryEntry",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "firNumber",
				"type": "uint256"
			}
		],
		"name": "approveCaseTransfer",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "user",
				"type": "address"
			},
			{
				"internalType": "enum CaseDiarySystem.Role",
				"name": "role",
				"type": "uint8"
			}
		],
		"name": "assignRole",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "enum CaseDiarySystem.Role",
				"name": "role",
				"type": "uint8"
			}
		],
		"name": "assignRoleOnSignup",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "firNumber",
				"type": "uint256"
			}
		],
		"name": "createFIR",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "firNumber",
				"type": "uint256"
			},
			{
				"internalType": "address",
				"name": "user",
				"type": "address"
			}
		],
		"name": "grantAccessToFIR",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "newAdmin",
				"type": "address"
			}
		],
		"name": "proposeAddAdmin",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "adminToRemove",
				"type": "address"
			}
		],
		"name": "proposeRemoveAdmin",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "firNumber",
				"type": "uint256"
			},
			{
				"internalType": "address",
				"name": "newIO",
				"type": "address"
			}
		],
		"name": "reassignIO",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "firNumber",
				"type": "uint256"
			},
			{
				"internalType": "address",
				"name": "newIO",
				"type": "address"
			}
		],
		"name": "requestCaseTransfer",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "firNumber",
				"type": "uint256"
			},
			{
				"internalType": "address",
				"name": "user",
				"type": "address"
			}
		],
		"name": "revokeAccessToFIR",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "io",
				"type": "address"
			},
			{
				"internalType": "bool",
				"name": "status",
				"type": "bool"
			}
		],
		"name": "updateIOStatus",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address[]",
				"name": "initialAdmins",
				"type": "address[]"
			}
		],
		"stateMutability": "nonpayable",
		"type": "constructor"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"name": "adminList",
		"outputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"name": "admins",
		"outputs": [
			{
				"internalType": "bool",
				"name": "",
				"type": "bool"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"name": "firCases",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "firNumber",
				"type": "uint256"
			},
			{
				"internalType": "address",
				"name": "currentIO",
				"type": "address"
			},
			{
				"internalType": "address",
				"name": "reportingSuperior",
				"type": "address"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"name": "firNumbers",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "getAdmins",
		"outputs": [
			{
				"internalType": "address[]",
				"name": "",
				"type": "address[]"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "getAllTransferRequests",
		"outputs": [
			{
				"components": [
					{
						"internalType": "uint256",
						"name": "firNumber",
						"type": "uint256"
					},
					{
						"internalType": "address",
						"name": "requestedBy",
						"type": "address"
					},
					{
						"internalType": "address",
						"name": "newIO",
						"type": "address"
					},
					{
						"internalType": "bool",
						"name": "approved",
						"type": "bool"
					}
				],
				"internalType": "struct CaseDiarySystem.CaseTransferRequest[]",
				"name": "",
				"type": "tuple[]"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "firNumber",
				"type": "uint256"
			}
		],
		"name": "getCaseDiaryEntries",
		"outputs": [
			{
				"components": [
					{
						"internalType": "string",
						"name": "policeStationName",
						"type": "string"
					},
					{
						"internalType": "string",
						"name": "policeStationDistrict",
						"type": "string"
					},
					{
						"internalType": "uint256",
						"name": "caseDiaryNumber",
						"type": "uint256"
					},
					{
						"internalType": "string",
						"name": "dateOfOccurrence",
						"type": "string"
					},
					{
						"internalType": "string",
						"name": "placeOfOccurrence",
						"type": "string"
					},
					{
						"internalType": "string",
						"name": "caseDiaryDateTime",
						"type": "string"
					},
					{
						"internalType": "string",
						"name": "caseReportedDate",
						"type": "string"
					},
					{
						"internalType": "string",
						"name": "complainantDetails",
						"type": "string"
					},
					{
						"internalType": "string",
						"name": "accusedDetails",
						"type": "string"
					},
					{
						"internalType": "string",
						"name": "lostProperty",
						"type": "string"
					},
					{
						"internalType": "string",
						"name": "deceasedOrMissingDetails",
						"type": "string"
					},
					{
						"internalType": "string",
						"name": "placesVisited",
						"type": "string"
					},
					{
						"internalType": "string",
						"name": "briefOfCase",
						"type": "string"
					},
					{
						"internalType": "string",
						"name": "statementDescription",
						"type": "string"
					}
				],
				"internalType": "struct CaseDiarySystem.CaseDiaryEntry[]",
				"name": "",
				"type": "tuple[]"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "io",
				"type": "address"
			}
		],
		"name": "getFIRsByIO",
		"outputs": [
			{
				"internalType": "uint256[]",
				"name": "",
				"type": "uint256[]"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"name": "isApproved",
		"outputs": [
			{
				"internalType": "bool",
				"name": "",
				"type": "bool"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"name": "isSuspendedOrDeceased",
		"outputs": [
			{
				"internalType": "bool",
				"name": "",
				"type": "bool"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"name": "signupRequests",
		"outputs": [
			{
				"internalType": "enum CaseDiarySystem.Role",
				"name": "requestedRole",
				"type": "uint8"
			},
			{
				"internalType": "bool",
				"name": "isPending",
				"type": "bool"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"name": "transferRequests",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "firNumber",
				"type": "uint256"
			},
			{
				"internalType": "address",
				"name": "requestedBy",
				"type": "address"
			},
			{
				"internalType": "address",
				"name": "newIO",
				"type": "address"
			},
			{
				"internalType": "bool",
				"name": "approved",
				"type": "bool"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"name": "userRoles",
		"outputs": [
			{
				"internalType": "enum CaseDiarySystem.Role",
				"name": "",
				"type": "uint8"
			}
		],
		"stateMutability": "view",
		"type": "function"
	}
];



// Initialize Web3 and contract
export const initWeb3 = async () => {
    if (window.ethereum) {
        try {
            // Request account access
            await window.ethereum.request({ method: 'eth_requestAccounts' });
            web3 = new Web3(window.ethereum);
            
            // Get the contract instance
            caseDiaryContract = new web3.eth.Contract(
                CaseDiarySystemABI.abi,
                contractAddress
            );
            
            // Get the connected account
            const accounts = await web3.eth.getAccounts();
            if (!accounts || accounts.length === 0) {
                throw new Error('No MetaMask account connected');
            }
            
            return { web3, caseDiaryContract };
        } catch (error) {
            console.error("Error initializing Web3:", error);
            throw error;
        }
    } else if (window.web3) {
        // Legacy dapp browsers
        web3 = new Web3(window.web3.currentProvider);
        caseDiaryContract = new web3.eth.Contract(
            CaseDiarySystemABI.abi,
            contractAddress
        );
        return { web3, caseDiaryContract };
    } else {
        throw new Error("Non-Ethereum browser detected. Please install MetaMask!");
    }
};

// Request signup (called from SignupPage)
export const requestSignup = async (metamaskAddress, role) => {
    try {
        if (!web3 || !caseDiaryContract) {
            await initWeb3();
        }
        
        const accounts = await web3.eth.getAccounts();
        if (!accounts || accounts.length === 0) {
            throw new Error('No MetaMask account connected');
        }

        // Verify that the connected account matches the provided metamask address
        if (accounts[0].toLowerCase() !== metamaskAddress.toLowerCase()) {
            throw new Error("Connected MetaMask account doesn't match the provided address");
        }

        const roleEnum = role === 'Officer' ? 1 : role === 'Court' ? 2 : 0;
        
        // Call the smart contract function
        const result = await caseDiaryContract.methods.requestSignup(roleEnum).send({
            from: accounts[0],
            gas: 200000
        });
        
        return result;
    } catch (error) {
        console.error("Error requesting signup:", error);
        throw error;
    }
};

// Get all pending signup requests (for AdminDashboardPage)
export const getPendingSignupRequests = async () => {
    try {
        if (!web3 || !caseDiaryContract) {
            await initWeb3();
        }
        
        const accounts = await web3.eth.getAccounts();
        if (!accounts || accounts.length === 0) {
            throw new Error('No MetaMask account connected');
        }

        // Get all SignupRequested events from the contract
        const events = await caseDiaryContract.getPastEvents('SignupRequested', {
            fromBlock: 0,
            toBlock: 'latest'
        });
        
        // Process events to get pending requests
        const pendingRequests = [];
        for (const event of events) {
            const { user, requestedRole } = event.returnValues;
            
            // Check if the request is still pending
            const signupRequest = await caseDiaryContract.methods.signupRequests(user).call();
            
            if (signupRequest.isPending) {
                pendingRequests.push({
                    address: user,
                    role: requestedRole === '1' ? 'Officer' : requestedRole === '2' ? 'Judge' : 'Unknown',
                    requestDate: new Date(event.blockTimestamp * 1000).toISOString().split('T')[0],
                    status: 'pending'
                });
            }
        }

        return pendingRequests;
    } catch (error) {
        console.error("Error getting pending signup requests:", error);
        throw error;
    }
};

// Approve a signup request (called from AdminDashboardPage)
export const approveSignup = async (address) => {
    try {
        if (!web3 || !caseDiaryContract) {
            await initWeb3();
        }
        
        const accounts = await web3.eth.getAccounts();
        if (!accounts || accounts.length === 0) {
            throw new Error('No MetaMask account connected');
        }

        // Call the smart contract function
        const result = await caseDiaryContract.methods.approveSignup(address).send({
            from: accounts[0],
            gas: 200000
        });
        
        return result;
    } catch (error) {
        console.error("Error approving signup:", error);
        throw error;
    }
};

// Check if a user is approved (for login validation)
export const checkUserApproval = async (metamaskAddress) => {
    try {
        if (!web3 || !caseDiaryContract) {
            await initWeb3();
        }
        
        // Call the smart contract function
        const isApproved = await caseDiaryContract.methods.isApproved(metamaskAddress).call();
        
        return isApproved;
    } catch (error) {
        console.error("Error checking user approval:", error);
        throw error;
    }
};

// Get user role
export const getUserRole = async (metamaskAddress) => {
    try {
        if (!web3 || !caseDiaryContract) {
            await initWeb3();
        }
        
        // Call the smart contract function
        const roleEnum = await caseDiaryContract.methods.userRoles(metamaskAddress).call();
        
        // Convert enum to string
        const role = roleEnum === '1' ? 'Officer' : roleEnum === '2' ? 'Judge' : 'None';
        
        return role;
    } catch (error) {
        console.error("Error getting user role:", error);
        throw error;
    }
};
