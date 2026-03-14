import React from 'react';
export default function Hero(){ 
  return (
    <section className="card flex flex-col md:flex-row items-center gap-6">
      <div className="flex-1">
        <h1 className="text-3xl font-bold">Find your next great job</h1>
        <p className="mt-3 text-gray-600">Search thousands of jobs, upload your resume, and apply in one click.</p>
        <div className="mt-4 flex gap-3">
          <a href="/jobs" className="px-4 py-2 bg-brand text-white rounded">Browse Jobs</a>
          <a href="/post-job" className="px-4 py-2 border rounded">Post a Job</a>
        </div>
      </div>
      <div className="w-full md:w-80">
        <div className="bg-gradient-to-br from-indigo-50 to-white p-4 rounded-lg">
          <img src="https://images.unsplash.com/photo-1520975919555-0b7a9a6a6f1e?auto=format&fit=crop&w=800&q=60" alt="work" className="rounded" />
        </div>
      </div>
    </section>
  );
}
