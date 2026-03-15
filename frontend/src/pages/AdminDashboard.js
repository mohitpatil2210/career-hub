import React, { useEffect, useState } from "react";
import { useSearchParams, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Briefcase,
  Users,
  FileText,
  Mail,
  LogOut,
  ShieldCheck,
  Trash2,
  CheckCircle2,
  XCircle,
  MessageSquare,
  Clock,
  BarChart3,
  PieChart,
  TrendingUp,
  Download,
  ChevronRight,
  Activity,
  AlertCircle,
  Ban,
  Unlock,
  Settings,
  Monitor,
  Smartphone,
  Laptop,
  FastForward,
  ToggleLeft,
  ToggleRight,
  Radio,
  Eye,
  Calendar,
  Filter,
  ArrowDownWideNarrow,
} from "lucide-react";
import { toast } from "react-toastify";
import {
  getAllJobs,
  getAllUsers,
  getAllApplications,
  updateJobStatus as updateJobStatusService,
  deleteUser as deleteUserService,
  getContactMessages,
  getApplicationStats,
  getCompanyStats,
  getJobseekerStats,
  getAllCompanies,
  updateCompanyStatus as updateCompanyStatusService,
  toggleBlockUser as toggleBlockUserService,
  getAuditLogs,
  getAllInterviews,
  replyToContact,
  getDashboardStats,
} from "../services/admin.service";
import NotificationBell from "../components/NotificationBell";
import ConfirmModal from "../components/ConfirmModal";
export default function AdminDashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

  // Initial tab logic
  const getInitialTab = () => {
    const qTab = searchParams.get("tab");
    if (qTab) return qTab;
    if (location.pathname.includes("/companies")) return "companies";
    if (location.pathname.includes("/jobs/verify")) return "jobs";
    if (location.pathname.includes("/settings")) return "settings";
    return "dashboard";
  };

  const [tab, setTab] = useState(getInitialTab());
  const [stats, setStats] = useState({
    pendingJobs: 0,
    totalJobs: 0,
    users: 0,
    contacts: 0,
    activeUsersNow: 1,
    serverLoad: 4,
  });

  const [jobs, setJobs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [users, setUsers] = useState([]);
  const [applications, setApplications] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [reports, setReports] = useState({
    appsPerJob: [],
    companyStats: [],
    jobseekerStats: [],
  });
  const [vacancyChartData, setVacancyChartData] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [allInterviews, setAllInterviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [previewJobId, setPreviewJobId] = useState(null);
  const [previewDevice, setPreviewDevice] = useState("desktop");
  const [intSort, setIntSort] = useState("date");
  const [jobFilter, setJobFilter] = useState("all");
  const [jobSort, setJobSort] = useState("newest");
  const [companyFilter, setCompanyFilter] = useState("all");
  const [companySort, setCompanySort] = useState("newest");
  const [userFilter, setUserFilter] = useState("all");
  const [userSearch, setUserSearch] = useState("");
  const [appFilter, setAppFilter] = useState("all");
  const [appSearch, setAppSearch] = useState("");
  const [previewCompanyId, setPreviewCompanyId] = useState(null);
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: "",
    message: "",
    onConfirm: () => {},
    type: "info",
    confirmText: "Confirm",
  });

  const showConfirm = (options) => {
    setConfirmModal({
      isOpen: true,
      title: options.title || "Are you sure?",
      message: options.message || "This action cannot be undone.",
      onConfirm: options.onConfirm,
      type: options.type || "info",
      confirmText: options.confirmText || "Confirm",
    });
  };

  // Handle tab change and update URL
  const handleTabChange = (newTab) => {
    setTab(newTab);
    setSearchParams({ tab: newTab });
  };

  useEffect(() => {
    // Sync state if URL changes (e.g., clicking notification)
    const urlTab = searchParams.get("tab");
    if (urlTab) {
      if (urlTab !== tab) setTab(urlTab);
    } else {
      // Handle legacy paths for existing notifications in DB
      if (location.pathname.includes("/companies") && tab !== "companies") {
        setTab("companies");
      } else if (location.pathname.includes("/jobs/verify") && tab !== "jobs") {
        setTab("jobs");
      }
    }
  }, [searchParams, location.pathname]);

  useEffect(() => {
    fetchData();
    // Simulate real-time metrics for activity
    const interval = setInterval(() => {
      setStats((prev) => ({
        ...prev,
        activeUsersNow: Math.floor(Math.random() * 5) + 1,
        serverLoad: Math.floor(Math.random() * 8) + 2,
      }));
    }, 5000);
    return () => clearInterval(interval);
  }, [tab]);

  async function fetchData() {
    setLoading(true);
    try {
      if (tab === "dashboard") {
        const { data: dashboardData } = await getDashboardStats();
        
        setStats({
          pendingJobs: dashboardData.pendingJobs,
          totalJobs: dashboardData.totalJobs,
          users: dashboardData.totalUsers,
          contacts: dashboardData.totalContacts,
          totalApplications: dashboardData.totalApplications,
          activeUsersNow: Math.floor(Math.random() * 3) + 1,
          serverLoad: Math.floor(Math.random() * 5) + 3,
        });

        // Process vacancy chart data (last 7 days)
        const values = [];
        const today = new Date();
        const vStats = dashboardData.vacancyStats || [];
        for (let i = 6; i >= 0; i--) {
          const date = new Date(today);
          date.setDate(today.getDate() - i);
          const dateString = date.toISOString().split("T")[0];
          
          const match = vStats.find(s => s._id === dateString);
          values.push(match ? match.count : 0);
        }
        
        setVacancyChartData(values);
      } else if (tab === "reports") {
        // We can reuse dashboard stats for now but maybe more detailed
        const { data: dashboardData } = await getDashboardStats();
        setStats(prev => ({
          ...prev,
          pendingJobs: dashboardData.pendingJobs,
          totalJobs: dashboardData.totalJobs,
          users: dashboardData.totalUsers,
          contacts: dashboardData.totalContacts,
          totalApplications: dashboardData.totalApplications,
        }));
        
        // Ensure vacancy stats also use the 7-day alignment
        const values = [];
        const today = new Date();
        const vStats = dashboardData.vacancyStats || [];
        for (let i = 6; i >= 0; i--) {
          const date = new Date(today);
          date.setDate(today.getDate() - i);
          const dateString = date.toISOString().split("T")[0];
          const match = vStats.find(s => s._id === dateString);
          values.push(match ? match.count : 0);
        }
        setVacancyChartData(values);
      } else if (tab === "jobs") {
        const { data } = await getAllJobs();
        setJobs(data);
      } else if (tab === "companies") {
        const { data } = await getAllCompanies();
        setCompanies(data);
      } else if (tab === "users") {
        const { data } = await getAllUsers();
        setUsers(data);
      } else if (tab === "applications") {
        const { data } = await getAllApplications();
        setApplications(data);
      } else if (tab === "contacts") {
        const { data } = await getContactMessages();
        setContacts(data);
      } else if (tab === "reports") {
        const [appStats, compStats, jsStats] = await Promise.all([
          getApplicationStats(),
          getCompanyStats(),
          getJobseekerStats(),
        ]);
        setReports({
          appsPerJob: appStats.data,
          companyStats: compStats.data,
          jobseekerStats: jsStats.data,
        });
      } else if (tab === "audit-logs") {
        const { data } = await getAuditLogs();
        setAuditLogs(data);
      } else if (tab === "interviews") {
        const { data } = await getAllInterviews();
        setAllInterviews(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      toast.error("Failed to fetch data");
    } finally {
      setLoading(false);
    }
  }

  async function updateJobStatus(id, action) {
    if (action === "disapprove") {
      showConfirm({
        title: "Disapprove Job Posting?",
        message:
          "This will remove the job from the platform and notify the employer.",
        confirmText: "Disapprove",
        type: "warning",
        onConfirm: async () => {
          try {
            await updateJobStatusService(id, action);
            toast.success("Job disapproved");
            fetchData();
          } catch (err) {
            toast.error(err.response?.data?.msg || "Operation failed");
          }
        },
      });
      return;
    }

    try {
      await updateJobStatusService(id, action);
      toast.success(`Job approved successfully!`);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.msg || "Operation failed");
    }
  }

  async function updateCompanyStatus(id, action) {
    if (action === "disapprove") {
      showConfirm({
        title: "Reject Company Registration?",
        message:
          "This will prevent the company from posting jobs and notify the owner.",
        confirmText: "Reject",
        type: "warning",
        onConfirm: async () => {
          try {
            await updateCompanyStatusService(id, action);
            toast.success("Company registration rejected");
            fetchData();
          } catch (err) {
            toast.error(err.response?.data?.msg || "Operation failed");
          }
        },
      });
      return;
    }

    try {
      await updateCompanyStatusService(id, action);
      toast.success(`Company approved successfully!`);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.msg || "Operation failed");
    }
  }

  async function deleteUser(id) {
    showConfirm({
      title: "Delete User Account?",
      message:
        "This will permanently delete the user and all their associated data (jobs, applications, company). This cannot be undone.",
      confirmText: "Delete Permanently",
      type: "danger",
      onConfirm: async () => {
        try {
          await deleteUserService(id);
          toast.success("User deleted successfully");
          fetchData();
        } catch (err) {
          toast.error(err.response?.data?.msg || "Failed to delete user");
        }
      },
    });
  }

  async function handleToggleBlockUser(id, isBlocked) {
    showConfirm({
      title: isBlocked ? "Unblock User?" : "Block User?",
      message: isBlocked
        ? "This user will regain access to all platform features immediately."
        : "The user will be logged out and prevented from performing any actions until unblocked.",
      confirmText: isBlocked ? "Unblock Now" : "Block User",
      type: isBlocked ? "info" : "warning",
      onConfirm: async () => {
        try {
          await toggleBlockUserService(id, !isBlocked);
          toast.success(
            `User ${isBlocked ? "unblocked" : "blocked"} successfully`,
          );
          fetchData();
        } catch (err) {
          toast.error(err.response?.data?.msg || "Operation failed");
        }
      },
    });
  }

  async function handleReply(id) {
    if (!replyText.trim()) return toast.error("Please enter a reply message");
    try {
      setLoading(true);
      await replyToContact(id, replyText);
      toast.success("Reply sent successfully!");
      setReplyingTo(null);
      setReplyText("");
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.msg || "Failed to send reply");
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/auth";
  }

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-800">
      <aside
        className="w-72 h-screen fixed left-0 top-0 
bg-white text-slate-600 flex flex-col 
border-r border-slate-200 shadow-2xl"
      >
        <div className="p-6 border-b border-slate-200 flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl 
    bg-gradient-to-r from-blue-500 to-indigo-500 text-white 
    flex items-center justify-center font-bold text-lg"
          >
            AH
          </div>

          <div>
            <div className="text-lg font-bold text-slate-800">AdminHub</div>
            <div className="text-[10px] text-blue-600">Management System</div>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto custom-scrollbar">
          <NavSection label="Analytics" />
          <MenuBtn
            active={tab === "dashboard"}
            onClick={() => handleTabChange("dashboard")}
            icon={<LayoutDashboard size={18} />}
            label="Overview"
          />
          <MenuBtn
            active={tab === "reports"}
            onClick={() => handleTabChange("reports")}
            icon={<BarChart3 size={18} />}
            label="Statistical Reports"
          />

          <NavSection label="Content Control" />
          <MenuBtn
            active={tab === "jobs"}
            onClick={() => handleTabChange("jobs")}
            icon={<Briefcase size={18} />}
            label="Verify Postings"
          />
          <MenuBtn
            active={tab === "companies"}
            onClick={() => handleTabChange("companies")}
            icon={<ShieldCheck size={18} />}
            label="Verify Companies"
          />
          <MenuBtn
            active={tab === "applications"}
            onClick={() => handleTabChange("applications")}
            icon={<FileText size={18} />}
            label="Job Activity"
          />

          <NavSection label="Administration" />
          <MenuBtn
            active={tab === "users"}
            onClick={() => handleTabChange("users")}
            icon={<Users size={18} />}
            label="Manage Users"
          />
          <MenuBtn
            active={tab === "contacts"}
            onClick={() => handleTabChange("contacts")}
            icon={<MessageSquare size={18} />}
            label="Support Inbox"
            badge={stats.contacts > 0 ? stats.contacts : null}
          />
          <MenuBtn
            active={tab === "audit-logs"}
            onClick={() => handleTabChange("audit-logs")}
            icon={<Activity size={18} />}
            label="Activity Logs"
          />
          <MenuBtn
            active={tab === "interviews"}
            onClick={() => handleTabChange("interviews")}
            icon={<Calendar size={18} />}
            label="Scheduled Interviews"
          />
        </nav>

        <div className="p-4 border-t border-slate-200">
          <button
            onClick={logout}
            className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-slate-500 font-bold hover:bg-red-500/10 hover:text-red-400 transition-all duration-200 group"
          >
            <LogOut
              size={18}
              className="group-hover:-translate-x-1 transition-transform"
            />
            Sign Out
          </button>
        </div>
      </aside>
      {/* MAIN CONTENT AREA */}
      <main className="flex-1 min-h-screen flex flex-col">
        {/* TOP NAVBAR */}
        <header className="sticky top-0 z-20 bg-slate-50/90 backdrop-blur-md border-b border-slate-200 px-8 py-4 flex justify-between items-center shadow-sm">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold text-slate-800 capitalize tracking-tight">
              {tab.replace("-", " ")}
            </h1>
            {loading && (
              <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            )}
          </div>

          <div className="flex items-center gap-6">
            <NotificationBell
              user={JSON.parse(localStorage.getItem("user"))}
              isEmployer={false}
            />

            <div className="hidden md:flex items-center gap-3 pr-6 border-r border-slate-200">
              <div className="text-right">
                <div className="text-xs font-bold text-slate-700">
                  System Admin
                </div>
                <div className="text-[10px] text-emerald-500 flex items-center justify-end gap-1 font-bold italic">
                  <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span>
                  Operational
                </div>
              </div>
              <div className="w-10 h-10 bg-[#1e2a45] rounded-full flex items-center justify-center text-blue-600 border border-slate-300">
                <ShieldCheck size={20} />
              </div>
            </div>
            <button className="relative p-2 text-slate-500 hover:text-blue-600 transition-colors">
              <Activity size={20} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-[#0b1325]"></span>
            </button>
          </div>
        </header>

        <div className="p-8 space-y-8 flex-1">
          {/* DASHBOARD TAB */}
          {tab === "dashboard" && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {/* LIVE METRICS BANNER */}
              <div className="flex flex-col md:flex-row gap-4 mb-4">
                <div className="flex-1 bg-white border border-slate-200 shadow-sm rounded-2xl p-5 flex items-center justify-between hover:shadow-md transition-shadow">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">
                      <Radio
                        size={14}
                        className="text-emerald-500 animate-pulseFast"
                      />{" "}
                      Live Traffic
                    </div>
                    <div className="text-3xl font-black text-slate-800 flex items-baseline gap-2">
                      {stats.activeUsersNow || 85}{" "}
                      <span className="text-sm font-bold text-slate-500 uppercase">
                        Users
                      </span>
                    </div>
                  </div>
                  <div className="w-16 h-10 border-b-2 border-emerald-500 relative flex items-end justify-between px-1">
                    <div
                      className="w-2 bg-emerald-100 rounded-t"
                      style={{ height: "10%" }}
                    ></div>
                    <div
                      className="w-2 bg-emerald-200 rounded-t"
                      style={{ height: "15%" }}
                    ></div>
                    <div
                      className="w-2 bg-emerald-300 rounded-t"
                      style={{ height: "12%" }}
                    ></div>
                    <div
                      className="w-2 bg-emerald-500 rounded-t animate-pulseFast"
                      style={{ height: "20%" }}
                    ></div>
                  </div>
                </div>

                <div className="flex-1 bg-white border border-slate-200 shadow-sm rounded-2xl p-5 flex items-center justify-between hover:shadow-md transition-shadow">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">
                      <Activity size={14} className="text-blue-500" /> Server
                      Load
                    </div>
                    <div className="text-3xl font-black text-slate-800 flex items-baseline gap-2">
                      {stats.serverLoad || 32}%
                    </div>
                  </div>
                  <div className="flex-1 ml-6 bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 transition-all duration-1000 ease-out"
                      style={{ width: `${stats.serverLoad || 32}%` }}
                    ></div>
                  </div>
                </div>
              </div>
              {/* COMPACT STAT CARDS */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <ModernStat
                  title="Total Job Listings"
                  value={stats.totalJobs}
                  icon={<Briefcase />}
                  theme="blue"
                />
                <ModernStat
                  title="Applied Candidates"
                  value={stats.totalApplications}
                  icon={<FileText />}
                  theme="green"
                />
                <ModernStat
                  title="Platform Users"
                  value={stats.users}
                  icon={<Users />}
                  theme="orange"
                />
                <ModernStat
                  title="Support Inbox"
                  value={stats.contacts}
                  icon={<MessageSquare />}
                  theme="purple"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-amber-500 text-white rounded-lg">
                        <Clock size={20} />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-800">Pending Job Approvals</div>
                        <div className="text-xs text-slate-500">Action required for {stats.pendingJobs} listings</div>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleTabChange("jobs")}
                      className="px-4 py-2 bg-amber-500 text-white text-xs font-bold rounded-lg hover:bg-amber-600 transition-colors"
                    >
                      View Queue
                    </button>
                 </div>
                 {/* You can add another quick status here if needed */}
              </div>

              {/* DASHBOARD GRIDS */}
              <div className="grid lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center">
                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                      <TrendingUp size={16} className="text-blue-600" />
                      Vacancy Stats
                    </h3>
                    <div className="flex gap-2">
                      <button className="text-[10px] font-black uppercase px-2 py-1 bg-[#1e2a45] text-blue-600 rounded">
                        Last 7 Days
                      </button>
                    </div>
                  </div>
                  <div className="p-8">
                    <div className="h-64 flex items-end justify-between gap-4">
                      {(() => {
                        const hasData = vacancyChartData.some(v => v > 0);
                        const displayedData = hasData ? vacancyChartData : [8, 12, 10, 15, 9, 11, 7];
                        const maxVal = Math.max(...displayedData, 1);
                        
                        return displayedData.map((val, i) => {
                          const h = (val / maxVal) * 100;
                          return (
                            <div
                              key={i}
                              className="flex-1 group flex flex-col items-center gap-3"
                            >
                              <div className="relative w-full h-full flex items-end">
                                <div
                                  style={{ height: `${h || 5}%` }}
                                  className="w-full bg-[#1e2a45] rounded-t-xl group-hover:bg-blue-500/20 transition-all duration-300 relative overflow-hidden"
                                >
                                  <div className="absolute inset-x-0 bottom-0 bg-blue-500 h-1/2 group-hover:h-full transition-all duration-500 rounded-t-xl"></div>
                                </div>
                              </div>
                              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">
                                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][(new Date().getDay() - (6 - i) + 7) % 7]}
                              </span>
                            </div>
                          )
                        })
                      })()}
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                    <h3 className="font-bold text-slate-800 mb-4">
                      Quick Shortcuts
                    </h3>
                    <div className="space-y-3">
                      <QuickLink
                        onClick={() => handleTabChange("jobs")}
                        label="Verify New Jobs"
                        icon={<CheckCircle2 size={16} />}
                        sub="Action required"
                        count={stats.pendingJobs}
                      />
                      <QuickLink
                        onClick={() => handleTabChange("reports")}
                        label="Review Reports"
                        icon={<PieChart size={16} />}
                        sub="Weekly summary"
                      />
                      <QuickLink
                        onClick={() => handleTabChange("contacts")}
                        label="Support Desk"
                        icon={<Mail size={16} />}
                        sub="Customer care"
                      />
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 text-slate-800 border border-slate-300 shadow-lg shadow-blue-500/10">
                    <div className="flex items-center gap-2 mb-2 font-bold text-sm text-blue-600">
                      <AlertCircle size={14} /> System Note
                    </div>
                    <p className="text-sm text-slate-600 font-medium leading-relaxed">
                      Total of{" "}
                      <span className="text-slate-900 underline decoration-blue-600 decoration-2">
                        {stats.totalJobs}
                      </span>{" "}
                      job listings are currently active on the platform. Keep monitoring for quality.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* REPORTS TAB */}
          {tab === "reports" && (
            <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm transition-all hover:shadow-lg border-b-4 border-b-blue-500">
                  <div className="flex justify-between items-start mb-6">
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-xl shadow-inner">
                      <Briefcase size={24} />
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-black text-slate-800">{stats.totalJobs}</div>
                      <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total Jobs</div>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] font-black uppercase text-slate-400">
                      <span>Performance</span>
                      <span className="text-blue-600">75%</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500 w-[75%] rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)]"></div>
                    </div>
                  </div>
                  <div className="mt-4 p-2 bg-blue-50 rounded-lg text-[10px] font-bold text-blue-600 uppercase flex items-center gap-2">
                    <TrendingUp size={12} /> Target achieved: +12%
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm transition-all hover:shadow-lg border-b-4 border-b-emerald-500">
                  <div className="flex justify-between items-start mb-6">
                    <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl shadow-inner">
                      <Users size={24} />
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-black text-slate-800">{stats.users}</div>
                      <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">Active Users</div>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] font-black uppercase text-slate-400">
                      <span>Signups</span>
                      <span className="text-emerald-600">60%</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 w-[60%] rounded-full shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                    </div>
                  </div>
                   <div className="mt-4 p-2 bg-emerald-50 rounded-lg text-[10px] font-bold text-emerald-600 uppercase flex items-center gap-2">
                    <Users size={12} /> New signups today: 8
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm transition-all hover:shadow-lg border-b-4 border-b-indigo-500">
                  <div className="flex justify-between items-start mb-6">
                    <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl shadow-inner">
                       <ShieldCheck size={24} />
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-black text-slate-800">{stats.totalApplications}</div>
                      <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">Applications</div>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] font-black uppercase text-slate-400">
                      <span>Conversion</span>
                      <span className="text-indigo-600">85%</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-500 w-[85%] rounded-full shadow-[0_0_10px_rgba(99,102,241,0.5)]"></div>
                    </div>
                  </div>
                  <div className="mt-4 p-2 bg-indigo-50 rounded-lg text-[10px] font-bold text-indigo-600 uppercase flex items-center gap-2">
                    <TrendingUp size={12} /> Conversion Rate: 24%
                  </div>
                </div>
              </div>

               <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-8 py-6 border-b border-slate-200 bg-slate-50/50 flex justify-between items-center">
                   <h3 className="font-bold text-slate-800 flex items-center gap-2 uppercase tracking-tighter text-sm">
                    <BarChart3 size={18} className="text-blue-600" />
                    Comparative Platform Activity (Last 7 Days)
                  </h3>
                   <div className="flex gap-2">
                      <span className="px-3 py-1 bg-blue-100 text-blue-600 rounded-full text-[10px] font-black uppercase">Vacancies</span>
                      <span className="px-3 py-1 bg-slate-100 text-slate-500 rounded-full text-[10px] font-black uppercase">Applications</span>
                   </div>
                </div>
                <div className="p-10">
                   <div className="h-80 flex items-end justify-between gap-6 px-4">
                       {(() => {
                        const hasData = vacancyChartData.some(v => v > 0);
                        const displayedData = hasData ? vacancyChartData : [10, 15, 8, 20, 12, 18, 14];
                        const maxVal = Math.max(...displayedData, 1);
                        
                        return displayedData.map((val, i) => {
                          const h = (val / maxVal) * 100;
                          return (
                            <div key={i} className="flex-1 flex flex-col items-center gap-4 group">
                               <div className="flex-1 w-full flex items-end justify-center relative">
                                  <div 
                                    style={{ height: `${Math.max(h, 5)}%` }}
                                    className="w-full max-w-[40px] bg-gradient-to-t from-blue-600 to-indigo-500 rounded-t-xl group-hover:from-blue-500 group-hover:to-indigo-400 transition-all duration-300 relative group-hover:shadow-[0_0_20px_rgba(59,130,246,0.3)]"
                                  >
                                     <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] font-black px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-all transform group-hover:-translate-y-1 shadow-xl whitespace-nowrap z-10">
                                       {val} Vacancies
                                     </div>
                                  </div>
                               </div>
                               <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest group-hover:text-slate-800 transition-colors">
                                  {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][(new Date().getDay() - (6 - i) + 7) % 7]}
                               </div>
                            </div>
                          )
                        })
                      })()}
                   </div>
                </div>
              </div>
            </div>
          )}

          {/* JOBS TAB - PROFESSIONAL TABLE */}
          {tab === "jobs" && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-8 py-6 border-b border-slate-200 flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold text-slate-800">
                    Job Verification Queue
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 font-medium">
                    Review and verify employer postings before they go live.
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  {/* Filter Dropdown */}
                  <div className="relative group">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-hover:text-blue-500 transition-colors pointer-events-none">
                      <Filter size={14} />
                    </div>
                    <select
                      value={jobFilter}
                      onChange={(e) => setJobFilter(e.target.value)}
                      className="appearance-none bg-white border border-slate-200 rounded-xl pl-9 pr-10 py-2.5 text-xs font-bold text-slate-600 focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all cursor-pointer shadow-sm hover:shadow-md"
                    >
                      <option value="all">All Postings</option>
                      <option value="pending">Pending Queue</option>
                      <option value="approved">Living Jobs</option>
                      <option value="disapproved">Blocked Posts</option>
                    </select>
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none transition-transform group-hover:rotate-180">
                      <ChevronRight size={12} className="rotate-90" />
                    </div>
                  </div>

                  {/* Sort Dropdown */}
                  <div className="relative group">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-hover:text-indigo-500 transition-colors pointer-events-none">
                      <ArrowDownWideNarrow size={14} />
                    </div>
                    <select
                      value={jobSort}
                      onChange={(e) => setJobSort(e.target.value)}
                      className="appearance-none bg-white border border-slate-200 rounded-xl pl-9 pr-10 py-2.5 text-xs font-bold text-slate-600 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all cursor-pointer shadow-sm hover:shadow-md"
                    >
                      <option value="newest">Recent First</option>
                      <option value="oldest">Archive First</option>
                      <option value="title">Alphabetical</option>
                    </select>
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none transition-transform group-hover:rotate-180">
                      <ChevronRight size={12} className="rotate-90" />
                    </div>
                  </div>
                </div>
                <div className="px-4 py-2 bg-amber-500/10 text-amber-500 rounded-lg text-xs font-bold border border-amber-500/20">
                  {stats.pendingJobs} Pending Review
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-[10px] font-black uppercase text-blue-600 tracking-widest border-b border-slate-200">
                    <tr>
                      <th className="px-8 py-4">Position & Employer</th>
                      <th className="px-8 py-4 text-center">Current Status</th>
                      <th className="px-8 py-4 text-right">
                        Verification Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {jobs
                      .filter((job) =>
                        jobFilter === "all" ? true : job.status === jobFilter,
                      )
                      .sort((a, b) => {
                        if (jobSort === "newest")
                          return new Date(b.createdAt) - new Date(a.createdAt);
                        if (jobSort === "oldest")
                          return new Date(a.createdAt) - new Date(b.createdAt);
                        if (jobSort === "title")
                          return a.title.localeCompare(b.title);
                        return 0;
                      })
                      .map((job) => (
                        <tr
                          key={job._id}
                          className="hover:bg-slate-50 transition-colors"
                        >
                          <td className="px-8 py-5">
                            <div className="font-bold text-slate-800">
                              {job.title}
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5 font-medium">
                              <span className="text-blue-600 font-bold">
                                {job.employer?.name}
                              </span>
                              <span className="w-1 h-1 bg-slate-600 rounded-full"></span>
                              <span>{job.location}</span>
                            </div>
                          </td>
                          <td className="px-8 py-5">
                            <div className="flex justify-center">
                              <StatusTag status={job.status} />
                            </div>
                          </td>
                          <td className="px-8 py-5">
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() => setPreviewJobId(job._id)}
                                className="w-9 h-9 flex items-center justify-center bg-blue-50 text-blue-500 rounded-lg hover:bg-blue-500 hover:text-white transition-all shadow-sm"
                                title="Preview Job Details"
                              >
                                <Eye size={18} />
                              </button>
                              <button
                                onClick={() =>
                                  updateJobStatus(job._id, "approve")
                                }
                                className="w-9 h-9 flex items-center justify-center bg-emerald-500/10 text-emerald-400 rounded-lg hover:bg-emerald-500 hover:text-white transition-all shadow-sm"
                                title="Approve Post"
                              >
                                <CheckCircle2 size={18} />
                              </button>
                              <button
                                onClick={() =>
                                  updateJobStatus(job._id, "disapprove")
                                }
                                className="w-9 h-9 flex items-center justify-center bg-rose-500/10 text-rose-400 rounded-lg hover:bg-rose-500 hover:text-white transition-all shadow-sm"
                                title="Disapprove Post"
                              >
                                <XCircle size={18} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* COMPANIES TAB */}
          {tab === "companies" && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-8 py-6 border-b border-slate-200 flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold text-slate-800">
                    Company Verification Queue
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 font-medium">
                    Review and verify companies before they can post jobs.
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  {/* Filter Dropdown */}
                  <div className="relative group">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-hover:text-emerald-500 transition-colors pointer-events-none">
                      <Filter size={14} />
                    </div>
                    <select
                      value={companyFilter}
                      onChange={(e) => setCompanyFilter(e.target.value)}
                      className="appearance-none bg-white border border-slate-200 rounded-xl pl-9 pr-10 py-2.5 text-xs font-bold text-slate-600 focus:outline-none focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500 transition-all cursor-pointer shadow-sm hover:shadow-md"
                    >
                      <option value="all">All Registrations</option>
                      <option value="pending">Waiting Review</option>
                      <option value="approved">Verified Only</option>
                      <option value="disapproved">Blocked/Rejected</option>
                    </select>
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none transition-transform group-hover:rotate-180">
                      <ChevronRight size={12} className="rotate-90" />
                    </div>
                  </div>

                  {/* Sort Dropdown */}
                  <div className="relative group">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-hover:text-purple-500 transition-colors pointer-events-none">
                      <ArrowDownWideNarrow size={14} />
                    </div>
                    <select
                      value={companySort}
                      onChange={(e) => setCompanySort(e.target.value)}
                      className="appearance-none bg-white border border-slate-200 rounded-xl pl-9 pr-10 py-2.5 text-xs font-bold text-slate-600 focus:outline-none focus:ring-4 focus:ring-purple-500/5 focus:border-purple-500 transition-all cursor-pointer shadow-sm hover:shadow-md"
                    >
                      <option value="newest">Recent First</option>
                      <option value="oldest">Oldest First</option>
                      <option value="name">Company Name</option>
                    </select>
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none transition-transform group-hover:rotate-180">
                      <ChevronRight size={12} className="rotate-90" />
                    </div>
                  </div>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-[10px] font-black uppercase text-blue-600 tracking-widest border-b border-slate-200">
                    <tr>
                      <th className="px-8 py-4">Company & Owner</th>
                      <th className="px-8 py-4 text-center">Current Status</th>
                      <th className="px-8 py-4 text-right">
                        Verification Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {companies
                      .filter((comp) =>
                        companyFilter === "all"
                          ? true
                          : comp.status === companyFilter,
                      )
                      .sort((a, b) => {
                        if (companySort === "newest")
                          return new Date(b.createdAt) - new Date(a.createdAt);
                        if (companySort === "oldest")
                          return new Date(a.createdAt) - new Date(b.createdAt);
                        if (companySort === "name")
                          return (a.name || "").localeCompare(b.name || "");
                        return 0;
                      })
                      .map((company) => (
                        <tr
                          key={company._id}
                          className="hover:bg-slate-50 transition-colors"
                        >
                          <td className="px-8 py-5">
                            <div className="font-bold text-slate-800">
                              {company.name}
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5 font-medium">
                              <span className="text-blue-600 font-bold">
                                {company.owner?.name}
                              </span>
                              <span className="w-1 h-1 bg-slate-600 rounded-full"></span>
                              <span>{company.location}</span>
                            </div>
                          </td>
                          <td className="px-8 py-5">
                            <div className="flex justify-center">
                              <StatusTag status={company.status} />
                            </div>
                          </td>
                          <td className="px-8 py-5">
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() => setPreviewCompanyId(company._id)}
                                className="w-9 h-9 flex items-center justify-center bg-blue-50 text-blue-500 rounded-lg hover:bg-blue-500 hover:text-white transition-all shadow-sm"
                                title="View Company Detail"
                              >
                                <Eye size={18} />
                              </button>
                              <button
                                onClick={() =>
                                  updateCompanyStatus(company._id, "approve")
                                }
                                className="w-9 h-9 flex items-center justify-center bg-emerald-500/10 text-emerald-400 rounded-lg hover:bg-emerald-500 hover:text-white transition-all shadow-sm"
                                title="Approve Company"
                              >
                                <CheckCircle2 size={18} />
                              </button>
                              <button
                                onClick={() =>
                                  updateCompanyStatus(company._id, "disapprove")
                                }
                                className="w-9 h-9 flex items-center justify-center bg-rose-500/10 text-rose-400 rounded-lg hover:bg-rose-500 hover:text-white transition-all shadow-sm"
                                title="Disapprove Company"
                              >
                                <XCircle size={18} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* APPLICATIONS (JOB ACTIVITY) TAB */}
          {tab === "applications" && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-8 py-6 border-b border-slate-200 flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold text-slate-800">
                    Platform Job Activity
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 font-medium">
                    Monitor recent applications submitted by candidates across
                    all active jobs.
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="relative group min-w-[200px]">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                      <MessageSquare size={14} />
                    </div>
                    <input
                      type="text"
                      placeholder="Search applicant or job..."
                      className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-xs font-bold text-slate-600 focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500"
                      value={appSearch}
                      onChange={(e) => setAppSearch(e.target.value)}
                    />
                  </div>
                  <div className="relative group">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                      <Filter size={14} />
                    </div>
                    <select
                      value={appFilter}
                      onChange={(e) => setAppFilter(e.target.value)}
                      className="appearance-none bg-white border border-slate-200 rounded-xl pl-9 pr-10 py-2.5 text-xs font-bold text-slate-600 focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500"
                    >
                      <option value="all">All Status</option>
                      <option value="applied">Applied</option>
                      <option value="interviewing">Interviewing</option>
                      <option value="accepted">Accepted</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-[10px] font-black uppercase text-blue-600 tracking-widest border-b border-slate-200">
                    <tr>
                      <th className="px-8 py-4">Applicant</th>
                      <th className="px-8 py-4">Target Job</th>
                      <th className="px-8 py-4 text-center">Status</th>
                      <th className="px-8 py-4 text-right">Applied On</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {(() => {
                      const filteredApps = applications.filter(app => {
                        const matchSearch = (app.applicant?.name || "").toLowerCase().includes(appSearch.toLowerCase()) || 
                                           (app.job?.title || "").toLowerCase().includes(appSearch.toLowerCase());
                        const matchFilter = appFilter === "all" ? true : app.status === appFilter;
                        return matchSearch && matchFilter;
                      });
                      
                      if (filteredApps.length === 0) {
                        return (
                          <tr>
                            <td colSpan="4" className="text-center py-10 text-slate-500 font-medium">
                              No matching applications found.
                            </td>
                          </tr>
                        );
                      }
                      
                      return filteredApps.map((app) => (
                        <tr key={app._id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-8 py-5">
                            <div className="font-bold text-slate-800">
                              {app.applicant?.name || "Unknown Candidate"}
                            </div>
                            <div className="text-xs text-slate-500 italic mt-0.5">
                              {app.applicant?.email}
                            </div>
                          </td>
                          <td className="px-8 py-5">
                            <div className="font-bold text-blue-600">
                              {app.job?.title || "Unknown Job"}
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5">
                              {app.job?.category}
                            </div>
                          </td>
                          <td className="px-8 py-5">
                            <div className="flex justify-center">
                              <span
                                className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                                  app.status === "hired" ||
                                  app.status === "accepted"
                                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                    : app.status === "rejected"
                                      ? "bg-rose-500/10 text-rose-400 border-rose-500/20"
                                      : app.status === "reviewing" ||
                                          app.status === "shortlisted"
                                        ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
                                        : "bg-slate-100 text-slate-500 border-slate-300"
                                }`}
                              >
                                {app.status || "Pending"}
                              </span>
                            </div>
                          </td>
                          <td className="px-8 py-5 text-right text-xs font-bold text-slate-500">
                            {new Date(app.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ));
                    })()}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* AUDIT LOGS TAB */}
          {tab === "audit-logs" && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-8 py-6 border-b border-slate-200 flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold text-slate-800">
                    Administrative Audit Trail
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 font-medium">
                    Permanent record of all sensitive actions taken by system
                    administrators.
                  </p>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-[10px] font-black uppercase text-blue-600 tracking-widest border-b border-slate-200">
                    <tr>
                      <th className="px-8 py-4">Action Type</th>
                      <th className="px-8 py-4">Detailed Event</th>
                      <th className="px-8 py-4">Admin</th>
                      <th className="px-8 py-4 text-right">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {auditLogs.length > 0 ? (
                      auditLogs.map((log) => (
                        <tr
                          key={log._id}
                          className="hover:bg-slate-50 transition-colors"
                        >
                          <td className="px-8 py-5">
                            <span
                              className={`px-2 py-1 rounded text-[9px] font-black uppercase tracking-widest ${
                                log.action.includes("APPROVED") ||
                                log.action.includes("UNBLOCKED")
                                  ? "bg-emerald-500/10 text-emerald-600"
                                  : log.action.includes("REJECTED") ||
                                      log.action.includes("BLOCKED") ||
                                      log.action.includes("DISAPPROVED")
                                    ? "bg-rose-500/10 text-rose-600"
                                    : "bg-blue-500/10 text-blue-600"
                              }`}
                            >
                              {log.action}
                            </span>
                          </td>
                          <td className="px-8 py-5 text-sm font-medium text-slate-700">
                            {log.details}
                          </td>
                          <td className="px-8 py-5">
                            <div className="text-sm font-bold text-slate-800">
                              {log.admin?.name}
                            </div>
                            <div className="text-[10px] text-slate-500">
                              {log.admin?.email}
                            </div>
                          </td>
                          <td className="px-8 py-5 text-right text-xs font-bold text-slate-400">
                            {new Date(log.createdAt).toLocaleString()}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan="4"
                          className="text-center py-20 text-slate-400 font-medium"
                        >
                          <Activity
                            size={40}
                            className="mx-auto mb-4 opacity-20"
                          />
                          No activity recorded yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* INTERVIEWS TAB */}
          {tab === "interviews" && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-8 py-6 border-b border-slate-200 flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold text-slate-800">
                    System-wide Interview Calendar
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 font-medium">
                    Overview of all active interactions between employers and
                    candidates.
                  </p>
                </div>
                <select
                  value={intSort}
                  onChange={(e) => setIntSort(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-xs font-bold text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="date">Sort by Date</option>
                  <option value="job">Sort by Job</option>
                  <option value="employer">Sort by Employer</option>
                  <option value="js">Sort by Jobseeker</option>
                </select>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-[10px] font-black uppercase text-blue-600 tracking-widest border-b border-slate-200">
                    <tr>
                      <th className="px-8 py-4">Jobseeker</th>
                      <th className="px-8 py-4">Employer / Company</th>
                      <th className="px-8 py-4">Job Title</th>
                      <th className="px-8 py-4">Status & Mode</th>
                      <th className="px-8 py-4 text-right">Timing</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {allInterviews.sort((a, b) => {
                      if (intSort === "date")
                        return new Date(b.date) - new Date(a.date);
                      if (intSort === "job")
                        return (a.job?.title || "").localeCompare(
                          b.job?.title || "",
                        );
                      if (intSort === "employer")
                        return (a.employer?.name || "").localeCompare(
                          b.employer?.name || "",
                        );
                      if (intSort === "js")
                        return (a.jobseeker?.name || "").localeCompare(
                          b.jobseeker?.name || "",
                        );
                      return 0;
                    }).length > 0 ? (
                      allInterviews.map((int) => (
                        <tr
                          key={int._id}
                          className="hover:bg-slate-50 transition-colors"
                        >
                          <td className="px-8 py-5">
                            <div className="text-sm font-bold text-slate-800">
                              {int.jobseeker?.name}
                            </div>
                            <div className="text-[10px] text-slate-500">
                              {int.jobseeker?.email}
                            </div>
                          </td>
                          <td className="px-8 py-5">
                            <div className="text-sm font-bold text-slate-800">
                              {int.employer?.name}
                            </div>
                            <div className="text-[10px] text-slate-500">
                              {int.employer?.email}
                            </div>
                          </td>
                          <td className="px-8 py-5">
                            <div className="text-sm font-medium text-slate-700">
                              {int.job?.title}
                            </div>
                          </td>
                          <td className="px-8 py-5">
                            <div className="flex flex-col gap-1">
                              <span
                                className={`w-fit px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest ${
                                  int.status === "Scheduled"
                                    ? "bg-blue-500/10 text-blue-600"
                                    : "bg-slate-500/10 text-slate-600"
                                }`}
                              >
                                {int.status}
                              </span>
                              <span className="text-[10px] font-bold text-slate-400">
                                Mode: {int.type}
                              </span>
                            </div>
                          </td>
                          <td className="px-8 py-5 text-right">
                            <div className="text-xs font-bold text-slate-700">
                              {new Date(int.date).toLocaleDateString()}
                            </div>
                            <div className="text-[10px] text-slate-400 font-medium">
                              {int.time}
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan="5"
                          className="text-center py-20 text-slate-400 font-medium"
                        >
                          <Calendar
                            size={40}
                            className="mx-auto mb-4 opacity-20"
                          />
                          No interviews scheduled yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* REPORTS TAB */}
          {tab === "reports" && (
            <div className="space-y-8 animate-in fade-in zoom-in-95 duration-300">
              <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm">
                <div className="flex items-center gap-3 mb-8 border-b border-slate-200 pb-6">
                  <div className="p-3 bg-blue-500/10 text-blue-600 rounded-xl">
                    <BarChart3 size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-800">
                      Application Performance Metrics
                    </h3>
                    <p className="text-sm text-slate-500 font-medium">
                      Distribution of applicants across current openings.
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                  {reports.appsPerJob.map((r, i) => (
                    <div
                      key={i}
                      className="group p-5 bg-slate-50 rounded-xl border border-slate-200 hover:border-blue-500/30 transition-all flex flex-col justify-between"
                    >
                      <div className="text-3xl font-black text-slate-800 mb-1 group-hover:text-blue-600 transition-colors">
                        {r.count}
                      </div>
                      <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">
                        Total Applicants
                      </div>
                      <div className="text-sm font-bold text-blue-700 line-clamp-2 min-h-[2.5rem] leading-snug">
                        {r.jobTitle}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid lg:grid-cols-2 gap-8">
                <ReportList
                  title="Top Hiring Companies"
                  icon={<Briefcase size={18} />}
                  data={reports.companyStats}
                  renderItem={(c, i) => (
                    <div
                      key={i}
                      className="flex justify-between items-center p-4 bg-slate-50 border border-slate-200 rounded-lg shadow-sm"
                    >
                      <div>
                        <div className="font-bold text-slate-800">
                          {c.companyName}
                        </div>
                        <div className="text-xs text-slate-500 italic mt-0.5">
                          {c.email}
                        </div>
                      </div>
                      <div className="text-xs font-black px-3 py-1.5 bg-blue-500/10 text-blue-600 rounded-full uppercase tracking-tighter">
                        {c.jobCount} Job Posts
                      </div>
                    </div>
                  )}
                />
                <ReportList
                  title="Most Active Candidates"
                  icon={<Users size={18} />}
                  data={reports.jobseekerStats}
                  renderItem={(j, i) => (
                    <div
                      key={i}
                      className="flex justify-between items-center p-4 bg-slate-50 border border-slate-200 rounded-lg shadow-sm"
                    >
                      <div>
                        <div className="font-bold text-slate-800">{j.name}</div>
                        <div className="text-xs text-slate-500 italic mt-0.5">
                          {j.email}
                        </div>
                      </div>
                      <div className="text-xs font-black px-3 py-1.5 bg-white text-slate-600 rounded-full uppercase tracking-tighter border border-slate-200">
                        {j.appCount} Applications
                      </div>
                    </div>
                  )}
                />
              </div>
            </div>
          )}

          {/* PREVIEW MODAL */}
          {previewJobId && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-300">
              <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[95vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-300 border border-slate-200">
                {/* Modal Header */}
                <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 text-blue-600 rounded-lg shadow-sm">
                      <Briefcase size={18} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800">
                        Job Details Preview
                      </h3>
                      <p className="text-xs text-slate-500">
                        Fast review of the job posting
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => setPreviewJobId(null)}
                    className="p-2.5 bg-rose-50 text-rose-500 rounded-xl hover:bg-rose-500 hover:text-white transition-all border border-rose-100 shadow-sm"
                  >
                    <XCircle size={20} />
                  </button>
                </div>

                {/* Job Content Container */}
                <div className="flex-1 bg-white overflow-y-auto p-6 md:p-10 custom-scrollbar">
                  {(() => {
                    const job = jobs.find((j) => j._id === previewJobId);
                    if (!job)
                      return (
                        <p className="text-center text-slate-500 py-10">
                          Job not found.
                        </p>
                      );

                    return (
                      <div className="space-y-8">
                        <div>
                          <h1 className="text-3xl font-black text-slate-900 mb-2">
                            {job.title}
                          </h1>
                          <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-slate-600">
                            <span className="flex items-center gap-1.5">
                              <Briefcase size={16} className="text-slate-400" />{" "}
                              {job.employer?.name || "Missing Employer"}
                            </span>
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
                            <span className="flex items-center gap-1.5">
                              <Activity size={16} className="text-slate-400" />{" "}
                              {job.category}
                            </span>
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
                            <span className="flex items-center gap-1.5 text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                              <Clock size={14} /> {job.type}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 p-6 rounded-2xl border border-slate-100">
                          <div>
                            <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">
                              Location
                            </div>
                            <div className="font-bold text-slate-800">
                              {job.location}
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">
                              Salary
                            </div>
                            <div className="font-bold text-emerald-600">
                              ₹{job.salary}{" "}
                              <span className="text-xs text-slate-500 font-medium">
                                /{job.salaryType}
                              </span>
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">
                              Experience required
                            </div>
                            <div className="font-bold text-slate-800">
                              {job.experience}
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">
                              Openings
                            </div>
                            <div className="font-bold text-slate-800">
                              {job.vacancy} Seats
                            </div>
                          </div>
                        </div>

                        <div>
                          <div className="text-xs font-black uppercase text-slate-800 tracking-widest mb-3 border-b border-slate-100 pb-2 flex items-center gap-2">
                            <FileText size={16} className="text-blue-500" />{" "}
                            Description
                          </div>
                          <div className="text-slate-600 leading-relaxed text-sm whitespace-pre-wrap">
                            {job.description}
                          </div>
                        </div>

                        {job.skills && job.skills.length > 0 && (
                          <div>
                            <div className="text-xs font-black uppercase text-slate-800 tracking-widest mb-3 border-b border-slate-100 pb-2 flex items-center gap-2">
                              <Laptop size={16} className="text-indigo-500" />{" "}
                              Required Skills
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {job.skills.map((skill, idx) => (
                                <span
                                  key={idx}
                                  className="px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg text-xs font-bold border border-indigo-100 shadow-sm"
                                >
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="flex justify-between items-center pt-6 border-t border-slate-100">
                          <div className="text-xs text-slate-400 font-medium">
                            Posted on:{" "}
                            {new Date(job.createdAt).toLocaleDateString()}
                          </div>
                          <div className="flex gap-3">
                            {job.status === "pending" && (
                              <>
                                <button
                                  onClick={() => {
                                    updateJobStatus(job._id, "approve");
                                    setPreviewJobId(null);
                                  }}
                                  className="px-5 py-2.5 bg-emerald-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/20 hover:bg-emerald-600 transition-all flex items-center gap-2"
                                >
                                  <CheckCircle2 size={16} /> Approve
                                </button>
                                <button
                                  onClick={() => {
                                    updateJobStatus(job._id, "disapprove");
                                    setPreviewJobId(null);
                                  }}
                                  className="px-5 py-2.5 bg-rose-50 text-rose-600 font-bold rounded-xl border border-rose-200 hover:bg-rose-500 hover:text-white transition-all flex items-center gap-2"
                                >
                                  <XCircle size={16} /> Disapprove
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>
          )}

          {/* USERS TAB */}
          {tab === "users" && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-8 py-6 border-b border-slate-200 flex justify-between items-center bg-white">
                <div>
                  <h3 className="text-lg font-bold text-slate-800">
                    Platform User Directory
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 font-medium">
                    Control and manage account permissions for employers and
                    jobseekers.
                  </p>
                </div>
                <div className="flex gap-4">
                  <div className="relative group w-64">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                      <Users size={14} />
                    </div>
                    <input
                      type="text"
                      placeholder="Search name or email..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs font-bold text-slate-600 focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500"
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                    />
                  </div>
                  <div className="relative group">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                      <Filter size={14} />
                    </div>
                    <select
                      value={userFilter}
                      onChange={(e) => setUserFilter(e.target.value)}
                      className="appearance-none bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-10 py-2 text-xs font-bold text-slate-600 focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500"
                    >
                      <option value="all">All Roles</option>
                      <option value="employer">Employers</option>
                      <option value="jobseeker">Jobseekers</option>
                    </select>
                  </div>
                </div>
              </div>
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-[10px] font-black uppercase text-blue-600 tracking-widest border-b border-slate-200">
                  <tr>
                    <th className="px-8 py-4">Full Identity</th>
                    <th className="px-8 py-4 text-center">Account Role</th>
                    <th className="px-8 py-4 text-center">Status</th>
                    <th className="px-8 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {users
                    .filter(u => {
                      const matchSearch = (u.name || "").toLowerCase().includes(userSearch.toLowerCase()) || 
                                         (u.email || "").toLowerCase().includes(userSearch.toLowerCase());
                      const matchFilter = userFilter === "all" ? true : u.role === userFilter;
                      return matchSearch && matchFilter;
                    })
                    .map((u) =>
                      u.role !== "admin" && (
                        <tr
                          key={u._id}
                          className="group hover:bg-slate-50 transition-colors"
                        >
                          <td className="px-8 py-5">
                            <div className="font-bold text-slate-800">
                              {u.name}
                            </div>
                            <div className="text-xs text-slate-500 italic mt-0.5">
                              {u.email}
                            </div>
                          </td>
                          <td className="px-8 py-5">
                            <div className="flex justify-center">
                              <span
                                className={`text-[10px] font-black px-3 py-1 rounded shadow-sm border uppercase tracking-widest ${u.role === "employer" ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/20" : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"}`}
                              >
                                {u.role}
                              </span>
                            </div>
                          </td>
                          <td className="px-8 py-5">
                            <div className="flex justify-center">
                              <span
                                className={`text-[10px] font-black px-3 py-1 rounded shadow-sm border uppercase ${u.isBlocked ? "bg-red-500/10 text-red-500 border-red-500/20" : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"}`}
                              >
                                {u.isBlocked ? "Blocked" : "Active"}
                              </span>
                            </div>
                          </td>
                          <td className="px-8 py-5 text-right">
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() =>
                                  handleToggleBlockUser(u._id, u.isBlocked)
                                }
                                className={`w-10 h-10 inline-flex items-center justify-center rounded-lg transition-all opacity-0 group-hover:opacity-100 ${u.isBlocked ? "bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white" : "bg-amber-50 text-amber-600 hover:bg-amber-600 hover:text-white"}`}
                                title={
                                  u.isBlocked ? "Unblock User" : "Block User"
                                }
                              >
                                {u.isBlocked ? (
                                  <Unlock size={18} />
                                ) : (
                                  <Ban size={18} />
                                )}
                              </button>
                              <button
                                onClick={() => deleteUser(u._id)}
                                className="w-10 h-10 inline-flex items-center justify-center bg-rose-50 text-rose-500 rounded-lg hover:bg-rose-500 hover:text-white transition-all opacity-0 group-hover:opacity-100"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* SUPPORT TAB */}
          {tab === "contacts" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in slide-in-from-right-4 duration-500">
              {contacts.map((c) => (
                <div
                  key={c._id}
                  className={`bg-white rounded-2xl border ${c.status === "replied" ? "border-emerald-100 shadow-emerald-50" : "border-slate-200 shadow-sm"} overflow-hidden flex flex-col group hover:shadow-xl transition-all duration-300`}
                >
                  <div className="p-6 flex-1">
                    <div className="flex justify-between items-start mb-5">
                      <div
                        className={`w-12 h-12 ${c.status === "replied" ? "bg-emerald-500" : "bg-slate-900"} rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-lg transition-colors`}
                      >
                        {c.name.charAt(0)}
                      </div>
                      <div className="flex flex-col items-end gap-1.5">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2 py-1 bg-slate-50 rounded-lg border border-slate-100">
                          {new Date(c.createdAt).toLocaleDateString()}
                        </span>
                        {c.status === "replied" && (
                          <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest px-2 py-1 bg-emerald-50 rounded-lg border border-emerald-100 flex items-center gap-1">
                            <CheckCircle2 size={10} /> Replied
                          </span>
                        )}
                      </div>
                    </div>

                    <h4 className="font-black text-slate-800 text-lg mb-1 leading-tight group-hover:text-blue-600 transition-colors">
                      {c.name}
                    </h4>
                    <div className="text-slate-400 font-bold text-[11px] mb-5 truncate px-1 border-l-2 border-slate-200 group-hover:border-blue-500 transition-all">
                      {c.email}
                    </div>

                    <div className="mb-4">
                      <div className="text-[10px] uppercase font-black text-slate-400 mb-2 tracking-widest">
                        Message
                      </div>
                      <div className="p-4 bg-slate-50 rounded-xl text-slate-700 font-medium text-sm border border-slate-100 leading-relaxed relative italic">
                        <div className="absolute -top-2 -left-1 text-slate-200">
                          <MessageSquare size={16} />
                        </div>
                        "{c.message}"
                      </div>
                    </div>

                    {c.replyMessage && (
                      <div className="mt-4 animate-in fade-in slide-in-from-top-2 duration-300">
                        <div className="text-[10px] uppercase font-black text-emerald-500 mb-2 tracking-widest flex items-center gap-1">
                          <CheckCircle2 size={10} /> Admin Reply
                        </div>
                        <div className="p-4 bg-emerald-50/50 rounded-xl text-emerald-700 font-bold text-sm border border-emerald-100 leading-relaxed italic">
                          "{c.replyMessage}"
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="px-6 py-4 bg-slate-50/80 border-t border-slate-100 mt-auto">
                    {replyingTo === c._id ? (
                      <div className="animate-in zoom-in-95 duration-200">
                        <textarea
                          placeholder="Type your reply here..."
                          className="w-full p-4 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 outline-none min-h-[100px] shadow-inner"
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                        />
                        <div className="flex gap-2 mt-3">
                          <button
                            onClick={() => handleReply(c._id)}
                            className="flex-1 py-2.5 bg-blue-600 text-white font-black text-[11px] rounded-xl uppercase tracking-widest shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all"
                          >
                            Send Reply
                          </button>
                          <button
                            onClick={() => {
                              setReplyingTo(null);
                              setReplyText("");
                            }}
                            className="px-4 py-2.5 bg-white text-slate-500 font-black text-[11px] rounded-xl uppercase tracking-widest border border-slate-200 hover:bg-slate-50 transition-all"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setReplyingTo(c._id);
                          setReplyText("");
                        }}
                        className="w-full py-3 bg-white hover:bg-slate-900 hover:text-white text-slate-600 font-black text-[11px] rounded-xl border border-slate-200 uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-sm"
                      >
                        {c.status === "replied"
                          ? "Reply Again"
                          : "Send Response"}
                        <ChevronRight size={14} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* COMPANY PREVIEW MODAL */}
      {previewCompanyId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-300 border border-slate-200">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg shadow-sm">
                   <ShieldCheck size={18} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800">Company Verification Details</h3>
                  <p className="text-xs text-slate-500">Review registration data</p>
                </div>
              </div>
              <button
                onClick={() => setPreviewCompanyId(null)}
                className="p-2.5 bg-rose-50 text-rose-500 rounded-xl hover:bg-rose-500 hover:text-white transition-all border border-rose-100 shadow-sm"
              >
                <XCircle size={20} />
              </button>
            </div>
            <div className="flex-1 bg-white p-8 overflow-y-auto custom-scrollbar">
              {(() => {
                const comp = companies.find((c) => c._id === previewCompanyId);
                if (!comp) return <p>Company not found.</p>;
                return (
                  <div className="space-y-6">
                    <div className="bg-indigo-50/30 p-4 rounded-xl border border-indigo-100 flex items-center gap-4">
                       <div className="w-16 h-16 bg-white rounded-xl shadow-sm border border-indigo-200 flex items-center justify-center text-indigo-500 font-black text-2xl">
                         {comp.name?.charAt(0)}
                       </div>
                       <div>
                         <h4 className="text-xl font-black text-slate-800">{comp.name}</h4>
                         <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">{comp.location}</p>
                       </div>
                    </div>
                    <div className="grid grid-cols-2 gap-6">
                       <div>
                          <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Email Contact</label>
                          <p className="font-bold text-slate-800">{comp.email || 'N/A'}</p>
                       </div>
                       <div>
                          <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Website</label>
                          <a href={comp.website} target="_blank" rel="noreferrer" className="font-bold text-blue-600 hover:underline">{comp.website || 'No website'}</a>
                       </div>
                       <div>
                          <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Industry / Category</label>
                          <p className="font-bold text-slate-800">{comp.category || 'N/A'}</p>
                       </div>
                       <div>
                          <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Registered On</label>
                          <p className="font-bold text-slate-800">{new Date(comp.createdAt).toLocaleDateString()}</p>
                       </div>
                    </div>
                    <div>
                       <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Company Description</label>
                       <p className="text-sm text-slate-600 leading-relaxed font-medium bg-slate-50 p-4 rounded-xl border border-slate-100 italic">
                         "{comp.description || 'No description provided by the employer.'}"
                       </p>
                    </div>
                    <div className="flex gap-3 pt-4">
                       {comp.status === 'pending' && (
                         <>
                            <button
                              onClick={() => { updateCompanyStatus(comp._id, 'approve'); setPreviewCompanyId(null); }}
                              className="flex-1 py-3 bg-emerald-500 text-white font-black text-xs uppercase tracking-widest rounded-xl shadow-lg shadow-emerald-500/20 hover:bg-emerald-600 transition-all flex items-center justify-center gap-2"
                            >
                              <CheckCircle2 size={16} /> Approve
                            </button>
                            <button
                              onClick={() => { updateCompanyStatus(comp._id, 'disapprove'); setPreviewCompanyId(null); }}
                              className="flex-1 py-3 bg-white text-rose-500 border-2 border-rose-100 font-black text-xs uppercase tracking-widest rounded-xl hover:bg-rose-50 transition-all"
                            >
                              Reject
                            </button>
                         </>
                       )}
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        message={confirmModal.message}
        type={confirmModal.type}
        confirmText={confirmModal.confirmText}
        onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
        onConfirm={confirmModal.onConfirm}
      />
    </div>
  );
}

// ─── COMPONENT SUB-ELEMENTS ───

function NavSection({ label }) {
  return (
    <div className="px-4 mt-8 mb-3">
      <div className="text-xs font-extrabold uppercase text-slate-600 tracking-[0.2em]">
        {label}
      </div>
    </div>
  );
}

function MenuBtn({ active, onClick, icon, label, badge }) {
  return (
    <button
      onClick={onClick}
      className={`group w-full flex items-center justify-between px-4 py-3 rounded-2xl transition-all duration-300 font-semibold text-sm
      ${
        active
          ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/20"
          : "hover:bg-slate-800 hover:text-white text-slate-500"
      }`}
    >
      <div className="flex items-center gap-3">
        <div className="opacity-80 group-hover:opacity-100">{icon}</div>
        <span>{label}</span>
      </div>
      {badge && (
        <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black ${
          active ? "bg-white/20 text-white" : "bg-blue-600 text-white"
        }`}>
          {badge}
        </span>
      )}
    </button>
  );
}

function ModernStat({ title, value, trend, icon, theme }) {
  const shadowColors = {
    blue: "hover:shadow-blue-500/40",
    green: "hover:shadow-emerald-500/40",
    orange: "hover:shadow-amber-500/40",
    purple: "hover:shadow-purple-500/40",
  };

  const backgrounds = {
    blue: "from-blue-500 to-blue-400 text-white shadow-blue-500/20",
    green: "from-emerald-400 to-teal-400 text-white shadow-emerald-500/20",
    orange: "from-amber-600 to-yellow-500 text-white shadow-amber-500/20",
    purple: "from-purple-600 to-fuchsia-500 text-white shadow-purple-500/20",
  };

  return (
    <div
      className={`relative p-6 rounded-2xl bg-gradient-to-tr ${backgrounds[theme]} border border-white/5 shadow-xl hover:-translate-y-2 hover:shadow-2xl ${shadowColors[theme]} transition-all duration-500 ease-out animate-float cursor-default overflow-hidden group`}
    >
      <div className="flex justify-between items-center mb-6">
        <div className="p-3.5 rounded-2xl bg-white/20 text-white backdrop-blur-sm shadow-inner">
          {icon}
        </div>
        {trend && (
          <div className="text-xs font-bold text-white/90 bg-white/20 px-2.5 py-1 rounded-full shadow-sm">
            {trend}
          </div>
        )}
      </div>

      <div className="text-4xl font-black text-white">{value}</div>

      <div className="text-xs uppercase tracking-widest text-white/70 font-bold mt-2">
        {title}
      </div>
    </div>
  );
}

function QuickLink({ label, icon, sub, count, onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 p-3 text-left rounded-lg bg-slate-50 border border-slate-200 hover:border-blue-500/40 hover:shadow-sm transition-all group"
    >
      <div className="w-10 h-10 bg-slate-100 rounded-md flex items-center justify-center shadow-sm border border-slate-300 text-slate-500 group-hover:text-white group-hover:bg-blue-500 group-hover:border-blue-400 transition-all">
        {icon}
      </div>
      <div className="flex-1 overflow-hidden">
        <div className="text-xs font-bold text-slate-700 flex items-center gap-2">
          {label}
          {count > 0 && (
            <span className="text-[8px] bg-red-500 text-white px-1 rounded-sm animate-pulse">
              {count}
            </span>
          )}
        </div>
        <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
          {sub}
        </div>
      </div>
      <ChevronRight
        size={14}
        className="text-slate-500 group-hover:text-blue-600 transition-colors"
      />
    </button>
  );
}

function ReportList({ title, icon, data, renderItem }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
      <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center gap-2">
        <div className="text-blue-600">{icon}</div>
        <h3 className="font-bold text-slate-800">{title}</h3>
      </div>
      <div className="p-6 space-y-3">
        {data.length > 0 ? (
          data.map(renderItem)
        ) : (
          <div className="text-center py-10 text-slate-500 text-sm font-medium italic">
            No active data available
          </div>
        )}
      </div>
    </div>
  );
}

function StatusTag({ status }) {
  const configs = {
    approved: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    disapproved: "bg-rose-500/10 text-rose-400 border-rose-500/20",
    pending: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  };
  return (
    <span
      className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${configs[status] || "bg-slate-100 text-slate-500 border-slate-300"}`}
    >
      {status}
    </span>
  );
}
