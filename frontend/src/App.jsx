import { Routes, Route, Navigate } from "react-router-dom";

import StudentHome from "./pages/Student/StudentHome.jsx";
import StudentLogin from "./pages/StudentLogin.jsx";
import StudentSignup from "./pages/StudentSignup.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";
import ResetPassword from "./pages/ResetPassword.jsx";
import AdminLogin from "./pages/AdminLogin.jsx";
import AdminSignup from "./pages/AdminSignup.jsx";

function App() {
  return (
    <Routes>
      <Route path="/" element={<StudentHome />} />

      <Route path="/student/login" element={<StudentLogin />} />

      <Route path="/student/signup" element={<StudentSignup />} />

      <Route
        path="/student/register"
        element={<Navigate to="/student/signup" replace />}
      />

      <Route
        path="/student/forgot-password"
        element={<ForgotPassword />}
      />

      <Route
        path="/student/reset-password"
        element={<ResetPassword />}
      />

      <Route path="/admin/login" element={<AdminLogin />} />

      <Route path="/admin/signup" element={<AdminSignup />} />
    </Routes>
  );
}

export default App;