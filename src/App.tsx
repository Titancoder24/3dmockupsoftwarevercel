
import { Routes, Route, Navigate } from "react-router-dom";
import DashboardLayout from "@/layouts/DashboardLayout";
import UserLayout from "@/layouts/UserLayout";

// Admin Pages
import Overview from "@/pages/Overview";
import UsersPage from "@/pages/UsersPage";
import PlaceholderPage from "@/pages/PlaceholderPage";
import Devices from "@/pages/Devices";
import Animations from "@/pages/Animations";
import Generator from "@/pages/admin/Generator";

// User Pages
import UserProjects from "@/pages/user/Projects";
import Editor from "@/pages/user/Editor";

function App() {
  return (
    <Routes>
      {/* Product Side (User) */}
      <Route path="/" element={<UserLayout />}>
        <Route index element={<UserProjects />} />
        <Route path="devices" element={<Devices />} />
        <Route path="templates" element={<Animations />} />
        <Route path="settings" element={<PlaceholderPage title="Account Settings" />} />
      </Route>

      {/* Editor (Standalone) */}
      <Route path="/editor" element={<Editor />} />
      <Route path="/editor/:id" element={<Editor />} />

      {/* Admin Side */}
      <Route path="/admin" element={<DashboardLayout />}>
        <Route index element={<Navigate to="/admin/overview" replace />} />
        <Route path="overview" element={<Overview />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="generator" element={<Generator />} />
        <Route path="devices" element={<Devices />} />
        <Route path="templates" element={<Animations />} />
        <Route path="settings" element={<PlaceholderPage title="System Settings" />} />
        <Route path="*" element={<div className="p-4">Admin page not found</div>} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
