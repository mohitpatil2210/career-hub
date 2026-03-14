import React, { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useNavigate,
} from "react-router-dom";
import Footer from "./components/Footer";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Home from "./pages/Home";
import Jobs from "./pages/Jobs";
import JobDetails from "./pages/JobDetails";
import PostJob from "./pages/PostJob";
import Auth from "./pages/Auth";
import Profile from "./pages/Profile";
import EmployerDashboard from "./pages/EmployerDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import About from "./pages/About";
import Contact from "./pages/Contact";
import AppliedJobs from "./pages/AppliedJobs";
import UserAppliedJobs from "./pages/UserAppliedJobs";
import CompanyProfile from "./pages/CompanyProfile";
import EditCompany from "./pages/EditCompany";
import ResumeBuilder from "./pages/ResumeBuilder";
import SavedJobs from "./pages/SavedJobs";
import CompanyFeedback from "./pages/CompanyFeedback";
import ResetPassword from "./pages/ResetPassword";
import SmartJob from "./pages/SmartJob";
import Interviews from "./pages/Interviews";
import ForgotPassword from "./pages/ForgotPassword";
import Navbar from "./components/Navbar";

export default function App() {
  const [user, setUser] = useState(() => {
    const u = localStorage.getItem("user");
    return u ? JSON.parse(u) : null;
  });

  useEffect(() => {
    const handleAuthChange = () => {
      const u = localStorage.getItem("user");
      setUser(u ? JSON.parse(u) : null);
    };

    window.addEventListener("auth-changed", handleAuthChange);
    return () => window.removeEventListener("auth-changed", handleAuthChange);
  }, []);

  const isAdmin = user?.role === "admin";
  const isEmployer = user?.role === "employer";

  const roleClass = isEmployer ? "role-employer" : "role-jobseeker";

  return (
    <div className={roleClass}>
      <BrowserRouter>
        {!isAdmin && <Navbar />}

        <main
          className={` ${isAdmin ? "flex-1 bg-gray-100 overflow-y-auto ml-72" : "w-full"
            }`}
        >
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/jobs" element={<Jobs />} />
            <Route path="/jobs/:id" element={<JobDetails />} />
            <Route path="/post-job" element={<PostJob />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/employer" element={<EmployerDashboard />} />
            <Route path="/admin/*" element={<AdminDashboard />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/applicant" element={<AppliedJobs />} />
            <Route path="/user-job" element={<UserAppliedJobs />} />
            <Route path="/company-profile" element={<CompanyProfile />} />
            <Route path="/company-profile/:id" element={<CompanyProfile />} />
            <Route path="/company-edit" element={<EditCompany />} />
            <Route path="/saved-posts" element={<SavedJobs />} />
            <Route path="/company-feedback" element={<CompanyFeedback />} />
            <Route path="/resume-builder" element={<ResumeBuilder />} />
            <Route path="/smart-job" element={<SmartJob />} />
            <Route path="/interviews" element={<Interviews />} />
          </Routes>
        </main>
        <ToastContainer position="top-right" autoClose={3000} theme="colored" />
        {!isAdmin && <Footer />}
      </BrowserRouter>
    </div>
  );
}
