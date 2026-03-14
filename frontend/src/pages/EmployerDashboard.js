import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Briefcase,
  CheckCircle,
  Clock,
  X,
  Plus,
  TrendingUp,
  Zap,
  Edit,
  Trash2,
  Users,
} from "lucide-react";
import { getMyJobs, deleteJob } from "../services/job.service";
import { getEmployerApplications } from "../services/application.service";
import { toast } from "react-toastify";

export default function EmployerDashboard() {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    fetchJobs();
    fetchApplications();
  }, []);

  async function fetchApplications() {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      if (!user) return;
      const { data } = await getEmployerApplications(user.id);
      setApplications(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  }

  async function fetchJobs() {
    try {
      const { data } = await getMyJobs();
      setJobs(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  }

  async function handleDelete() {
    if (!deleteId) return;
    try {
      await deleteJob(deleteId);
      toast.success("Job deleted successfully");
      setDeleteId(null);
      fetchJobs();
    } catch (err) {
      toast.error("Failed to delete job");
    }
  }

  const filteredJobs = jobs.filter((job) => {
    const statusMatch = filter === "all" || job.status === filter;
    const categoryMatch =
      categoryFilter === "all" || job.category === categoryFilter;
    const searchMatch =
      job.title?.toLowerCase().includes(search.toLowerCase()) ||
      job.category?.toLowerCase().includes(search.toLowerCase());
    return statusMatch && categoryMatch && searchMatch;
  });

  const categories = [
    "all",
    ...new Set(jobs.map((j) => j.category).filter(Boolean)),
  ];

  const stats = [
    {
      icon: <CheckCircle className="w-6 h-6" />,
      title: "Hired",
      value: applications.filter((a) => a.status === "hired").length,
      color: "indigo",
    },
    {
      icon: <Clock className="w-6 h-6" />,
      title: "Shortlisted",
      value: applications.filter((a) => a.status === "shortlisted").length,
      color: "purple",
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: "Total Applicants",
      value: applications.length,
      color: "blue",
    },
    {
      icon: <Briefcase className="w-6 h-6" />,
      title: "Total Jobs",
      value: jobs.length,
      color: "violet",
    },
    {
      icon: <CheckCircle className="w-6 h-6" />,
      title: "Approved Jobs",
      value: jobs.filter((j) => j.status === "approved").length,
      color: "green",
    },
    {
      icon: <Clock className="w-6 h-6" />,
      title: "Pending Postings",
      value: jobs.filter((j) => j.status === "pending").length,
      color: "amber",
    },
  ];

  const colorMap = {
    violet: "bg-violet-100 text-violet-700",
    green: "bg-green-100 text-green-700",
    amber: "bg-amber-100 text-amber-700",
    red: "bg-red-100 text-red-700",
    blue: "bg-blue-100 text-blue-700",
    purple: "bg-purple-100 text-purple-700",
    indigo: "bg-indigo-100 text-indigo-700",
  };

  return (
    <div
      className="min-h-screen"
      style={{
        background:
          "linear-gradient(135deg, #f5f3ff 0%, #ffffff 50%, #ede9fe 100%)",
      }}
    >
      {/* ================= HERO HEADER ================= */}
      <section className="pt-24 pb-16">
        <div className="container mx-auto px-6 max-w-7xl">
          {/* Purple accent bar */}
          <div className="flex items-center gap-3 mb-6">
            <div className="w-1 h-10 bg-employer rounded-full"></div>
            <span className="text-employer font-bold text-sm uppercase tracking-wider">
              Employer Portal
            </span>
          </div>

          <div className="flex justify-between items-start flex-wrap gap-6">
            <div>
              <h1 className="text-5xl font-bold leading-tight text-gray-900">
                Employer{" "}
                <span className="bg-gradient-to-r from-employer to-employer-dark bg-clip-text text-transparent">
                  Dashboard
                </span>
              </h1>
              <p className="text-gray-500 mt-4 text-lg">
                Manage your job postings and track applications
              </p>
            </div>

            <Link
              to="/post-job"
              className="bg-employer text-white px-6 py-3 rounded-xl font-semibold
              shadow-lg shadow-employer/30 hover:bg-employer-dark transition
              flex items-center gap-2 group"
            >
              <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />
              Post New Job
            </Link>
          </div>
        </div>
      </section>

      {/* ================= STATS ================= */}
      <section className="pb-16">
        <div className="container mx-auto px-6 max-w-7xl">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {stats.map((stat, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl p-6 shadow-lg border border-purple-100 hover:shadow-xl hover:shadow-purple-100 transition-all group"
              >
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center ${colorMap[stat.color]} group-hover:scale-110 transition-transform`}
                >
                  {stat.icon}
                </div>
                <div className="text-3xl font-bold mt-6 text-gray-900">
                  {stat.value}
                </div>
                <p className="text-gray-500 mt-1">{stat.title}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= FILTER BUTTONS ================= */}
      <section className="pb-10">
        <div className="container mx-auto px-6 max-w-7xl">
          <div className="flex gap-3 flex-wrap">
            {["all", "approved", "pending", "disapproved"].map((btn) => (
              <button
                key={btn}
                onClick={() => setFilter(btn)}
                className={`px-6 py-2 rounded-xl font-semibold transition-all
                  ${filter === btn
                    ? "bg-employer text-white shadow-lg shadow-employer/30"
                    : "bg-white border border-purple-200 text-gray-600 hover:border-employer hover:text-employer"
                  }
                `}
              >
                {btn.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ================= SEARCH + CATEGORY ================= */}
      <section className="pb-10">
        <div className="container mx-auto px-6 max-w-7xl">
          <div className="grid md:grid-cols-2 gap-4">
            <input
              placeholder="Search jobs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full px-4 py-3 border border-purple-200 rounded-xl
                focus:ring-2 focus:ring-employer/30 focus:border-employer outline-none bg-white"
            />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-4 py-3 border border-purple-200 rounded-xl
                focus:ring-2 focus:ring-employer/30 focus:border-employer outline-none bg-white"
            >
              {categories.map((cat, i) => (
                <option key={i} value={cat}>
                  {cat === "all" ? "All Categories" : cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* ================= JOB LIST ================= */}
      <section className="pb-24">
        <div className="container mx-auto px-6 max-w-7xl">
          <div className="flex items-center gap-3 mb-8">
            <TrendingUp size={24} className="text-employer" />
            <h2 className="text-3xl font-bold text-gray-900">
              Your Recent <span className="text-employer">Posts</span>
            </h2>
          </div>

          {filteredJobs.length === 0 ? (
            <div className="bg-white shadow-lg rounded-2xl p-16 text-center border border-purple-100">
              <div className="w-16 h-16 bg-purple-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Briefcase className="w-8 h-8 text-employer" />
              </div>
              <p className="text-gray-600 text-lg font-medium">No jobs found</p>
              <Link
                to="/post-job"
                className="inline-flex items-center gap-2 mt-4 text-employer font-bold hover:underline"
              >
                <Zap size={16} /> Post your first job
              </Link>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredJobs.map((job) => (
                <div
                  key={job._id}
                  className="bg-white rounded-2xl p-6 shadow-lg border border-purple-100
                    hover:shadow-xl hover:shadow-employer/10 hover:border-employer/30 transition-all flex flex-col group"
                >
                  {/* Top accent line */}
                  <div className="w-full h-1 bg-gradient-to-r from-employer to-employer-dark rounded-full mb-5 opacity-0 group-hover:opacity-100 transition-opacity"></div>

                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-xl font-bold text-gray-900 line-clamp-1">
                      {job.title}
                    </h3>
                    <StatusBadge status={job.status} />
                  </div>

                  <p className="text-sm text-gray-500 mb-4">
                    {job.location || "Remote"} • {job.category}
                  </p>

                  <p className="text-gray-600 text-sm leading-relaxed line-clamp-3 mb-6 flex-1">
                    {job.description}
                  </p>

                  <div className="flex justify-between items-center pt-4 border-t border-purple-50">
                    <span className="text-xs text-gray-400">
                      Posted{" "}
                      {job.createdAt
                        ? new Date(job.createdAt).toLocaleDateString()
                        : "Recently"}
                    </span>

                    <div className="flex items-center gap-3">
                      <Link
                        to={`/post-job?edit=${job._id}`}
                        className="p-2 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-all"
                        title="Edit Job"
                      >
                        <Edit size={18} />
                      </Link>
                      <button
                        onClick={() => setDeleteId(job._id)}
                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                        title="Delete Job"
                      >
                        <Trash2 size={18} />
                      </button>
                      <Link
                        to={`/jobs/${job._id}`}
                        className="text-employer font-semibold hover:underline text-sm flex items-center gap-1 ml-2"
                      >
                        View Job →
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* DELETE CONFIRMATION MODAL */}
      {deleteId && (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] p-10 max-w-sm w-full shadow-2xl animate-in zoom-in duration-300 border border-purple-100">
            <div className="w-20 h-20 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center mx-auto mb-8">
              <Trash2 size={32} />
            </div>

            <h3 className="text-2xl font-black text-gray-900 text-center mb-3">
              Delete Job?
            </h3>
            <p className="text-gray-500 text-center font-medium leading-relaxed mb-10">
              Are you sure you want to remove this job post? This action cannot
              be undone.
            </p>

            <div className="flex flex-col gap-3">
              <button
                onClick={handleDelete}
                className="w-full py-4 bg-red-500 text-white rounded-2xl font-bold text-lg hover:bg-red-600 transition-all shadow-lg shadow-red-200"
              >
                Yes, Delete Post
              </button>
              <button
                onClick={() => setDeleteId(null)}
                className="w-full py-4 bg-gray-100 text-gray-700 rounded-2xl font-bold text-lg hover:bg-gray-200 transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* STATUS BADGE */
function StatusBadge({ status }) {
  const map = {
    approved: "bg-green-100 text-green-700",
    pending: "bg-amber-100 text-amber-700",
    disapproved: "bg-red-100 text-red-700",
  };

  return (
    <span
      className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide ${map[status] || "bg-gray-100 text-gray-600"}`}
    >
      {status}
    </span>
  );
}
