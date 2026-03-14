import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import {
  getMyResume,
  buildResume,
  uploadResumeFile,
} from "../services/resume.service";
import { PlusCircle, Trash2, FileText, UploadCloud, Save } from "lucide-react";

export default function ResumeBuilder() {
  const [loading, setLoading] = useState(false);
  const [existingResume, setExistingResume] = useState(null);

  const [personalInfo, setPersonalInfo] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    linkedin: "",
    portfolio: "",
    summary: "",
  });
  const [education, setEducation] = useState([]);
  const [experience, setExperience] = useState([]);
  const [skills, setSkills] = useState("");
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    loadResume();
  }, []);

  async function loadResume() {
    try {
      const res = await getMyResume();
      if (res.data) {
        setExistingResume(res.data);
        if (res.data.personalInfo) setPersonalInfo(res.data.personalInfo);
        if (res.data.education) setEducation(res.data.education);
        if (res.data.experience) setExperience(res.data.experience);
        if (res.data.skills) setSkills(res.data.skills.join(", "));
        if (res.data.projects) setProjects(res.data.projects);
      }
    } catch (err) {
      console.error(err);
    }
  }

  // Handlers for dynamic arrays
  const handleAddEducation = () =>
    setEducation([
      ...education,
      {
        institution: "",
        degree: "",
        startDate: "",
        endDate: "",
        description: "",
      },
    ]);
  const handleRemoveEducation = (index) =>
    setEducation(education.filter((_, i) => i !== index));

  const handleAddExperience = () =>
    setExperience([
      ...experience,
      {
        company: "",
        position: "",
        startDate: "",
        endDate: "",
        description: "",
      },
    ]);
  const handleRemoveExperience = (index) =>
    setExperience(experience.filter((_, i) => i !== index));

  const handleAddProject = () =>
    setProjects([...projects, { title: "", link: "", description: "" }]);
  const handleRemoveProject = (index) =>
    setProjects(projects.filter((_, i) => i !== index));

  const onBuildResume = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const skillsArray = skills
        .split(",")
        .map((k) => k.trim())
        .filter((k) => k);
      const data = {
        personalInfo,
        education,
        experience,
        projects,
        skills: skillsArray,
      };
      const res = await buildResume(data);
      setExistingResume(res.data);
      toast.success("Resume built and saved successfully!");
    } catch (err) {
      toast.error("Failed to build resume");
    } finally {
      setLoading(false);
    }
  };

  const onUploadResume = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const allowed = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (!allowed.includes(file.type)) {
      toast.error("Only PDF, DOC, DOCX allowed");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error("File size limits to 2MB");
      return;
    }

    const formData = new FormData();
    formData.append("resumeFile", file);

    try {
      setLoading(true);
      const res = await uploadResumeFile(formData);
      setExistingResume(res.data);
      toast.success("Resume uploaded successfully!");
    } catch (err) {
      toast.error("Failed to upload resume");
    } finally {
      setLoading(false);
    }
  };

  const getResumeLink = (path) => {
    if (!path) return null;
    return path.startsWith("http") ? path : `http://localhost:5000${path}`;
  };

  return (
    <div className="bg-gray-50 min-h-screen py-10 px-4 md:px-10">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header & Status */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-black text-gray-900">
              CareerHub Resume Builder
            </h1>
            <p className="text-gray-500 mt-2">
              Build a professional resume or upload your own.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            {existingResume?.uploadedResumePath && (
              <a
                href={getResumeLink(existingResume.uploadedResumePath)}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 bg-blue-50 text-blue-600 px-4 py-2 rounded-xl font-bold shadow-sm border border-blue-100 hover:bg-blue-100 transition"
              >
                <FileText size={18} /> View Uploaded Resume
              </a>
            )}
            {existingResume?.generatedResumePath && (
              <a
                href={getResumeLink(existingResume.generatedResumePath)}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 bg-teal-50 text-teal-600 px-4 py-2 rounded-xl font-bold shadow-sm border border-teal-100 hover:bg-teal-100 transition"
              >
                <FileText size={18} /> View Generated PDF
              </a>
            )}

            <label className="flex items-center justify-center gap-2 bg-gray-900 text-white px-4 py-3 rounded-xl font-bold hover:bg-gray-800 transition cursor-pointer shadow-lg">
              <UploadCloud size={18} /> Upload Resume (PDF/DOC)
              <input
                type="file"
                onChange={onUploadResume}
                className="hidden"
                accept=".pdf,.doc,.docx"
              />
            </label>
          </div>
        </div>

        {/* Builder Form */}
        <form onSubmit={onBuildResume} className="space-y-6">
          {/* PERSONAL INFO */}
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-6 border-b pb-4">
              1. Personal Information
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Full Name
                </label>
                <input
                  value={personalInfo.fullName}
                  onChange={(e) =>
                    setPersonalInfo({
                      ...personalInfo,
                      fullName: e.target.value,
                    })
                  }
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand/30 outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  value={personalInfo.email}
                  onChange={(e) =>
                    setPersonalInfo({ ...personalInfo, email: e.target.value })
                  }
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand/30 outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Phone Number
                </label>
                <input
                  value={personalInfo.phone}
                  onChange={(e) =>
                    setPersonalInfo({ ...personalInfo, phone: e.target.value })
                  }
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand/30 outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Address
                </label>
                <input
                  value={personalInfo.address}
                  onChange={(e) =>
                    setPersonalInfo({
                      ...personalInfo,
                      address: e.target.value,
                    })
                  }
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand/30 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  LinkedIn URL
                </label>
                <input
                  value={personalInfo.linkedin}
                  onChange={(e) =>
                    setPersonalInfo({
                      ...personalInfo,
                      linkedin: e.target.value,
                    })
                  }
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand/30 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Portfolio URL
                </label>
                <input
                  value={personalInfo.portfolio}
                  onChange={(e) =>
                    setPersonalInfo({
                      ...personalInfo,
                      portfolio: e.target.value,
                    })
                  }
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand/30 outline-none"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Professional Summary
                </label>
                <textarea
                  rows={4}
                  value={personalInfo.summary}
                  onChange={(e) =>
                    setPersonalInfo({
                      ...personalInfo,
                      summary: e.target.value,
                    })
                  }
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand/30 outline-none"
                  placeholder="A brief summary of your skills and career objectives..."
                ></textarea>
              </div>
            </div>
          </div>

          {/* EDUCATION */}
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
            <div className="flex justify-between items-center mb-6 border-b pb-4">
              <h2 className="text-xl font-bold text-gray-900">2. Education</h2>
              <button
                type="button"
                onClick={handleAddEducation}
                className="flex items-center gap-1 text-sm font-bold bg-brand/10 text-brand px-3 py-1.5 rounded-lg hover:bg-brand/20 transition"
              >
                <PlusCircle size={16} /> Add
              </button>
            </div>

            {education.length === 0 && (
              <p className="text-gray-400 text-sm text-center py-4">
                No education added yet.
              </p>
            )}

            <div className="space-y-6">
              {education.map((edu, i) => (
                <div
                  key={i}
                  className="relative bg-gray-50 p-6 rounded-2xl border border-gray-200"
                >
                  <button
                    type="button"
                    onClick={() => handleRemoveEducation(i)}
                    className="absolute top-4 right-4 text-red-500 hover:text-red-700 bg-red-50 p-2 rounded-lg transition"
                  >
                    <Trash2 size={16} />
                  </button>
                  <div className="grid md:grid-cols-2 gap-4 mt-2">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Institution
                      </label>
                      <input
                        value={edu.institution}
                        onChange={(e) => {
                          const newEdu = [...education];
                          newEdu[i].institution = e.target.value;
                          setEducation(newEdu);
                        }}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg outline-none focus:border-brand"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Degree / Course
                      </label>
                      <input
                        value={edu.degree}
                        onChange={(e) => {
                          const newEdu = [...education];
                          newEdu[i].degree = e.target.value;
                          setEducation(newEdu);
                        }}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg outline-none focus:border-brand"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Start Date
                      </label>
                      <input
                        value={edu.startDate}
                        onChange={(e) => {
                          const newEdu = [...education];
                          newEdu[i].startDate = e.target.value;
                          setEducation(newEdu);
                        }}
                        placeholder="e.g. Aug 2018"
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg outline-none focus:border-brand"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        End Date
                      </label>
                      <input
                        value={edu.endDate}
                        onChange={(e) => {
                          const newEdu = [...education];
                          newEdu[i].endDate = e.target.value;
                          setEducation(newEdu);
                        }}
                        placeholder="e.g. May 2022"
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg outline-none focus:border-brand"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* EXPERIENCE */}
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
            <div className="flex justify-between items-center mb-6 border-b pb-4">
              <h2 className="text-xl font-bold text-gray-900">
                3. Work Experience
              </h2>
              <button
                type="button"
                onClick={handleAddExperience}
                className="flex items-center gap-1 text-sm font-bold bg-brand/10 text-brand px-3 py-1.5 rounded-lg hover:bg-brand/20 transition"
              >
                <PlusCircle size={16} /> Add
              </button>
            </div>

            {experience.length === 0 && (
              <p className="text-gray-400 text-sm text-center py-4">
                No work experience added yet.
              </p>
            )}

            <div className="space-y-6">
              {experience.map((exp, i) => (
                <div
                  key={i}
                  className="relative bg-gray-50 p-6 rounded-2xl border border-gray-200"
                >
                  <button
                    type="button"
                    onClick={() => handleRemoveExperience(i)}
                    className="absolute top-4 right-4 text-red-500 hover:text-red-700 bg-red-50 p-2 rounded-lg transition"
                  >
                    <Trash2 size={16} />
                  </button>
                  <div className="grid md:grid-cols-2 gap-4 mt-2">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Company
                      </label>
                      <input
                        value={exp.company}
                        onChange={(e) => {
                          const newExp = [...experience];
                          newExp[i].company = e.target.value;
                          setExperience(newExp);
                        }}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg outline-none focus:border-brand"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Position
                      </label>
                      <input
                        value={exp.position}
                        onChange={(e) => {
                          const newExp = [...experience];
                          newExp[i].position = e.target.value;
                          setExperience(newExp);
                        }}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg outline-none focus:border-brand"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Start Date
                      </label>
                      <input
                        value={exp.startDate}
                        onChange={(e) => {
                          const newExp = [...experience];
                          newExp[i].startDate = e.target.value;
                          setExperience(newExp);
                        }}
                        placeholder="e.g. Jan 2021"
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg outline-none focus:border-brand"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        End Date
                      </label>
                      <input
                        value={exp.endDate}
                        onChange={(e) => {
                          const newExp = [...experience];
                          newExp[i].endDate = e.target.value;
                          setExperience(newExp);
                        }}
                        placeholder="e.g. Present"
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg outline-none focus:border-brand"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Description
                      </label>
                      <textarea
                        rows={3}
                        value={exp.description}
                        onChange={(e) => {
                          const newExp = [...experience];
                          newExp[i].description = e.target.value;
                          setExperience(newExp);
                        }}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg outline-none focus:border-brand"
                      ></textarea>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* PROJECTS */}
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
            <div className="flex justify-between items-center mb-6 border-b pb-4">
              <h2 className="text-xl font-bold text-gray-900">4. Projects</h2>
              <button
                type="button"
                onClick={handleAddProject}
                className="flex items-center gap-1 text-sm font-bold bg-brand/10 text-brand px-3 py-1.5 rounded-lg hover:bg-brand/20 transition"
              >
                <PlusCircle size={16} /> Add
              </button>
            </div>

            {projects.length === 0 && (
              <p className="text-gray-400 text-sm text-center py-4">
                No projects added yet.
              </p>
            )}

            <div className="space-y-6">
              {projects.map((proj, i) => (
                <div
                  key={i}
                  className="relative bg-gray-50 p-6 rounded-2xl border border-gray-200"
                >
                  <button
                    type="button"
                    onClick={() => handleRemoveProject(i)}
                    className="absolute top-4 right-4 text-red-500 hover:text-red-700 bg-red-50 p-2 rounded-lg transition"
                  >
                    <Trash2 size={16} />
                  </button>
                  <div className="grid md:grid-cols-2 gap-4 mt-2">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Project Title
                      </label>
                      <input
                        value={proj.title}
                        onChange={(e) => {
                          const newProj = [...projects];
                          newProj[i].title = e.target.value;
                          setProjects(newProj);
                        }}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg outline-none focus:border-brand"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Link (Optional)
                      </label>
                      <input
                        value={proj.link}
                        onChange={(e) => {
                          const newProj = [...projects];
                          newProj[i].link = e.target.value;
                          setProjects(newProj);
                        }}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg outline-none focus:border-brand"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Description
                      </label>
                      <textarea
                        rows={2}
                        value={proj.description}
                        onChange={(e) => {
                          const newProj = [...projects];
                          newProj[i].description = e.target.value;
                          setProjects(newProj);
                        }}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg outline-none focus:border-brand"
                      ></textarea>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* SKILLS */}
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-6 border-b pb-4">
              5. Skills
            </h2>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Technical & Soft Skills (Comma separated)
              </label>
              <input
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="e.g. JavaScript, React, Node.js, Leadership"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand/30 outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <button
              type="submit"
              disabled={loading}
              className="bg-brand text-white px-8 py-4 rounded-2xl font-bold text-lg hover:bg-brand/90 transition shadow-xl shadow-brand/20 flex items-center justify-center gap-3 w-full md:w-auto disabled:opacity-50"
            >
              <Save size={20} />
              {loading ? "Generating PDF..." : "Save & Generate PDF"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
