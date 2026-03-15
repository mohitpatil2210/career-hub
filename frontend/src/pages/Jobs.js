import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, MapPin, Briefcase, IndianRupee } from "lucide-react";
import { getJobs, getMyJobs, getCategories, applyToJob } from "../services/job.service";

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [q, setQ] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("");
  const [availableCategories, setAvailableCategories] = useState([]);
  const [applying, setApplying] = useState(null);

  useEffect(() => {
    fetchJobs();
    fetchCategories();
  }, [q, location, category]);

  const handleEasyApply = async (job) => {
    const userString = localStorage.getItem("user");
    if (!userString) {
      alert("Please login to apply.");
      window.location.href = "/login";
      return;
    }

    const user = JSON.parse(userString);
    if (user.role !== "jobseeker") {
      alert("Only jobseekers can apply for jobs.");
      return;
    }

    setApplying(job._id);
    try {
      await applyToJob(job._id, {
        coverLetter: "Applied via Easy Apply",
        mobile: user.mobile || "Not Provided"
      });
      alert(`Applied successfully to ${job.title}!`);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.msg || "Failed to apply. Have you built your resume?");
    } finally {
      setApplying(null);
    }
  };

  async function fetchCategories() {
    try {
      const { data } = await getCategories();
      setAvailableCategories(data || []);
    } catch (err) {
      console.error("Failed to fetch categories", err);
    }
  }

  async function fetchJobs() {
    const params = {};
    if (q) params.q = q;
    if (location) params.location = location;
    if (category) params.category = category;

    try {
      const user = JSON.parse(localStorage.getItem("user") || "null");
      if (user?.role === "employer") {
        const { data } = await getMyJobs();
        // Frontend filtering if backend doesn't support params for getMyJobs
        let list = Array.isArray(data) ? data : [];
        if (q)
          list = list.filter((j) =>
            j.title.toLowerCase().includes(q.toLowerCase()),
          );
        if (location)
          list = list.filter((j) =>
            j.location.toLowerCase().includes(location.toLowerCase()),
          );
        if (category)
          list = list.filter((j) =>
            j.category.toLowerCase().includes(category.toLowerCase()),
          );
        setJobs(list);
      } else {
        const { data } = await getJobs(params);
        setJobs(data.jobs || []);
      }
    } catch (err) {
      console.error(err);
    }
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
          alt={employer?.name}
          className="w-12 h-12 rounded-xl object-cover border"
        />
      );
    }

    const letter = employer?.name?.charAt(0)?.toUpperCase() || "C";

    return (
      <div className="w-12 h-12 rounded-xl bg-brand/20 text-brand flex items-center justify-center font-bold text-lg">
        {letter}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* HERO SECTION */}
      <section className="bg-gradient-to-br from-teal-50 via-white to-cyan-50 pt-16 pb-12">
        <div className="container mx-auto px-6">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Explore <span className="text-brand">Featured Jobs</span>
          </h1>
          <p className="text-gray-600 text-lg mb-8">
            Find your perfect job opportunity from thousands of listings
          </p>

          {/* SEARCH FILTERS */}
          <div className="grid md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3.5 text-gray-400 w-5 h-5" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Job title or keyword..."
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:border-brand focus:ring-2 focus:ring-brand/40 outline-none transition"
              />
            </div>

            <div className="relative">
              <MapPin className="absolute left-3 top-3.5 text-gray-400 w-5 h-5" />
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Location"
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:border-brand focus:ring-2 focus:ring-brand/40 outline-none transition"
              />
            </div>

            <div className="relative">
              <Briefcase className="absolute left-3 top-3.5 text-gray-400 w-5 h-5" />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:border-brand focus:ring-2 focus:ring-brand/40 outline-none transition appearance-none bg-white"
              >
                <option value="">All Categories</option>
                {availableCategories.map((cat, i) => (
                  <option key={i} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <button className="px-6 py-3 bg-brand text-white rounded-xl font-semibold hover:bg-brand/90 transition">
              Search
            </button>
          </div>
        </div>
      </section>

      {/* JOBS GRID */}
      <section className="container mx-auto px-6 py-16">
        {jobs.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">
              No jobs found. Try adjusting your filters.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {jobs.map((job) => (
              <Link
                key={job._id}
                to={`/jobs/${job._id}`}
                className="group bg-white border border-gray-200 rounded-2xl p-6 shadow hover:shadow-lg hover:-translate-y-1 transition duration-300"
              >
                {/* Company Info */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex gap-3 flex-1">
                    <CompanyLogo employer={job.employer} />
                    <div>
                      <h3 className="font-semibold text-gray-900 group-hover:text-brand transition">
                        {job.title}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {job.employer?.name}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Location */}
                <div className="flex items-center gap-2 text-gray-600 text-sm mb-3">
                  <MapPin className="w-4 h-4" />
                  <span>{job.location}</span>
                </div>

                {/* Badges */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {job.type && (
                    <span className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded-full font-medium">
                      {job.type}
                    </span>
                  )}
                  {job.remote && (
                    <span className="px-3 py-1 text-xs bg-green-100 text-green-700 rounded-full font-medium">
                      Remote
                    </span>
                  )}
                </div>

                {/* Salary */}
                {job.salary && (
                  <div className="flex items-center gap-2 text-brand font-semibold mb-4">
                    <IndianRupee className="w-4 h-4" />
                    <span>{job.salary}</span>
                  </div>
                )}

                {/* Description Preview */}
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {job.description?.substring(0, 100)}...
                </p>

                {/* Skills */}
                {job.skills && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {job.skills.slice(0, 3).map((skill, i) => (
                      <span
                        key={i}
                        className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}

                {/* Easy Apply Button */}
                <div className="flex gap-2 mt-auto">
                   <button 
                    disabled={applying === job._id}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleEasyApply(job);
                    }}
                    className={`flex-1 py-2.5 ${applying === job._id ? 'bg-gray-400' : 'bg-brand'} text-white rounded-xl font-bold hover:bg-brand/90 transition shadow-lg shadow-brand/20 active:scale-95 text-xs uppercase tracking-wider flex items-center justify-center`}
                  >
                    {applying === job._id ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      "Easy Apply"
                    )}
                  </button>
                  <button className="p-2.5 bg-gray-50 text-gray-400 rounded-xl hover:text-brand hover:bg-brand/10 transition border border-gray-100">
                    <Search size={18} />
                  </button>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
