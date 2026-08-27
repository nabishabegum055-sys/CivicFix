import React, { useEffect, useRef } from 'react';
import { Issue } from '../types';
import L from 'leaflet';
import { MapPin, Navigation } from 'lucide-react';

interface MapViewProps {
  issues?: Issue[];
  selectedLocation?: [number, number]; // [lat, lng]
  onLocationSelect?: (lat: number, lng: number) => void;
  isPickerMode?: boolean;
  center?: [number, number]; // [lat, lng]
  zoom?: number;
  height?: string;
  onIssueClick?: (issue: Issue) => void;
}

export function MapView({
  issues = [],
  selectedLocation,
  onLocationSelect,
  isPickerMode = false,
  center = [37.7749, -122.4194],
  zoom = 13,
  height = '500px',
  onIssueClick,
}: MapViewProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersGroupRef = useRef<L.LayerGroup | null>(null);
  const pickerMarkerRef = useRef<L.Marker | null>(null);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const initialCenter = selectedLocation ? selectedLocation : center;
      const map = L.map(mapContainerRef.current, {
        center: initialCenter,
        zoom: zoom,
        zoomControl: true,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map);

      markersGroupRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;

      // Click to pick location
      if (isPickerMode && onLocationSelect) {
        map.on('click', (e: L.LeafletMouseEvent) => {
          onLocationSelect(e.latlng.lat, e.latlng.lng);
        });
      }
    }

    return () => {
      // cleanup handled if unmounted
    };
  }, []);

  // Update center / picker marker
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (isPickerMode && selectedLocation) {
      const [lat, lng] = selectedLocation;
      if (pickerMarkerRef.current) {
        pickerMarkerRef.current.setLatLng([lat, lng]);
      } else {
        const pinIcon = L.divIcon({
          className: 'custom-picker-pin',
          html: `<div style="background-color: #059669; width: 34px; height: 34px; border-radius: 50%; border: 3px solid white; box-shadow: 0 4px 10px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; color: white; font-size: 16px;">📍</div>`,
          iconSize: [34, 34],
          iconAnchor: [17, 34],
        });

        pickerMarkerRef.current = L.marker([lat, lng], {
          icon: pinIcon,
          draggable: true,
        }).addTo(map);

        pickerMarkerRef.current.on('dragend', (e: any) => {
          const pos = e.target.getLatLng();
          if (onLocationSelect) {
            onLocationSelect(pos.lat, pos.lng);
          }
        });
      }
      map.panTo([lat, lng]);
    }
  }, [selectedLocation, isPickerMode, onLocationSelect]);

  // Update Issues Markers
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersGroup = markersGroupRef.current;
    if (!map || !markersGroup || isPickerMode) return;

    markersGroup.clearLayers();

    issues.forEach((issue) => {
      if (!issue.location?.coordinates) return;
      const [lng, lat] = issue.location.coordinates;

      // Status / Category Color
      let markerColor = '#10b981'; // green for resolved
      if (issue.status === 'Reported') markerColor = '#f59e0b'; // amber
      if (issue.status === 'Verified') markerColor = '#3b82f6'; // blue
      if (issue.status === 'Assigned') markerColor = '#8b5cf6'; // purple
      if (issue.status === 'In Progress') markerColor = '#06b6d4'; // cyan
      if (issue.status === 'Rejected') markerColor = '#ef4444'; // red

      const categoryEmojiMap: Record<string, string> = {
        Pothole: '🕳️',
        'Road Damage': '🚧',
        Garbage: '🗑️',
        'Water Leakage': '💧',
        Drainage: '🌊',
        'Broken Streetlight': '💡',
        Electricity: '⚡',
        'Fallen Tree': '🌳',
        'Public Property Damage': '🏛️',
        Other: '⚠️',
      };

      const emoji = categoryEmojiMap[issue.category] || '⚠️';

      const customIcon = L.divIcon({
        className: 'custom-issue-marker',
        html: `
          <div style="background: ${markerColor}; border: 2.5px solid #ffffff; box-shadow: 0 4px 12px rgba(0,0,0,0.25); border-radius: 50%; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; font-size: 16px; cursor: pointer; transition: transform 0.2s;" onmouseover="this.style.transform='scale(1.15)'" onmouseout="this.style.transform='scale(1)'">
            ${emoji}
          </div>
        `,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });

      const marker = L.marker([lat, lng], { icon: customIcon });

      const popupContent = `
        <div style="font-family: system-ui, sans-serif; padding: 4px; max-width: 240px;">
          ${
            issue.images && issue.images[0]
              ? `<img src="${issue.images[0]}" alt="${issue.title}" style="width: 100%; height: 110px; object-fit: cover; border-radius: 8px; margin-bottom: 8px;" />`
              : ''
          }
          <div style="display: flex; gap: 4px; margin-bottom: 4px; flex-wrap: wrap;">
            <span style="font-size: 10px; font-weight: 700; padding: 2px 6px; border-radius: 4px; background: #f1f5f9; color: #334155;">${issue.category}</span>
            <span style="font-size: 10px; font-weight: 700; padding: 2px 6px; border-radius: 4px; background: ${markerColor}20; color: ${markerColor};">${issue.status}</span>
            <span style="font-size: 10px; font-weight: 700; padding: 2px 6px; border-radius: 4px; background: #fee2e2; color: #991b1b;">${issue.priority}</span>
          </div>
          <h4 style="font-size: 13px; font-weight: 700; color: #0f172a; margin: 0 0 4px 0; line-height: 1.3;">${issue.title}</h4>
          <p style="font-size: 11px; color: #64748b; margin: 0 0 8px 0; line-height: 1.4;">${issue.address}</p>
          <a href="/issues/${issue._id}" style="display: block; text-align: center; font-size: 11px; font-weight: 600; background: #059669; color: white; padding: 6px; border-radius: 6px; text-decoration: none;">View Issue Details →</a>
        </div>
      `;

      marker.bindPopup(popupContent);
      markersGroup.addLayer(marker);
    });
  }, [issues, isPickerMode]);

  const handleLocateMe = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          if (onLocationSelect) {
            onLocationSelect(lat, lng);
          }
          if (mapInstanceRef.current) {
            mapInstanceRef.current.setView([lat, lng], 15);
          }
        },
        (err) => {
          console.warn('Geolocation error:', err.message);
        }
      );
    }
  };

  return (
    <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-inner bg-slate-100">
      <div ref={mapContainerRef} style={{ height, width: '100%' }} className="z-10" />

      {/* Geolocation Button */}
      {isPickerMode && onLocationSelect && (
        <button
          type="button"
          onClick={handleLocateMe}
          className="absolute top-4 right-4 z-20 flex items-center gap-1.5 px-3 py-2 bg-white/95 backdrop-blur-md rounded-xl text-xs font-semibold text-slate-800 shadow-md border border-slate-200 hover:bg-slate-50 active:scale-95 transition-all"
        >
          <Navigation className="w-3.5 h-3.5 text-emerald-600" />
          <span>Locate Me</span>
        </button>
      )}

      {isPickerMode && (
        <div className="absolute bottom-4 left-4 right-4 z-20 pointer-events-none">
          <div className="bg-slate-900/80 backdrop-blur-md text-white text-xs font-medium px-3.5 py-2 rounded-xl text-center shadow-lg pointer-events-auto flex items-center justify-center gap-2">
            <MapPin className="w-4 h-4 text-emerald-400" />
            <span>Click anywhere on the map or drag the pin to pin-point exact hazard location</span>
          </div>
        </div>
      )}
    </div>
  );
}
