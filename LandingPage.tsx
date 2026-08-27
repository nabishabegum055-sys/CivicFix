import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  ShieldAlert,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  MapPin,
  Clock,
  TrendingUp,
  Award,
  Zap,
  Users,
  Building2,
  FileCheck,
  ChevronRight,
} from 'lucide-react';

export function LandingPage() {
  const { demoLoginAs } = useAuth();
  const navigate = useNavigate();

  const handleDemoLaunch = async (role: 'citizen' | 'admin' | 'officer') => {
    await demoLoginAs(role);
    if (role === 'admin') navigate('/admin');
    else if (role === 'officer') navigate('/officer');
    else navigate('/dashboard');
  };

  const categories = [
    { name: 'Potholes & Roads', icon: '🚧', count: '542 Reports', desc: 'Asphalt cavities, craters & lane damage' },
    { name: 'Water & Sewage', icon: '💧', count: '318 Reports', desc: 'Pipeline bursts, drain leaks & water wastage' },
    { name: 'Solid Waste Overflow', icon: '🗑️', count: '489 Reports', desc: 'Commercial dumping & dumpster clearing' },
    { name: 'Street Lighting', icon: '💡', count: '215 Reports', desc: 'Outages, blackouts & faulty lamp poles' },
    { name: 'Arboriculture / Trees', icon: '🌳', count: '142 Reports', desc: 'Fallen boughs, blocked paths & hazard pruning' },
    { name: 'Public Amenities', icon: '🏛️', count: '190 Reports', desc: 'Bus shelter fixtures, benches & park assets' },
  ];

  return (
    <div className="space-y-16 lg:space-y-24 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 lg:pt-20 pb-12 bg-gradient-to-b from-emerald-50/70 via-slate-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/80 border border-emerald-300/80 text-emerald-900 text-xs font-bold shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600 animate-spin" />
                <span>Powered by Gemini 3.7 Flash AI Triage</span>
              </div>

              {/* Display Headline */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-950 tracking-tight leading-[1.1]">
                Report. Track. <br className="hidden sm:inline" />
                <span className="text-emerald-600">
                  Resolve.
                </span>
              </h1>

              {/* Subtitle */}
              <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-normal">
                AI-powered civic issue reporting that connects communities with faster, transparent municipal resolution. Instant hazard classification, duplicate detection, and verified before/after photographic proof.
              </p>

              {/* Primary Call to Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
                <Link
                  to="/report"
                  className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/20 active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  <ShieldAlert className="w-4 h-4" />
                  <span>Report an Issue Now</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/issues"
                  className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm border border-slate-300 shadow-2xs transition-all flex items-center justify-center gap-2"
                >
                  <MapPin className="w-4 h-4 text-emerald-600" />
                  <span>Explore Live Issues</span>
                </Link>
              </div>

              {/* 1-Click Interactive Demo Role Switcher */}
              <div className="pt-4 border-t border-slate-200/80">
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Quick Hackathon Live Demo Portals:
                </div>
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                  <button
                    onClick={() => handleDemoLaunch('citizen')}
                    className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <span>👤 Launch Citizen Portal</span>
                  </button>
                  <button
                    onClick={() => handleDemoLaunch('admin')}
                    className="px-3 py-1.5 rounded-lg bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-900 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <span>🏛️ Launch Admin Triage</span>
                  </button>
                  <button
                    onClick={() => handleDemoLaunch('officer')}
                    className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-900 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <span>👷 Launch Field Officer Desk</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Hero Visual: Real-time AI Municipal Triage Simulation Card */}
            <div className="lg:col-span-5">
              <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-2xl border border-slate-800 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

                <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-rose-500 animate-pulse"></div>
                    <span className="text-xs font-bold tracking-wider text-slate-300 uppercase">
                      Live Municipal Triage Feed
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                    AI Active
                  </span>
                </div>

                <div className="mt-4 space-y-4">
                  {/* Issue Sample Card 1 */}
                  <div className="p-3.5 rounded-2xl bg-slate-800/90 border border-slate-700/80 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-amber-400">#RD-894 • Pothole</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-900/80 text-rose-300 border border-rose-700">
                        Critical (Score 94)
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-100">
                      Severe 8-inch deep crater in right lane
                    </p>
                    <div className="text-[11px] text-slate-400 flex items-center justify-between">
                      <span>4th Main Ave, Ward 3</span>
                      <span className="text-emerald-400 font-semibold">Dispatched to Road Dept</span>
                    </div>
                  </div>

                  {/* Issue Sample Card 2 */}
                  <div className="p-3.5 rounded-2xl bg-slate-800/90 border border-slate-700/80 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-blue-400">#WT-102 • Water Burst</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-900/80 text-amber-300 border border-amber-700">
                        High Priority
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-100">
                      Pressurized main line seam rupture
                    </p>
                    <div className="text-[11px] text-slate-400 flex items-center justify-between">
                      <span>75 Market Street</span>
                      <span className="text-blue-400 font-semibold">Field Crew En Route</span>
                    </div>
                  </div>

                  {/* AI Resolution Proof Banner */}
                  <div className="p-3 rounded-2xl bg-emerald-950/60 border border-emerald-800 text-xs flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-emerald-600 flex items-center justify-center text-white flex-shrink-0">
                      <FileCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-bold text-emerald-300">Photographic Proof Mandate</div>
                      <div className="text-[11px] text-emerald-400/80">Every resolved complaint requires officer geotagged after-photo.</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Statistics Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs text-center">
            <div className="text-3xl sm:text-4xl font-extrabold text-emerald-600">1,482</div>
            <div className="text-xs font-bold text-slate-700 uppercase tracking-wider mt-1">Issues Resolved</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Across 12 City Wards</div>
          </div>
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs text-center">
            <div className="text-3xl sm:text-4xl font-extrabold text-slate-900">2.1 Days</div>
            <div className="text-xs font-bold text-slate-700 uppercase tracking-wider mt-1">Avg Resolution Time</div>
            <div className="text-[11px] text-slate-400 mt-0.5">64% faster than legacy desk</div>
          </div>
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs text-center">
            <div className="text-3xl sm:text-4xl font-extrabold text-amber-500">18.4K</div>
            <div className="text-xs font-bold text-slate-700 uppercase tracking-wider mt-1">Citizen Upvotes & Karma</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Community verified reports</div>
          </div>
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs text-center">
            <div className="text-3xl sm:text-4xl font-extrabold text-purple-600">100%</div>
            <div className="text-xs font-bold text-slate-700 uppercase tracking-wider mt-1">Visual Audit Proof</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Before & After evidence logs</div>
          </div>
        </div>
      </section>

      {/* How CivicFix Works (4 Steps) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            End-to-End Civic Architecture
          </span>
          <h2 className="text-3xl font-extrabold text-slate-950 tracking-tight mt-3">
            How CivicFix AI Operates
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            A seamless municipal loop from instant hazard detection to verified community sign-off.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-3 relative">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-sm">
              01
            </div>
            <h3 className="font-bold text-base text-slate-900">Citizen Snap & Report</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Capture photo evidence and pinpoint geolocation using device GPS or interactive map.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-3 relative">
            <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-800 font-bold flex items-center justify-center text-sm">
              02
            </div>
            <h3 className="font-bold text-base text-slate-900">Gemini AI Triage</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              AI automatically classifies category, hazard severity, department routing, and checks for nearby duplicate reports.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-3 relative">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-800 font-bold flex items-center justify-center text-sm">
              03
            </div>
            <h3 className="font-bold text-base text-slate-900">Officer Work Order</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Municipal admin verifies report and dispatches field crew with live progress tracking and timeline updates.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-3 relative">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-bold flex items-center justify-center text-sm">
              04
            </div>
            <h3 className="font-bold text-base text-slate-900">Verified Resolution</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Officer uploads geotagged after-photo. Citizen receives notification and before/after verification proof.
            </p>
          </div>
        </div>
      </section>

      {/* Civic Issue Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-950 tracking-tight">Civic Issue Categories</h2>
            <p className="text-xs text-slate-600">Track and report common city infrastructure defects</p>
          </div>
          <Link
            to="/issues"
            className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
          >
            <span>View All Categories</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.name}
              to={`/issues?category=${encodeURIComponent(cat.name)}`}
              className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-md transition-all group flex items-start gap-4"
            >
              <span className="text-3xl p-2.5 rounded-xl bg-slate-50 border border-slate-100 group-hover:scale-110 transition-transform">
                {cat.icon}
              </span>
              <div>
                <h3 className="font-bold text-sm text-slate-900 group-hover:text-emerald-700 transition-colors">
                  {cat.name}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">{cat.desc}</p>
                <div className="mt-2 text-[11px] font-bold text-emerald-700 bg-emerald-50 inline-block px-2 py-0.5 rounded">
                  {cat.count}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Ready to Report CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 text-white p-8 sm:p-12 shadow-xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-3 text-center md:text-left max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              See an Issue in Your Neighborhood?
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Take a quick photo, and let CivicFix AI handle the routing, priority calculation, and municipal officer dispatch.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <Link
              to="/report"
              className="px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm text-center shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Report Issue Now</span>
            </Link>
            <Link
              to="/map"
              className="px-6 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm text-center border border-slate-700 transition-all flex items-center justify-center gap-2"
            >
              <MapPin className="w-4 h-4" />
              <span>Open City Map</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
