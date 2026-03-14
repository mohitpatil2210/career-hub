const fs = require('fs');

const adminDashboardFile = 'd:\\job_finder_designed 6sem\\job_finder_designed 6sem\\frontend\\src\\pages\\AdminDashboard.js';
let content = fs.readFileSync(adminDashboardFile, 'utf8');

// Global Background & Borders
content = content.replace(/bg-\[#0A1128\]/g, 'bg-slate-50');         // Main background
content = content.replace(/bg-\[#0A1128\]\/90/g, 'bg-slate-50/90');  // Sticky header bg
content = content.replace(/bg-\[#111e36\]/g, 'bg-white');           // Sidebar, cards
content = content.replace(/bg-\[#131f37\]/g, 'bg-white');           // Cards
content = content.replace(/bg-\[#1b2b4d\]/g, 'bg-slate-50');         // Secondary boxes, table headers, hover rows
content = content.replace(/bg-\[#0b1325\]/g, 'bg-slate-100');        // Deeper backgrounds (icons, quotes)
content = content.replace(/border-\[#1e2a45\]/g, 'border-slate-200'); // Standard borders
content = content.replace(/border-\[#2a3a5c\]/g, 'border-slate-300'); // Strong borders
content = content.replace(/divide-\[#1e2a45\]/g, 'divide-slate-200'); // Table row dividers

// Text colors base
content = content.replace(/text-gray-200/g, 'text-slate-800');
content = content.replace(/text-gray-300/g, 'text-slate-600');
content = content.replace(/text-slate-300/g, 'text-slate-600');
content = content.replace(/text-slate-400/g, 'text-slate-500');
content = content.replace(/text-blue-300/g, 'text-blue-600');
content = content.replace(/text-blue-200/g, 'text-blue-700');

// Specific text-white adjustments on containers that are now white/light-gray
// Look for text-white in specific classes.
content = content.replace(/text-lg font-bold text-white/g, 'text-lg font-bold text-slate-800');
content = content.replace(/text-xl font-bold text-white/g, 'text-xl font-bold text-slate-800');
content = content.replace(/text-xs font-bold text-white/g, 'text-xs font-bold text-slate-700');
content = content.replace(/font-bold text-white/g, 'font-bold text-slate-800');
content = content.replace(/text-blue-400/g, 'text-blue-600');
content = content.replace(/text-green-400/g, 'text-emerald-500');

// Menu Buttons normal text color -> slate-600 instead of slate-400
content = content.replace(/hover:bg-slate-800 hover:text-white text-slate-400/g, 'hover:bg-slate-100 hover:text-indigo-600 text-slate-600');
content = content.replace(/text-slate-400 hover:text-blue-400/g, 'text-slate-500 hover:text-blue-600');

// Table text
// "text-white" replaced already with "text-slate-800" for "font-bold text-white"

// Specific gradient backgrounds for the banner note
content = content.replace(/from-\[#1b2b4d\] to-\[#131f37\]/g, 'from-blue-50 to-indigo-50');
content = content.replace(/shadow-blue-900\/10/g, 'shadow-blue-500/10');
// Inside banner note
content = content.replace(/text-white underline decoration-blue-500/g, 'text-slate-900 underline decoration-blue-600');

fs.writeFileSync(adminDashboardFile, content, 'utf8');
console.log('Replacements complete');
