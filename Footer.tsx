import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, Heart, Github, ExternalLink, Sparkles } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Brand & Mission */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-500 flex items-center justify-center text-slate-900 shadow-md">
                <ShieldAlert className="w-5 h-5 font-bold" />
              </div>
              <span className="font-extrabold text-lg text-white tracking-tight">CivicFix AI</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Empowering proactive citizens and municipal authorities with Gemini-powered civic intelligence, automated triage, and verified resolution workflows.
            </p>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800 border border-slate-700 text-[11px] text-emerald-400 font-mono">
              <Sparkles className="w-3 h-3 text-emerald-400" />
              <span>Gemini 3.7 Flash Municipal Engine</span>
            </div>
          </div>

          {/* Quick Navigation */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Platform Navigation</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/issues" className="hover:text-emerald-400 transition-colors">
                  Explore City Issues
                </Link>
              </li>
              <li>
                <Link to="/map" className="hover:text-emerald-400 transition-colors">
                  Geospatial Issue Map
                </Link>
              </li>
              <li>
                <Link to="/report" className="hover:text-emerald-400 transition-colors">
                  Report a Civic Hazard
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-emerald-400 transition-colors">
                  Citizen Dashboard
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-purple-400 transition-colors">
                  Municipal Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Civic Categories */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Issue Categories</h4>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <span className="text-slate-400">Potholes & Roads</span>
              <span className="text-slate-400">Water & Sewage</span>
              <span className="text-slate-400">Solid Waste</span>
              <span className="text-slate-400">Street Lighting</span>
              <span className="text-slate-400">Fallen Trees</span>
              <span className="text-slate-400">Public Property</span>
            </div>
          </div>

          {/* Open Municipal SLA Standards */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Municipal SLA Commitments</h4>
            <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/80 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-400">Critical Hazards:</span>
                <span className="font-semibold text-rose-400">&lt; 12 Hours</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">High Priority:</span>
                <span className="font-semibold text-amber-400">&lt; 48 Hours</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Avg Resolution:</span>
                <span className="font-semibold text-emerald-400">2.1 Days</span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© 2026 CivicFix AI. Open Civic Infrastructure Platform.</p>
          <div className="flex items-center gap-2">
            <span>Built with precision for citizen transparency</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
          </div>
        </div>
      </div>
    </footer>
  );
}
