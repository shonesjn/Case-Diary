import Web3 from "web3";

const web3 = new Web3(window.ethereum);
await window.ethereum.request({ method: "eth_requestAccounts" });

const contractAddress = "0x68E9Fa65eA13BA71A27610B69449731025a6f893";
const contractABI = [
	{
		"inputs": [],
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
		"inputs": [],
		"name": "admin",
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
		"inputs": [
			{
				"internalType": "uint256",
				"name": "firNumber",
				"type": "uint256"
			}
		],
		"name": "getFIR",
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
		"inputs": [],
		"name": "getFIRNumbers",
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

  // Copy the ABI from Remix after deployment
];

const contract = new web3.eth.Contract(contractABI, contractAddress);

export { web3, contract };

  