import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bookmark,
  MapPin,
  Briefcase,
  Calendar,
  ArrowRight,
  Clock,
  AlertCircle,
} from "lucide-react";
import { toast } from "react-toastify";
import { getSavedJobs, unsaveJob } from "../services/savedJobs.service";

export default function SavedJobs() {
  const [savedItems, setSavedItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showConfirm, setShowConfirm] = useState(null); // stores jobId to remove

  useEffect(() => {
    fetchSavedJobs();
  }, []);

  async function fetchSavedJobs() {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const { data } = await getSavedJobs();
      setSavedItems(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error("Failed to load saved jobs");
    } finally {
      setLoading(false);
    }
  }

  async function confirmRemove() {
    if (!showConfirm) return;
    const jobId = showConfirm;

    try {
      await unsaveJob(jobId);
      setSavedItems(savedItems.filter((item) => item.job._id !== jobId));
      toast.success("Job removed from saved items");
    } catch (err) {
      toast.error("Failed to remove job");
    } finally {
      setShowConfirm(null);
    }
  }

  const isExpired = (endDate) => {
    return new Date(endDate) < new Date();
  };

  if (loading)
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand"></div>
      </div>
    );

  return (
    <div className="bg-[#F8FAFC] min-h-screen pb-20 overflow-x-hidden">
      {/* HEADER */}
      <section className="bg-white border-b border-gray-100 pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-brand/10 text-brand rounded-2xl flex items-center justify-center">
              <Bookmark size={24} className="fill-brand" />
            </div>
            <div>
              <h1 className="text-4xl font-black text-gray-900 tracking-tight">
                Saved <span className="text-brand">Posts</span>
              </h1>
              <p className="text-gray-500 font-medium mt-1">
                Keep track of jobs you're interested in for later.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CONTENT */}
      <section className="max-w-7xl mx-auto px-6 py-12">
        {savedItems.length === 0 ? (
          <div className="bg-white rounded-[2rem] border border-gray-100 p-20 text-center shadow-sm">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Bookmark size={40} className="text-gray-300" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900">
              No saved jobs yet
            </h3>
            <p className="text-gray-500 mt-2 max-w-sm mx-auto">
              Browse through featured jobs and click the save icon to keep them
              here.
            </p>
            <Link
              to="/jobs"
              className="inline-flex items-center gap-2 mt-8 bg-gray-900 text-white px-8 py-4 rounded-xl font-bold hover:bg-brand transition-all"
            >
              Explore Jobs <ArrowRight size={18} />
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {savedItems.map((item) => {
              const { job } = item;
              if (!job) return null;
              const expired = isExpired(job.endDate);

              return (
                <div
                  key={item._id}
                  className="bg-white rounded-[2rem] border border-gray-100 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col group"
                >
                  <div className="p-8 flex-1">
                    <div className="flex justify-between items-start mb-6">
                      <div className="w-14 h-14 rounded-2xl border border-gray-100 flex items-center justify-center bg-white overflow-hidden shadow-sm">
                        {job.employer?.logo ? (
                          <img
                            src={
                              job.employer.logo.startsWith("http")
                                ? job.employer.logo
                                : `http://localhost:5000${job.employer.logo}`
                            }
                            alt="logo"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="bg-brand/5 text-brand font-black text-xl">
                            {job.employer?.name?.charAt(0)}
                          </div>
                        )}
                      </div>
                      <button
                        onClick={() => setShowConfirm(job._id)}
                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                        title="Remove from saved"
                      >
                        <AlertCircle size={20} />
                      </button>
                    </div>

                    <Link to={`/jobs/${job._id}`} className="block">
                      <h3 className="text-xl font-bold text-gray-900 group-hover:text-brand transition-colors line-clamp-1 mb-1">
                        {job.title}
                      </h3>
                    </Link>
                    <p className="text-brand font-bold text-sm mb-4">
                      {job.employer?.name}
                    </p>

                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-gray-500 text-sm font-medium">
                        <MapPin size={16} className="text-gray-400" />
                        {job.location}
                      </div>
                      <div className="flex items-center gap-2 text-gray-500 text-sm font-medium">
                        <Briefcase size={16} className="text-gray-400" />
                        {job.type}
                      </div>
                    </div>

                    {expired ? (
                      <div className="mt-6 flex items-center gap-2 text-red-500 bg-red-50 px-4 py-2 rounded-xl text-xs font-bold w-fit">
                        <Clock size={14} /> EXPIRED
                      </div>
                    ) : (
                      <div className="mt-6 flex items-center gap-2 text-green-600 bg-green-50 px-4 py-2 rounded-xl text-xs font-bold w-fit">
                        <Calendar size={14} /> Closes{" "}
                        {new Date(job.endDate).toLocaleDateString()}
                      </div>
                    )}
                  </div>

                  <div className="px-8 py-5 bg-gray-50/50 border-t border-gray-100 flex items-center justify-between">
                    <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                      Saved {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                    <Link
                      to={`/jobs/${job._id}`}
                      className="text-gray-900 font-bold text-sm flex items-center gap-1 hover:text-brand transition-colors"
                    >
                      View Details <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* CONFIRMATION MODAL */}
      {showConfirm && (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] p-10 max-w-md w-full shadow-2xl animate-in zoom-in duration-300">
            <div className="w-20 h-20 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center mx-auto mb-8">
              <AlertCircle size={40} />
            </div>

            <h3 className="text-2xl font-black text-gray-900 text-center mb-3">
              Remove Saved Job?
            </h3>
            <p className="text-gray-500 text-center font-medium leading-relaxed mb-10">
              Are you sure you want to remove this job from your saved items?
              You can always save it again later.
            </p>

            <div className="flex flex-col gap-3">
              <button
                onClick={confirmRemove}
                className="w-full py-4 bg-red-500 text-white rounded-2xl font-bold text-lg hover:bg-red-600 transition-all shadow-lg shadow-red-200"
              >
                Yes, Remove Job
              </button>
              <button
                onClick={() => setShowConfirm(null)}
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
