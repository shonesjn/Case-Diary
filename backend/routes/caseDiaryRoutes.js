require('dotenv').config();
const express = require('express');
const { ethers } = require('ethers');

const router = express.Router();

const providerUrl = process.env.GANACHE_URL || 'http://127.0.0.1:7545'; 
const privateKey = process.env.PRIVATE_KEY;
const contractAddress = process.env.CONTRACT_ADDRESS;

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
				"name": "requestedRole",
				"type": "uint8"
			}
		],
		"name": "SignupRequested",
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
						"name": "lastentry",
						"type": "string"
					},
					{
						"internalType": "string",
						"name": "deceasedOrMissingDetails",
						"type": "string"
					},
					{
						"internalType": "string",
						"name": "witnessDetails",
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
					{ "internalType": "string", "name": "policeStationName", "type": "string" },
					{ "internalType": "string", "name": "policeStationDistrict", "type": "string" },
					{ "internalType": "uint256", "name": "caseDiaryNumber", "type": "uint256" },
					{ "internalType": "string", "name": "dateOfOccurrence", "type": "string" },
					{ "internalType": "string", "name": "placeOfOccurrence", "type": "string" },
					{ "internalType": "string", "name": "caseDiaryDateTime", "type": "string" },
					{ "internalType": "string", "name": "caseReportedDate", "type": "string" },
					{ "internalType": "string", "name": "complainantDetails", "type": "string" },
					{ "internalType": "string", "name": "accusedDetails", "type": "string" },
					{ "internalType": "string", "name": "lostProperty", "type": "string" },
					{ "internalType": "string", "name": "lastentry", "type": "string" },
					{ "internalType": "string", "name": "deceasedOrMissingDetails", "type": "string" },
					{ "internalType": "string", "name": "witnessDetails", "type": "string" },
					{ "internalType": "string", "name": "placesVisited", "type": "string" },
					{ "internalType": "string", "name": "briefOfCase", "type": "string" },
					{ "internalType": "string", "name": "statementDescription", "type": "string" }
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
				"internalType": "uint256",
				"name": "firNumber",
				"type": "uint256"
			}
		],
		"name": "getCaseDiaryListForFIR",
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


const provider = new ethers.JsonRpcProvider(providerUrl);
const wallet = new ethers.Wallet(privateKey, provider);
const contract = new ethers.Contract(contractAddress, contractABI, wallet);

const ROLES = {
    0: "None",
    1: "IO",      // Investigating Officer
    2: "Judge"
};

//Route: Request Signup (IO or Judge)
/*router.post("/requestSignup", async (req, res) => {
    try {
        const { role } = req.body;

        // Ensure the role is valid (0 = None, 1 = Admin, 2 = IO, 3 = Judge)
        if (![2, 3].includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid role request. Only IO (2) or Judge (3) can request signup."
            });
        }

        // Call the smart contract function
        const tx = await contract.requestSignup(role);
        await tx.wait();

        res.json({
            success: true,
            message: "Signup request submitted successfully",
            transactionHash: tx.hash
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error requesting signup",
            error: error.reason || error.message
        });
    }
});

//  Route: Approve Signup (Only Admin)
router.post("/approveSignup", async (req, res) => {
    try {
        const { userAddress } = req.body;

        // Call the smart contract function
        const tx = await contract.approveSignup(userAddress);
        await tx.wait();

        res.json({
            success: true,
            message: "Signup request approved successfully",
            transactionHash: tx.hash
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error approving signup",
            error: error.reason || error.message
        });
    }
});*/


router.post("/assignRoleOnSignup", async (req, res) => {
    try {
        console.log("Received request body:", req.body);

        const { metamaskAddress, role } = req.body;
        if (!metamaskAddress || role === undefined) {
            console.log("Missing parameters:", { metamaskAddress, role });
            return res.status(400).json({ success: false, message: "Missing metamaskAddress or role" });
        }

        console.log("Calling smart contract function with:", metamaskAddress, role);

        // Call the smart contract function
        const tx = await contract.assignRoleOnSignup(metamaskAddress, role);
        await tx.wait();

        console.log("Transaction successful:", tx.hash);

        res.json({
            success: true,
            message: "Role assigned successfully",
            transactionHash: tx.hash
        });
    } catch (error) {
        console.error("Error assigning role:", error);
        res.status(500).json({
            success: false,
            message: "Error assigning role",
            error: error.reason || error.message
        });
    }
});





//assigning role 
router.post("/assignRole", async (req, res) => {
    try {
        const { userAddress, role } = req.body;

        const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
        const contractWithSigner = contract.connect(wallet);

        const tx = await contractWithSigner.assignRole(userAddress, role);
        await tx.wait(); // Wait for confirmation

        res.json({ success: true, message: "Role assigned successfully", txHash: tx.hash });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error assigning role", error: error.message });
    }
});

//userrole
router.get("/userRole/:userAddress", async (req, res) => {
    try {
        const { userAddress } = req.params;

        const role = await contract.userRoles(userAddress); // Call smart contract function

        res.json({ success: true, userAddress, role: Number(role) });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error fetching user role", error: error.message });
    }
});

//create FIR

/**
 * @route   POST /createFIR
 * @desc    Create a new FIR
 * @access  Only Investigating Officer (IO)
 */

router.post("/createFIR", async (req, res) => {
    try {
        const { firNumber } = req.body;

        console.log("Received FIR creation request:", firNumber);

        // Send transaction to create FIR
        const tx = await contract.createFIR(firNumber);
        await tx.wait(); // Wait for confirmation

        console.log("FIR created successfully:", tx.hash);

        res.json({
            success: true,
            message: `FIR ${firNumber} created successfully`,
            transactionHash: tx.hash,
            signerAddress: wallet.address
        });
    } catch (error) {
        console.error("Error creating FIR:", error);
        res.status(500).json({
            success: false,
            message: "Error creating FIR",
            error: error.reason || error.message
        });
    }
});
router.get("/getFIRsByOfficer", async (req, res) => {
    try {
        const officerAddress = req.query.address; // Officer's MetaMask address from frontend
        console.log('Officer Address:', officerAddress); 
        if (!officerAddress) {
            return res.status(400).json({ success: false, message: "Officer address required" });
        }

        let effectiveAddress = officerAddress;
        let firs = await contract.getFIRsByIO(officerAddress); // Fetch FIRs assigned to this officer
        if ((!firs || firs.length === 0) && officerAddress.toLowerCase() !== wallet.address.toLowerCase()) {
            const signerFirs = await contract.getFIRsByIO(wallet.address);
            if (signerFirs && signerFirs.length > 0) {
                firs = signerFirs;
                effectiveAddress = wallet.address;
            }
        }
        if (!firs || firs.length === 0) {
            return res.json({ success: true, firs: [], effectiveAddress });
        }
    
        // Convert each BigInt to a string before sending
        const firsFormatted = firs.map(fir => fir.toString());
        
        res.json({ success: true, firs: firsFormatted, effectiveAddress });
    } catch (error) {
        console.error("Error fetching FIRs:", error);
        res.status(500).json({ success: false, message: "Error fetching FIRs" });
    }
});



router.get("/getCaseDiaryListForFIR/:firNumber", async (req, res) => {
    try {
        const { firNumber } = req.params;
        if (!firNumber) {
            return res.status(400).json({ success: false, message: "Missing FIR number" });
        }

        console.log("Fetching case diary list for FIR:", typeof(firNumber));

        // Ensure contract is properly initialized
        if (!contract) {
            throw new Error("Contract not initialized");
        }

        // Convert firNumber to BigInt
        const firNumBigInt = ethers.toBigInt(firNumber);  // ✅ Correct way to convert
        console.log("Converted FIR Number:", firNumBigInt);

        // Call the smart contract function
        try {
            console.log("Calling contract method getCaseDiaryListForFIR...");
            const caseDiaryList = await contract.getCaseDiaryListForFIR(firNumBigInt);
            
            if (!caseDiaryList) {
                return res.status(500).json({ error: "Failed to fetch case diary list" });
            }

            // ✅ Convert BigInt values to strings before returning
            const caseDiaryListString = caseDiaryList.map(entry => entry.toString());

            console.log("Case Diary Numbers Retrieved:", caseDiaryListString);
            return res.json({ success: true, caseDiaryList: caseDiaryListString });

        } catch (error) {
            console.error("Error fetching case diary list:", error);
            return res.status(500).json({ error: "Internal server error" });
        }

    } catch (error) {
        console.error("Error fetching case diary list:", error);
        return res.status(500).json({ success: false, message: error.message });
    }
});


router.get("/getFIRsByIO/:ioAddress", async (req, res) => {
    try {
        const ioAddress = req.params.ioAddress.trim();

        // Call the smart contract function
        const firNumbers = await contract.getFIRsByIO(ioAddress);

        // Convert BigInt FIR numbers to strings
        const firNumbersAsStrings = firNumbers.map(fir => fir.toString());

        res.json({ success: true, firNumbers: firNumbersAsStrings });

       
    } catch (error) {
        console.error("Error fetching FIRs by IO:", error);
        res.status(500).json({ success: false, message: "Error fetching FIRs", error: error.message });
    }
});

router.post('/addCaseDiaryEntry', async (req, res) => {
    try {
        const { firNumber, formData } = req.body;

        if (!firNumber || !formData) {
            return res.status(400).json({ error: 'FIR number and case diary data are required' });
        }

        console.log("Received Case Diary Entry Request for FIR:", firNumber, formData);

        // Prepare case diary entry data
        const caseDiaryEntry = [
            formData.policeStationName,
            formData.policeStationDistrict,
            formData.caseDiaryNumber,
            formData.dateOfOccurrence,
            formData.placeOfOccurrence,
            formData.caseDiaryCreationDate,
            formData.caseReportedDate,
            formData.complainantDetails,
            formData.accusedDetails,
            formData.lostProperty,
            formData.lastCaseDiaryDate,
            formData.deceasedMissingDetails,
            formData.witnessDetails,
            formData.placesVisitedDuringInvestigation,
            formData.briefOfCase,
            formData.statementDescription
        ];

        // Call smart contract function
        const tx = await contract.addCaseDiaryEntry(firNumber, caseDiaryEntry);
        await tx.wait(); // Wait for transaction confirmation

        res.json({ success: true, message: 'Case diary entry added successfully' });

    } catch (error) {
        console.error("Error adding case diary entry:", error);
        res.status(500).json({ error: 'Failed to add case diary entry' });
    }
});

router.get('/getCaseDiaryListForFIRR/:firNumber', async (req, res) => {
    try {
        const { firNumber } = req.params;

        if (!firNumber) {
            return res.status(400).json({ error: 'FIR number is required' });
        }

        console.log(`Fetching case diary list for FIR: ${firNumber}`);
		console.log("hey")

        // Convert FIR number to BigNumber if needed
		 const firNumBigInt = ethers.BigNumber.from(String(firNumber));


        // Call the smart contract function
        const caseDiaries = await contract.getCaseDiaryListForFIR(firNumBigInt);
        console.log("Case Diary Numbers Retrieved:", caseDiaries);
        
        res.json({ success: true, caseDiaries: caseDiaryNumbers });
		//res.status(200).json({ error: 'hi' });


    } catch (error) {
        console.error("Error fetching case diary list:", error);
        res.status(500).json({ error: 'Failed to fetch case diary list' });
    }
});







router.get("/getCaseDiaryEntries/:firNumber", async (req, res) => {
    try {
        const firNumber = ethers.toBigInt(req.params.firNumber);

        // Call the smart contract function
        const entries = await contract.getCaseDiaryEntries(firNumber);

        const formattedEntries = entries.map((entry) => ({
            policeStationName: entry.policeStationName,
            policeStationDistrict: entry.policeStationDistrict,
            caseDiaryNumber: entry.caseDiaryNumber.toString(),
            dateOfOccurrence: entry.dateOfOccurrence,
            placeOfOccurrence: entry.placeOfOccurrence,
            caseDiaryDateTime: entry.caseDiaryDateTime,
            caseReportedDate: entry.caseReportedDate,
            complainantDetails: entry.complainantDetails,
            accusedDetails: entry.accusedDetails,
            lostProperty: entry.lostProperty,
            lastentry: entry.lastentry,
            deceasedOrMissingDetails: entry.deceasedOrMissingDetails,
            witnessDetails: entry.witnessDetails,
            placesVisited: entry.placesVisited,
            briefOfCase: entry.briefOfCase,
            statementDescription: entry.statementDescription
        }));

        res.json({
            success: true,
            message: "Case diary entries retrieved successfully",
            data: formattedEntries
        });
    } catch (error) {
        console.error("Error fetching case diary entries:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching case diary entries",
            error: error.reason || error.message
        });
    }
});

router.post("/requestCaseTransfer", async (req, res) => {
    try {
        const { firNumber, newIO } = req.body;

        // Call smart contract function
        const tx = await contract.requestCaseTransfer(ethers.toBigInt(firNumber), newIO);
        await tx.wait(); // Wait for transaction to be mined

        res.status(200).json({
            success: true,
            message: "Case transfer request submitted successfully",
            transactionHash: tx.hash
        });
    } catch (error) {
        console.error("Error requesting case transfer:", error);
        res.status(500).json({
            success: false,
            message: "Error requesting case transfer",
            error: error.reason || error.message
        });
    }
});

router.post("/approveCaseTransfer", async (req, res) => {
    try {
        const { firNumber } = req.body;

        // Call the smart contract function
        const tx = await contract.approveCaseTransfer(ethers.toBigInt(firNumber));
        await tx.wait(); // Wait for transaction to be mined

        res.status(200).json({
            success: true,
            message: "Case transfer approved successfully",
            transactionHash: tx.hash
        });
    } catch (error) {
        console.error("Error approving case transfer:", error);
        res.status(500).json({
            success: false,
            message: "Error approving case transfer",
            error: error.reason || error.message
        });
    }
});

router.get("/getAllTransferRequests", async (req, res) => {
    try {
        // Call the smart contract function
        const requests = await contract.getAllTransferRequests();
        const formatted = requests.map((r) => ({
            firNumber: r.firNumber.toString(),
            requestedBy: r.requestedBy,
            newIO: r.newIO,
            approved: Boolean(r.approved)
        }));

        res.json({
            success: true,
            message: "Case transfer requests fetched successfully",
            data: formatted
        });
    } catch (error) {
        console.error("Error fetching transfer requests:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching case transfer requests",
            error: error.reason || error.message
        });
    }
});

router.get("/getAdmins", async (req, res) => {
    try {
        const admins = await contract.getAdmins();

        res.status(200).json({
            success: true,
            admins
        });
    } catch (error) {
        console.error("Error fetching admin list:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching admin list",
            error: error.message
        });
    }
});

// Route to check if a specific user is an admin
/*router.get("/isAdmin/:userAddress", async (req, res) => {
    try {
        const { userAddress } = req.params;
        const isAdmin = await contract.isAdmin(userAddress);

        res.status(200).json({
            success: true,
            userAddress,
            isAdmin
        });
    } catch (error) {
        console.error("Error checking admin status:", error);
        res.status(500).json({
            success: false,
            message: "Error checking admin status",
            error: error.message
        });
    }
}); */

router.post("/updateIOStatus", async (req, res) => {
    try {
        const { ioAddress, status } = req.body;

        const tx = await contract.updateIOStatus(ioAddress, status);
        await tx.wait();

        res.status(200).json({
            success: true,
            message: "IO status updated successfully",
            transactionHash: tx.hash
        });
    } catch (error) {
        console.error("Error updating IO status:", error);
        res.status(500).json({
            success: false,
            message: "Error updating IO status",
            error: error.message
        });
    }
});

// Route to reassign an IO
router.post("/reassignIO", async (req, res) => {
    try {
        const { firNumber, newIO } = req.body;

        const tx = await contract.reassignIO(firNumber, newIO);
        await tx.wait();

        res.status(200).json({
            success: true,
            message: "IO reassigned successfully",
            transactionHash: tx.hash
        });
    } catch (error) {
        console.error("Error reassigning IO:", error);
        res.status(500).json({
            success: false,
            message: "Error reassigning IO",
            error: error.message
        });
    }
});

router.post("/revokeAccessToFIR", async (req, res) => {
    try {
        const { firNumber, user } = req.body;

        const tx = await contract.revokeAccessToFIR(firNumber, user);
        await tx.wait(); // Wait for transaction confirmation

        res.json({
            success: true,
            message: `Access revoked for user ${user} on FIR ${firNumber}`,
            transactionHash: tx.hash
        });
    } catch (error) {
        console.error("Error revoking access to FIR:", error);
        res.status(500).json({
            success: false,
            message: "Error revoking access",
            error: error.reason || error.message
        });
    }
});

router.post("/grantAccessToFIR", async (req, res) => {
    try {
        const { firNumber, user } = req.body;

        const tx = await contract.grantAccessToFIR(firNumber, user);
        await tx.wait(); // Wait for transaction confirmation

        res.json({
            success: true,
            message: `Access granted to user ${user} for FIR ${firNumber}`,
            transactionHash: tx.hash
        });
    } catch (error) {
        console.error("Error granting access to FIR:", error);
        res.status(500).json({
            success: false,
            message: "Error granting access",
            error: error.reason || error.message
        });
    }
});

router.get("/getAccessLogs/:officerAddress", async (req, res) => {
    try {
        const officerAddress = (req.params.officerAddress || "").trim().toLowerCase();
        if (!officerAddress) {
            return res.status(400).json({ success: false, message: "Officer address required" });
        }

        const [grantedEvents, revokedEvents] = await Promise.all([
            contract.queryFilter(contract.filters.AccessGranted(), 0, "latest"),
            contract.queryFilter(contract.filters.AccessRevoked(), 0, "latest")
        ]);

        const allEvents = [
            ...grantedEvents.map(ev => ({ type: "grant", ev })),
            ...revokedEvents.map(ev => ({ type: "revoke", ev }))
        ].sort((a, b) => (a.ev.blockNumber - b.ev.blockNumber) || (a.ev.index - b.ev.index));

        // Build current active ACL per FIR from event history
        const aclByFir = {};
        for (const item of allEvents) {
            const firNum = item.ev.args[0].toString();
            const targetAddr = item.ev.args[1];
            const key = targetAddr.toLowerCase();
            if (!aclByFir[firNum]) aclByFir[firNum] = {};

            if (item.type === "grant") {
                aclByFir[firNum][key] = {
                    wallet: targetAddr,
                    txHash: item.ev.transactionHash,
                    blockNumber: item.ev.blockNumber
                };
            } else {
                delete aclByFir[firNum][key];
            }
        }

        // Resolve role labels for all active grantees
        const firAccess = {};
        const grantedToMe = [];

        for (const [firNum, map] of Object.entries(aclByFir)) {
            const entries = [];
            let currentIO = "";
            try {
                const firInfo = await contract.firCases(ethers.toBigInt(firNum));
                currentIO = firInfo.currentIO || "";
            } catch (_) {}

            for (const [key, info] of Object.entries(map)) {
                let roleLabel = "Authorized User";
                try {
                    const roleNum = Number(await contract.userRoles(info.wallet));
                    roleLabel = roleNum === 1 ? "Investigating Officer" : roleNum === 2 ? "Judge / Court" : "Authorized User";
                } catch (_) {}

                const item = {
                    wallet: info.wallet,
                    role: roleLabel,
                    txHash: info.txHash,
                    blockNumber: info.blockNumber
                };
                entries.push(item);

                if (key === officerAddress && currentIO.toLowerCase() !== officerAddress) {
                    grantedToMe.push({
                        firNumber: firNum,
                        owner: currentIO,
                        role: roleLabel,
                        txHash: info.txHash,
                        blockNumber: info.blockNumber
                    });
                }
            }
            firAccess[firNum] = entries;
        }

        res.json({
            success: true,
            firAccess,
            grantedToMe
        });
    } catch (error) {
        console.error("Error fetching access logs:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching access logs",
            error: error.reason || error.message
        });
    }
});


router.post("/proposeAddAdmin", async (req, res) => {
    try {
        const { newAdmin } = req.body;

        // Call the smart contract function
        const tx = await contract.proposeAddAdmin(newAdmin);
        await tx.wait();

        res.json({
            success: true,
            message: "Admin addition proposed successfully",
            transactionHash: tx.hash
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error proposing admin addition",
            error: error.reason || error.message
        });
    }
});

// 📌 Route: Propose Removing an Admin
router.post("/proposeRemoveAdmin", async (req, res) => {
    try {
        const { adminToRemove } = req.body;

        // Call the smart contract function
        const tx = await contract.proposeRemoveAdmin(adminToRemove);
        await tx.wait();

        res.json({
            success: true,
            message: "Admin removal proposed successfully",
            transactionHash: tx.hash
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error proposing admin removal",
            error: error.reason || error.message
        });
    }
});


module.exports = router;