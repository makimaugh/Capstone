// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title EHR Access Control Smart Contract
 * @dev Manages access permissions and audit logging for Electronic Health Records
 * Implements FR21, FR22, FR25, FR26 requirements
 */
contract EHRAccessControl {
    // Structs
    struct Record {
        string ipfsHash;
        string fileName;
        string fileType;
        uint256 timestamp;
        address owner;
        bool exists;
    }

    struct AccessRequest {
        address requester;
        address patient;
        string recordId;
        string reason;
        uint256 timestamp;
        bool approved;
        bool processed;
    }

    struct AuditLog {
        address actor;
        string action;
        string recordId;
        string details;
        uint256 timestamp;
        bool success;
    }

    // State variables
    mapping(string => Record) public records; // recordId => Record
    mapping(bytes32 => AccessRequest) public accessRequests; // requestId => AccessRequest
    mapping(address => mapping(string => bool)) public permissions; // patient => recordId => hasAccess
    mapping(address => bool) public authorizedDoctors;
    mapping(address => bool) public authorizedStaff;
    mapping(address => string) public userRoles; // address => role

    AuditLog[] public auditLogs;

    address public owner;
    uint256 public recordCount;
    uint256 public auditLogCount;

    // Events
    event RecordStored(string indexed recordId, address indexed owner, string ipfsHash);
    event AccessRequested(bytes32 indexed requestId, address indexed requester, address indexed patient, string recordId);
    event AccessGranted(bytes32 indexed requestId, address indexed patient, address indexed requester);
    event AccessRevoked(address indexed patient, address indexed requester, string recordId);
    event AuditEntry(address indexed actor, string action, uint256 timestamp);

    // Modifiers
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }

    modifier onlyPatient() {
        require(keccak256(abi.encodePacked(userRoles[msg.sender])) == keccak256(abi.encodePacked("patient")), "Only patients can call this function");
        _;
    }

    modifier onlyAuthorized() {
        require(
            keccak256(abi.encodePacked(userRoles[msg.sender])) == keccak256(abi.encodePacked("doctor")) ||
            keccak256(abi.encodePacked(userRoles[msg.sender])) == keccak256(abi.encodePacked("staff")),
            "Only authorized doctors or staff can call this function"
        );
        _;
    }

    modifier recordExists(string memory recordId) {
        require(records[recordId].exists, "Record does not exist");
        _;
    }

    // Constructor
    constructor() {
        owner = msg.sender;
        recordCount = 0;
        auditLogCount = 0;
    }

    /**
     * @dev Register a user with their role
     * @param user Address of the user
     * @param role Role of the user (patient, doctor, staff)
     */
    function registerUser(address user, string memory role) external onlyOwner {
        userRoles[user] = role;
        _logAudit(user, "USER_REGISTERED", "", string(abi.encodePacked("Role: ", role)), true);
    }

    /**
     * @dev Store a new medical record on blockchain
     * @param recordId Unique identifier for the record
     * @param ipfsHash IPFS hash of the encrypted file
     * @param fileName Original file name
     * @param fileType File type (pdf, jpg, etc.)
     */
    function storeRecord(
        string memory recordId,
        string memory ipfsHash,
        string memory fileName,
        string memory fileType
    ) external onlyPatient {
        require(!records[recordId].exists, "Record already exists");

        records[recordId] = Record({
            ipfsHash: ipfsHash,
            fileName: fileName,
            fileType: fileType,
            timestamp: block.timestamp,
            owner: msg.sender,
            exists: true
        });

        recordCount++;
        emit RecordStored(recordId, msg.sender, ipfsHash);
        _logAudit(msg.sender, "RECORD_STORED", recordId, string(abi.encodePacked("IPFS: ", ipfsHash)), true);
    }

    /**
     * @dev Request access to a patient's record
     * @param patient Address of the patient
     * @param recordId ID of the record to access
     * @param reason Reason for access request
     */
    function requestAccess(
        address patient,
        string memory recordId,
        string memory reason
    ) external onlyAuthorized recordExists(recordId) {
        require(records[recordId].owner == patient, "Record does not belong to this patient");

        bytes32 requestId = keccak256(abi.encodePacked(msg.sender, patient, recordId, block.timestamp));

        accessRequests[requestId] = AccessRequest({
            requester: msg.sender,
            patient: patient,
            recordId: recordId,
            reason: reason,
            timestamp: block.timestamp,
            approved: false,
            processed: false
        });

        emit AccessRequested(requestId, msg.sender, patient, recordId);
        _logAudit(msg.sender, "ACCESS_REQUESTED", recordId, reason, true);
    }

    /**
     * @dev Grant access to a record (called by patient)
     * @param requestId ID of the access request
     */
    function grantAccess(bytes32 requestId) external {
        AccessRequest storage request = accessRequests[requestId];
        require(!request.processed, "Request already processed");
        require(request.patient == msg.sender, "Only patient can grant access");
        require(records[request.recordId].exists, "Record does not exist");

        request.approved = true;
        request.processed = true;

        permissions[request.patient][request.recordId] = true;

        emit AccessGranted(requestId, request.patient, request.requester);
        _logAudit(msg.sender, "ACCESS_GRANTED", request.recordId, string(abi.encodePacked("To: ", _addressToString(request.requester))), true);
    }

    /**
     * @dev Revoke access to a record
     * @param requester Address to revoke access from
     * @param recordId ID of the record
     */
    function revokeAccess(address requester, string memory recordId) external recordExists(recordId) {
        require(records[recordId].owner == msg.sender, "Only record owner can revoke access");
        require(permissions[msg.sender][recordId], "No permission granted");

        permissions[msg.sender][recordId] = false;

        emit AccessRevoked(msg.sender, requester, recordId);
        _logAudit(msg.sender, "ACCESS_REVOKED", recordId, string(abi.encodePacked("From: ", _addressToString(requester))), true);
    }

    /**
     * @dev Check if a user has access to a record
     * @param patient Patient's address
     * @param user User's address
     * @param recordId Record ID
     * @return bool True if access is granted
     */
    function hasAccess(address patient, address user, string memory recordId) external view returns (bool) {
        if (records[recordId].owner == user) return true; // Owner always has access
        return permissions[patient][recordId] && records[recordId].exists;
    }

    /**
     * @dev Get record details
     * @param recordId Record ID
     * @return Record struct
     */
    function getRecord(string memory recordId) external view recordExists(recordId) returns (Record memory) {
        require(
            records[recordId].owner == msg.sender || permissions[records[recordId].owner][recordId],
            "Access denied"
        );
        return records[recordId];
    }

    /**
     * @dev Get audit logs with pagination
     * @param offset Starting index
     * @param limit Number of logs to return
     * @return AuditLog array
     */
    function getAuditLogs(uint256 offset, uint256 limit) external view returns (AuditLog[] memory) {
        require(offset < auditLogCount, "Offset out of bounds");

        uint256 actualLimit = limit;
        if (offset + limit > auditLogCount) {
            actualLimit = auditLogCount - offset;
        }

        AuditLog[] memory logs = new AuditLog[](actualLimit);
        for (uint256 i = 0; i < actualLimit; i++) {
            logs[i] = auditLogs[offset + i];
        }

        return logs;
    }

    /**
     * @dev Get access requests for a patient
     * @param patient Patient's address
     * @return Array of request IDs
     */
    function getAccessRequests(address patient) external view returns (bytes32[] memory) {
        // This is a simplified implementation. In production, you'd want to maintain a list of request IDs per patient
        bytes32[] memory requests = new bytes32[](10); // Placeholder
        return requests;
    }

    /**
     * @dev Internal function to log audit events
     */
    function _logAudit(address actor, string memory action, string memory recordId, string memory details, bool success) internal {
        auditLogs.push(AuditLog({
            actor: actor,
            action: action,
            recordId: recordId,
            details: details,
            timestamp: block.timestamp,
            success: success
        }));

        auditLogCount++;
        emit AuditEntry(actor, action, block.timestamp);
    }

    /**
     * @dev Convert address to string
     */
    function _addressToString(address addr) internal pure returns (string memory) {
        bytes32 value = bytes32(uint256(uint160(addr)));
        bytes memory alphabet = "0123456789abcdef";

        bytes memory str = new bytes(42);
        str[0] = '0';
        str[1] = 'x';
        for (uint256 i = 0; i < 20; i++) {
            str[2 + i * 2] = alphabet[uint8(value[i + 12] >> 4)];
            str[3 + i * 2] = alphabet[uint8(value[i + 12] & 0x0f)];
        }
        return string(str);
    }

    /**
     * @dev Get contract statistics
     */
    function getStats() external view returns (uint256, uint256, uint256) {
        return (recordCount, auditLogCount, accessRequests.length);
    }
}
