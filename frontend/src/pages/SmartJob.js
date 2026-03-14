import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getJobs } from "../services/job.service";
import {
  Briefcase,
  MapPin,
  Search,
  Star,
  Zap,
  TrendingUp,
  Sparkles,
  Filter,
} from "lucide-react";

export default function SmartJob() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userSkills, setUserSkills] = useState([]);

  useEffect(() => {
    fetchSmartJobs();
  }, []);

  async function fetchSmartJobs() {
    try {
      // 1. Fetch fresh user context from API
      const { getMe } = require("../services/user.service");
      const userRes = await getMe();
      const freshSkills = userRes.data?.skills || [];
      setUserSkills(freshSkills);

      // 2. Fetch jobs
      const API = require("../services/api").default;
      const { data } = await API.get("/jobs?limit=500");
      const allJobs = data.jobs || [];

      // 3. Smart Matching Logic
      const matched = allJobs.filter((job) => {
        if (!freshSkills.length) return true;
        const jobSkills = job.skills || [];
        return jobSkills.some((js) =>
          freshSkills.some(
            (us) => us.toLowerCase().trim() === js.toLowerCase().trim(),
          ),
        );
      });

      // 4. Sort by match count
      matched.sort((a, b) => {
        const aCount = (a.skills || []).filter((s) =>
          freshSkills.some(
            (us) => us.toLowerCase().trim() === s.toLowerCase().trim(),
          ),
        ).length;
        const bCount = (b.skills || []).filter((s) =>
          freshSkills.some(
            (us) => us.toLowerCase().trim() === s.toLowerCase().trim(),
          ),
        ).length;
        return bCount - aCount;
      });

      setJobs(matched);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* HEADER */}
      <section className="pt-20 pb-16 bg-gradient-to-br from-brand to-brand-dark text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="container mx-auto px-6 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-md rounded-full text-xs font-bold uppercase tracking-widest mb-6">
            <Sparkles size={14} className="text-yellow-300" />
            AI-Powered Matching
          </div>
          <h1 className="text-5xl md:text-6xl font-black mb-6 leading-tight">
            Smart Job <span className="text-teal-200">Matching</span>
          </h1>
          <p className="text-xl text-white/80 max-w-2xl mx-auto font-medium">
            We've analyzed your profile and found the best opportunities that
            match your expertise.
          </p>
        </div>
      </section>

      {/* MATCHED JOBS */}
      <section className="container mx-auto px-6 py-16">
        <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6">
          <div>
            <h2 className="text-3xl font-black text-gray-900">
              Matches For <span className="text-brand">You</span>
            </h2>
            <p className="text-gray-500 mt-1 font-medium italic">
              Found {jobs.length} roles matching your skill set
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm font-bold text-gray-400">
              YOUR SKILLS:
            </span>
            <div className="flex flex-wrap gap-2">
              {userSkills.map((s, i) => (
                <span
                  key={i}
                  className="px-3 py-1 bg-white border border-brand/20 text-brand text-xs font-bold rounded-lg shadow-sm"
                >
                  {s}
                </span>
              ))}
              {!userSkills.length && (
                <span className="text-xs text-amber-500 font-bold">
                  Update profile to improve matches
                </span>
              )}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="w-12 h-12 border-4 border-brand border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-500 font-bold">Matching skills...</p>
          </div>
        ) : jobs.length === 0 ? (
          <div className="bg-white rounded-[2.5rem] p-20 text-center shadow-xl shadow-gray-200/50 border border-gray-100">
            <div className="w-20 h-20 bg-gray-50 rounded-3xl flex items-center justify-center mx-auto mb-6 text-gray-300">
              <Search size={40} />
            </div>
            <h3 className="text-2xl font-black text-gray-900">
              No Direct Matches Found
            </h3>
            <p className="text-gray-500 mt-2 max-w-sm mx-auto font-medium leading-relaxed">
              We couldn't find jobs exactly matching all your skills. Try adding
              more skills to your profile or browse all available jobs.
            </p>
            <Link
              to="/jobs"
              className="mt-8 inline-block px-10 py-4 bg-brand text-white rounded-2xl font-black hover:bg-brand-dark transition-all shadow-lg shadow-brand/20"
            >
              Browse All Jobs
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-2 gap-8 font-jakarta">
            {jobs.map((job) => (
              <JobCard key={job._id} job={job} userSkills={userSkills} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function JobCard({ job, userSkills }) {
  const matchCount = (job.skills || []).filter((s) =>
    userSkills.some((us) => us.toLowerCase().trim() === s.toLowerCase().trim()),
  ).length;

  return (
    <Link
      to={`/jobs/${job._id}`}
      className="group bg-white p-8 rounded-[2.5rem] shadow-xl shadow-gray-200/50 border border-gray-50 hover:border-brand/30 hover:-translate-y-2 transition-all duration-500 relative overflow-hidden"
    >
      {/* Match Badge */}
      <div className="absolute top-0 right-0 p-6">
        <div className="flex items-center gap-1.5 px-4 py-2 bg-green-50 text-green-600 rounded-2xl border border-green-100 font-black text-xs uppercase tracking-tighter">
          <Zap size={14} fill="currentColor" />
          {matchCount} Skills Match
        </div>
      </div>

      <div className="flex gap-6 items-start mb-8">
        <div className="w-20 h-20 rounded-3xl bg-gray-50 border border-gray-100 flex items-center justify-center text-3xl font-black text-brand group-hover:bg-brand group-hover:text-white transition-colors duration-500 shrink-0 shadow-inner">
          {job.employer?.name?.charAt(0).toUpperCase() || "C"}
        </div>
        <div>
          <h3 className="text-2xl font-black text-gray-900 mb-1 group-hover:text-brand transition-colors">
            {job.title}
          </h3>
          <p className="text-gray-500 font-bold flex items-center gap-2">
            <span className="text-brand">@{job.employer?.name}</span>
            <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
            <span className="flex items-center gap-1 opacity-70">
              <MapPin size={14} /> {job.location}
            </span>
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        {job.skills?.map((skill, i) => {
          const isMatch = userSkills.some(
            (us) => us.toLowerCase().trim() === skill.toLowerCase().trim(),
          );
          return (
            <span
              key={i}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                isMatch
                  ? "bg-brand text-white border-brand shadow-md shadow-brand/10"
                  : "bg-gray-50 text-gray-400 border-gray-100"
              }`}
            >
              {skill}
            </span>
          );
        })}
      </div>

      <div className="flex items-center justify-between pt-6 border-t border-gray-50">
        <div className="flex items-center gap-4 text-sm font-bold text-gray-900">
          <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg">
            {job.type}
          </span>
          <span className="text-xl font-black text-brand">
            ₹{job.salary.toLocaleString()}{" "}
            <span className="text-xs uppercase opacity-40">
              /{job.salaryType}
            </span>
          </span>
        </div>
        <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center group-hover:bg-brand group-hover:text-white transition-all">
          <ArrowRight size={20} />
        </div>
      </div>
    </Link>
  );
}

function ArrowRight({ size, ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}
