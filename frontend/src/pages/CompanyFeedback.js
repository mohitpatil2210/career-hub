import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  MessageSquare,
  Star,
  User,
  Calendar,
  Trash2,
  ArrowRight,
} from "lucide-react";
import { toast } from "react-toastify";
import { getMyCompanyFeedback } from "../services/feedback.service";

export default function CompanyFeedback() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDelete, setShowDelete] = useState(null);

  useEffect(() => {
    fetchFeedback();
  }, []);

  async function fetchFeedback() {
    setLoading(true);
    try {
      const { data: json } = await getMyCompanyFeedback();
      setData(json);
    } catch (err) {
      toast.error(err.response?.data?.msg || "Failed to load feedback");
    } finally {
      setLoading(false);
    }
  }

  // Compute average rating
  const avgRating =
    data?.feedbacks?.length > 0
      ? (
          data.feedbacks.reduce((sum, f) => sum + f.rating, 0) /
          data.feedbacks.length
        ).toFixed(1)
      : "0.0";

  const ratingCounts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: data?.feedbacks?.filter((f) => f.rating === star).length || 0,
  }));

  if (loading)
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );

  return (
    <div className="bg-[#F8FAFC] min-h-screen pb-20">
      {/* HEADER */}
      <section className="bg-[#1e1040] pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-purple-500/20 text-purple-300 rounded-2xl flex items-center justify-center">
              <MessageSquare size={24} />
            </div>
            <div>
              <h1 className="text-4xl font-black text-white tracking-tight">
                Company <span className="text-purple-400">Feedback</span>
              </h1>
              <p className="text-purple-300/70 font-medium mt-1">
                See what job seekers think about{" "}
                <span className="text-purple-200 font-bold">
                  {data?.company || "your company"}
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-12">
        {!data?.feedbacks || data.feedbacks.length === 0 ? (
          <div className="bg-white rounded-[2rem] border border-gray-100 p-20 text-center shadow-sm">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <MessageSquare size={40} className="text-gray-300" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900">
              No feedback yet
            </h3>
            <p className="text-gray-500 mt-2 max-w-sm mx-auto">
              Once job seekers leave reviews on your company profile, they will
              appear here.
            </p>
            <Link
              to="/company-profile"
              className="inline-flex items-center gap-2 mt-8 bg-gray-900 text-white px-8 py-4 rounded-xl font-bold hover:bg-purple-600 transition-all"
            >
              View Company Profile <ArrowRight size={18} />
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-10">
            {/* LEFT: Stats Summary */}
            <div className="space-y-6">
              <div className="bg-white rounded-[2rem] border border-gray-100 p-8 shadow-sm text-center">
                <p className="text-6xl font-black text-gray-900">{avgRating}</p>
                <div className="flex justify-center gap-1 mt-3">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      size={22}
                      className={
                        s <= Math.round(parseFloat(avgRating))
                          ? "text-yellow-400 fill-yellow-400"
                          : "text-gray-200"
                      }
                    />
                  ))}
                </div>
                <p className="text-gray-500 font-medium mt-3">
                  Based on{" "}
                  <span className="text-gray-900 font-bold">
                    {data.feedbacks.length}
                  </span>{" "}
                  {data.feedbacks.length === 1 ? "review" : "reviews"}
                </p>
              </div>

              {/* Rating Breakdown */}
              <div className="bg-white rounded-[2rem] border border-gray-100 p-8 shadow-sm">
                <h4 className="font-bold text-gray-900 mb-5">
                  Rating Breakdown
                </h4>
                <div className="space-y-3">
                  {ratingCounts.map(({ star, count }) => {
                    const pct =
                      data.feedbacks.length > 0
                        ? (count / data.feedbacks.length) * 100
                        : 0;
                    return (
                      <div key={star} className="flex items-center gap-3">
                        <span className="text-sm font-bold text-gray-600 w-6 text-right">
                          {star}
                        </span>
                        <Star
                          size={14}
                          className="text-yellow-400 fill-yellow-400"
                        />
                        <div className="flex-1 h-2.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-yellow-400 rounded-full transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-xs text-gray-400 font-bold w-8">
                          {count}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* RIGHT: Feedback List */}
            <div className="lg:col-span-2 space-y-6">
              {data.feedbacks.map((fb) => (
                <div
                  key={fb._id}
                  className="bg-white rounded-[2rem] border border-gray-100 p-8 shadow-sm hover:shadow-lg transition-shadow"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-purple-50 text-purple-500 rounded-2xl flex items-center justify-center font-bold text-lg">
                        {fb.user?.name?.charAt(0)?.toUpperCase() || "U"}
                      </div>
                      <div>
                        <p className="font-bold text-gray-900">
                          {fb.user?.name || "Anonymous"}
                        </p>
                        <p className="text-xs text-gray-400 font-medium">
                          {fb.user?.email}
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

                  <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
                    <span className="flex items-center gap-2 text-xs text-gray-400 font-bold">
                      <Calendar size={14} />
                      {new Date(fb.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
