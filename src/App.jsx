import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import AIChat from "./pages/AIChat";
import BusinessForm from "./pages/BusinessForm";
import BusinessManager from "./pages/BusinessManager";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login/>}/>
      <Route path="/" element={<ProtectedRoute><Dashboard/></ProtectedRoute>}/>
      <Route path="/ai" element={<ProtectedRoute><AIChat/></ProtectedRoute>}/>
      <Route path="/business/new" element={<ProtectedRoute><BusinessForm/></ProtectedRoute>}/>
      <Route path="/manager" element={<ProtectedRoute><BusinessManager/></ProtectedRoute>}/>
      <Route path="*" element={<Navigate to="/" replace/>}/>
    </Routes>
  );
}