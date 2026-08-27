import React, { useState, useEffect } from 'react';
import { issueApi } from '../services/api';
import { Issue } from '../types';
import { MapView } from '../components/MapView';
import { Link } from 'react-router-dom';
import { MapPin, Filter, Layers, ShieldAlert, PlusCircle } from 'lucide-react';

export function IssueMapPage() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');

  useEffect(() => {
    async function loadAllMapIssues() {
      try {
        setLoading(true);
        const res = await issueApi.getIssues({ limit: 100 });
        setIssues(res.data.issues);
      } catch (err) {
        console.warn('Error loading map issues');
      } finally {
        setLoading(false);
      }
    }
    loadAllMapIssues();
  }, []);

  const filteredIssues = issues.filter((i) => {
    const matchCat = selectedCategory === 'All' || i.category === selectedCategory;
    const matchStat = selectedStatus === 'All' || i.status === selectedStatus;
    return matchCat && matchStat;
  });

  const categories = [
    'All',
    'Pothole',
    'Road Damage',
    'Garbage',
    'Water Leakage',
    'Drainage',
    'Broken Streetlight',
    'Electricity',
    'Fallen Tree',
    'Public Property Damage',
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              City Geospatial Incident Map
            </h1>
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
              {filteredIssues.length} Pins
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Interactive map of reported hazards across city wards. Click any marker for issue details.
          </p>
        </div>

        <Link
          to="/report"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Report at My Location</span>
        </Link>
      </div>

      {/* Category Filter Pills */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 text-xs font-bold text-slate-700">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span>Category:</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500 font-semibold">Status:</span>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-2 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold focus:outline-none"
            >
              <option value="All">All Statuses</option>
              <option value="Reported">Reported</option>
              <option value="Verified">Verified</option>
              <option value="Assigned">Assigned</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200/80 text-slate-600'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Map */}
      <div className="bg-white p-2 rounded-3xl border border-slate-200 shadow-sm">
        <MapView
          issues={filteredIssues}
          center={[37.7749, -122.4194]}
          zoom={13}
          height="620px"
        />
      </div>
    </div>
  );
}
