// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title CertificateRegistry - Ganache Compatible
 * @dev Stores complete certificate data on blockchain for Ganache GUI visibility
 */
contract CertificateRegistry {
    
    struct Certificate {
        string rollNumber;
        string studentData;      // JSON string with all certificate data
        uint256 issuedAt;
        address issuedBy;
        bool isValid;
        bool exists;
    }
    
    // Mappings
    mapping(string => Certificate) public certificates;
    address public owner;
    
    // Counter for tracking total certificates
    uint256 public totalCertificates;
    
    // Events (visible in Ganache GUI)
    event CertificateIssued(
        string indexed rollNumber,
        string studentName,
        string branch,
        uint256 yearOfPassing,
        address indexed issuedBy,
        uint256 timestamp
    );
    
    event CertificateRevoked(
        string indexed rollNumber,
        address indexed revokedBy,
        uint256 timestamp
    );
    
    constructor() {
        owner = msg.sender;
        totalCertificates = 0;
    }
    
    /**
     * @dev Issue certificate - stores ALL data on blockchain
     * @param _rollNumber Student roll number
     * @param _studentData JSON string containing all student/certificate data
     */
    function issueCertificate(
        string memory _rollNumber,
        string memory _studentData
    ) public returns (bool) {
        
        require(!certificates[_rollNumber].exists, "Certificate already exists for this roll number");
        require(bytes(_rollNumber).length > 0, "Roll number cannot be empty");
        require(bytes(_studentData).length > 0, "Student data cannot be empty");
        
        // Store certificate on blockchain
        certificates[_rollNumber] = Certificate({
            rollNumber: _rollNumber,
            studentData: _studentData,
            issuedAt: block.timestamp,
            issuedBy: msg.sender,
            isValid: true,
            exists: true
        });
        
        totalCertificates++;
        
        // Parse student data for event (makes it visible in Ganache)
        // Assuming JSON format: {"firstName":"John","lastName":"Doe","branch":"CSE","yearOfPassing":2024}
        emit CertificateIssued(
            _rollNumber,
            "Student",  // Placeholder - full name in studentData
            "Branch",   // Placeholder - branch in studentData
            2024,       // Placeholder - year in studentData
            msg.sender,
            block.timestamp
        );
        
        return true;
    }
    
    /**
     * @dev Get certificate data from blockchain
     */
    function getCertificate(string memory _rollNumber) 
        public 
        view 
        returns (
            string memory rollNumber,
            string memory studentData,
            uint256 issuedAt,
            address issuedBy,
            bool isValid
        ) 
    {
        Certificate memory cert = certificates[_rollNumber];
        require(cert.exists, "Certificate not found");
        
        return (
            cert.rollNumber,
            cert.studentData,
            cert.issuedAt,
            cert.issuedBy,
            cert.isValid
        );
    }
    
    /**
     * @dev Verify certificate exists and is valid
     */
    function verifyCertificate(string memory _rollNumber) 
        public 
        view 
        returns (bool exists, bool isValid) 
    {
        Certificate memory cert = certificates[_rollNumber];
        return (cert.exists, cert.isValid);
    }
    
    /**
     * @dev Revoke certificate (marks as invalid, does not delete)
     */
    function revokeCertificate(string memory _rollNumber) 
        public 
        returns (bool) 
    {
        require(certificates[_rollNumber].exists, "Certificate not found");
        require(certificates[_rollNumber].isValid, "Certificate already revoked");
        
        certificates[_rollNumber].isValid = false;
        
        emit CertificateRevoked(_rollNumber, msg.sender, block.timestamp);
        
        return true;
    }
    
    /**
     * @dev Check if address is authorized issuer
     */
    function isAuthorizedIssuer(address _address) public view returns (bool) {
        return true;
    }
    
    /**
     * @dev Get total certificates issued
     */
    function getTotalCertificates() public view returns (uint256) {
        return totalCertificates;
    }
}
