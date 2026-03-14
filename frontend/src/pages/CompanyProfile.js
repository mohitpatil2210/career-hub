import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Briefcase,
  MapPin,
  Globe,
  Users,
  Star,
  MessageSquare,
  Calendar,
  Send,
  AlertCircle,
} from "lucide-react";
import { toast } from "react-toastify";
import { getMyCompany, getCompanyById } from "../services/company.service";
import { getJobsByEmployer } from "../services/job.service";
import {
  getFeedbackByCompany,
  checkFeedback,
  submitFeedback as submitFeedbackService,
} from "../services/feedback.service";
import { formatWebsiteDisplay, formatWebsiteLink } from "../utils/formatters";
import axios from "axios";

export default function CompanyProfile() {
  const { id } = useParams();
  const user = JSON.parse(localStorage.getItem("user"));

  const [company, setCompany] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Feedback state
  const [feedbacks, setFeedbacks] = useState([]);
  const [hasFeedback, setHasFeedback] = useState(false);
  const [feedbackForm, setFeedbackForm] = useState({
    rating: 0,
    title: "",
    comment: "",
  });
  const [hoverRating, setHoverRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const [logo, setLogo] = useState(null);
  const [banner, setBanner] = useState(null);
  const [previewLogo, setPreviewLogo] = useState(null);
  const [previewBanner, setPreviewBanner] = useState(null);

  useEffect(() => {
    loadData();
  }, [id]);

  async function loadData() {
    setLoading(true);
    try {
      let companyData = null;
      const token = localStorage.getItem("token");

      if (id) {
        const res = await getCompanyById(id);
        companyData = res.data;
      } else if (token) {
        const res = await getMyCompany();
        companyData = res.data;
      }

      setCompany(companyData);

      if (companyData && companyData.owner) {
        const ownerId =
          typeof companyData.owner === "object"
            ? companyData.owner._id
            : companyData.owner;
        const jobsRes = await getJobsByEmployer(ownerId);
        setJobs(jobsRes.data);
      }

      // Load feedbacks for this company
      if (companyData?._id) {
        const fbRes = await getFeedbackByCompany(companyData._id);
        setFeedbacks(Array.isArray(fbRes.data) ? fbRes.data : []);

        // Check if current user already left feedback
        if (token && user?.role === "jobseeker") {
          const checkRes = await checkFeedback(companyData._id);
          setHasFeedback(checkRes.data.hasFeedback);
        }
      }
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  }

  async function submitFeedback(e) {
    e.preventDefault();
    if (feedbackForm.rating === 0) {
      toast.error("Please select a rating");
      return;
    }
    if (!feedbackForm.title.trim()) {
      toast.error("Please add a title");
      return;
    }
    if (!feedbackForm.comment.trim()) {
      toast.error("Please add a comment");
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await submitFeedbackService(company._id, feedbackForm);

      toast.success("Feedback submitted successfully! ✨");
      setHasFeedback(true);
      setFeedbackForm({ rating: 0, title: "", comment: "" });
      // Reload feedbacks
      const fbRes = await getFeedbackByCompany(company._id);
      setFeedbacks(Array.isArray(fbRes.data) ? fbRes.data : []);
    } catch (err) {
      toast.error(err.response?.data?.msg || "Failed to submit feedback");
    } finally {
      setSubmitting(false);
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    if (logo) formData.append("logo", logo);
    if (banner) formData.append("banner", banner);

    try {
      const response = await axios.post(
        "http://localhost:5000/api/company/upload",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );
      alert("Files uploaded successfully!");
      console.log(response.data);
    } catch (error) {
      console.error("Error uploading files:", error);
    }
  };

  // Average rating
  const avgRating =
    feedbacks.length > 0
      ? (
          feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length
        ).toFixed(1)
      : "0.0";

  const isEmployerRole = user?.role === "employer";
  const themeText = isEmployerRole ? "text-employer" : "text-brand";
  const themeBg = isEmployerRole ? "bg-employer" : "bg-brand";
  const themeBgLight = isEmployerRole ? "bg-employer/10" : "bg-brand/10";
  const themeBorderLight = isEmployerRole
    ? "border-employer/10"
    : "border-brand/10";
  const themeGradient = isEmployerRole
    ? "from-employer to-employer-dark"
    : "from-brand to-brand/80";
  const themeShadow = isEmployerRole ? "shadow-employer/20" : "shadow-brand/20";
  const themeBorder = isEmployerRole
    ? "hover:border-employer/20"
    : "hover:border-brand/20";

  if (loading)
    return <div className="p-20 text-center">Loading Profile...</div>;
  if (!company) {
    const isOwner = !id && localStorage.getItem("token");
    return (
      <div className="p-20 text-center max-w-2xl mx-auto">
        <div
          className={`w-20 h-20 ${themeBgLight} ${themeText} rounded-3xl flex items-center justify-center mx-auto mb-6`}
        >
          <Briefcase size={40} />
        </div>
        <h2 className="text-3xl font-black text-gray-900 tracking-tight">
          {isOwner ? "Setup Your Company Profile" : "Profile Not Found"}
        </h2>
        <p className="text-gray-500 mt-4 text-lg">
          {isOwner
            ? "Your company profile is currently empty. Completing your profile helps candidates trust your brand and increases application rates."
            : "This employer hasn't set up their company profile yet."}
        </p>

        {isOwner && (
          <div
            className={`mt-10 p-8 ${themeBgLight} border ${themeBorderLight} rounded-[2rem]`}
          >
            <h4 className="font-bold text-gray-900 mb-2 italic text-sm">
              PRO TIP:
            </h4>
            <p className="text-sm text-gray-600 mb-6 font-medium">
              Companies with logos, banners, and detailed 'About' sections
              receive up to 3x more quality applications.
            </p>
            <Link
              to="/company-edit"
              className={`inline-flex items-center gap-2 bg-gray-900 text-white px-8 py-4 rounded-2xl font-bold hover:${themeBg} transition-all shadow-xl shadow-gray-200`}
            >
              Start Setup Now
              <Star size={18} className="text-yellow-400 fill-yellow-400" />
            </Link>
          </div>
        )}
        {!isOwner && (
          <Link
            to="/jobs"
            className={`mt-6 inline-block ${themeText} font-bold hover:underline`}
          >
            ← Back to Jobs
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="bg-[#F6F9FC] min-h-screen pb-20">
      {/* Banner & Hero Section */}
      <div className="relative">
        <div
          className={`h-64 md:h-80 bg-gradient-to-r ${themeGradient} overflow-hidden`}
        >
          {company.banner && (
            <img
              src={
                company.banner.startsWith("http")
                  ? company.banner
                  : `http://localhost:5000${company.banner}`
              }
              className="w-full h-full object-cover opacity-60"
              alt="Banner"
            />
          )}
        </div>

        <div className="max-w-7xl mx-auto px-6">
          <div className="relative -mt-24 bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
            <div className="p-8 md:p-12 flex flex-col md:flex-row items-center md:items-end gap-8">
              {/* Logo */}
              <div className="w-32 h-32 md:w-40 md:h-40 rounded-3xl bg-white p-2 shadow-2xl shrink-0 -mt-16 border border-gray-100">
                {company.logo ? (
                  <img
                    src={
                      company.logo.startsWith("http")
                        ? company.logo
                        : `http://localhost:5000${company.logo}`
                    }
                    className="w-full h-full object-cover rounded-2xl"
                    alt="Logo"
                  />
                ) : (
                  <div
                    className={`w-full h-full ${themeBg} text-white flex items-center justify-center text-4xl font-bold rounded-2xl`}
                  >
                    {company.name?.charAt(0)}
                  </div>
                )}
              </div>

              {/* Title Info */}
              <div className="flex-1 text-center md:text-left pb-2">
                <div className="flex items-center gap-3 flex-wrap justify-center md:justify-start">
                  <h1 className="text-4xl font-extrabold text-gray-900 leading-tight">
                    {company.name}
                  </h1>
                  {!id && (
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${
                        company.status === "approved"
                          ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                          : company.status === "disapproved"
                            ? "bg-rose-50 text-rose-600 border-rose-200"
                            : "bg-amber-50 text-amber-600 border-amber-200"
                      }`}
                    >
                      {company.status || "pending"}
                    </span>
                  )}
                </div>
                <p className={`${themeText} font-bold text-lg mt-1`}>
                  {company.industry || "Technology Company"}
                </p>

                <div className="flex flex-wrap justify-center md:justify-start gap-5 mt-6 text-sm text-gray-500 font-medium">
                  <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-full">
                    <MapPin size={16} className={themeText} />
                    {company.location || "Location not set"}
                  </div>
                  <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-full">
                    <Users size={16} className={themeText} />
                    {company.employees || 0} Employees
                  </div>
                  <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-full">
                    <Star size={16} className={themeText} />
                    {avgRating} Rating ({feedbacks.length}{" "}
                    {feedbacks.length === 1 ? "review" : "reviews"})
                  </div>
                </div>
              </div>

              {/* CTA */}

              <div className="pb-2">
                {company.website && (
                  <a
                    href={formatWebsiteLink(company.website)}
                    target="_blank"
                    rel="noreferrer"
                    className={`px-8 py-3.5 ${themeBg} text-white font-bold rounded-2xl shadow-lg ${themeShadow} hover:scale-[1.05] transition-transform flex items-center gap-2`}
                  >
                    <Globe size={18} />
                    {formatWebsiteDisplay(company.website)}
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content Grid */}
      <div className="max-w-7xl mx-auto px-6 mt-12 grid lg:grid-cols-3 gap-10">
        {/* Left Column - About + Jobs + Feedback */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-3xl p-10 shadow-lg border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
              About {company.name}
            </h2>
            <div className="text-gray-600 leading-relaxed whitespace-pre-line text-lg">
              {company.about ||
                "No description available for this company yet."}
            </div>
          </div>

          {!id && company.status !== "approved" && (
            <div
              className={`bg-amber-50 border border-amber-200 rounded-3xl p-6 flex items-start gap-4 mb-8`}
            >
              <AlertCircle className="text-amber-500 shrink-0 mt-1" size={24} />
              <div>
                <h4 className="font-bold text-amber-900">
                  {company.status === "pending"
                    ? "Verification Pending"
                    : "Verification Rejected"}
                </h4>
                <p className="text-amber-700 text-sm mt-1">
                  {company.status === "pending"
                    ? "Your company profile is under review. You will be able to post jobs once the admin approves your company."
                    : "Your company verification was rejected. Please update your details or contact support for more information."}
                </p>
              </div>
            </div>
          )}

          {/* Jobs Section */}
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                <Briefcase className={themeText} />
                Latest Opportunities
              </h2>
            </div>

            {jobs.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border-2 border-dashed border-gray-200">
                <p className="text-gray-500">
                  No active job postings at the moment.
                </p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {jobs.map((job) => (
                  <Link
                    key={job._id}
                    to={`/jobs/${job._id}`}
                    className={`bg-white p-6 rounded-3xl shadow-lg border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all group ${themeBorder}`}
                  >
                    <div className="flex justify-between items-start">
                      <h3
                        className={`text-xl font-bold text-gray-900 group-hover:${themeText} transition`}
                      >
                        {job.title}
                      </h3>
                      <span className="bg-gray-100 text-gray-600 text-[10px] uppercase tracking-wider font-bold px-2 py-1 rounded">
                        {job.type}
                      </span>
                    </div>
                    <div className="flex gap-4 mt-3 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        📍 {job.location}
                      </span>
                      <span className="flex items-center gap-1">
                        💰 ₹{job.salary?.toLocaleString() || "Negotiable"}
                      </span>
                    </div>
                    <div className="mt-6 flex justify-between items-center text-sm">
                      <span className="text-gray-400">
                        {new Date(job.createdAt).toLocaleDateString()}
                      </span>
                      <span className="text-brand font-bold underline opacity-0 group-hover:opacity-100 transition">
                        Full Details →
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* ======== FEEDBACK SECTION ======== */}
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                <MessageSquare className={themeText} />
                Reviews & Feedback
              </h2>
              {feedbacks.length > 0 && (
                <div className="flex items-center gap-2 bg-yellow-50 px-4 py-2 rounded-xl">
                  <Star size={16} className="text-yellow-400 fill-yellow-400" />
                  <span className="font-bold text-gray-900">{avgRating}</span>
                  <span className="text-gray-500 text-sm">
                    ({feedbacks.length})
                  </span>
                </div>
              )}
            </div>

            {/* Feedback Form - Only for logged-in Jobseekers */}
            {user?.role === "jobseeker" && !hasFeedback && id && (
              <form
                onSubmit={submitFeedback}
                className="bg-white rounded-3xl p-8 shadow-lg border border-gray-100 mb-8"
              >
                <h3 className="text-lg font-bold text-gray-900 mb-6">
                  Share your experience with {company.name}
                </h3>

                {/* Star Rating */}
                <div className="mb-6">
                  <label className="text-sm font-bold text-gray-700 mb-3 block">
                    Your Rating
                  </label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() =>
                          setFeedbackForm({ ...feedbackForm, rating: star })
                        }
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="transition-transform hover:scale-125"
                      >
                        <Star
                          size={32}
                          className={
                            star <= (hoverRating || feedbackForm.rating)
                              ? "text-yellow-400 fill-yellow-400 drop-shadow-sm"
                              : "text-gray-200"
                          }
                        />
                      </button>
                    ))}
                    {feedbackForm.rating > 0 && (
                      <span className="ml-3 text-sm font-bold text-gray-500 self-center">
                        {feedbackForm.rating === 1 && "Poor"}
                        {feedbackForm.rating === 2 && "Fair"}
                        {feedbackForm.rating === 3 && "Good"}
                        {feedbackForm.rating === 4 && "Very Good"}
                        {feedbackForm.rating === 5 && "Excellent"}
                      </span>
                    )}
                  </div>
                </div>

                {/* Title */}
                <div className="mb-4">
                  <label className="text-sm font-bold text-gray-700 mb-2 block">
                    Review Title
                  </label>
                  <input
                    type="text"
                    placeholder="Sum up your experience in a few words"
                    maxLength={100}
                    value={feedbackForm.title}
                    onChange={(e) =>
                      setFeedbackForm({
                        ...feedbackForm,
                        title: e.target.value,
                      })
                    }
                    className="w-full px-5 py-3.5 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-brand/30 focus:border-brand outline-none transition-all font-medium"
                  />
                </div>

                {/* Comment */}
                <div className="mb-6">
                  <label className="text-sm font-bold text-gray-700 mb-2 block">
                    Your Review
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Tell others about your experience working with or at this company..."
                    maxLength={1000}
                    value={feedbackForm.comment}
                    onChange={(e) =>
                      setFeedbackForm({
                        ...feedbackForm,
                        comment: e.target.value,
                      })
                    }
                    className="w-full px-5 py-3.5 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-brand/30 focus:border-brand outline-none transition-all font-medium resize-none"
                  />
                  <p className="text-xs text-gray-400 mt-1 text-right">
                    {feedbackForm.comment.length}/1000
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-4 bg-brand text-white rounded-2xl font-bold text-lg hover:bg-brand/90 transition-all shadow-lg shadow-brand/20 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Send size={18} />
                  {submitting ? "Submitting..." : "Submit Feedback"}
                </button>
              </form>
            )}

            {/* Already submitted message */}
            {user?.role === "jobseeker" && hasFeedback && id && (
              <div className="bg-green-50 border border-green-200 rounded-2xl p-6 mb-8 text-center">
                <p className="text-green-700 font-bold">
                  ✅ You've already submitted your feedback for this company
                </p>
              </div>
            )}

            {/* Feedback List */}
            {feedbacks.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border-2 border-dashed border-gray-200">
                <MessageSquare
                  size={40}
                  className="text-gray-200 mx-auto mb-4"
                />
                <p className="text-gray-500 font-medium">
                  No reviews yet. Be the first to share your experience!
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {feedbacks.map((fb) => (
                  <div
                    key={fb._id}
                    className="bg-white rounded-3xl p-8 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-brand/10 text-brand rounded-2xl flex items-center justify-center font-bold text-lg">
                          {fb.user?.name?.charAt(0)?.toUpperCase() || "U"}
                        </div>
                        <div>
                          <p className="font-bold text-gray-900">
                            {fb.user?.name || "Anonymous"}
                          </p>
                          <p className="text-xs text-gray-400 font-medium flex items-center gap-1">
                            <Calendar size={12} />
                            {new Date(fb.createdAt).toLocaleDateString(
                              "en-IN",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              },
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            size={16}
                            className={
                              s <= fb.rating
                                ? "text-yellow-400 fill-yellow-400"
                                : "text-gray-200"
                            }
                          />
                        ))}
                      </div>
                    </div>

                    <h4 className="text-lg font-bold text-gray-900 mt-5">
                      {fb.title}
                    </h4>
                    <p className="text-gray-600 leading-relaxed mt-2">
                      {fb.comment}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column - Sidebar Info */}
        <div className="space-y-8">
          <div
            className={`${themeBg} text-white rounded-3xl p-8 shadow-xl ${themeShadow}`}
          >
            <h3 className="text-xl font-bold mb-4">Company Snapshot</h3>
            <div className="space-y-5">
              <div className="flex justify-between items-center py-2 border-b border-white/10">
                <span className="opacity-70 text-sm">Founded</span>
                <span className="font-semibold">
                  {company.founded || "N/A"}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/10">
                <span className="opacity-70 text-sm">Headquarters</span>
                <span className="font-semibold">{company.location}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/10">
                <span className="opacity-70 text-sm">Industry</span>
                <span className="font-semibold">{company.industry}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="opacity-70 text-sm">Status</span>
                <span className="font-semibold flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                  Hiring
                </span>
              </div>
            </div>
          </div>

          {/* Contact Information Card */}
          <div className="bg-white rounded-3xl p-8 shadow-lg border border-gray-100">
            <h3 className="text-xl font-bold text-gray-900 mb-6">
              Contact Details
            </h3>

            <div className="space-y-6">
              <div className="flex gap-4">
                <div
                  className={`w-10 h-10 rounded-xl ${themeBgLight} flex items-center justify-center ${themeText} shrink-0`}
                >
                  <Globe size={20} />
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                    Official Email
                  </p>
                  <p className="text-gray-900 font-semibold break-all">
                    {company.owner?.email ||
                      "contact@" +
                        (company.name?.toLowerCase().replace(/\s/g, "") ||
                          "company") +
                        ".com"}
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div
                  className={`w-10 h-10 rounded-xl ${themeBgLight} flex items-center justify-center ${themeText} shrink-0`}
                >
                  <Users size={20} />
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                    Phone Number
                  </p>
                  <p className="text-gray-900 font-semibold">
                    {company.owner?.mobile || "+91 98765 43210"}
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div
                  className={`w-10 h-10 rounded-xl ${themeBgLight} flex items-center justify-center ${themeText} shrink-0`}
                >
                  <MapPin size={20} />
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                    Office Address
                  </p>
                  <p className="text-gray-900 font-semibold">
                    {company.location}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
