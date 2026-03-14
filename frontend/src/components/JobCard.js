import React from "react";
import { Link } from "react-router-dom";

export default function JobCard({ job, onApply }) {
  return (
    <div className="bg-white border rounded-xl p-6 shadow-sm hover:shadow-xl transition-all duration-200 hover:-translate-y-1">

      {/* Top Section */}
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3">

          {/* Company Logo Placeholder */}
          <div className="w-12 h-12 bg-gray-100 flex items-center justify-center rounded-md text-gray-400 text-xs font-semibold">
            {job.company?.[0] || "C"}
          </div>

          {/* Title + Company */}
          <div>
            <Link
              to={`/jobs/${job._id}`}
              className="text-xl font-semibold text-gray-900 hover:text-blue-600 transition"
            >
              {job.title}
            </Link>

            <div className="text-gray-500 mt-1 text-sm">
              {job.company || "Company"} • {job.location || "Remote"}
            </div>
          </div>
        </div>

        <div className="text-sm text-gray-400">
          {new Date(job.createdAt).toLocaleDateString()}
        </div>
      </div>

      {/* Tags */}
      <div className="flex gap-2 mt-4">
        <span className="px-3 py-1 bg-blue-50 text-blue-600 text-xs rounded-full">
          {job.category || "General"}
        </span>

        {job.type && (
          <span className="px-3 py-1 bg-green-50 text-green-600 text-xs rounded-full">
            {job.type}
          </span>
        )}
      </div>

      {/* Description */}
      <p className="mt-4 text-gray-600 leading-relaxed text-sm">
        {job.description?.slice(0, 150)}...
      </p>

      {/* Buttons */}
      <div className="mt-6 flex gap-3">
        {/* <button
          onClick={() => onApply(job)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition shadow"
        >
          Apply
        </button> */}

        <Link
          to={`/jobs/${job._id}`}
          className="px-4 py-2 border rounded-lg hover:bg-gray-50 transition"
        >
          Details
        </Link>
      </div>
    </div>
  );
}
