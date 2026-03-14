import React, { useEffect, useState } from "react";
import { Mail, User, FileText, Award, Lock, ShieldCheck } from "lucide-react";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import { getMe, updateMe, changePassword } from "../services/user.service";
import { getMyResume, uploadResumeFile } from "../services/resume.service";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [resumePath, setResumePath] = useState(null);
  const [file, setFile] = useState(null);
  const [name, setName] = useState("");
  const [skills, setSkills] = useState("");
  const [loading, setLoading] = useState(true);
  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [uploadingResume, setUploadingResume] = useState(false);

  useEffect(() => {
    fetchMe();
  }, []);

  async function fetchMe() {
    try {
      const { data } = await getMe();
      setUser(data);
      setName(data.name || "");
      setSkills(data.skills?.join(", ") || "");

      if (data.role === "jobseeker") {
        try {
          const res = await getMyResume();
          if (res.data) {
            setResumePath(
              res.data.uploadedResumePath ||
              res.data.generatedResumePath ||
              null,
            );
          }
        } catch (e) {
          console.error("Resume fetch failed", e);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function updateProfile(e) {
    e.preventDefault();

    try {
      const skillsArray = skills
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s !== "");
      const { data } = await updateMe({
        name,
        skills: skillsArray,
      });
      setUser(data);
      // Update local storage so data persists across refreshes
      localStorage.setItem("user", JSON.stringify(data));
      // Dispatch event for App.js to catch and update global role/user state
      window.dispatchEvent(new Event("auth-changed"));
      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.error(err.response?.data?.msg || "Failed to update profile");
    }
  }

  async function handleResumeUpload(e) {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (!allowedTypes.includes(selectedFile.type)) {
      return toast.error("Only PDF, DOC, and DOCX formats are allowed");
    }

    setUploadingResume(true);
    try {
      const formData = new FormData();
      formData.append("resumeFile", selectedFile);
      const res = await uploadResumeFile(formData);
      setResumePath(
        res.data.uploadedResumePath || res.data.generatedResumePath || null
      );
      toast.success("Resume uploaded successfully!");
    } catch (err) {
      toast.error(err.response?.data?.msg || "Failed to upload resume");
    } finally {
      setUploadingResume(false);
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      return toast.error("New passwords do not match");
    }

    try {
      await changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      toast.success("Password updated successfully ✨");
      setPasswords({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      toast.error(err.response?.data?.msg || "Failed to change password");
    }
  }

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Loading...</p>
      </div>
    );

  const isEmployer = user?.role === "employer";
  const themeText = isEmployer ? "text-employer" : "text-brand";
  const themeBg = isEmployer ? "bg-employer" : "bg-brand";
  const themeBgLight = isEmployer ? "bg-employer/10" : "bg-brand/10";
  const themeBorder = isEmployer ? "border-employer/30" : "border-brand/30";
  const themeRing = isEmployer
    ? "focus:ring-employer/40"
    : "focus:ring-brand/40";
  const themeFocusBorder = isEmployer
    ? "focus:border-employer"
    : "focus:border-brand";
  const themeGradient = isEmployer
    ? "from-employer/10 to-transparent"
    : "from-brand/10 to-transparent";

  if (!user)
    return (
      <div className="min-h-screen flex items-center justify-center font-bold text-gray-400">
        User not found
      </div>
    );

  return (
    <div className="bg-white min-h-screen py-12">
      <div className="container mx-auto px-6 max-w-5xl">
        {/* PROFILE HEADER CARD */}
        <div
          className={`bg-gradient-to-r ${themeGradient} border border-gray-100 rounded-3xl p-10 mb-10 shadow-sm relative overflow-hidden`}
        >
          <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
            {/* AVATAR */}
            <div
              className={`w-28 h-28 rounded-[2rem] ${themeBgLight} ${themeText} flex items-center justify-center text-5xl font-black border-4 ${themeBorder} flex-shrink-0 shadow-inner`}
            >
              {user.name?.charAt(0)?.toUpperCase() || "U"}
            </div>

            {/* INFO */}
            <div className="flex-1">
              <h1 className="text-4xl font-bold text-gray-900 mb-2">
                {user.name}
              </h1>

              <div className="flex items-center gap-2 text-gray-600 mb-2">
                <Mail className="w-4 h-4" />
                <span>{user.email}</span>
              </div>

              <div className="flex flex-wrap items-center gap-4 mt-4">
                <div className="px-5 py-2.5 bg-white shadow-sm border border-gray-100 text-gray-700 rounded-2xl font-bold text-xs uppercase tracking-widest">
                  <span className={`${themeText}`}>●</span> {user.role} Account
                </div>

                {user.role === "jobseeker" && resumePath && (
                  <a
                    href={
                      resumePath.startsWith("http")
                        ? resumePath
                        : `http://localhost:5000${resumePath}`
                    }
                    target="_blank"
                    rel="noreferrer"
                    className={`flex items-center gap-2 px-5 py-2.5 ${themeBg} text-white shadow-xl shadow-brand/20 rounded-2xl font-bold text-sm tracking-wide hover:opacity-90 transition-all`}
                  >
                    <FileText size={16} /> View Resume
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* GRID LAYOUT */}
        <div className="max-w-3xl mx-auto space-y-8">
          {/* RESUME & CV MANAGEMENT (JOBSEEKER) OR COMPANY DOCS (EMPLOYER) */}
          <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
            <div className="flex items-center gap-3 mb-8">
              <div className={`p-3 ${themeBgLight} ${themeText} rounded-2xl`}>
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-2xl font-black text-gray-900">
                  {isEmployer ? "Company Documents" : "Resume Management"}
                </h2>
                <p className="text-gray-500 text-sm mt-1">
                  {isEmployer
                    ? "Upload your company profile or business resume for candidate reference."
                    : "Upload your CV or build a new one using our templates."}
                </p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className={`p-6 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center text-center hover:${isEmployer ? 'border-employer/40' : 'border-brand/40'} transition-colors bg-gray-50/50`}>
                <FileText size={40} className="text-gray-400 mb-4" />
                <p className="font-bold text-gray-700 mb-2">
                  {isEmployer ? "Upload Profile" : "Upload Resume"}
                </p>
                <p className="text-xs text-gray-500 mb-4 px-4">
                  Supported formats: PDF, DOC, DOCX. Max size 2MB.
                </p>
                {resumePath && (
                  <div className="mb-4 text-xs font-bold text-emerald-600 flex items-center gap-1">
                    <ShieldCheck size={14} /> File is active
                  </div>
                )}
                <label className={`cursor-pointer px-6 py-2.5 ${themeBg} text-white rounded-xl font-bold shadow-md hover:opacity-90 transition-all ${uploadingResume ? 'opacity-50 pointer-events-none' : ''}`}>
                  {uploadingResume ? "Uploading..." : "Browse File"}
                  <input
                    type="file"
                    className="hidden"
                    accept=".pdf,.doc,.docx"
                    onChange={handleResumeUpload}
                    disabled={uploadingResume}
                  />
                </label>
              </div>

              {!isEmployer && (
                <div className="p-6 border border-gray-100 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 bg-white rounded-2xl shadow-sm text-brand font-black text-2xl flex items-center justify-center mb-4">
                    ✨
                  </div>
                  <p className="font-bold text-gray-900 mb-2">Build New CV</p>
                  <p className="text-xs text-gray-600 mb-4 px-4">
                    Create a professional resume in minutes using our automated builder.
                  </p>
                  <Link
                    to="/resume-builder"
                    className="px-6 py-2.5 bg-white border border-brand/20 text-brand rounded-xl font-bold shadow-sm hover:border-brand hover:shadow-md transition-all"
                  >
                    Open CV Builder
                  </Link>
                </div>
              )}

              {isEmployer && (
                <div className="p-6 border border-gray-100 bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 bg-white rounded-2xl shadow-sm text-employer font-black text-2xl flex items-center justify-center mb-4">
                    🏢
                  </div>
                  <p className="font-bold text-gray-900 mb-2">Brand Management</p>
                  <p className="text-xs text-gray-600 mb-4 px-4">
                    Update your company logo, banners, and business profile details.
                  </p>
                  <Link
                    to="/company-edit"
                    className="px-6 py-2.5 bg-white border border-employer/20 text-employer rounded-xl font-bold shadow-sm hover:border-employer hover:shadow-md transition-all"
                  >
                    Edit Business Profile
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* PERSONAL INFORMATION */}
          <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
            <div className="flex items-center gap-3 mb-8">
              <div className={`p-3 ${themeBgLight} ${themeText} rounded-2xl`}>
                <User className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-black text-gray-900">
                Personal Information
              </h2>
            </div>

            <form onSubmit={updateProfile} className="space-y-8">
              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3 ml-1">
                  Full Name
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`w-full p-4 bg-gray-50/50 border border-gray-200 rounded-2xl ${themeFocusBorder} focus:ring-4 ${themeRing} outline-none transition-all font-semibold`}
                  placeholder="Your full name"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Email Address
                </label>
                <input
                  value={user.email}
                  disabled
                  className="w-full p-4 border border-gray-200 rounded-2xl bg-gray-100 text-gray-400 font-semibold cursor-not-allowed"
                />
              </div>

              <button
                className={`w-full py-4 ${themeBg} text-white rounded-2xl font-black text-lg hover:opacity-90 transition-all shadow-lg ${isEmployer ? "shadow-employer/30" : "shadow-brand/30"} active:scale-[0.98]`}
              >
                Save Profile Info
              </button>
            </form>
          </div>

          {/* SKILLS & EXPERTISE */}
          <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
            <div className="flex items-center gap-3 mb-8">
              <div className={`p-3 ${themeBgLight} ${themeText} rounded-2xl`}>
                <Award className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-black text-gray-900">
                Skills & Expertise
              </h2>
            </div>

            <form onSubmit={updateProfile} className="space-y-8">
              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3 ml-1">
                  Your Skills
                </label>
                <input
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  className={`w-full p-4 bg-gray-50/50 border border-gray-200 rounded-2xl ${themeFocusBorder} focus:ring-4 ${themeRing} outline-none transition-all font-semibold`}
                  placeholder="React, Node.js, MongoDB (separate with commas)"
                />
                <p className="text-xs text-gray-500 mt-2">
                  Add your technical skills and expertise. Separate multiple
                  skills with commas.
                </p>
              </div>

              {/* DISPLAY SKILLS */}
              {user.skills && user.skills.length > 0 && (
                <div>
                  <p className="text-sm font-semibold text-gray-700 mb-3">
                    Current Skills:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {user.skills.map((skill, i) => (
                      <span
                        key={i}
                        className={`px-4 py-2 ${themeBgLight} ${themeText} rounded-xl text-sm font-bold border ${themeBorder}`}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <button
                className={`w-full py-4 ${themeBg} text-white rounded-2xl font-black text-lg hover:opacity-90 transition-all shadow-lg ${isEmployer ? "shadow-employer/30" : "shadow-brand/30"} active:scale-[0.98]`}
              >
                Update Changes
              </button>
            </form>
          </div>

          {/* CHANGE PASSWORD */}
          <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
            <div className="flex items-center gap-3 mb-8">
              <div className={`p-3 ${themeBgLight} ${themeText} rounded-2xl`}>
                <Lock className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-black text-gray-900">
                Security Settings
              </h2>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-8">
              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3 ml-1">
                  Current Password
                </label>
                <input
                  type="password"
                  value={passwords.currentPassword}
                  onChange={(e) =>
                    setPasswords({
                      ...passwords,
                      currentPassword: e.target.value,
                    })
                  }
                  className={`w-full p-4 bg-gray-50/50 border border-gray-200 rounded-2xl ${themeFocusBorder} focus:ring-4 ${themeRing} outline-none transition-all font-semibold`}
                  placeholder="••••••••"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3 ml-1">
                    New Password
                  </label>
                  <input
                    type="password"
                    value={passwords.newPassword}
                    onChange={(e) =>
                      setPasswords({
                        ...passwords,
                        newPassword: e.target.value,
                      })
                    }
                    className={`w-full p-4 bg-gray-50/50 border border-gray-200 rounded-2xl ${themeFocusBorder} focus:ring-4 ${themeRing} outline-none transition-all font-semibold`}
                    placeholder="New password"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3 ml-1">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    value={passwords.confirmPassword}
                    onChange={(e) =>
                      setPasswords({
                        ...passwords,
                        confirmPassword: e.target.value,
                      })
                    }
                    className={`w-full p-4 bg-gray-50/50 border border-gray-200 rounded-2xl ${themeFocusBorder} focus:ring-4 ${themeRing} outline-none transition-all font-semibold`}
                    placeholder="Confirm new password"
                  />
                </div>
              </div>

              <button
                className={`w-full py-4 ${themeBg} text-white rounded-2xl font-black text-lg hover:opacity-90 transition-all shadow-lg ${isEmployer ? "shadow-employer/30" : "shadow-brand/30"} active:scale-[0.98] flex items-center justify-center gap-2`}
              >
                <ShieldCheck size={20} />
                Update Password
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
