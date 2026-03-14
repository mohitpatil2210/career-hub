import { useEffect, useState } from "react";
import {
  User,
  Mail,
  Phone,
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  Star,
  Briefcase,
  ChevronRight,
  Calendar,
  Globe,
} from "lucide-react";
import { toast } from "react-toastify";
import {
  getEmployerApplications,
  updateApplicationStatus,
} from "../services/application.service";
import {
  scheduleInterview,
  getMyInterviews,
  updateInterview,
} from "../services/interview.service";

export default function AppliedJobs() {
  const [applications, setApplications] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState(null); // For interview modal
  const [isInterviewModalOpen, setIsInterviewModalOpen] = useState(false);
  const [interviewForm, setInterviewForm] = useState({
    title: "Initial Interview",
    date: "",
    time: "",
    type: "online",
    meetingLink: "",
    location: "",
    notes: "",
    contactPerson: "",
    contactInfo: "",
  });
  const [interviews, setInterviews] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("newest"); // newest, oldest, name, job
  const [reschedulingInterviewId, setReschedulingInterviewId] = useState(null);

  useEffect(() => {
    loadApps();
  }, []);

  async function loadApps() {
    setLoading(true);
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      if (!user) return;

      const { data } = await getEmployerApplications(user.id);
      let list = Array.isArray(data) ? data : [];
      setApplications(list);

      // Fetch interviews
      const intRes = await getMyInterviews();
      setInterviews(Array.isArray(intRes.data) ? intRes.data : []);
    } catch (err) {
      toast.error("Failed to load applications");
    } finally {
      setLoading(false);
    }
  }

  function getAppInterview(appId) {
    return interviews.find(
      (i) => i.application === appId || i.application?._id === appId,
    );
  }

  async function updateStatus(appId, status) {
    try {
      const { data } = await updateApplicationStatus(appId, status);
      toast.success(`Application updated to ${status}`);
      loadApps();
    } catch (err) {
      toast.error(err.response?.data?.msg || "Update failed");
    }
  }

  async function handleScheduleInterview(e) {
    e.preventDefault();
    try {
      if (
        !interviewForm.date ||
        !interviewForm.time ||
        !interviewForm.contactPerson ||
        !interviewForm.contactInfo
      ) {
        return toast.error("Please fill required fields");
      }

      if (reschedulingInterviewId) {
        await updateInterview(reschedulingInterviewId, interviewForm);
        toast.success("Interview rescheduled and candidate notified! 🔄");
      } else {
        await scheduleInterview({
          applicationId: selectedApp._id,
          ...interviewForm,
        });
        toast.success("Interview scheduled and email sent! 📧");
      }

      setIsInterviewModalOpen(false);
      setReschedulingInterviewId(null);
      loadApps();
    } catch (err) {
      toast.error(
        err.response?.data?.msg ||
          `Failed to ${reschedulingInterviewId ? "reschedule" : "schedule"} interview`,
      );
    }
  }

  function openInterviewModal(app, existingInterview = null) {
    setSelectedApp(app);
    if (existingInterview) {
      setReschedulingInterviewId(existingInterview._id);
      setInterviewForm({
        title: existingInterview.title || "Interview",
        date: existingInterview.date
          ? new Date(existingInterview.date).toISOString().split("T")[0]
          : "",
        time: existingInterview.time || "",
        type: existingInterview.type || "online",
        meetingLink: existingInterview.meetingLink || "",
        location: existingInterview.location || "",
        notes: existingInterview.notes || "",
        contactPerson:
          existingInterview.contactPerson ||
          JSON.parse(localStorage.getItem("user"))?.name ||
          "",
        contactInfo:
          existingInterview.contactInfo ||
          JSON.parse(localStorage.getItem("user"))?.email ||
          "",
      });
    } else {
      setReschedulingInterviewId(null);
      setInterviewForm({
        title: "Initial Interview",
        date: "",
        time: "",
        type: "online",
        meetingLink: "",
        location: "",
        notes: "",
        contactPerson: JSON.parse(localStorage.getItem("user"))?.name || "",
        contactInfo: JSON.parse(localStorage.getItem("user"))?.email || "",
      });
    }
    setIsInterviewModalOpen(true);
  }

  const filtered = applications
    .filter((app) => {
      // Status Filter
      const matchesStatus =
        filter === "all"
          ? true
          : filter === "interview scheduled"
            ? app.status === "shortlisted" && getAppInterview(app._id)
            : app.status === filter;

      // Search Filter
      const matchesSearch =
        app.applicant?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.job?.title?.toLowerCase().includes(searchTerm.toLowerCase());

      return matchesStatus && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === "newest")
        return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === "oldest")
        return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortBy === "name")
        return (a.applicant?.name || "").localeCompare(b.applicant?.name || "");
      if (sortBy === "job")
        return (a.job?.title || "").localeCompare(b.job?.title || "");
      return 0;
    });

  return (
    <div className="min-h-screen pb-20 bg-gray-50 pt-24">
      <div className="container mx-auto px-6 max-w-7xl">
        {/* ================= HEADER ================= */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-1 h-8 bg-employer rounded-full"></div>
              <span className="text-employer font-bold text-sm uppercase tracking-wider">
                Recruitment funnel
              </span>
            </div>
            <h1 className="text-4xl font-extrabold text-gray-900">
              Applicant <span className="text-employer">Pipeline</span>
            </h1>
            <p className="text-gray-500 mt-2">
              Review, track, and manage your candidates in a modern dashboard.
            </p>
          </div>
          <button
            onClick={loadApps}
            className="group bg-white border border-gray-200 px-6 py-3 rounded-2xl font-bold text-gray-700 hover:border-employer hover:text-employer transition-all shadow-sm flex items-center gap-2 active:scale-95"
          >
            <Clock
              size={18}
              className="group-hover:rotate-180 transition-transform duration-500"
            />{" "}
            Refresh Data
          </button>
        </div>

        {/* ================= STATS ================= */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 mb-10">
          {[
            {
              label: "Total",
              val: applications.length,
              color: "blue",
              icon: Briefcase,
            },
            {
              label: "Pending",
              val: applications.filter((a) => a.status === "pending").length,
              color: "blue",
              icon: Clock,
            },
            {
              label: "Reviewing",
              val: applications.filter((a) => a.status === "reviewing").length,
              color: "yellow",
              icon: Clock,
            },
            {
              label: "Shortlisted",
              val: applications.filter((a) => a.status === "shortlisted")
                .length,
              color: "purple",
              icon: Star,
            },
            {
              label: "Interviewed",
              val: applications.filter(
                (a) => a.status === "shortlisted" && getAppInterview(a._id),
              ).length,
              color: "indigo",
              icon: Globe,
            },
            {
              label: "Hired",
              val: applications.filter((a) => a.status === "hired").length,
              color: "green",
              icon: CheckCircle,
            },
            {
              label: "Rejected",
              val: applications.filter((a) => a.status === "rejected").length,
              color: "red",
              icon: XCircle,
            },
          ].map((s, idx) => (
            <div
              key={idx}
              className="bg-white p-4 rounded-[1.5rem] shadow-sm border border-gray-100/50 hover:shadow-md transition-all text-center md:text-left"
            >
              <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">
                {s.label}
              </div>
              <div className="text-2xl font-black text-gray-900">{s.val}</div>
            </div>
          ))}
        </div>

        {/* ================= CONTROLS ================= */}
        <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-gray-100/50 flex flex-col md:flex-row gap-6 items-center justify-between mb-8">
          <div className="relative w-full md:w-96">
            <input
              type="text"
              placeholder="Search candidate or role..."
              className="w-full pl-14 pr-6 py-4 bg-gray-50 border border-transparent focus:border-employer/20 focus:bg-white rounded-[1.5rem] outline-none font-bold text-gray-700 transition-all placeholder:text-gray-400"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <div className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-employer transition-colors">
              <User size={20} />
            </div>
          </div>

          <div className="flex items-center gap-4 w-full md:w-auto">
            <span className="text-xs font-black uppercase text-gray-400 tracking-widest whitespace-nowrap hidden lg:block">
              Sort By
            </span>
            <select
              className="flex-1 md:flex-none px-6 py-4 bg-gray-50 border border-gray-100 rounded-[1.5rem] font-bold text-gray-700 outline-none focus:border-employer/20 transition-all cursor-pointer"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="name">Name (A-Z)</option>
              <option value="job">Job Title (A-Z)</option>
            </select>
          </div>
        </div>

        {/* ================= TABS ================= */}
        <div className="flex flex-wrap gap-2 mb-10 overflow-x-auto pb-2 scrollbar-hide">
          {[
            "all",
            "pending",
            "reviewing",
            "shortlisted",
            "interview scheduled",
            "accepted",
            "hired",
            "rejected",
          ].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`
                    px-6 py-3 rounded-2xl font-black text-[10px] transition-all uppercase tracking-widest whitespace-nowrap border-2
                    ${
                      filter === f
                        ? "bg-employer border-employer text-white shadow-xl shadow-employer/30 -translate-y-1"
                        : "bg-white border-transparent text-gray-400 hover:text-gray-600 hover:border-gray-100"
                    }
                `}
            >
              {f}
            </button>
          ))}
        </div>

        {/* ================= CANDIDATES GRID ================= */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="bg-white rounded-[2.5rem] p-8 border border-gray-100 animate-pulse"
              >
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-16 h-16 bg-gray-100 rounded-2xl"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-100 rounded w-1/2"></div>
                    <div className="h-3 bg-gray-100 rounded w-3/4"></div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="h-10 bg-gray-50 rounded-2xl"></div>
                  <div className="h-10 bg-gray-50 rounded-2xl"></div>
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-[3rem] p-32 border border-dashed border-gray-200 text-center">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-8">
              <User size={48} className="text-gray-300" />
            </div>
            <h3 className="text-3xl font-black text-gray-900 mb-2">
              No Candidates Found
            </h3>
            <p className="text-gray-400 font-medium">
              Try adjusting your filters or search keywords.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map((app) => (
              <div
                key={app._id}
                className="group bg-white rounded-[2.5rem] p-8 border border-gray-100 hover:border-employer/20 hover:shadow-2xl hover:shadow-employer/5 transition-all relative overflow-hidden flex flex-col"
              >
                {/* Status Strip */}
                <div
                  className={`absolute top-0 left-0 right-0 h-1.5 ${
                    app.status === "hired"
                      ? "bg-green-500"
                      : app.status === "rejected"
                        ? "bg-red-500"
                        : app.status === "shortlisted"
                          ? "bg-purple-500"
                          : "bg-employer"
                  }`}
                ></div>

                {/* Top Section: Profile */}
                <div className="flex items-start justify-between mb-8">
                  <div className="flex items-center gap-5">
                    <div className="w-16 h-16 bg-employer/5 text-employer rounded-[1.25rem] flex items-center justify-center font-black text-2xl border border-employer/10 group-hover:scale-110 transition-transform">
                      {app.applicant?.name?.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 leading-tight mb-1">
                        {app.applicant?.name}
                      </h3>
                      <div className="flex items-center gap-2 text-xs text-gray-400 font-bold uppercase tracking-wider">
                        <Clock size={12} />
                        {new Date(app.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <StatusBadge
                    status={app.status}
                    isInterviewed={!!getAppInterview(app._id)}
                  />
                </div>

                {/* Middle Section: Details */}
                <div className="space-y-4 mb-8 flex-1">
                  <div className="bg-gray-50/50 p-5 rounded-3xl border border-gray-100/50 space-y-3">
                    <div className="flex items-center gap-3 text-sm font-bold text-gray-700">
                      <Briefcase size={16} className="text-employer" />
                      {app.job?.title}
                    </div>
                    <div className="flex items-center gap-3 text-sm font-medium text-gray-500">
                      <Mail size={16} className="text-gray-300" />
                      {app.applicant?.email}
                    </div>
                    <div className="flex items-center gap-3 text-sm font-medium text-gray-500">
                      <Phone size={16} className="text-gray-300" />
                      {app.phone || "---"}
                    </div>
                  </div>
                </div>

                {/* Bottom Section: Action Center */}
                <div className="mt-auto pt-6 border-t border-gray-50 space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {app.status === "pending" && (
                      <button
                        onClick={() => updateStatus(app._id, "reviewing")}
                        className="px-4 py-2 bg-yellow-50 text-yellow-600 rounded-xl text-[10px] font-black uppercase tracking-wider border border-yellow-100 hover:bg-yellow-600 hover:text-white transition-all"
                      >
                        Mark Review
                      </button>
                    )}

                    {app.status !== "shortlisted" &&
                      app.status !== "hired" &&
                      app.status !== "accepted" && (
                        <button
                          onClick={() => updateStatus(app._id, "shortlisted")}
                          className="px-4 py-2 bg-purple-50 text-purple-600 rounded-xl text-[10px] font-black uppercase tracking-wider border border-purple-100 hover:bg-purple-600 hover:text-white transition-all"
                        >
                          Shortlist
                        </button>
                      )}

                    {(app.status === "shortlisted" ||
                      app.status === "reviewing" ||
                      app.status === "pending") && (
                      <button
                        onClick={() => updateStatus(app._id, "rejected")}
                        className="px-4 py-2 bg-rose-50 text-rose-600 rounded-xl text-[10px] font-black uppercase tracking-wider border border-rose-100 hover:bg-rose-600 hover:text-white transition-all"
                      >
                        Reject
                      </button>
                    )}

                    {app.status === "shortlisted" && (
                      <button
                        onClick={() => updateStatus(app._id, "hired")}
                        className="px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl text-[10px] font-black uppercase tracking-wider border border-emerald-100 hover:bg-emerald-600 hover:text-white transition-all"
                      >
                        Hire Now
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {app.status === "shortlisted" ? (
                      <button
                        onClick={() =>
                          openInterviewModal(app, getAppInterview(app._id))
                        }
                        className={`flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg transition-all ${
                          getAppInterview(app._id)
                            ? "bg-indigo-600 text-white shadow-indigo-200"
                            : "bg-employer text-white shadow-employer/20 hover:scale-[1.02]"
                        }`}
                      >
                        <Calendar size={14} />
                        {getAppInterview(app._id) ? "Reschedule" : "Schedule"}
                      </button>
                    ) : (
                      <div className="bg-gray-50 rounded-2xl flex items-center justify-center text-[9px] font-black text-gray-300 uppercase tracking-tighter italic border border-gray-100">
                        Shortlist to Evaluate
                      </div>
                    )}

                    {app.resumePath ? (
                      <a
                        href={`http://localhost:5000${app.resumePath}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-center gap-2 px-4 py-3 bg-gray-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all shadow-lg"
                      >
                        <FileText size={14} /> View CV
                      </a>
                    ) : (
                      <div className="flex items-center justify-center bg-gray-50 text-gray-300 rounded-2xl text-[10px] font-black uppercase border border-gray-100 italic">
                        No Resume
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ================= MODAL ================= */}
      {isInterviewModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl p-8 border border-white/20 animate-in zoom-in-95 duration-300 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-2xl font-black text-gray-900 leading-tight">
                  {reschedulingInterviewId ? "Reschedule" : "Schedule"}
                </h3>
                <p className="text-gray-400 text-xs font-medium">
                  {reschedulingInterviewId
                    ? "Update the session details for your candidate."
                    : "Set up a session for your candidate."}
                </p>
              </div>
              <button
                onClick={() => setIsInterviewModalOpen(false)}
                className="w-8 h-8 bg-gray-50 rounded-full flex items-center justify-center hover:bg-red-50 hover:text-red-500 transition-all active:scale-95"
              >
                <XCircle size={18} />
              </button>
            </div>

            <form onSubmit={handleScheduleInterview} className="space-y-5">
              <div className="bg-employer/5 p-4 rounded-2xl border border-employer/10 mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-employer text-white rounded-xl flex items-center justify-center font-black text-sm">
                    {selectedApp?.applicant?.name?.charAt(0)}
                  </div>
                  <div>
                    <p className="text-[9px] font-black text-employer uppercase tracking-widest leading-none mb-1">
                      Targeting candidate
                    </p>
                    <p className="text-md font-extrabold text-gray-900 leading-none">
                      {selectedApp?.applicant?.name}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase text-gray-400 ml-3">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    value={interviewForm.date}
                    onChange={(e) =>
                      setInterviewForm({
                        ...interviewForm,
                        date: e.target.value,
                      })
                    }
                    className="w-full p-3.5 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-employer/20 focus:bg-white outline-none font-bold text-gray-700 text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase text-gray-400 ml-3">
                    Time slot
                  </label>
                  <input
                    type="time"
                    required
                    value={interviewForm.time}
                    onChange={(e) =>
                      setInterviewForm({
                        ...interviewForm,
                        time: e.target.value,
                      })
                    }
                    className="w-full p-3.5 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-employer/20 focus:bg-white outline-none font-bold text-gray-700 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase text-gray-400 ml-3">
                    Title
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Code Review"
                    value={interviewForm.title}
                    onChange={(e) =>
                      setInterviewForm({
                        ...interviewForm,
                        title: e.target.value,
                      })
                    }
                    className="w-full p-3.5 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-employer/20 focus:bg-white outline-none font-bold text-gray-700 text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase text-gray-400 ml-3">
                    Meeting Type
                  </label>
                  <select
                    value={interviewForm.type}
                    onChange={(e) =>
                      setInterviewForm({
                        ...interviewForm,
                        type: e.target.value,
                      })
                    }
                    className="w-full p-3.5 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-employer/20 focus:bg-white outline-none font-bold text-gray-700 text-sm cursor-pointer"
                  >
                    <option value="online">Virtual Meeting</option>
                    <option value="offline">In-Person Meet</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[9px] font-black uppercase text-gray-400 ml-3">
                  {interviewForm.type === "online"
                    ? "Global link"
                    : "Physical Location"}
                </label>
                <input
                  type={interviewForm.type === "online" ? "url" : "text"}
                  placeholder={
                    interviewForm.type === "online"
                      ? "https://meet.google.com/..."
                      : "Office Floor, Suite 402"
                  }
                  value={
                    interviewForm.type === "online"
                      ? interviewForm.meetingLink
                      : interviewForm.location
                  }
                  onChange={(e) =>
                    setInterviewForm({
                      ...interviewForm,
                      [interviewForm.type === "online"
                        ? "meetingLink"
                        : "location"]: e.target.value,
                    })
                  }
                  className="w-full p-3.5 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-employer/20 focus:bg-white outline-none font-bold text-gray-700 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase text-gray-400 ml-3">
                    Contact Person
                  </label>
                  <input
                    type="text"
                    required
                    value={interviewForm.contactPerson}
                    onChange={(e) =>
                      setInterviewForm({
                        ...interviewForm,
                        contactPerson: e.target.value,
                      })
                    }
                    className="w-full p-3.5 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-employer/20 focus:bg-white outline-none font-bold text-gray-700 text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase text-gray-400 ml-3">
                    Contact Info
                  </label>
                  <input
                    type="text"
                    required
                    value={interviewForm.contactInfo}
                    onChange={(e) =>
                      setInterviewForm({
                        ...interviewForm,
                        contactInfo: e.target.value,
                      })
                    }
                    className="w-full p-3.5 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-employer/20 focus:bg-white outline-none font-bold text-gray-700 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full mt-2 py-4 bg-employer text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-employer/30 hover:scale-[1.01] active:scale-95 transition-all"
              >
                Confirm & Send Invites
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status, isInterviewed }) {
  const styles = {
    pending: "bg-blue-50 text-blue-600 border-blue-100",
    reviewing: "bg-yellow-50 text-yellow-600 border-yellow-100",
    accepted: "bg-green-50 text-green-600 border-green-100",
    rejected: "bg-red-50 text-red-600 border-red-100",
    shortlisted: isInterviewed
      ? "bg-indigo-50 text-indigo-600 border-indigo-100"
      : "bg-purple-50 text-purple-600 border-purple-100",
    hired: "bg-emerald-50 text-emerald-600 border-emerald-100",
  };

  const label =
    isInterviewed && status === "shortlisted" ? "Interviewed" : status;

  return (
    <span
      className={`${styles[status] || "bg-gray-100 text-gray-700"} px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider border inline-flex items-center gap-1.5 shadow-sm active:scale-95 transition-transform`}
    >
      <div
        className={`w-1.5 h-1.5 rounded-full ${styles[status]?.split(" ")[1]}`}
      ></div>
      {label}
    </span>
  );
}
