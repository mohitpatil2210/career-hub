import React, { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import {
  MapPin,
  IndianRupee,
  Briefcase,
  Calendar,
  Users,
  Tag,
  Save,
  Clock,
  Globe,
  User,
  ExternalLink,
  ShieldCheck,
  ArrowRight,
  ChevronRight,
  TrendingUp,
  Inbox,
  Sparkles,
  Zap
} from "lucide-react";
import { toast } from "react-toastify";
import api from "../services/api";
import {
  getInterviewByApplication,
} from "../services/interview.service";
import {
  getJobById,
  applyToJob,
  checkApplied as checkAppliedService,
} from "../services/job.service";
import {
  checkSaved as checkSavedService,
  saveJob,
  unsaveJob,
} from "../services/savedJobs.service";
import { formatWebsiteDisplay, formatWebsiteLink } from "../utils/formatters";

export default function JobDetails() {
  const navigate = useNavigate();
  const { id } = useParams();
  const user = JSON.parse(localStorage.getItem("user"));

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [openApply, setOpenApply] = useState(false);
  const [applyForm, setApplyForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    mobile: user?.mobile || "",
    portfolio: "",
    coverLetter: "",
  });
  const [alreadyApplied, setAlreadyApplied] = useState(false);
  const [applicationStatus, setApplicationStatus] = useState(null);
  const [applicationId, setApplicationId] = useState(null);
  const [interview, setInterview] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const [showUnsaveConfirm, setShowUnsaveConfirm] = useState(false);

  useEffect(() => {
    fetchJob();
    checkApplied();
    checkSaved();
  }, []);

  async function checkApplied() {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const { data } = await checkAppliedService(id);
      setAlreadyApplied(data.applied);
      setApplicationStatus(data.status);
      setApplicationId(data.applicationId);

      // If shortlisted, fetch interview details
      if (data.status === "shortlisted") {
        fetchInterview(data.applicationId);
      }
    } catch (err) {
      console.error(err);
    }
  }

  async function fetchInterview(appId) {
    if (!appId) return;
    try {
      const { data } = await api.get(`/interviews/application/${appId}`);
      setInterview(data);
    } catch (err) {
      console.log("Interview fetch failed or not found.");
    }
  }

  async function checkSaved() {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const { data } = await checkSavedService(id);
      setIsSaved(data.saved);
    } catch (err) {
      console.error(err);
    }
  }

  async function toggleSave() {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Please login to save jobs");
      navigate("/auth");
      return;
    }

    if (isSaved) {
      setShowUnsaveConfirm(true);
      return;
    }

    handleSaveToggle("POST");
  }

  async function handleSaveToggle(method) {
    try {
      if (method === "POST") {
        await saveJob(id);
        setIsSaved(true);
        toast.success("Job saved successfully ✨");
      } else {
        await unsaveJob(id);
        setIsSaved(false);
        toast.success("Job removed from saved items");
      }
      setShowUnsaveConfirm(false);
    } catch (err) {
      toast.error(err.response?.data?.msg || "Operation failed");
    }
  }

  async function fetchJob() {
    try {
      const { data } = await getJobById(id);
      setJob(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function applyJob() {
    const token = localStorage.getItem("token");

    if (!user || !token) {
      toast.error("Please login first");
      navigate("/auth");
      return;
    }

    try {
      if (!applyForm.mobile || applyForm.mobile.length !== 10) {
        toast.error("Please enter a valid 10-digit mobile number");
        return;
      }

      await applyToJob(job._id, applyForm);
      toast.success("Application submitted successfully 🚀");

      setAlreadyApplied(true);
      setOpenApply(false);

      setApplyForm({
        name: user?.name || "",
        email: user?.email || "",
        mobile: user?.mobile || "",
        portfolio: "",
        coverLetter: "",
      });
    } catch (err) {
      toast.error(err.response?.data?.msg || "Failed to submit application");
    }
  }

  if (loading) return <div className="p-20 text-center">Loading...</div>;
  if (!job) return <div className="p-20 text-center">Job not found</div>;

  return (
    <div className="bg-[#F6F9FC] min-h-screen py-16">
      <div className="max-w-7xl mx-auto px-6">
        {/* Breadcrumb */}
        <div className="mb-8 text-sm text-gray-500">
          <Link to={user?.role === "employer" ? "/employer" : "/jobs"}>
            Jobs
          </Link>{" "}
          / {job.title}
        </div>

        <div
          className={`grid gap-10 ${user?.role === "employer" ? "lg:grid-cols-2" : "lg:grid-cols-3"}`}
        >
          {/* ================= LEFT ================= */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header */}
            <Card>
              <div className="flex gap-6">
                <CompanyLogo employer={job.employer} />

                <div className="flex-1">
                  <h1 className="text-4xl font-bold">{job.title}</h1>
                  <p className="text-gray-600 text-lg mt-1">
                    {job.employer?.name}
                  </p>

                  <div className="flex flex-wrap gap-4 mt-4 text-sm text-gray-600">
                    <IconText icon={<MapPin size={16} />} text={job.location} />
                    <IconText icon={<Tag size={16} />} text={job.category} />
                    <IconText icon={<Briefcase size={16} />} text={job.type} />
                  </div>
                </div>
              </div>

              {/* Chips */}
              <div className="flex flex-wrap gap-3 mt-6">
                {job.salary && (
                  <Chip green>
                    <IndianRupee size={14} />
                    {job.salary} / {job.salaryType}
                  </Chip>
                )}

                {job.experience && (
                  <Chip purple>{job.experience} Experience</Chip>
                )}

                {job.vacancy && (
                  <Chip blue>
                    <Users size={14} /> {job.vacancy} Positions
                  </Chip>
                )}
              </div>

              {/* Date & Countdown */}
              <div className="mt-6 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between text-sm text-gray-500 bg-gray-50 p-4 rounded-xl border border-gray-100">
                <div className="flex items-center gap-2">
                  <Calendar size={16} className="text-brand" />
                  <span className="font-medium">Hiring Window:</span>
                  {job.startDate && ` ${new Date(job.startDate).toLocaleDateString()}`}
                  {" - "}
                  {job.endDate && new Date(job.endDate).toLocaleDateString()}
                </div>

                {job.endDate && (
                  <div className="flex items-center gap-2">
                    {(() => {
                      const end = new Date(job.endDate);
                      const now = new Date();
                      const isExpired = end < now;
                      const daysLeft = Math.ceil((end - now) / (1000 * 60 * 60 * 24));

                      if (isExpired) {
                        return <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full font-bold text-xs uppercase tracking-wider animate-pulse">Expired</span>;
                      }

                      if (daysLeft <= 3) {
                        return <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full font-bold text-xs uppercase tracking-wider flex items-center gap-1"><Clock size={12} /> Expires in {daysLeft} days</span>;
                      }

                      return <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full font-bold text-xs uppercase tracking-wider flex items-center gap-1"><Clock size={12} /> {daysLeft} days remaining</span>;
                    })()}
                  </div>
                )}
              </div>
            </Card>

            {/* Interview Schedule - ONLY FOR SHORTLISTED APPLICANTS */}
            {user?.role === "jobseeker" && alreadyApplied && applicationStatus === "shortlisted" && (
              <Card>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center">
                    <Calendar size={20} />
                  </div>
                  <h2 className="text-2xl font-black text-gray-900">Schedule details</h2>
                </div>

                <div className={`p-8 rounded-[2rem] border transition-all ${interview ? 'bg-purple-50 border-purple-100' : 'bg-orange-50/50 border-orange-100 border-dashed'}`}>
                  <div className={`flex items-center gap-2 font-black text-[10px] uppercase tracking-widest mb-6 ${interview ? 'text-purple-600' : 'text-orange-500'}`}>
                    <ShieldCheck size={14} />
                    {interview ? "Interview Scheduled" : "Schedule Pending"}
                  </div>

                  {interview ? (
                    <div className="grid md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <div className="flex items-center gap-3 text-sm text-gray-700 font-black">
                          <Clock size={16} className="text-purple-500" />
                          {new Date(interview.date).toLocaleDateString()} at {interview.time}
                        </div>
                        {interview.type === "online" ? (
                          <a href={interview.meetingLink} target="_blank" rel="noreferrer" className="flex items-center justify-between w-full p-4 bg-white rounded-2xl text-[10px] font-black uppercase text-blue-600 border border-blue-50 hover:bg-blue-600 hover:text-white transition-all shadow-sm">
                            <span className="flex items-center gap-2"><Globe size={16} /> Virtual Meeting</span>
                            <ExternalLink size={14} />
                          </a>
                        ) : (
                          <div className="flex items-start gap-3 text-sm text-gray-600 font-bold bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                            <MapPin size={18} className="text-purple-400" />
                            {interview.location}
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col justify-center border-l border-purple-100 pl-8">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Primary Contact</p>
                        <div className="flex items-center gap-3 text-gray-900 font-black">
                          <User size={18} className="text-brand" />
                          {interview.contactPerson}
                        </div>
                        <p className="text-xs text-gray-500 mt-1">{interview.contactInfo}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center py-6 text-center">
                      <p className="text-orange-900 font-black text-base uppercase tracking-wider mb-1">No interview scheduled yet.</p>
                      <p className="text-sm text-orange-800/50 font-medium">The hiring team will update your interview schedule shortly. Please keep an eye on your notifications.</p>
                    </div>
                  )}
                </div>
              </Card>
            )}

            {/* Description */}
            <Card>
              <h2 className="text-2xl font-bold mb-4">Job Description</h2>
              <p className="text-gray-700 whitespace-pre-line">
                {job.description}
              </p>
            </Card>

            {/* Skills */}
            {job.skills?.length > 0 && (
              <Card>
                <h2 className="text-2xl font-bold mb-4">Skills</h2>
                <div className="flex flex-wrap gap-3">
                  {job.skills.map((s, i) => (
                    <span
                      key={i}
                      className="px-4 py-2 bg-gray-100 rounded-xl text-sm font-semibold"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </Card>
            )}
          </div>

          {/* ================= RIGHT SIDEBAR ================= */}
          <div className="space-y-6">
            {/* Login Prompt for Guests */}
            {!user && (
              <div className="bg-brand/5 border border-brand/20 rounded-2xl p-6 text-center">
                <p className="text-gray-700 font-medium mb-4">
                  Interested in this position?
                </p>
                <Link
                  to="/auth"
                  className="block w-full py-3 bg-brand text-white rounded-xl font-bold shadow-lg shadow-brand/20 hover:scale-[1.02] transition-transform"
                >
                  Login to Apply
                </Link>
                <p className="text-xs text-gray-500 mt-4">
                  New here?{" "}
                  <Link to="/auth" className="text-brand font-bold underline">
                    Register today
                  </Link>
                </p>
              </div>
            )}

            {/* Apply Card - Only for Jobseekers */}
            {user?.role === "jobseeker" &&
              (() => {
                const isExpired = new Date(job.endDate) < new Date();
                if (isExpired) {
                  return (
                    <div className="w-full py-4 bg-red-100 text-red-700 rounded-xl font-bold text-center border border-red-200">
                      This job has expired
                    </div>
                  );
                }
                if (alreadyApplied) {
                  return (
                    <div className="w-full p-6 bg-brand/5 text-brand rounded-[2rem] font-black text-center mt-4 border border-brand/10 shadow-xl shadow-brand/5 overflow-hidden relative group">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-brand/5 rounded-full -mr-12 -mt-12 group-hover:scale-150 transition-transform duration-700"></div>
                      <span className="block mb-4 text-sm uppercase tracking-widest opacity-60">Status Tracking</span>
                      {applicationStatus && (
                        <div className={`text-xs px-4 py-2 rounded-xl font-black uppercase tracking-widest inline-block shadow-lg ${applicationStatus === 'shortlisted' ? 'bg-purple-600 text-white shadow-purple-200' :
                          applicationStatus === 'hired' ? 'bg-green-600 text-white shadow-green-200' :
                            applicationStatus === 'rejected' ? 'bg-rose-600 text-white shadow-rose-200' :
                              'bg-gray-900 text-white'
                          }`}>
                          {applicationStatus}
                        </div>
                      )}
                      <p className="mt-4 text-[10px] text-gray-400 font-bold uppercase tracking-tighter">Application reference: {applicationId}</p>
                    </div>
                  );
                }
                return (
                  <button
                    onClick={() => setOpenApply(true)}
                    className="w-full py-4 bg-brand text-white rounded-xl font-bold mt-4 shadow-xl shadow-brand/20 hover:scale-[1.02] transition-transform active:scale-[0.98]"
                  >
                    Apply Now
                  </button>
                );
              })()}

            {/* LinkedIn Company Card - Visible to all except Employers when they see their own job */}
            {job.employer && user?.id !== job.employer?._id && (
              <CompanyLinkedInCard employer={job.employer} />
            )}

            {/* Save Job - Only for Jobseekers */}
            {user?.role === "jobseeker" && (
              <Card>
                <button
                  onClick={toggleSave}
                  className={`w-full border rounded-xl py-3 flex items-center justify-center gap-2 transition-all font-bold ${isSaved
                    ? "bg-brand/10 border-brand text-brand shadow-inner"
                    : "bg-white border-gray-200 text-gray-700 hover:bg-gray-50"
                    }`}
                >
                  <Save
                    size={18}
                    className={isSaved ? "fill-brand" : "fill-none"}
                  />
                  {isSaved ? "Saved" : "Save Job"}
                </button>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* APPLY MODAL */}
      {openApply && (
        <Modal onClose={() => setOpenApply(false)}>
          <h3 className="text-2xl font-bold mb-6">Apply for {job.title}</h3>

          <div className="space-y-4">
            {/* NAME */}
            <input
              className="input"
              placeholder="Full Name"
              value={applyForm.name}
              onChange={(e) =>
                setApplyForm({ ...applyForm, name: e.target.value })
              }
            />

            {/* EMAIL */}
            <input
              className="input"
              placeholder="Email"
              value={applyForm.email}
              onChange={(e) =>
                setApplyForm({ ...applyForm, email: e.target.value })
              }
            />

            {/* MOBILE */}
            <input
              className="input"
              placeholder="Mobile Number"
              value={applyForm.mobile}
              onChange={(e) =>
                setApplyForm({
                  ...applyForm,
                  mobile: e.target.value.replace(/\D/g, "").slice(0, 10),
                })
              }
            />

            {/* PORTFOLIO */}
            <input
              className="input"
              placeholder="Portfolio / Github URL"
              value={applyForm.portfolio}
              onChange={(e) =>
                setApplyForm({ ...applyForm, portfolio: e.target.value })
              }
            />

            {/* COVER LETTER */}
            <textarea
              rows={4}
              className="input"
              placeholder="Cover Letter"
              value={applyForm.coverLetter}
              onChange={(e) =>
                setApplyForm({ ...applyForm, coverLetter: e.target.value })
              }
            />
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <button
              onClick={() => setOpenApply(false)}
              className="px-6 py-3 border rounded-xl"
            >
              Cancel
            </button>

            <button
              onClick={applyJob}
              className="px-6 py-3 bg-brand text-white rounded-xl"
            >
              Submit Application
            </button>
          </div>
        </Modal>
      )}

      {/* UNSAVE CONFIRMATION MODAL */}
      {showUnsaveConfirm && (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] p-10 max-w-sm w-full shadow-2xl animate-in zoom-in duration-300">
            <div className="w-20 h-20 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center mx-auto mb-8">
              <span className="text-3xl font-bold">!</span>
            </div>

            <h3 className="text-2xl font-black text-gray-900 text-center mb-3">
              Unsave Job?
            </h3>
            <p className="text-gray-500 text-center font-medium leading-relaxed mb-10">
              This job will be removed from your saved list.
            </p>

            <div className="flex flex-col gap-3">
              <button
                onClick={() => handleSaveToggle("DELETE")}
                className="w-full py-4 bg-red-500 text-white rounded-2xl font-bold text-lg hover:bg-red-600 transition-all shadow-lg"
              >
                Yes, Remove Job
              </button>
              <button
                onClick={() => setShowUnsaveConfirm(false)}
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

/* ================= REUSABLE COMPONENTS ================= */

function Card({ children, sticky }) {
  return (
    <div
      className={`bg-white p-8 rounded-2xl shadow border ${sticky ? "sticky top-24" : ""}`}
    >
      {children}
    </div>
  );
}

function Modal({ children, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center p-4 z-50">
      <div className="bg-white p-8 rounded-2xl w-full max-w-lg relative">
        {children}
      </div>
    </div>
  );
}

function CompanyLogo({ employer }) {
  if (employer?.logo) {
    return (
      <img
        src={
          employer.logo.startsWith("http")
            ? employer.logo
            : `http://localhost:5000${employer.logo}`
        }
        className="w-16 h-16 rounded-2xl object-cover border"
        alt="logo"
      />
    );
  }

  return (
    <div className="w-16 h-16 rounded-2xl bg-brand/10 text-brand flex items-center justify-center font-bold text-xl border">
      {employer?.name?.charAt(0)?.toUpperCase() || "C"}
    </div>
  );
}

function CompanyLinkedInCard({ employer }) {
  if (!employer) return null;

  return (
    <div className="bg-white border rounded-2xl shadow-sm overflow-hidden">
      {/* Banner */}
      <div className="h-28 bg-gradient-to-r from-brand to-brand/70 relative">
        <div className="absolute -bottom-8 left-6">
          <CompanyLogo employer={employer} />
        </div>
      </div>

      {/* Body */}
      <div className="pt-12 p-6">
        <h3 className="text-xl font-bold">{employer.name}</h3>

        <p className="text-sm text-gray-500 mt-1">
          {employer.industry || "Technology Company"}
        </p>

        <div className="flex flex-wrap gap-4 mt-4 text-sm text-gray-600">
          {employer.employees && <span>👥 {employer.employees}</span>}
          {employer.followers && <span>⭐ {employer.followers}</span>}
          {employer.location && <span>📍 {employer.location}</span>}
        </div>

        {employer.website && (
          <a
            href={formatWebsiteLink(employer.website)}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-block text-brand font-semibold text-sm hover:underline"
          >
            {formatWebsiteDisplay(employer.website)} →
          </a>
        )}

        {employer.about && (
          <p className="text-sm text-gray-600 mt-4 line-clamp-4">
            {employer.about}
          </p>
        )}

        <div className="grid grid-cols-2 gap-3 mt-6">
          <Link
            to={`/company-profile/${employer._id}`}
            className="py-3 bg-brand text-white rounded-xl font-semibold text-center hover:bg-brand/90 transition"
          >
            View Company
          </Link>
        </div>
      </div>
    </div>
  );
}

function Chip({ children, green, purple, blue }) {
  let style = "bg-gray-100 text-gray-700";
  if (green) style = "bg-green-50 text-green-700";
  if (purple) style = "bg-purple-50 text-purple-700";
  if (blue) style = "bg-blue-50 text-blue-700";

  return (
    <div
      className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold ${style}`}
    >
      {children}
    </div>
  );
}

function IconText({ icon, text }) {
  return (
    <span className="flex items-center gap-1">
      {icon} {text}
    </span>
  );
}
