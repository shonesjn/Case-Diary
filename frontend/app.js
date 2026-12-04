import { useState } from "react";
import { BrowserRouter as Router, Route, Routes, Navigate } from "react-router-dom";
import Login from "./components/Login";
import FIRCreation from "./components/FIRCreation";

function App() {
  const [user, setUser] = useState(null);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login onLogin={setUser} />} />
        <Route path="/fir-creation" element={user ? <FIRCreation user={user} /> : <Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
