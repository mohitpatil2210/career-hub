import React, { useEffect, useState } from "react";
import {
    Calendar,
    Clock,
    User,
    Briefcase,
    Globe,
    MapPin,
    ExternalLink,
    Search,
    Filter,
    ArrowUpDown
} from "lucide-react";
import { toast } from "react-toastify";
import { getMyInterviews } from "../services/interview.service";

export default function Interviews() {
    const [interviews, setInterviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("upcoming"); // upcoming, past, all
    const [searchTerm, setSearchTerm] = useState("");
    const [sortField, setSortField] = useState("date");
    const [sortOrder, setSortOrder] = useState("asc");

    const [selectedInterview, setSelectedInterview] = useState(null);
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

    useEffect(() => {
        fetchInterviews();
    }, []);

    async function fetchInterviews() {
        setLoading(true);
        try {
            const { data } = await getMyInterviews();
            setInterviews(Array.isArray(data) ? data : []);
        } catch (err) {
            toast.error("Failed to load interviews");
        } finally {
            setLoading(false);
        }
    }

    const openDetailsModal = (int) => {
        setSelectedInterview(int);
        setIsDetailsModalOpen(true);
    };

    const closeDetailsModal = () => {
        setSelectedInterview(null);
        setIsDetailsModalOpen(false);
    };

    const filteredInterviews = interviews
        .filter(int => {
            const intDate = new Date(int.date);
            const now = new Date();
            now.setHours(0, 0, 0, 0);

            const matchesFilter =
                filter === "all" ? true :
                    filter === "upcoming" ? intDate >= now :
                        intDate < now;

            const matchesSearch =
                int.jobseeker?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                int.job?.title?.toLowerCase().includes(searchTerm.toLowerCase());

            return matchesFilter && matchesSearch;
        })
        .sort((a, b) => {
            let valA, valB;
            if (sortField === "date") {
                valA = new Date(a.date);
                valB = new Date(b.date);
            } else if (sortField === "candidate") {
                valA = a.jobseeker?.name || "";
                valB = b.jobseeker?.name || "";
            } else {
                valA = a.job?.title || "";
                valB = b.job?.title || "";
            }

            if (valA < valB) return sortOrder === "asc" ? -1 : 1;
            if (valA > valB) return sortOrder === "asc" ? 1 : -1;
            return 0;
        });

    const toggleSort = (field) => {
        if (sortField === field) {
            setSortOrder(sortOrder === "asc" ? "desc" : "asc");
        } else {
            setSortField(field);
            setSortOrder("asc");
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 pt-24 pb-12">
            <div className="container mx-auto px-6 max-w-7xl">
                {/* HEADER */}
                <div className="mb-10">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-1 h-8 bg-employer rounded-full"></div>
                        <span className="text-employer font-bold text-sm uppercase tracking-wider">Management</span>
                    </div>
                    <h1 className="text-4xl font-extrabold text-gray-900">Scheduled <span className="text-employer">Interviews</span></h1>
                    <p className="text-gray-500 mt-2">Track and manage your upcoming candidate schedules.</p>
                </div>

                {/* INTERVIEW ALERTS */}
                {interviews.some(int => {
                    const diff = new Date(int.date).getTime() - new Date().getTime();
                    return diff > 0 && diff < 86400000;
                }) && (
                    <div className="mb-8 bg-gradient-to-r from-amber-500 to-orange-600 rounded-[2rem] p-6 text-white shadow-xl shadow-orange-500/20 flex flex-col md:flex-row items-center justify-between gap-6 animate-pulse">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center">
                                <Clock size={24} className="text-white" />
                            </div>
                            <div>
                                <h3 className="font-black text-lg">Interview Alert!</h3>
                                <p className="text-white/80 font-medium">You have interviews scheduled within the next 24 hours. Get ready!</p>
                            </div>
                        </div>
                        <button className="px-6 py-3 bg-white text-orange-600 font-black rounded-xl hover:bg-orange-50 transition-colors shadow-lg">
                            Prepare Now
                        </button>
                    </div>
                )}

                {/* CONTROLS */}
                <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 mb-8 flex flex-col md:flex-row gap-6 items-center justify-between">
                    <div className="relative w-full md:w-96">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search by candidate or job..."
                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-transparent focus:border-employer/30 focus:bg-white rounded-2xl outline-none transition-all font-medium text-gray-700"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="flex items-center gap-2 bg-gray-100 p-1.5 rounded-2xl w-full md:w-auto">
                        {["upcoming", "past", "all"].map((f) => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`flex-1 md:flex-none px-6 py-2 rounded-xl text-sm font-bold transition-all capitalize ${filter === f ? "bg-white text-employer shadow-sm" : "text-gray-500 hover:text-gray-700"
                                    }`}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                </div>

                {/* TABLE */}
                <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-gray-50/50">
                                    <th className="p-6 cursor-pointer hover:bg-gray-100/50 transition-colors" onClick={() => toggleSort("candidate")}>
                                        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400">
                                            Candidate <ArrowUpDown size={12} />
                                        </div>
                                    </th>
                                    <th className="p-6 cursor-pointer hover:bg-gray-100/50 transition-colors" onClick={() => toggleSort("job")}>
                                        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400">
                                            Job Role <ArrowUpDown size={12} />
                                        </div>
                                    </th>
                                    <th className="p-6 cursor-pointer hover:bg-gray-100/50 transition-colors" onClick={() => toggleSort("date")}>
                                        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400">
                                            Schedule <ArrowUpDown size={12} />
                                        </div>
                                    </th>
                                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-gray-400">Mode & Venue</th>
                                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-gray-400 text-center">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {loading ? (
                                    [1, 2, 3].map(i => (
                                        <tr key={i} className="animate-pulse">
                                            <td colSpan="5" className="p-6"><div className="h-10 bg-gray-100 rounded-xl w-full"></div></td>
                                        </tr>
                                    ))
                                ) : filteredInterviews.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="p-20 text-center">
                                            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                                <Calendar className="text-gray-300" size={32} />
                                            </div>
                                            <h3 className="text-lg font-bold text-gray-900">No interviews found</h3>
                                            <p className="text-gray-500">No scheduled interviews match your current filters.</p>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredInterviews.map((int) => (
                                        <tr key={int._id} className="hover:bg-gray-50/50 transition-colors group">
                                            <td className="p-6">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 bg-employer/10 text-employer rounded-xl flex items-center justify-center font-bold">
                                                        {int.jobseeker?.name?.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <div className="font-bold text-gray-900">{int.jobseeker?.name}</div>
                                                        <div className="text-sm text-gray-500">{int.jobseeker?.email}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-6">
                                                <div className="flex items-center gap-2 font-medium text-gray-700">
                                                    <Briefcase size={16} className="text-gray-400" />
                                                    {int.job?.title}
                                                </div>
                                            </td>
                                            <td className="p-6">
                                                <div className="flex flex-col">
                                                    <div className="flex items-center gap-2 font-bold text-gray-900">
                                                        <Calendar size={16} className="text-employer" />
                                                        {new Date(int.date).toLocaleDateString()}
                                                    </div>
                                                    <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                                                        <Clock size={16} />
                                                        {int.time}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-6">
                                                <div className="flex flex-col gap-1">
                                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase w-fit ${int.type === 'online' ? 'bg-blue-50 text-blue-600' : 'bg-orange-50 text-orange-600'
                                                        }`}>
                                                        {int.type === 'online' ? <Globe size={12} /> : <MapPin size={12} />}
                                                        {int.type}
                                                    </span>
                                                    <div className="text-xs text-gray-600 font-medium max-w-[200px] truncate">
                                                        {int.type === 'online' ? int.meetingLink : int.location}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-6">
                                                <div className="flex items-center justify-center gap-2">
                                                    {int.type === 'online' && int.meetingLink && (
                                                        <a
                                                            href={int.meetingLink}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="p-2.5 bg-employer text-white rounded-xl hover:scale-110 transition-transform shadow-lg shadow-employer/20"
                                                            title="Join Meeting"
                                                        >
                                                            <ExternalLink size={18} />
                                                        </a>
                                                    )}
                                                    <button
                                                        onClick={() => openDetailsModal(int)}
                                                        className="p-2.5 bg-white border border-gray-200 text-gray-500 rounded-xl hover:border-employer hover:text-employer transition-all shadow-sm font-bold text-xs"
                                                    >
                                                        Details
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* DETAILS MODAL */}
            {isDetailsModalOpen && selectedInterview && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="bg-white w-full max-w-xl rounded-[2.5rem] shadow-2xl p-8 border border-white/20 animate-in zoom-in duration-300">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h3 className="text-2xl font-black text-gray-900">Interview Details</h3>
                                <p className="text-gray-500 font-medium">Full assessment overview</p>
                            </div>
                            <button
                                onClick={closeDetailsModal}
                                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                            >
                                <Filter size={24} className="rotate-45" />
                            </button>
                        </div>

                        <div className="space-y-6">
                            {/* CANDIDATE INFO */}
                            <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100">
                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 bg-employer/10 text-employer rounded-2xl flex items-center justify-center font-black text-xl">
                                        {selectedInterview.jobseeker?.name?.charAt(0)}
                                    </div>
                                    <div>
                                        <div className="text-xs font-black text-employer uppercase tracking-widest mb-1">Candidate</div>
                                        <div className="text-xl font-bold text-gray-900">{selectedInterview.jobseeker?.name}</div>
                                        <div className="text-sm text-gray-500 font-medium">{selectedInterview.jobseeker?.email}</div>
                                    </div>
                                </div>
                            </div>

                            {/* ASSESSMENT INFO */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 bg-purple-50 rounded-2xl border border-purple-100">
                                    <div className="text-[10px] font-black text-purple-600 uppercase tracking-widest mb-1">Position</div>
                                    <div className="font-bold text-gray-900 flex items-center gap-2">
                                        <Briefcase size={14} className="text-purple-500" />
                                        {selectedInterview.job?.title}
                                    </div>
                                </div>
                                <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100">
                                    <div className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">Schedule</div>
                                    <div className="font-bold text-gray-900 flex items-center gap-2">
                                        <Calendar size={14} className="text-blue-500" />
                                        {new Date(selectedInterview.date).toLocaleDateString()}
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 bg-yellow-50 rounded-2xl border border-yellow-100">
                                    <div className="text-[10px] font-black text-yellow-600 uppercase tracking-widest mb-1">Time</div>
                                    <div className="font-bold text-gray-900 flex items-center gap-2">
                                        <Clock size={14} className="text-yellow-500" />
                                        {selectedInterview.time}
                                    </div>
                                </div>
                                <div className="p-4 bg-orange-50 rounded-2xl border border-orange-100">
                                    <div className="text-[10px] font-black text-orange-600 uppercase tracking-widest mb-1">Mode</div>
                                    <div className="font-bold text-gray-900 flex items-center gap-2 capitalize">
                                        {selectedInterview.type === 'online' ? <Globe size={14} className="text-orange-500" /> : <MapPin size={14} className="text-orange-500" />}
                                        {selectedInterview.type}
                                    </div>
                                </div>
                            </div>

                            {/* LOCATION / LINK */}
                            <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100">
                                <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
                                    {selectedInterview.type === 'online' ? "Meeting Link" : "Venue Location"}
                                </div>
                                <div className="flex items-center justify-between gap-4">
                                    <span className="font-bold text-gray-800 break-all">
                                        {selectedInterview.type === 'online' ? selectedInterview.meetingLink : selectedInterview.location}
                                    </span>
                                    {selectedInterview.type === 'online' && selectedInterview.meetingLink && (
                                        <a
                                            href={selectedInterview.meetingLink}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="p-2 bg-employer text-white rounded-xl hover:scale-105 transition-all text-xs font-bold"
                                        >
                                            Open Link
                                        </a>
                                    )}
                                </div>
                            </div>

                            {/* ADDITIONAL NOTES (Wait for real field or add placeholder) */}
                            <div className="pt-4">
                                <button
                                    onClick={closeDetailsModal}
                                    className="w-full py-4 bg-gray-900 text-white rounded-2xl font-black shadow-xl hover:scale-[1.02] active:scale-95 transition-all"
                                >
                                    Close Overview
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
