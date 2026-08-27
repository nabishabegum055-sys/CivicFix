import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { issueApi, aiApi } from '../services/api';
import { MapView } from '../components/MapView';
import { AiAnalysisBadge } from '../components/AiAnalysisBadge';
import { DuplicateAlertModal } from '../components/DuplicateAlertModal';
import {
  Upload,
  Sparkles,
  MapPin,
  ShieldAlert,
  Camera,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Info,
  X,
} from 'lucide-react';

export function ReportIssuePage() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Pothole');
  const [address, setAddress] = useState('4th Main Avenue, Downtown Ward 3');
  const [ward, setWard] = useState('Ward 3');
  const [location, setLocation] = useState<[number, number]>([37.7749, -122.4194]); // [lat, lng]
  const [imagePreview, setImagePreview] = useState<string>('https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80');

  // AI & Duplicate State
  const [aiAnalysis, setAiAnalysis] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [duplicates, setDuplicates] = useState<any[]>([]);
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // File Upload Handler
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setImagePreview(base64);
        triggerAiAnalysis(base64, description, category);
      };
      reader.readAsDataURL(file);
    }
  };

  // Trigger Gemini AI Analysis
  const triggerAiAnalysis = async (imgBase64?: string, desc?: string, cat?: string) => {
    try {
      setIsAnalyzing(true);
      const res = await aiApi.analyze({
        imageBase64: imgBase64 || imagePreview,
        description: desc || description,
        category: cat || category,
        title: title,
      });

      if (res.data.success && res.data.analysis) {
        setAiAnalysis(res.data.analysis);
        toast.info('Gemini AI has analyzed your hazard report.');
      }
    } catch (err) {
      console.warn('AI analysis error:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleApplyAiSuggestions = () => {
    if (!aiAnalysis) return;
    if (aiAnalysis.suggestedTitle) setTitle(aiAnalysis.suggestedTitle);
    if (aiAnalysis.suggestedCategory) setCategory(aiAnalysis.suggestedCategory);
    toast.success('Applied AI category and title suggestions.');
  };

  // Pre-check for duplicate issues nearby
  const handlePreSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !address) {
      toast.error('Please fill in title, description, and location.');
      return;
    }

    try {
      setIsSubmitting(true);
      // Query duplicates within 500m
      const dupRes = await issueApi.checkNearbyDuplicates(location[0], location[1], category, 500);

      if (dupRes.data.hasDuplicates && dupRes.data.duplicates.length > 0) {
        setDuplicates(dupRes.data.duplicates);
        setShowDuplicateModal(true);
        setIsSubmitting(false);
        return;
      }

      // No duplicates found, execute direct submit
      await executeSubmit();
    } catch (err: any) {
      toast.error('Error checking nearby reports.');
      setIsSubmitting(false);
    }
  };

  const executeSubmit = async () => {
    try {
      setIsSubmitting(true);
      const res = await issueApi.createIssue({
        title,
        description,
        category,
        address,
        ward,
        latitude: location[0],
        longitude: location[1],
        images: imagePreview ? [imagePreview] : [],
        aiAnalysis: aiAnalysis || undefined,
      });

      toast.success('Civic complaint successfully registered with municipal desk!');
      setShowDuplicateModal(false);
      navigate(`/issues/${res.data.issue._id}`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to submit report.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Duplicate Alert Modal */}
      {showDuplicateModal && (
        <DuplicateAlertModal
          duplicates={duplicates}
          onProceed={() => executeSubmit()}
          onClose={() => setShowDuplicateModal(false)}
          onUpvotedExisting={() => {
            setShowDuplicateModal(false);
            navigate('/issues');
          }}
        />
      )}

      {/* Page Title */}
      <div className="space-y-1">
        <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
          <ShieldAlert className="w-3.5 h-3.5 text-emerald-600" />
          <span>New Civic Complaint</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Report a Public Hazard
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          Provide photographic proof and pinpoint coordinates. Our AI triages severity and routes straight to municipal crews.
        </p>
      </div>

      <form onSubmit={handlePreSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Media & AI Analysis */}
        <div className="lg:col-span-5 space-y-6">
          {/* Photo Upload Area */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                1. Photographic Evidence
              </label>
              {imagePreview && (
                <button
                  type="button"
                  onClick={() => triggerAiAnalysis()}
                  disabled={isAnalyzing}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-200"
                >
                  <Sparkles className={`w-3.5 h-3.5 text-emerald-600 ${isAnalyzing ? 'animate-spin' : ''}`} />
                  <span>{isAnalyzing ? 'Analyzing...' : 'Re-Run AI'}</span>
                </button>
              )}
            </div>

            {imagePreview ? (
              <div className="relative rounded-xl overflow-hidden border border-slate-200 group">
                <img
                  src={imagePreview}
                  alt="Hazard Preview"
                  className="w-full h-52 object-cover"
                />
                <button
                  type="button"
                  onClick={() => setImagePreview('')}
                  className="absolute top-2 right-2 p-1.5 rounded-lg bg-slate-900/80 text-white hover:bg-slate-900 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="absolute bottom-2 left-2 bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded">
                  Geotagged Photo Ready
                </div>
              </div>
            ) : (
              <label className="border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-2xl p-6 flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors bg-slate-50 hover:bg-emerald-50/50">
                <Camera className="w-8 h-8 text-slate-400" />
                <div className="text-xs font-bold text-slate-700">Click to upload or take photo</div>
                <div className="text-[10px] text-slate-400">PNG, JPG, WebP up to 10MB</div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            )}

            {/* Quick Demo Image Selectors */}
            <div className="pt-2 border-t border-slate-100">
              <div className="text-[10px] font-bold text-slate-400 uppercase mb-1.5">Sample Test Photos:</div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const img = 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80';
                    setImagePreview(img);
                    triggerAiAnalysis(img, 'Deep asphalt pothole cavity in downtown lane', 'Pothole');
                  }}
                  className="text-[10px] font-semibold text-slate-700 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 p-1.5 rounded-lg border border-slate-200 truncate"
                >
                  🕳️ Pothole
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const img = 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=800&q=80';
                    setImagePreview(img);
                    triggerAiAnalysis(img, 'Commercial dumpster overflowing with garbage onto pavement', 'Garbage');
                  }}
                  className="text-[10px] font-semibold text-slate-700 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 p-1.5 rounded-lg border border-slate-200 truncate"
                >
                  🗑️ Overflow
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const img = 'https://images.unsplash.com/photo-1541888946425-d0fbb18086f6?auto=format&fit=crop&w=800&q=80';
                    setImagePreview(img);
                    triggerAiAnalysis(img, 'Clean municipal road repair evidence after patch', 'Road Damage');
                  }}
                  className="text-[10px] font-semibold text-slate-700 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 p-1.5 rounded-lg border border-slate-200 truncate"
                >
                  🚧 Repaired Road
                </button>
              </div>
            </div>
          </div>

          {/* AI Analysis Preview Card */}
          {aiAnalysis && (
            <AiAnalysisBadge
              analysis={aiAnalysis}
              onApplySuggestions={handleApplyAiSuggestions}
              isFormReview={true}
            />
          )}
        </div>

        {/* Right Column: Complaint Details & Map Picker */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              2. Hazard Classification & Details
            </h2>

            {/* Category Dropdown */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                >
                  <option value="Pothole">🕳️ Pothole</option>
                  <option value="Road Damage">🚧 Road Damage</option>
                  <option value="Garbage">🗑️ Garbage Overflow</option>
                  <option value="Water Leakage">💧 Water Leakage / Pipeline</option>
                  <option value="Drainage">🌊 Drainage / Clogged Sewer</option>
                  <option value="Broken Streetlight">💡 Broken Streetlight</option>
                  <option value="Electricity">⚡ Exposed Electricity Wire</option>
                  <option value="Fallen Tree">🌳 Fallen Tree / Hazard Bough</option>
                  <option value="Public Property Damage">🏛️ Public Property Damage</option>
                  <option value="Other">⚠️ Other Issue</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Municipal Ward
                </label>
                <input
                  type="text"
                  value={ward}
                  onChange={(e) => setWard(e.target.value)}
                  placeholder="e.g. Ward 3, Central Zone"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                />
              </div>
            </div>

            {/* Title */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Issue Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Deep 8-inch pothole near crosswalk"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Detailed Description & Hazards
              </label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe size, immediate risks to vehicles/pedestrians, and landmarks..."
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-normal text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
              />
            </div>

            {/* Street Address */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Street Address / Landmark
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Corner of 4th Ave and Market St"
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
              />
            </div>

            {/* Interactive Leaflet Location Picker */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                  <span>3. Pin-Point GPS Coordinates</span>
                </label>
                <span className="text-[11px] font-mono text-slate-500">
                  {location[0].toFixed(5)}, {location[1].toFixed(5)}
                </span>
              </div>

              <MapView
                isPickerMode={true}
                selectedLocation={location}
                onLocationSelect={(lat, lng) => setLocation([lat, lng])}
                height="240px"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 mt-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md shadow-emerald-600/20 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <ShieldAlert className="w-4 h-4" />
                  <span>Verify & Submit Complaint</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
