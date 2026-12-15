import { Routes, Route } from "react-router-dom";

import StudentHome from "./pages/Student/StudentHome.jsx";
import StudentLogin from "./pages/StudentLogin.jsx";
import Register from "./pages/Register.jsx";

function App() {
  return (
    <Routes>
      <Route path="/" element={<StudentHome />} />
      <Route path="/student/login" element={<StudentLogin />} />
      <Route path="/student/register" element={<Register />} />
    </Routes>
  );
}

export default App;

