import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { auth } from "./firebase";  
import { onAuthStateChanged } from "firebase/auth";

import LoginPage from './pages/LoginPage/LoginPage.jsx';
import SignupPage from './pages/SignupPage/SignupPage.jsx';
import DashboardPage from './pages/DashboardPage/DashboardPage.jsx';
import AdminDashboardPage from './pages/AdminDashboardPage/AdminDashboardPage.jsx';
import CaseDetailsPage from './pages/DashboardPage/CaseDetailsPage.jsx';
import CaseDiaryDetailsPage from './pages/DashboardPage/CaseDiaryDetailsPage.jsx';
import AddCaseDiaryPage from './pages/DashboardPage/AddCaseDiaryPage.jsx';
import EvidencePage from './pages/DashboardPage/EvidencePage.jsx';
import VerifyEvidencePage from './pages/DashboardPage/VerifyEvidencePage.jsx';
import AccessLogsPage from './pages/DashboardPage/AccessLogsPage.jsx';
import TransferCasePage from './pages/DashboardPage/TransferCasePage.jsx';

function App() {
    const [user, setUser] = useState(null);
    const [walletUser, setWalletUser] = useState(() => localStorage.getItem('walletAuth'));
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            setLoading(false); // Ensure state is updated before rendering
        });

        const syncWalletAuth = () => {
            setWalletUser(localStorage.getItem('walletAuth'));
        };

        window.addEventListener('auth-change', syncWalletAuth);
        window.addEventListener('storage', syncWalletAuth);

        return () => {
            unsubscribe();
            window.removeEventListener('auth-change', syncWalletAuth);
            window.removeEventListener('storage', syncWalletAuth);
        };
    }, []);

    if (loading) {
        return <div className="loading-screen">Loading...</div>; // Prevents flickering issues
    }

    const isAuthenticated = Boolean(user || walletUser);

    return (
        <BrowserRouter>
            <AnimatedRoutes isAuthenticated={isAuthenticated} />
            <noscript>You need to enable JavaScript to run this app.</noscript>
        </BrowserRouter>
    );
}

function AnimatedRoutes({ isAuthenticated }) {
    const location = useLocation();

    return (
        <div key={location.pathname} className="page-transition">
            <Routes location={location}>
                {/* Public Routes */}
                <Route path="/" element={isAuthenticated ? <Navigate to="/dashboard" /> : <LoginPage />} />
                <Route path="/login" element={!isAuthenticated ? <LoginPage /> : <Navigate to="/dashboard" />} />
                <Route path="/signup" element={!isAuthenticated ? <SignupPage /> : <Navigate to="/login" />} />

                {/* Protected Routes - Only accessible if logged in */}
                {isAuthenticated ? (
                    <>
                        <Route path="/dashboard" element={<DashboardPage />} />
                        <Route path="/admin-dashboard" element={<AdminDashboardPage />} />
                        <Route path="/case-details" element={<CaseDetailsPage />} />
                        <Route path="/case-diary-details" element={<CaseDiaryDetailsPage />} />
                        <Route path="/add-case-diary" element={<AddCaseDiaryPage />} />
                        <Route path="/evidence" element={<EvidencePage />} />
                        <Route path="/verify-evidence" element={<VerifyEvidencePage />} />
                        <Route path="/access-logs" element={<AccessLogsPage />} />
                        <Route path="/transfer-case" element={<TransferCasePage />} />
                    </>
                ) : (
                    <Route path="*" element={<Navigate to="/login" />} />
                )}

                {/* Default Route - Catch-all */}
                <Route path="*" element={<Navigate to={isAuthenticated ? "/dashboard" : "/login"} />} />
            </Routes>
        </div>
    );
}

export default App;
