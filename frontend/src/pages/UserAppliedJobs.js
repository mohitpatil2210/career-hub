import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getUserApplications } from "../services/application.service";
import { getMyInterviews } from "../services/interview.service";
import {
  Calendar,
  Clock,
  MapPin,
  Globe,
  ExternalLink,
  User,
  LayoutDashboard,
  Search,
  CheckCircle,
  XCircle,
  AlertCircle,
  ArrowRight,
  ChevronRight,
  TrendingUp,
  Inbox,
  Sparkles,
  Zap
} from "lucide-react";

export default function UserAppliedJobs() {
  const [applications, setApplications] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [filter, setFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    loadApps();
  }, []);

  async function loadApps() {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) return;

    try {
      const { data } = await getUserApplications(user.id);
      const list = Array.isArray(data) ? data : [];
      // Sort recent first
      list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setApplications(list);

      // Fetch interviews
      const intRes = await getMyInterviews();
      setInterviews(Array.isArray(intRes.data) ? intRes.data : []);
    } catch (err) {
      console.error(err);
    }
  }

  function getAppInterview(appId) {
    return interviews.find(
      (i) => i.application === appId || i.application?._id === appId,
    );
  }

  const filtered = applications
    .filter((a) => (filter === "all" ? true : a.status === filter))
    .filter((a) =>
      a.job?.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.job?.employer?.name?.toLowerCase().includes(searchQuery.toLowerCase())
    );

  return (
    <div className="bg-[#f0f4f8] min-h-screen pb-32">
      {/* ================= MODERN HEADER ================= */}
      <div className="bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-gray-200/50 px-6 py-6 overflow-hidden">
        {/* Abstract Background Element */}
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-brand/5 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6 relative">
          <div>
            <div className="flex items-center gap-2 text-brand font-black text-[10px] uppercase tracking-[0.3em] mb-1">
              <TrendingUp size={12} strokeWidth={3} /> My Career Track
            </div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
              Applied Pipeline
              <Sparkles className="text-amber-400" size={24} />
              <span className="bg-brand/10 text-brand px-3 py-1 rounded-full text-sm font-bold">{applications.length}</span>
            </h1>
          </div>

          <div className="flex flex-1 max-w-md relative group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand transition-colors" size={18} />
            <input
              type="text"
              placeholder="Quick search job or company..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-6 py-4 bg-slate-100/50 border-2 border-transparent focus:border-brand/20 focus:bg-white rounded-2xl outline-none font-bold text-slate-600 transition-all shadow-sm"
            />
          </div>
        </div>
      </div>

      {/* ================= TABS ================= */}
      <div className="max-w-6xl mx-auto px-6 mt-10">
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-4 -mx-6 px-6">
          {["all", "pending", "reviewing", "shortlisted", "accepted", "rejected"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-6 py-3 rounded-2xl text-[11px] font-black uppercase tracking-wider transition-all whitespace-nowrap shadow-sm border ${filter === f
                ? "bg-slate-900 text-white border-slate-900 -translate-y-1"
                : "bg-white text-slate-400 border-gray-100 hover:border-brand/30 hover:text-slate-600"
                }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* ================= LIST VIEW ================= */}
        <div className="space-y-6 mt-8">
          {filtered.length === 0 ? (
            <div className="bg-white/50 backdrop-blur-sm p-16 rounded-[2.5rem] border-2 border-dashed border-gray-200 text-center">
              <div className="w-16 h-16 bg-gray-100 text-gray-400 rounded-full flex items-center justify-center mx-auto mb-4">
                <Inbox size={32} />
              </div>
              <h3 className="text-xl font-black text-slate-800 mb-1">Nothing found here</h3>
              <p className="text-slate-400 font-medium">Your application pipeline is clear for this filter.</p>
            </div>
          ) : (
            filtered.map((app) => (
              <AppRow key={app._id} app={app} interview={getAppInterview(app._id)} />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function AppRow({ app, interview }) {
  return (
    <div className="bg-white rounded-[2rem] p-6 md:p-8 shadow-sm hover:shadow-xl hover:shadow-brand/5 border border-white hover:border-brand/10 transition-all group flex flex-col lg:flex-row lg:items-center gap-8 relative overflow-hidden">
      {/* Decorative Gradient Bar */}
      <div className={`absolute top-0 left-0 w-2 h-full ${app.status === 'shortlisted' ? 'bg-purple-500' :
        app.status === 'hired' ? 'bg-emerald-500' :
          app.status === 'rejected' ? 'bg-rose-500' :
            app.status === 'reviewing' ? 'bg-amber-500' : 'bg-slate-200'
        }`}></div>

      {/* Company Info */}
      <div className="flex items-center gap-6 lg:w-[35%]">
        <div className="w-20 h-20 bg-slate-50 border border-slate-100 rounded-[1.5rem] flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform overflow-hidden shadow-inner">
          {app.job?.employer?.logo ? (
            <img
              src={app.job.employer.logo.startsWith("http") ? app.job.employer.logo : `http://localhost:5000${app.job.employer.logo}`}
              className="w-full h-full object-cover"
              alt="Logo"
            />
          ) : (
            <span className="text-2xl font-black text-slate-300">{app.job?.employer?.name?.charAt(0)}</span>
          )}
        </div>
        <div>
          <p className="text-brand font-black text-[10px] uppercase tracking-[0.2em] mb-1">{app.job?.employer?.name}</p>
          <h3 className="text-2xl font-black text-slate-900 leading-tight mb-2 group-hover:text-brand transition-colors">{app.job?.title}</h3>
          <div className="flex items-center gap-3 text-slate-400 font-bold text-xs">
            <MapPin size={14} /> {app.job?.location}
          </div>
        </div>
      </div>

      {/* Application Progress */}
      <div className="flex-1 border-y lg:border-y-0 lg:border-x border-slate-100 py-6 lg:py-0 lg:px-8">
        <div className="flex items-center justify-between mb-4">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tracking Status</span>
          <StatusBadge status={app.status} hasInterview={!!interview} />
        </div>

        {/* Mini Stepper Logic */}
        <div className="flex items-center gap-1 h-2 bg-slate-100 rounded-full overflow-hidden">
          <div className={`h-full transition-all duration-1000 ${app.status === 'pending' ? 'w-[20%] bg-blue-400' : app.status === 'reviewing' ? 'w-[50%] bg-amber-400' : app.status === 'rejected' ? 'w-[100%] bg-rose-400' : 'w-[100%] bg-brand'}`}></div>
        </div>

        <div className="mt-4 flex items-center justify-between text-[11px] font-black text-slate-500 uppercase">
          <div className="flex items-center gap-2">
            <Clock size={12} /> Applied on {new Date(app.createdAt).toLocaleDateString()}
          </div>
          <Link to={`/jobs/${app.job?._id}`} className="text-brand hover:underline flex items-center gap-1 group/link">
            Job Details <ArrowRight size={12} className="group-hover/link:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>

      {/* Right Section: Interviews or CTA */}
      <div className="lg:w-[30%]">
        {app.status === "shortlisted" ? (
          <div className={`p-5 rounded-2xl border ${interview ? 'bg-brand/5 border-brand/10 shadow-inner' : 'bg-amber-50/50 border-amber-100 border-dashed'}`}>
            <div className={`flex items-center gap-2 font-black text-[9px] uppercase tracking-widest mb-3 ${interview ? 'text-brand' : 'text-amber-600'}`}>
              <Zap size={12} className={interview ? "fill-brand" : ""} /> {interview ? "Schedule Set" : "Schedule Pending"}
            </div>
            {interview ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-xs text-slate-900 font-black">
                  <Clock size={14} className="text-brand" />
                  {new Date(interview.date).toLocaleDateString()} &middot; {interview.time}
                </div>
                {interview.type === "online" ? (
                  <a href={interview.meetingLink} target="_blank" rel="noreferrer" className="flex items-center justify-between w-full p-2.5 bg-brand text-white rounded-xl text-[9px] font-black uppercase shadow-lg shadow-brand/20 hover:-translate-y-0.5 transition-all">
                    <span className="flex items-center gap-2"><Globe size={12} /> Join Meeting</span>
                    <ExternalLink size={10} />
                  </a>
                ) : (
                  <div className="flex items-start gap-2 text-[10px] text-slate-500 font-bold italic line-clamp-1">
                    <MapPin size={12} /> {interview.location}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-[10px] text-amber-900/40 font-black uppercase leading-tight">The employer will set your interview time soon.</p>
            )}
          </div>
        ) : app.status === 'hired' ? (
          <div className="p-5 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center gap-4 animate-pulse">
            <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center font-black">
              <CheckCircle size={20} />
            </div>
            <div>
              <p className="text-[10px] font-black text-emerald-800 uppercase mb-0.5">Congratulations!</p>
              <p className="text-xs font-bold text-emerald-600/70">You've been selected.</p>
            </div>
          </div>
        ) : (
          <div className="flex justify-center flex-col items-center py-4 px-6 border-2 border-dashed border-slate-100 rounded-2xl">
            <p className="text-[10px] text-slate-300 font-black uppercase tracking-tighter text-center">Reference ID</p>
            <p className="text-[9px] font-mono text-slate-400 mt-0.5">#{app._id.slice(-8).toUpperCase()}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status, hasInterview }) {
  const styles = {
    pending: "bg-blue-50 text-blue-600 border-blue-100",
    reviewing: "bg-amber-50 text-amber-600 border-amber-100",
    shortlisted: hasInterview ? "bg-slate-900 text-white border-slate-900" : "bg-purple-50 text-purple-600 border-purple-100",
    accepted: "bg-emerald-50 text-emerald-600 border-emerald-100",
    hired: "bg-emerald-600 text-white border-emerald-700",
    rejected: "bg-rose-50 text-rose-600 border-rose-100",
  };

  return (
    <div className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border transition-all ${styles[status] || "bg-slate-50 text-slate-500"}`}>
      {status === 'shortlisted' && hasInterview ? 'Schedule Set' : status}
    </div>
  );
}
