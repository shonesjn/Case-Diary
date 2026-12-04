# Case Diary — Blockchain-Based Police Case Diary Management System

A full-stack Web3 application for digitally managing **FIRs (First Information Reports)** and **Investigation Case Diaries** using an Ethereum smart contract for tamper-evident storage, paired with Firebase authentication, Email OTP verification, and a React + Express interface.

---

## Why This Project?

In traditional policing, paper or centralized case diaries are vulnerable to backdating, tampering, loss, and lack of transparent access tracking. **Case Diary** addresses this by storing investigation entries on an Ethereum smart contract (`CaseDiarySystem`):

- **Tamper-Evident & Append-Only:** Once a Case Diary entry is added to an FIR, it is appended on-chain (`fir.caseDiaries.push(entry)`) and emits audit events (`FIRCreated`, `CaseDiaryAdded`, `AccessGranted`, `CaseTransferApproved`, etc.).
- **Role-Based Access Control:** Separates permissions across **Investigating Officers (`IO`)**, **Judges / Court (`Judge`)**, and **Administrators (`Admin`)**.
- **Controlled Access & Case Continuity:** Investigating Officers control who can view an FIR's case diaries (`grantAccessToFIR` / `revokeAccessToFIR`), and Admins manage formal case transfers (`approveCaseTransfer`), IO suspension/status (`updateIOStatus`), and reassignment (`reassignIO`).
- **Multi-Admin Governance:** Adding or removing an Admin requires unanimous approval from all existing Admins (`proposeAddAdmin` / `proposeRemoveAdmin`).

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Smart Contract** | Solidity (`>=0.8.20`) |
| **Local Blockchain** | Ganache (`http://127.0.0.1:7545`) |
| **Backend** | Node.js, Express, `ethers` v6, `firebase-admin`, `nodemailer`, `dotenv` |
| **Frontend** | React 18, `react-router-dom`, `styled-components`, `axios`, `ethers` v6, `web3`, `firebase`, `emailjs-com` |

---

## Project Structure

```text
├── backend/
│   ├── Blockchain/
│   │   └── casediary .sol           # CaseDiarySystem Solidity smart contract
│   ├── routes/
│   │   └── caseDiaryRoutes.js       # Express REST API bridging frontend <-> contract
│   ├── controllers/                 # Placeholder MVC controller
│   ├── models/                      # Placeholder MVC model
│   ├── services/                    # Placeholder blockchain & IPFS services
│   ├── server.js                    # Express server + Firebase Admin + Nodemailer OTP routes
│   ├── contractConfig.js            # Contract address & ABI config
│   ├── .env.example                 # Required environment variables template
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── abis/ & contracts/       # Contract ABI JSON files
│   │   ├── context/                 # AuthContext
│   │   ├── pages/
│   │   │   ├── LoginPage/           # Firebase + OTP + MetaMask login
│   │   │   ├── SignupPage/          # Account creation + OTP + on-chain role signup
│   │   │   ├── DashboardPage/       # FIR list, Create FIR, Case Details, Add/View Case Diary, etc.
│   │   │   └── AdminDashboardPage/  # Admin UI (transfers, IO status, admin management)
│   │   ├── services/                # auth.js, firebaseOtpService.js, emailService.js, blockchainService.js
│   │   ├── firebase.js              # Firebase client configuration
│   │   └── App.js                   # Protected routing
│   └── package.json
└── miniproject doc/                 # Project proposal, abstract, literature review, presentations & reports
```

---

## Prerequisites

- **Node.js** (v18+ recommended; tested on v22) & **npm**
- **MetaMask** browser extension (optional for browser-side wallet connections)
- A **Firebase** project with **Email/Password Authentication** and **Cloud Firestore** enabled

---

## Setup & Running Locally

### 1. Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Firebase & Environment Variables

1. **Backend Environment:**
   Copy `backend/.env.example` to `backend/.env` and fill in your values:
   ```env
   GANACHE_URL=http://127.0.0.1:7545
   PRIVATE_KEY=your_ganache_or_wallet_private_key
   CONTRACT_ADDRESS=your_deployed_contract_address
   EMAIL_USER=your_gmail_address
   EMAIL_PASSWORD=your_gmail_app_password
   ```
2. **Firebase Admin Key:**
   Place your Firebase service account JSON file at `backend/serviceAccountKey.json` and update `databaseURL` in `backend/server.js`.
3. **Firebase Client & EmailJS (Frontend):**
   - Update `firebaseConfig` in `frontend/src/firebase.js` and `frontend/src/services/auth.js` with your own Firebase web app credentials.
   - Update `EMAILJS_USER_ID`, `EMAILJS_SERVICE_ID`, and `EMAILJS_TEMPLATE_ID` in `frontend/src/services/emailService.js` with your EmailJS credentials. *(If EmailJS is not configured, the app displays a Dev OTP banner in the UI for local testing.)*

### 3. Start Local Blockchain & Deploy Smart Contract

Start Ganache on port `7545`:

```bash
cd backend
npx ganache --port 7545 --wallet.deterministic
```

Compile and deploy `backend/Blockchain/casediary .sol` (passing `[initialAdminAddress]` to the constructor), then set `CONTRACT_ADDRESS` in `backend/.env` to the deployed address.

### 4. Start Backend & Frontend Servers

In two separate terminals:

```bash
# Terminal 1 — Backend (http://localhost:5000)
cd backend
npm start

# Terminal 2 — Frontend (http://localhost:3000)
cd frontend
npm start
```

Open `http://localhost:3000` in your browser.

---

## Key API Endpoints

All blockchain routes are mounted under `/api/case`:

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/case/assignRoleOnSignup` | Assign `IO` (`1`) or `Judge` (`2`) role on-chain |
| `GET` | `/api/case/userRole/:userAddress` | Fetch an address's on-chain role (`0=None`, `1=IO`, `2=Judge`) |
| `POST` | `/api/case/createFIR` | Create a new FIR (`firNumber` must be a positive integer) |
| `GET` | `/api/case/getFIRsByOfficer?address=...` | Get FIR numbers assigned to an Investigating Officer |
| `GET` | `/api/case/getCaseDiaryListForFIR/:firNumber` | List Case Diary numbers for an FIR |
| `GET` | `/api/case/getCaseDiaryEntries/:firNumber` | Retrieve full Case Diary entries for an FIR |
| `POST` | `/api/case/addCaseDiaryEntry` | Append a 16-field Case Diary entry to an FIR |
| `POST` | `/api/case/grantAccessToFIR` | Grant FIR read access to a Judge or IO |
| `POST` | `/api/case/revokeAccessToFIR` | Revoke FIR read access |
| `POST` | `/api/case/requestCaseTransfer` | Request transfer of an FIR to another IO |
| `POST` | `/api/case/approveCaseTransfer` | Approve a pending case transfer (Admin only) |
| `GET` | `/api/case/getAllTransferRequests` | Fetch all transfer requests (Admin only) |
| `GET` | `/api/case/getAdmins` | List current Admin addresses |
| `POST` | `/api/case/proposeAddAdmin` | Propose adding a new Admin |
| `POST` | `/api/case/proposeRemoveAdmin` | Propose removing an Admin |
| `POST` | `/api/case/updateIOStatus` | Mark/unmark an IO as suspended or deceased (Admin only) |
| `POST` | `/api/case/reassignIO` | Reassign an FIR from a suspended/deceased IO (Admin only) |

---

## Current Status & Notes

- **Numeric IDs:** Both `firNumber` and `caseDiaryNumber` are `uint256` on-chain—enter positive integers only (e.g., `5455`, not `5455/15`).
- **Backend Signing:** Write routes currently sign transactions using `PRIVATE_KEY` in `backend/.env`. Make sure that wallet address is assigned the appropriate role (`IO` / `Admin`) on-chain.
- **WIP / Prototype Pages:** `AdminDashboardPage.jsx`, `AccessLogsPage.jsx`, `TransferCasePage.jsx`, and `EvidencePage.jsx` currently use mock React state and can be wired to the existing backend endpoints and `ipfsService.js` as next steps.
