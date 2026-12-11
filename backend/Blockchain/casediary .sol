// SPDX-License-Identifier: MIT
pragma solidity >=0.8.20;

contract CaseDiarySystem {
    struct AdminApproval {
        uint256 approvalCount;
        mapping(address => bool) approvedBy;
    }

    mapping(address => bool) public admins;
    address[] public adminList; // List of all admins
    mapping(address => AdminApproval) private addAdminApprovals;
    mapping(address => AdminApproval) private removeAdminApprovals;

    enum Role { None, IO, Judge }

    struct CaseDiaryEntry {
        string policeStationName;
        string policeStationDistrict;
        uint256 caseDiaryNumber;
        string dateOfOccurrence;
        string placeOfOccurrence;
        string caseDiaryDateTime;
        string caseReportedDate;
        string complainantDetails;
        string accusedDetails;
        string lostProperty;
        string lastentry;
        string deceasedOrMissingDetails;
        string witnessDetails;
        string placesVisited;
        string briefOfCase;
        string statementDescription;
    }

    struct FIR {
        uint256 firNumber;
        address currentIO;
        address reportingSuperior;
        CaseDiaryEntry[] caseDiaries;
        mapping(address => bool) accessList;
    }

    struct CaseTransferRequest {
        uint256 firNumber;
        address requestedBy;
        address newIO;
        bool approved;
    }

    struct SignupRequest {
        Role requestedRole;
        bool isPending;
    }

    struct EvidenceItem {
        uint256 evidenceId;
        uint256 firNumber;
        string evidenceType;
        string description;
        string fileName;
        string mimeType;
        uint256 fileSize;
        string sha256Hash;
        string storageRef;
        string ipfsCid;
        address registeredBy;
        address currentCustodian;
        uint256 registeredAt;
        bool exists;
    }


    mapping(address => SignupRequest) public signupRequests;
    mapping(address => bool) public isApproved;
    mapping(address => bool) public isSuspendedOrDeceased;
    mapping(address => Role) public userRoles;
    mapping(uint256 => FIR) public firCases;
    mapping(uint256 => CaseTransferRequest) public transferRequests;
    uint256[] public firNumbers;

    uint256 public nextEvidenceId = 1;
    mapping(uint256 => EvidenceItem) public evidenceItems;
    mapping(uint256 => uint256[]) private firEvidenceIds;

    event AdminAdded(address newAdmin);
    event AdminRemoved(address removedAdmin);
    event FIRCreated(uint256 indexed firNumber, address createdBy);
    event CaseDiaryAdded(uint256 indexed firNumber, uint256 caseDiaryNumber, address createdBy);
    event AccessGranted(uint256 indexed firNumber, address grantedTo);
    event AccessRevoked(uint256 indexed firNumber, address revokedFrom);
    event CaseTransferRequested(uint256 indexed firNumber, address requestedBy, address newIO);
    event CaseTransferApproved(uint256 indexed firNumber, address oldIO, address newIO);
    event IOReassigned(uint256 indexed firNumber, address oldIO, address newIO);
    event IOStatusUpdated(address indexed io, bool isSuspendedOrDeceased);
    event SignupRequested(address indexed user, Role requestedRole);
    event SignupApproved(address indexed user, Role assignedRole);
    event EvidenceRegistered(
        uint256 indexed evidenceId,
        uint256 indexed firNumber,
        string evidenceType,
        string sha256Hash,
        string ipfsCid,
        address registeredBy
    );

    modifier onlyAdmin() {
        require(admins[msg.sender], "Only admin can perform this action");
        _;
    }

    modifier onlyIO() {
        require(userRoles[msg.sender] == Role.IO, "Only IO can perform this action");
        _;
    }

    modifier onlyAuthorized(uint256 firNumber) {
        FIR storage fir = firCases[firNumber];
        require(
            msg.sender == fir.currentIO || 
            msg.sender == fir.reportingSuperior || 
            fir.accessList[msg.sender], 
            "Access Denied"
        );
        _;
    }

     modifier onlyApprovedUser() {
        require(isApproved[msg.sender], "User approval pending");
        _;
    }


    constructor(address[] memory initialAdmins) {
        require(initialAdmins.length > 0, "At least one admin is required");
        for (uint256 i = 0; i < initialAdmins.length; i++) {
            admins[initialAdmins[i]] = true;
            adminList.push(initialAdmins[i]);
        }
    }


   /* function requestSignup(Role role) external {
    require(userRoles[msg.sender] == Role.None, "Already signed up");
    require(role == Role.IO || role == Role.Judge, "Invalid role request");
    require(!signupRequests[msg.sender].isPending, "Signup request already pending");
    
    signupRequests[msg.sender] = SignupRequest({
        requestedRole: role,
        isPending: true
    });
    
    emit SignupRequested(msg.sender, role);
    }

    function approveSignup(address user) external onlyAdmin {
        require(signupRequests[user].isPending, "No pending signup request");
        
        userRoles[user] = signupRequests[user].requestedRole;
        isApproved[user] = true;
        
        delete signupRequests[user];
        
        emit SignupApproved(user, userRoles[user]);
    }*/


    function proposeAddAdmin(address newAdmin) external onlyAdmin {
        require(!admins[newAdmin], "Already an admin");
        require(!addAdminApprovals[newAdmin].approvedBy[msg.sender], "You already approved");

        addAdminApprovals[newAdmin].approvedBy[msg.sender] = true;
        addAdminApprovals[newAdmin].approvalCount++;

        if (addAdminApprovals[newAdmin].approvalCount == adminList.length) {
            admins[newAdmin] = true;
            adminList.push(newAdmin);
            delete addAdminApprovals[newAdmin]; // Reset approvals
            emit AdminAdded(newAdmin);
        }
    }

    function proposeRemoveAdmin(address adminToRemove) external onlyAdmin {
        require(admins[adminToRemove], "Not an admin");
        require(adminList.length > 1, "At least one admin required");
        require(!removeAdminApprovals[adminToRemove].approvedBy[msg.sender], "You already approved");

        removeAdminApprovals[adminToRemove].approvedBy[msg.sender] = true;
        removeAdminApprovals[adminToRemove].approvalCount++;

        if (removeAdminApprovals[adminToRemove].approvalCount == adminList.length) {
            admins[adminToRemove] = false;

            // Remove admin from the list
            for (uint256 i = 0; i < adminList.length; i++) {
                if (adminList[i] == adminToRemove) {
                    adminList[i] = adminList[adminList.length - 1];
                    adminList.pop();
                    break;
                }
            }

            delete removeAdminApprovals[adminToRemove]; // Reset approvals
            emit AdminRemoved(adminToRemove);
        }
    }

    function assignRole(address user, Role role) external onlyAdmin {
        require(!admins[user], "Admin role cannot be changed");
        userRoles[user] = role;
    }

   function assignRoleOnSignup(address user, Role role) external  {
    require(userRoles[user] == Role.None, "User already signed up");
    require(role == Role.IO || role == Role.Judge, "Invalid role");

    userRoles[user] = role;
    isApproved[user] = true;

    emit SignupApproved(user, role);
}



    function createFIR(uint256 firNumber) external onlyIO {
         require(!isSuspendedOrDeceased[msg.sender], "IO is suspended or deceased");
        require(firCases[firNumber].firNumber == 0, "FIR already exists");

        FIR storage newFIR = firCases[firNumber];
        newFIR.firNumber = firNumber;
        newFIR.currentIO = msg.sender;
        firNumbers.push(firNumber);
        emit FIRCreated(firNumber, msg.sender);
    }

    function grantAccessToFIR(uint256 firNumber, address user) external {
        FIR storage fir = firCases[firNumber];
        require(fir.firNumber != 0, "FIR not found");
        require(fir.currentIO == msg.sender, "Only FIR creator can grant access");
        require(userRoles[user] == Role.Judge || userRoles[user] == Role.IO, "Only Judges or IOs can be granted access");

        fir.accessList[user] = true;
        emit AccessGranted(firNumber, user);
    }

    function addCaseDiaryEntry(uint256 firNumber, CaseDiaryEntry memory entry) external onlyIO {
        FIR storage fir = firCases[firNumber];
        require(!isSuspendedOrDeceased[msg.sender], "IO is suspended or deceased");
        require(fir.firNumber != 0, "FIR does not exist");
        require(fir.currentIO == msg.sender, "Only current IO can add case diaries");

        fir.caseDiaries.push(entry);

        emit CaseDiaryAdded(firNumber, entry.caseDiaryNumber, msg.sender);
    }

    function revokeAccessToFIR(uint256 firNumber, address user) external {
        FIR storage fir = firCases[firNumber];
        require(fir.firNumber != 0, "FIR not found");
        require(fir.currentIO == msg.sender, "Only current IO can revoke access");
        require(fir.accessList[user] || user == fir.reportingSuperior, "User does not have access");

        if (user == fir.reportingSuperior) {
            fir.reportingSuperior = address(0);
        } else {
            fir.accessList[user] = false;
        }

        emit AccessRevoked(firNumber, user);
    }

    function requestCaseTransfer(uint256 firNumber, address newIO) external onlyIO {
        require(!isSuspendedOrDeceased[msg.sender], "IO is suspended or deceased");
        require(firCases[firNumber].firNumber != 0, "FIR not found");
        require(userRoles[newIO] == Role.IO, "New assignee must be an IO");
        require(firCases[firNumber].currentIO == msg.sender, "Only current IO can request transfer");

        transferRequests[firNumber] = CaseTransferRequest({
            firNumber: firNumber,
            requestedBy: msg.sender,
            newIO: newIO,
            approved: false
        });

        emit CaseTransferRequested(firNumber, msg.sender, newIO);
    }

    function approveCaseTransfer(uint256 firNumber) external onlyAdmin {
        CaseTransferRequest storage request = transferRequests[firNumber];
        require(request.firNumber != 0, "No transfer request found");
        require(!request.approved, "Transfer already approved");
        FIR storage fir = firCases[firNumber];
        address oldIO = fir.currentIO;
        fir.currentIO = request.newIO;
        request.approved = true;
        emit CaseTransferApproved(firNumber, oldIO, request.newIO);
    }

    function getAdmins() external view returns (address[] memory) {
        return adminList;
    }

    function getFIRsByIO(address io) external view  returns (uint256[] memory) {
    uint256 count = 0;

    // Count the FIRs assigned to the given IO
    for (uint256 i = 0; i < firNumbers.length; i++) {
        if (firCases[firNumbers[i]].currentIO == io) {
            count++;
        }
    }

    // Store the FIRs in an array
    uint256[] memory firs = new uint256[](count);
    uint256 index = 0;

    for (uint256 i = 0; i < firNumbers.length; i++) {
        if (firCases[firNumbers[i]].currentIO == io) {
            firs[index] = firNumbers[i];
            index++;
        }
    }

    return firs;
    }

    function updateIOStatus(address io, bool status) external onlyAdmin {

        require(userRoles[io] == Role.IO, "User is not an IO");
        isSuspendedOrDeceased[io] = status;
        emit IOStatusUpdated(io, status);
    }

    function reassignIO(uint256 firNumber, address newIO) external onlyAdmin {
        FIR storage fir = firCases[firNumber];
        require(fir.firNumber != 0, "FIR not found");
        require(userRoles[newIO] == Role.IO, "New assignee must be an IO");
        require(isSuspendedOrDeceased[fir.currentIO], "Current IO is not suspended or deceased");

        address oldIO = fir.currentIO;
        fir.currentIO = newIO;

        emit IOReassigned(firNumber, oldIO, newIO);
    }

    function getCaseDiaryEntries(uint256 firNumber) external view returns (CaseDiaryEntry[] memory) {
   
    FIR storage fir = firCases[firNumber];
    require(fir.firNumber != 0, "FIR not found");
    require(fir.accessList[msg.sender] || fir.currentIO == msg.sender || fir.reportingSuperior == msg.sender, "Access denied");

    return fir.caseDiaries;
    }

    function getCaseDiaryListForFIR(uint256 firNumber) external view returns (uint256[] memory) {
        FIR storage fir = firCases[firNumber];
        require(fir.firNumber != 0, "FIR not found");
        uint256 len = fir.caseDiaries.length;
        uint256[] memory diaryNumbers = new uint256[](len);
        for (uint256 i = 0; i < len; i++) {
            diaryNumbers[i] = fir.caseDiaries[i].caseDiaryNumber;
        }
        return diaryNumbers;
    }


    function getAllTransferRequests() external view onlyAdmin returns (CaseTransferRequest[] memory) {
   
    uint256 count = 0;
    // Count all transfer requests (both approved and pending)
    for (uint256 i = 0; i < firNumbers.length; i++) {
        uint256 firNumber = firNumbers[i];
        if (transferRequests[firNumber].firNumber != 0) {
            count++;
        }
    }

    // Store all transfer requests in an array
    CaseTransferRequest[] memory requests = new CaseTransferRequest[](count);
    uint256 index = 0;

    for (uint256 i = 0; i < firNumbers.length; i++) {
        uint256 firNumber = firNumbers[i];
        if (transferRequests[firNumber].firNumber != 0) {
            requests[index] = transferRequests[firNumber];
            index++;
        }
    }

    return requests;
}

    function registerEvidence(
        uint256 firNumber,
        string memory evidenceType,
        string memory description,
        string memory fileName,
        string memory mimeType,
        uint256 fileSize,
        string memory sha256Hash,
        string memory storageRef,
        string memory ipfsCid
    ) external onlyIO returns (uint256) {
        require(!isSuspendedOrDeceased[msg.sender], "IO is suspended or deceased");
        require(firCases[firNumber].firNumber != 0, "FIR does not exist");
        require(firCases[firNumber].currentIO == msg.sender, "Only current IO can register evidence");
        require(bytes(ipfsCid).length > 0, "IPFS CID is required");

        uint256 evidenceId = nextEvidenceId++;
        evidenceItems[evidenceId] = EvidenceItem({
            evidenceId: evidenceId,
            firNumber: firNumber,
            evidenceType: evidenceType,
            description: description,
            fileName: fileName,
            mimeType: mimeType,
            fileSize: fileSize,
            sha256Hash: sha256Hash,
            storageRef: storageRef,
            ipfsCid: ipfsCid,
            registeredBy: msg.sender,
            currentCustodian: msg.sender,
            registeredAt: block.timestamp,
            exists: true
        });

        firEvidenceIds[firNumber].push(evidenceId);

        emit EvidenceRegistered(evidenceId, firNumber, evidenceType, sha256Hash, ipfsCid, msg.sender);
        return evidenceId;
    }

    function getEvidenceByFIR(uint256 firNumber) external view returns (EvidenceItem[] memory) {
        require(firCases[firNumber].firNumber != 0, "FIR not found");
        uint256[] storage ids = firEvidenceIds[firNumber];
        EvidenceItem[] memory items = new EvidenceItem[](ids.length);
        for (uint256 i = 0; i < ids.length; i++) {
            items[i] = evidenceItems[ids[i]];
        }
        return items;
    }

    function getEvidenceDetails(uint256 evidenceId) external view returns (EvidenceItem memory) {
        require(evidenceItems[evidenceId].exists, "Evidence not found");
        return evidenceItems[evidenceId];
    }

    function isAuthorizedForEvidence(uint256 evidenceId, address user) public view returns (bool) {
        if (!evidenceItems[evidenceId].exists) return false;
        EvidenceItem storage item = evidenceItems[evidenceId];
        FIR storage fir = firCases[item.firNumber];
        return (
            user == item.registeredBy ||
            user == item.currentCustodian ||
            user == fir.currentIO ||
            user == fir.reportingSuperior ||
            fir.accessList[user] ||
            admins[user]
        );
    }

    function verifyEvidenceHash(
        uint256 evidenceId,
        string memory submittedHash
    ) external view returns (bool isMatch, string memory registeredHash, uint256 firNumber) {
        require(evidenceItems[evidenceId].exists, "Evidence not found");
        require(isAuthorizedForEvidence(evidenceId, msg.sender), "Access denied");

        EvidenceItem storage item = evidenceItems[evidenceId];
        isMatch = keccak256(bytes(submittedHash)) == keccak256(bytes(item.sha256Hash));
        return (isMatch, item.sha256Hash, item.firNumber);
    }

}
