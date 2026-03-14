const fs = require('fs');
const file = 'd:\\job_finder_designed 6sem\\job_finder_designed 6sem\\frontend\\src\\pages\\AdminDashboard.js';

let content = fs.readFileSync(file, 'utf8');

// 1. Add new icons
content = content.replace(
    /import \{\s*([^}]+)\s*\} from "lucide-react";/s,
    (match, p1) => {
        return 'import { ' + p1 + ',\n  Settings,\n  Monitor,\n  Smartphone,\n  Laptop,\n  FastForward,\n  ToggleLeft,\n  ToggleRight,\n  Radio,\n  Eye\n} from "lucide-react";';
    }
);

// 2. Add 'settings' to tab initial check
content = content.replace(
    /if \(location\.pathname\.includes\("\/jobs\/verify"\)\) return "jobs";/,
    'if (location.pathname.includes("/jobs/verify")) return "jobs";\n    if (location.pathname.includes("/settings")) return "settings";'
);

// 3. Update stats state to include mocked real-time data
content = content.replace(
    /contacts: 0,(\s*)\}/,
    'contacts: 0,\n    activeUsersNow: 85,\n    serverLoad: 32,$1}'
);

// 4. Update the useEffect to add interval for real-time mocking metrics
content = content.replace(
    /useEffect\(\(\) => \{\s*fetchData\(\);\s*\}, \[tab\]\);/,
    `useEffect(() => {
    fetchData();
    // Simulate real-time metrics for activity
    const interval = setInterval(() => {
      setStats(prev => ({
        ...prev,
        activeUsersNow: Math.floor(Math.random() * (120 - 80) + 80),
        serverLoad: Math.floor(Math.random() * (60 - 20) + 20)
      }));
    }, 5000);
    return () => clearInterval(interval);
  }, [tab]);`
);

// 5. Add settings tab to navigation
content = content.replace(
    /<NavSection label="Administration" \/>/g,
    '<NavSection label="System" />\n          <MenuBtn active={tab === "settings"} onClick={() => handleTabChange("settings")} icon={<Settings size={18} />} label="Platform Settings" />\n          <NavSection label="Administration" />'
);

// 6. Update ModernStat for Antigravity Hover Smoothness
content = content.replace(
    /const backgrounds = {/,
    'const shadowColors = {\n    blue: "hover:shadow-blue-500/40",\n    green: "hover:shadow-emerald-500/40",\n    orange: "hover:shadow-amber-500/40",\n    purple: "hover:shadow-purple-500/40",\n  };\n\n  const backgrounds = {'
);

content = content.replace(
    /className=\{\`relative p-6 rounded-2xl bg-gradient-to-tr \$\{backgrounds\[theme\]\} \n    border border-white\/5 shadow-xl hover:-translate-y-1 hover:scale-\[1.01\] transition-all duration-300\`}/s,
    'className={`relative p-6 rounded-2xl bg-gradient-to-tr ${backgrounds[theme]} border border-white/5 shadow-xl hover:-translate-y-2 hover:shadow-2xl ${shadowColors[theme]} transition-all duration-500 ease-out animate-float cursor-default overflow-hidden group`}'
);

// 7. Inject Live Activity Cards into the Dashboard
content = content.replace(
    /\{tab === "dashboard" && \(\n            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">/,
    `{tab === "dashboard" && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {/* LIVE METRICS BANNER */}
              <div className="flex flex-col md:flex-row gap-4 mb-4">
                <div className="flex-1 bg-white border border-slate-200 shadow-sm rounded-2xl p-5 flex items-center justify-between hover:shadow-md transition-shadow">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">
                      <Radio size={14} className="text-emerald-500 animate-pulseFast" /> Live Traffic
                    </div>
                    <div className="text-3xl font-black text-slate-800 flex items-baseline gap-2">
                       {stats.activeUsersNow || 85} <span className="text-sm font-bold text-slate-500 uppercase">Users</span>
                    </div>
                  </div>
                  <div className="w-16 h-10 border-b-2 border-emerald-500 relative flex items-end justify-between px-1">
                     <div className="w-2 bg-emerald-100 rounded-t" style={{height: '40%'}}></div>
                     <div className="w-2 bg-emerald-200 rounded-t" style={{height: '70%'}}></div>
                     <div className="w-2 bg-emerald-300 rounded-t" style={{height: '60%'}}></div>
                     <div className="w-2 bg-emerald-500 rounded-t animate-pulseFast" style={{height: '90%'}}></div>
                  </div>
                </div>

                <div className="flex-1 bg-white border border-slate-200 shadow-sm rounded-2xl p-5 flex items-center justify-between hover:shadow-md transition-shadow">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">
                      <Activity size={14} className="text-blue-500" /> Server Load
                    </div>
                    <div className="text-3xl font-black text-slate-800 flex items-baseline gap-2">
                       {stats.serverLoad || 32}%
                    </div>
                  </div>
                  <div className="flex-1 ml-6 bg-slate-100 h-2 rounded-full overflow-hidden">
                     <div className="h-full bg-blue-500 transition-all duration-1000 ease-out" style={{ width: \`\${stats.serverLoad || 32}%\`}}></div>
                  </div>
                </div>
              </div>`
);

// 8. Add "Preview Details" button into JOBS Verification tab
content = content.replace(
    /<button\s+onClick=\{\(\) =>\s+updateJobStatus\(job\._id, "approve"\)\s+\}\s+className="w-9 h-9/s,
    `<button onClick={() => window.open(\`/jobs/\${job._id}\`, '_blank')} className="w-9 h-9 flex items-center justify-center bg-blue-50 text-blue-500 rounded-lg hover:bg-blue-500 hover:text-white transition-all shadow-sm" title="Preview Job Details">
  <Eye size={18} />
</button>
<button
  onClick={() => updateJobStatus(job._id, "approve")}
  className="w-9 h-9`
);

// 9. Add the SETTINGS tab structural frame right before final \`</main>\`
content = content.replace(
    /\{\/\* USERS TAB \*\/\}/,
    `{/* SETTINGS / PERFORMANCE TAB */}
          {tab === "settings" && (
            <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
               <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
                  <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                    <Laptop className="text-blue-500" /> Frontend Platform Controls
                  </h3>

                  <div className="space-y-6">
                    {/* Toggles */}
                    <div className="p-5 border border-slate-200 rounded-xl flex items-center justify-between hover:shadow-md transition-all group">
                       <div>
                         <div className="font-bold text-slate-800 mb-1">Enable Rich Animations</div>
                         <div className="text-xs text-slate-500">Toggle floating effects and premium transitions application-wide.</div>
                       </div>
                       <ToggleRight size={32} className="text-emerald-500 cursor-pointer group-hover:scale-110 transition-transform" />
                    </div>

                    <div className="p-5 border border-slate-200 rounded-xl flex items-center justify-between hover:shadow-md transition-all group">
                       <div>
                         <div className="font-bold text-slate-800 mb-1">Live Notifications Pipeline</div>
                         <div className="text-xs text-slate-500">Enable WebSocket-based instant notifications for employers and jobseekers.</div>
                       </div>
                       <ToggleLeft size={32} className="text-slate-300 cursor-pointer group-hover:scale-110 transition-transform" />
                    </div>

                    <div className="p-5 border border-slate-200 rounded-xl flex items-center justify-between hover:shadow-md transition-all group">
                       <div>
                         <div className="font-bold text-slate-800 mb-1">Experimental Candidate UI</div>
                         <div className="text-xs text-slate-500">Activate the beta component layout for job listings and details.</div>
                       </div>
                       <ToggleLeft size={32} className="text-slate-300 cursor-pointer group-hover:scale-110 transition-transform" />
                    </div>
                  </div>

                  <hr className="my-8 border-slate-100" />

                  <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                    <FastForward className="text-blue-500" /> Component Performance Diagnostics
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
                       <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Job Feed Render</div>
                       <div className="flex items-end gap-2 mb-2">
                         <span className="text-2xl font-black text-emerald-500">12ms</span>
                         <span className="text-xs text-emerald-600 font-bold mb-1">Excellent</span>
                       </div>
                       <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                           <div className="w-1/4 h-full bg-emerald-500"></div>
                       </div>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
                       <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">API Latency</div>
                       <div className="flex items-end gap-2 mb-2">
                         <span className="text-2xl font-black text-blue-500">84ms</span>
                         <span className="text-xs text-blue-600 font-bold mb-1">Optimal</span>
                       </div>
                       <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                           <div className="w-1/2 h-full bg-blue-500"></div>
                       </div>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
                       <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Asset Delivery</div>
                       <div className="flex items-end gap-2 mb-2">
                         <span className="text-2xl font-black text-amber-500">420ms</span>
                         <span className="text-xs text-amber-600 font-bold mb-1">Warning</span>
                       </div>
                       <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                           <div className="w-[80%] h-full bg-amber-500"></div>
                       </div>
                    </div>
                  </div>

               </div>
            </div>
          )}

          {/* USERS TAB */}`
);

fs.writeFileSync(file, content, 'utf8');
console.log('Script updated successfully');
