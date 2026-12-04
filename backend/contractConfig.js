module.exports = {
    contractAddress: "0x2e63015dde544Cb805a03236F105F31CCD00eC1a", // Replace with actual contract address
    contractABI: [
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
                }
            ],
            "name": "approveSignup",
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
            "inputs": [
                {
                    "internalType": "uint256",
                    "name": "firNumber",
                    "type": "uint256"
                },
                {
                    "internalType": "address",
                    "name": "reportingSuperior",
                    "type": "address"
                }
            ],
            "name": "createFIR",
            "outputs": [],
            "stateMutability": "nonpayable",
            "type": "function"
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
                    "internalType": "enum CaseDiarySystem.Role",
                    "name": "role",
                    "type": "uint8"
                }
            ],
            "name": "requestSignup",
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
    ]
};