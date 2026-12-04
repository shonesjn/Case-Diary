import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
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
import AccessLogsPage from './pages/DashboardPage/AccessLogsPage.jsx';
import TransferCasePage from './pages/DashboardPage/TransferCasePage.jsx';

function App() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            setLoading(false); // Ensure state is updated before rendering
        });

        return () => unsubscribe();
    }, []);

    if (loading) {
        return <div className="loading-screen">Loading...</div>; // Prevents flickering issues
    }

    return (
        <BrowserRouter>
            <Routes>
                {/* Public Routes */}
                <Route path="/" element={user ? <Navigate to="/dashboard" /> : <LoginPage />} />
                <Route path="/login" element={!user ? <LoginPage /> : <Navigate to="/dashboard" />} />
                <Route path="/signup" element={!user ? <SignupPage /> : <Navigate to="/login" />} />

                {/* Protected Routes - Only accessible if logged in */}
                {user ? (
                    <>
                        <Route path="/dashboard" element={<DashboardPage />} />
                        <Route path="/admin-dashboard" element={<AdminDashboardPage />} />
                        <Route path="/case-details" element={<CaseDetailsPage />} />
                        <Route path="/case-diary-details" element={<CaseDiaryDetailsPage />} />
                        <Route path="/add-case-diary" element={<AddCaseDiaryPage />} />
                        <Route path="/evidence" element={<EvidencePage />} />
                        <Route path="/access-logs" element={<AccessLogsPage />} />
                        <Route path="/transfer-case" element={<TransferCasePage />} />
                        
                    </>
                ) : (
                    // Redirect all unknown routes to login if not authenticated
                    <Route path="*" element={<Navigate to="/login" />} />
                )}

                {/* Default Route - Catch-all */}
                <Route path="*" element={<Navigate to={user ? "/dashboard" : "/login"} />} />
            </Routes>

            <noscript>You need to enable JavaScript to run this app.</noscript>
        </BrowserRouter>
    );
}

export default App;
