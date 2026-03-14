const fs = require('fs');
const file = 'd:\\job_finder_designed 6sem\\job_finder_designed 6sem\\frontend\\src\\pages\\AdminDashboard.js';

let content = fs.readFileSync(file, 'utf8');

// 1. Add state tracking
if (!content.includes('const [previewJobId')) {
    content = content.replace(
        /const \[loading, setLoading\] = useState\(false\);/,
        `const [loading, setLoading] = useState(false);
  const [previewJobId, setPreviewJobId] = useState(null);
  const [previewDevice, setPreviewDevice] = useState("desktop");`
    );
}

// 2. Change the button to open the modal
content = content.replace(
    /<button onClick=\{\(\) => window\.open\(\`\/jobs\/\$\{job\._id\}\`, '_blank'\)\}/,
    '<button onClick={() => setPreviewJobId(job._id)}'
);

// 3. Inject Modal UI before {/* USERS TAB */}
if (!content.includes('PREVIEW MODAL')) {
    content = content.replace(
        /\{\/\* USERS TAB \*\/\}/,
        `{/* PREVIEW MODAL */}
          {previewJobId && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-300">
              <div className="bg-white rounded-3xl shadow-2xl w-[95%] max-h-[95vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-300 border border-slate-200">
                {/* Modal Header */}
                <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                   <div className="flex items-center gap-3">
                     <div className="p-2 bg-blue-100 text-blue-600 rounded-lg shadow-sm">
                       <Eye size={18} />
                     </div>
                     <div>
                       <h3 className="font-bold text-slate-800">Job Details Preview</h3>
                       <p className="text-xs text-slate-500">Frontend render simulation</p>
                     </div>
                   </div>
                   
                   {/* Device Toggles */}
                   <div className="flex items-center gap-1 bg-slate-200 p-1 rounded-xl shadow-inner">
                      <button onClick={() => setPreviewDevice("desktop")} className={\`p-2 rounded-lg flex items-center gap-2 text-xs font-bold transition-all \${previewDevice === "desktop" ? "bg-white shadow border border-slate-200 text-blue-600" : "text-slate-500 hover:text-slate-700"}\`}>
                        <Monitor size={14} /> <span className="hidden md:inline">Desktop</span>
                      </button>
                      <button onClick={() => setPreviewDevice("tablet")} className={\`p-2 rounded-lg flex items-center gap-2 text-xs font-bold transition-all \${previewDevice === "tablet" ? "bg-white shadow border border-slate-200 text-blue-600" : "text-slate-500 hover:text-slate-700"}\`}>
                        <Laptop size={14} /> <span className="hidden md:inline">Tablet</span>
                      </button>
                      <button onClick={() => setPreviewDevice("mobile")} className={\`p-2 rounded-lg flex items-center gap-2 text-xs font-bold transition-all \${previewDevice === "mobile" ? "bg-white shadow border border-slate-200 text-blue-600" : "text-slate-500 hover:text-slate-700"}\`}>
                        <Smartphone size={14} /> <span className="hidden md:inline">Mobile</span>
                      </button>
                   </div>

                   <button onClick={() => setPreviewJobId(null)} className="p-2.5 bg-rose-50 text-rose-500 rounded-xl hover:bg-rose-500 hover:text-white transition-all border border-rose-100 shadow-sm">
                     <XCircle size={20} />
                   </button>
                </div>

                {/* Iframe Container */}
                <div className="flex-1 bg-slate-100 flex justify-center overflow-auto p-4 md:p-8">
                   <div className={\`bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200 transition-all duration-500 mx-auto \${previewDevice === "mobile" ? "w-[375px]" : previewDevice === "tablet" ? "w-[768px]" : "w-full max-w-6xl"}\`}>
                      <div className="w-full h-8 bg-slate-50 border-b border-slate-200 flex items-center px-4 gap-2">
                         <div className="w-3 h-3 rounded-full bg-rose-400"></div>
                         <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                         <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
                         <div className="flex-1 text-center justify-center hidden md:flex">
                           <div className="bg-slate-200 px-32 py-1 rounded-md text-[10px] text-slate-500 font-mono tracking-widest">localhost:3000/jobs/{previewJobId}</div>
                         </div>
                      </div>
                      <iframe 
                        src={\`/jobs/\${previewJobId}\`} 
                        className="w-full"
                        style={{ height: 'calc(95vh - 8rem)' }}
                        title="Job Preview"
                      />
                   </div>
                </div>
              </div>
            </div>
          )}

          {/* USERS TAB */}`
    );
}

fs.writeFileSync(file, content, 'utf8');
console.log('Responsive preview modal attached correctly');
