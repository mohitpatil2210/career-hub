import React, { useEffect, useState, useRef } from "react";
import { Link, useNavigate, NavLink, useLocation } from "react-router-dom";
import { ChevronDown, Briefcase } from "lucide-react";
import { getMyCompany } from "../services/company.service";

import NotificationBell from "./NotificationBell";

export default function Nav() {
  const navigate = useNavigate();
  const location = useLocation();

  const [token, setToken] = useState(localStorage.getItem("token"));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user")));
  const [role, setRole] = useState(null);
  const [hasCompany, setHasCompany] = useState(false);

  const [profileOpen, setProfileOpen] = useState(false);
  const [companyOpen, setCompanyOpen] = useState(false);

  const profileRef = useRef();
  const companyRef = useRef();

  /* ================= AUTH STATE ================= */
  useEffect(() => {
    updateAuthState();

    const handler = () => updateAuthState();
    window.addEventListener("auth-changed", handler);

    return () => window.removeEventListener("auth-changed", handler);
  }, []);

  async function updateAuthState() {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    const storedToken = localStorage.getItem("token");

    setUser(storedUser);
    setRole(storedUser?.role || "guest");
    setToken(storedToken);

    if (storedToken && storedUser?.role === "employer") {
      try {
        const { data } = await getMyCompany();
        setHasCompany(!!data && !!data.name);
      } catch (err) {
        setHasCompany(false);
      }
    }
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.dispatchEvent(new Event("auth-changed"));
    navigate("/");
  }

  /* ================= OUTSIDE CLICK ================= */
  useEffect(() => {
    function handleClickOutside(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
      if (companyRef.current && !companyRef.current.contains(e.target)) {
        setCompanyOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  /* ================= CLOSE DROPDOWNS ON ROUTE CHANGE ================= */
  useEffect(() => {
    setProfileOpen(false);
    setCompanyOpen(false);
  }, [location.pathname]);

  /* ================= THEME CONFIG ================= */
  const isEmployer = role === "employer";

  // Employer = violet, Jobseeker/Guest = teal
  const theme = {
    headerBg: isEmployer
      ? "bg-[#1e1040]/95 backdrop-blur border-b border-purple-900/40 shadow-lg shadow-purple-900/20"
      : "bg-white/90 backdrop-blur border-b shadow-sm",
    logoBg: isEmployer ? "bg-employer" : "bg-brand",
    logoText: isEmployer
      ? "from-purple-300 to-violet-400"
      : "from-brand to-brand-dark",
    navText: isEmployer ? "text-purple-200" : "text-gray-700",
    activeLink: isEmployer ? "employer-nav" : "",
    profileHover: isEmployer ? "hover:bg-purple-900/40" : "hover:bg-gray-100",
    avatarBg: isEmployer
      ? "bg-employer border-employer/30"
      : "bg-brand border-brand/20",
    avatarRing: isEmployer ? "text-purple-200" : "text-gray-700",
    roleLabel: isEmployer ? "text-purple-300" : "text-gray-500",
    dropdownHeader: isEmployer
      ? "bg-purple-950/60 border-purple-800/30"
      : "bg-gray-50/50",
    loginBtn: isEmployer
      ? "bg-employer text-white hover:bg-employer-dark shadow-lg shadow-employer/30"
      : "bg-brand text-white hover:bg-brand/90 shadow-lg shadow-brand/20",
    companyBtn: (open) =>
      open
        ? isEmployer
          ? "text-purple-300"
          : "text-brand"
        : isEmployer
          ? "text-purple-200 hover:text-purple-300"
          : "nav-link",
    chevron: isEmployer ? "text-purple-300" : "",
  };

  const activeClass = "nav-link active";
  const inactiveClass = "nav-link";

  return (
    <header className={`sticky top-0 z-50 ${theme.headerBg} transition-all`}>
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
        {/* LOGO */}
        <Link to="/" className="flex items-center gap-3">
          <div
            className={`w-10 h-10 ${theme.logoBg} text-white rounded-xl flex items-center justify-center font-bold text-lg shadow-lg`}
          >
            {isEmployer ? <Briefcase size={20} /> : "CH"}
          </div>
          <span
            className={`text-xl font-bold bg-gradient-to-r ${theme.logoText} bg-clip-text text-transparent`}
          >
            CareerHub
          </span>

          {/* Role badge */}
          {isEmployer && (
            <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-employer/20 text-purple-300 border border-employer/30 ml-1">
              Employer
            </span>
          )}
        </Link>

        {/* ================= CENTER MENU ================= */}
        <nav
          className={`hidden md:flex items-center gap-8 font-medium ${theme.navText} ${theme.activeLink}`}
        >
          {/* COMMON FOR ALL ROLES */}
          <NavLink
            className={({ isActive }) =>
              isActive ? activeClass : inactiveClass
            }
            to="/"
            end
          >
            Home
          </NavLink>
          <NavLink
            className={({ isActive }) =>
              isActive ? activeClass : inactiveClass
            }
            to="/about"
          >
            About
          </NavLink>
          <NavLink
            className={({ isActive }) =>
              isActive ? activeClass : inactiveClass
            }
            to="/contact"
          >
            Contact
          </NavLink>

          {/* ================= JOB SEEKER ================= */}
          {role === "jobseeker" && (
            <>
              <NavLink
                className={({ isActive }) =>
                  isActive ? activeClass : inactiveClass
                }
                to="/jobs"
              >
                Jobs
              </NavLink>
              <NavLink
                className={({ isActive }) =>
                  isActive ? activeClass : inactiveClass
                }
                to="/user-job"
              >
                Applied Jobs
              </NavLink>
            </>
          )}

          {/* ================= EMPLOYER ================= */}
          {role === "employer" && (
            <>
              <NavLink
                className={({ isActive }) =>
                  isActive ? activeClass : inactiveClass
                }
                to="/post-job"
              >
                Post Job
              </NavLink>
              <NavLink
                className={({ isActive }) =>
                  isActive ? activeClass : inactiveClass
                }
                to="/employer"
              >
                Dashboard
              </NavLink>
              <NavLink
                className={({ isActive }) =>
                  isActive ? activeClass : inactiveClass
                }
                to="/applicant"
              >
                Applicants
              </NavLink>

              {/* COMPANY DROPDOWN */}
              <div ref={companyRef} className="relative">
                <button
                  onClick={() => setCompanyOpen(!companyOpen)}
                  className={`flex items-center gap-1 font-bold transition-colors ${companyOpen
                    ? "text-purple-300"
                    : "text-purple-200 hover:text-purple-300"
                    }`}
                >
                  Company <ChevronDown size={16} />
                </button>

                {companyOpen && (
                  <div className="absolute top-12 left-0 w-52 bg-[#1e1040] border border-purple-800/40 rounded-xl shadow-2xl shadow-purple-900/30 py-2 z-50">
                    {hasCompany && (
                      <DropdownItem
                        to="/company-profile"
                        onClick={() => setCompanyOpen(false)}
                        employer
                      >
                        Company Profile
                      </DropdownItem>
                    )}
                    <DropdownItem
                      to="/company-edit"
                      onClick={() => setCompanyOpen(false)}
                      employer
                    >
                      {hasCompany ? "Edit Company" : "Create Company"}
                    </DropdownItem>
                    <DropdownItem
                      to="/company-feedback"
                      onClick={() => setCompanyOpen(false)}
                      employer
                    >
                      Company Feedback
                    </DropdownItem>
                    <DropdownItem
                      to="/interviews"
                      onClick={() => setCompanyOpen(false)}
                      employer
                    >
                      Scheduled Interviews
                    </DropdownItem>
                  </div>
                )}
              </div>
            </>
          )}

          {/* ================= ADMIN ================= */}
          {role === "admin" && (
            <NavLink
              className={({ isActive }) =>
                isActive ? activeClass : inactiveClass
              }
              to="/admin"
            >
              Admin
            </NavLink>
          )}
        </nav>

        {/* ================= RIGHT PROFILE ================= */}
        <div className="flex items-center gap-4">
          {token && <NotificationBell user={user} isEmployer={isEmployer} />}

          {token ? (
            <div ref={profileRef} className="relative">
              {/* PROFILE BUTTON */}
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className={`flex items-center gap-3 ${theme.profileHover} px-3 py-2 rounded-xl transition-all`}
              >
                <div
                  className={`w-9 h-9 ${theme.avatarBg} text-white rounded-full flex items-center justify-center font-semibold border-2`}
                >
                  {user?.name?.charAt(0)?.toUpperCase()}
                </div>

                <div className="hidden md:block text-left">
                  <p
                    className={`text-sm font-semibold ${isEmployer ? "text-purple-100" : "text-gray-800"}`}
                  >
                    {user?.name}
                  </p>
                  <p
                    className={`text-xs capitalize font-medium ${theme.roleLabel}`}
                  >
                    {isEmployer ? "⚡ Employer" : role}
                  </p>
                </div>

                <ChevronDown
                  size={16}
                  className={`transition-transform ${profileOpen ? "rotate-180" : ""} ${isEmployer ? "text-purple-300" : "text-gray-500"}`}
                />
              </button>

              {/* PROFILE DROPDOWN */}
              {profileOpen && (
                <div
                  className={`absolute right-0 top-14 w-72 rounded-2xl shadow-2xl border overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200 ${isEmployer
                    ? "bg-[#1e1040] border-purple-800/40 shadow-purple-900/40"
                    : "bg-white border-gray-100"
                    }`}
                >
                  <div
                    className={`p-5 border-b ${isEmployer
                      ? "border-purple-800/30 bg-purple-950/50"
                      : "bg-gray-50/50"
                      }`}
                  >
                    <p
                      className={`font-semibold ${isEmployer ? "text-purple-100" : "text-gray-900"}`}
                    >
                      {user?.name}
                    </p>
                    <p
                      className={`text-sm truncate ${isEmployer ? "text-purple-400" : "text-gray-500"}`}
                    >
                      {user?.email}
                    </p>
                    {isEmployer && (
                      <span className="inline-flex mt-2 items-center px-2 py-0.5 rounded-full text-xs font-bold bg-employer/20 text-purple-300 border border-employer/30">
                        ⚡ Employer Account
                      </span>
                    )}
                  </div>

                  {/* JOB SEEKER → PROFILE */}
                  {role === "jobseeker" && (
                    <div className="py-2">
                      <DropdownItem
                        to="/profile"
                        onClick={() => setProfileOpen(false)}
                      >
                        Profile
                      </DropdownItem>
                      <DropdownItem
                        to="/saved-posts"
                        onClick={() => setProfileOpen(false)}
                      >
                        Saved Posts
                      </DropdownItem>
                      <DropdownItem
                        to="/resume-builder"
                        onClick={() => setProfileOpen(false)}
                      >
                        Resume Builder
                      </DropdownItem>
                    </div>
                  )}

                  {/* EMPLOYER → QUICK LINKS */}
                  {role === "employer" && (
                    <div className="py-2">
                      <DropdownItem
                        to="/employer"
                        onClick={() => setProfileOpen(false)}
                        employer
                      >
                        Dashboard
                      </DropdownItem>
                      <DropdownItem
                        to="/post-job"
                        onClick={() => setProfileOpen(false)}
                        employer
                      >
                        Post New Job
                      </DropdownItem>
                      <DropdownItem
                        to="/applicant"
                        onClick={() => setProfileOpen(false)}
                        employer
                      >
                        View Applicants
                      </DropdownItem>
                      <DropdownItem
                        to="/profile"
                        onClick={() => setProfileOpen(false)}
                        employer
                      >
                        Employer Profile
                      </DropdownItem>
                      {hasCompany && (
                        <DropdownItem
                          to="/company-feedback"
                          onClick={() => setProfileOpen(false)}
                          employer
                        >
                          Company Feedback
                        </DropdownItem>
                      )}
                      <DropdownItem
                        to="/interviews"
                        onClick={() => setProfileOpen(false)}
                        employer
                      >
                        Scheduled Interviews
                      </DropdownItem>
                    </div>
                  )}

                  <div
                    className={`border-t ${isEmployer ? "border-purple-800/30" : ""}`}
                  >
                    <button
                      onClick={logout}
                      className={`w-full text-left px-5 py-3 font-semibold transition-colors flex items-center gap-2 ${isEmployer
                        ? "text-red-400 hover:bg-red-950/30"
                        : "text-red-600 hover:bg-red-50"
                        }`}
                    >
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              className={`px-4 py-2 rounded-lg font-medium transition ${theme.loginBtn}`}
              to="/auth"
            >
              Login
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

/* ================= DROPDOWN ITEM ================= */

function DropdownItem({ to, children, onClick, employer }) {
  return (
    <Link
      to={to}
      className={`block px-4 py-2 transition font-medium ${employer
        ? "text-purple-300 hover:bg-purple-900/40 hover:text-purple-100"
        : "text-gray-700 hover:bg-gray-50 hover:text-brand"
        }`}
      onClick={onClick}
    >
      {children}
    </Link>
  );
}
