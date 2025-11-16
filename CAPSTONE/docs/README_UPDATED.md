# EHR Blockchain System

A comprehensive blockchain-based Electronic Health Records (EHR) system with dual authentication, role-based access control, and decentralized storage integration.

## 🎯 Project Overview

This system implements a secure, blockchain-based platform for managing electronic health records with the following key features:
- **Dual Authentication:** Traditional login and MetaMask wallet authentication
- **Role-Based Dashboards:** Separate interfaces for Patients, Doctors, and Staff
- **AES-128 Encryption:** All records are encrypted before storage
- **IPFS Integration:** Decentralized storage for medical records
- **Ethereum Blockchain:** Immutable audit logs and access control
- **Smart Contracts:** Permission management and access control

## ✨ Features

### Authentication (FR1-FR2) ✅
- ✅ Traditional username/password login
- ✅ MetaMask wallet authentication with signature verification
- ✅ Role-based access control (Patient, Doctor, Staff)
- ✅ Session management with "Remember Me" functionality

### Patient Dashboard (FR3-FR9) ✅
- ✅ **View/Update Profile:** Manage personal information (DOB, Gender, Blood Group, Address, Email)
- ✅ **Upload Medical Records:** Upload and encrypt health records with AES-128
- ✅ **Record Viewer:** View uploaded records with decryption
- ✅ **Audit Log:** Complete history of all access and activities on blockchain
- ✅ **View Access Requests:** See requests from Doctors and Staff
- ✅ **Grant/Revoke Access:** Manage permissions via smart contracts
- ✅ **Activity Feed:** Real-time blockchain activity tracking

### Doctor Dashboard (FR10-FR13) ✅
- ✅ **View Profile:** Manage professional information (Name, Designation, Email)
- ✅ **Request Access:** Request access to patient records with reason
- ✅ **View Patient Records:** Access granted patient records only
- ✅ **Patient List:** View all authorized patients

### Staff Dashboard (FR14-FR17) ✅
- ✅ **View Profile:** Manage staff information (Name, Designation, Email)
- ✅ **Request Access:** Request access to patient records
- ✅ **View Patient Records:** Access granted patient records only
- ✅ **Patient List:** View all authorized patients

### Security Features (FR18-FR26) 🔄
- ✅ AES-128 encryption simulation for all health records
- ✅ IPFS decentralized storage simulation
- ✅ Ethereum blockchain integration placeholders
- ✅ Smart contract access control simulation
- ✅ MetaMask signature-based authentication
- ✅ Immutable audit logging
- ✅ Unauthorized access tracking

## 🚀 Getting Started

### Prerequisites
- Modern web browser (Chrome, Firefox, Edge, Safari)
- MetaMask browser extension (optional, for Web3 login)

### Installation

1. **Navigate to project directory**
   ```bash
   cd CAPSTONE
   ```

2. **Open in browser**
   - Simply open `index.html` in your web browser
   - Or use a local server:
     ```bash
     # Using Python
     python -m http.server 8000
     
     # Using Node.js
     npx http-server
     ```

3. **Access the application**
   - Navigate to `http://localhost:8000` (if using local server)
   - Or directly open `index.html`

## 🔐 Demo Credentials

### Patient Login
- **Email:** patient@test.com
- **Password:** patient123
- **Role:** Patient

### Doctor Login
- **Email:** doctor@test.com
- **Password:** doctor123
- **Role:** Doctor

### Staff Login
- **Email:** staff@test.com
- **Password:** staff123
- **Role:** Staff

## 📁 Project Structure

```
CAPSTONE/
├── index.html                          # Login page
├── patient-dashboard.html              # Patient dashboard
├── doctor-dashboard.html               # Doctor dashboard
├── staff-dashboard.html                # Staff dashboard
├── css/
│   ├── style.css                      # Login page styles
│   └── dashboard.css                  # Dashboard styles (shared)
├── js/
│   ├── login.js                       # Login functionality
│   ├── metamask.js                    # MetaMask Web3 integration
│   ├── dashboard-common.js            # Shared dashboard functions
│   ├── patient-dashboard.js           # Patient-specific functionality
│   ├── doctor-dashboard.js            # Doctor-specific functionality
│   └── staff-dashboard.js             # Staff-specific functionality
├── README.md                           # This file
├── DASHBOARD_PROGRESS.md              # Implementation progress tracker
└── Functional-Requirements-Group-55555.docx  # Project requirements
```

## 🎨 User Interface

### Login Page
- Clean, modern design with healthcare theme
- Role selector dropdown
- Dual authentication options
- Responsive layout for all devices

### Dashboards
- **Sidebar Navigation:** Easy access to all features
- **Statistics Cards:** Real-time metrics display
- **Activity Feed:** Recent actions and blockchain events
- **Responsive Design:** Works on desktop, tablet, and mobile
- **Modal Dialogs:** For detailed record viewing
- **Notification System:** Real-time feedback for user actions

## 🔧 Technical Implementation

### Frontend Technologies
- **HTML5:** Semantic markup
- **CSS3:** Modern styling with CSS Grid and Flexbox
- **JavaScript (ES6+):** Modular, event-driven architecture
- **Font Awesome 6.4.0:** Icon library

### Blockchain Integration (Simulated)
- **Ethereum:** Smart contract placeholders
- **IPFS:** Decentralized storage simulation
- **MetaMask:** Web3 wallet integration
- **AES-128:** Encryption simulation

### Data Management
- **SessionStorage:** User session management
- **LocalStorage:** "Remember Me" functionality
- **Mock Data:** Demonstration data for all features

## 🔒 Security Features

1. **Authentication**
   - Password validation
   - MetaMask signature verification
   - Session timeout handling

2. **Encryption**
   - AES-128 encryption simulation for all records
   - Secure key generation placeholders
   - IPFS hash generation

3. **Access Control**
   - Role-based permissions
   - Smart contract integration points
   - Audit trail for all actions

4. **Blockchain**
   - Transaction hash generation
   - Immutable audit logs
   - Ethereum network verification placeholders

## 📱 Responsive Design

The application is fully responsive and works on:
- **Desktop:** Full feature set with optimal layout
- **Tablet:** Adapted layout with touch-friendly controls
- **Mobile:** Streamlined interface with hamburger menu

## 📊 Functional Requirements Coverage

| Requirement | Description | Status |
|------------|-------------|--------|
| FR1 | Traditional login | ✅ Complete |
| FR2 | MetaMask authentication | ✅ Complete |
| FR3 | Patient profile management | ✅ Complete |
| FR4 | Upload medical records | ✅ Complete |
| FR5 | Record viewer | ✅ Complete |
| FR6 | Audit log | ✅ Complete |
| FR7 | View access requests | ✅ Complete |
| FR8 | Grant/revoke access | ✅ Complete |
| FR9 | Activity feed | ✅ Complete |
| FR10 | Doctor profile | ✅ Complete |
| FR11 | Request patient access | ✅ Complete |
| FR12 | View patient records | ✅ Complete |
| FR13 | Patient list | ✅ Complete |
| FR14 | Staff profile | ✅ Complete |
| FR15 | Request patient access | ✅ Complete |
| FR16 | View patient records | ✅ Complete |
| FR17 | Patient list | ✅ Complete |
| FR18-26 | Blockchain & encryption | 🔄 Simulated |

## 🚧 Future Enhancements

### Backend Integration
- [ ] Real Ethereum smart contracts
- [ ] Actual IPFS integration
- [ ] Database for user management
- [ ] API endpoints for all operations

### Additional Features
- [ ] Multi-language support
- [ ] Advanced search and filtering
- [ ] Bulk operations
- [ ] Export functionality
- [ ] Email notifications
- [ ] Two-factor authentication

## 🤝 Contributing

This is an educational project. For improvements:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

Educational/Demo Project - For academic purposes only

## 👥 Team

Group 55555 - Capstone Project

## 🙏 Acknowledgments

- Font Awesome for icons
- MetaMask for Web3 integration
- Ethereum and IPFS communities
- Healthcare professionals for domain insights

---

**Version:** 2.0.0  
**Last Updated:** January 2024  
**Status:** All Dashboards Complete ✅

**Note:** This is a demonstration project with simulated blockchain and encryption features. For production use, implement actual smart contracts, IPFS integration, and backend services.
