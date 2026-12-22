import React, { useState, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';
import { LUDHIANA_CONFIG } from '../../constants/cityConfig';
import { StatusBadge } from './StatusBadge';
import { Filter, Flame, ArrowRight } from 'lucide-react';

const getStatusColor = (status = '') => {
  const s = status.toLowerCase();
  if (s.includes('resolved')) return '#10B981'; // Emerald
  if (s.includes('progress')) return '#3B82F6'; // Blue
  if (s.includes('assigned')) return '#F59E0B'; // Amber
  if (s.includes('reopen')) return '#F97316'; // Orange
  if (s.includes('reject')) return '#64748B'; // Slate
  return '#EF4444'; // Red for submitted
};

const createComplaintMarkerIcon = (status, isEscalated) => {
  const color = getStatusColor(status);
  const pulseClass = isEscalated ? 'animation: pulse 1.5s infinite;' : '';

  return L.divIcon({
    className: 'complaint-pin',
    html: `
      <div style="
        background-color: ${color};
        width: 26px;
        height: 26px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        border: 2px solid #ffffff;
        box-shadow: 0 3px 8px rgba(0,0,0,0.35);
        display: flex;
        align-items: center;
        justify-content: center;
        ${pulseClass}
      ">
        <div style="width: 8px; height: 8px; background: white; border-radius: 50%; transform: rotate(45deg);"></div>
      </div>
    `,
    iconSize: [26, 26],
    iconAnchor: [13, 26],
    popupAnchor: [0, -26]
  });
};

export const ComplaintsMap = ({
  complaints = [],
  height = '500px',
  onMarkerClick = null,
  showFilters = true
}) => {
  const [selectedCategory, setSelectedCategory] = useState('all');

  const filteredComplaints = useMemo(() => {
    if (selectedCategory === 'all') return complaints;
    return complaints.filter((c) => c.category === selectedCategory);
  }, [complaints, selectedCategory]);

  const categories = useMemo(() => {
    const set = new Set(complaints.map((c) => c.category).filter(Boolean));
    return ['all', ...Array.from(set)];
  }, [complaints]);

  return (
    <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-md bg-white dark:bg-slate-900 transition-colors">
      {/* Category Filter Toolbar */}
      {showFilters && categories.length > 1 && (
        <div className="p-3 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
            <Filter className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Filter Issues:</span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-navy-950 dark:bg-emerald-600 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                }`}
              >
                {cat === 'all' ? 'All Issues' : cat}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Leaflet Map */}
      <div style={{ height }} className="relative z-0">
        <MapContainer
          center={LUDHIANA_CONFIG.DEFAULT_COORDINATES.slice().reverse()}
          zoom={13}
          scrollWheelZoom={false}
          className="w-full h-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {filteredComplaints.map((complaint) => {
            const coords = complaint.location?.coordinates;
            if (!coords || coords.length < 2) return null;
            const [lng, lat] = coords;
            if (isNaN(lat) || isNaN(lng)) return null;

            return (
              <Marker
                key={complaint._id || complaint.complaintId}
                position={[lat, lng]}
                icon={createComplaintMarkerIcon(complaint.status, complaint.isEscalated)}
                eventHandlers={{
                  click: () => {
                    if (onMarkerClick) onMarkerClick(complaint);
                  }
                }}
              >
                <Popup minWidth={240}>
                  <div className="p-1 space-y-2 font-sans">
                    <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-700 pb-1.5">
                      <span className="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400">
                        {complaint.complaintId}
                      </span>
                      <StatusBadge status={complaint.status} size="sm" />
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 leading-snug line-clamp-2">
                        {complaint.title}
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                        📍 {complaint.landmark ? `${complaint.landmark}, ` : ''}{complaint.address}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-1 text-[11px]">
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-[10px]">
                        {complaint.category}
                      </span>

                      {complaint.isEscalated && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 rounded-full border border-rose-200 dark:border-rose-800">
                          <Flame className="w-3 h-3 text-rose-600 dark:text-rose-400" />
                          Escalated
                        </span>
                      )}
                    </div>

                    <div className="pt-1 border-t border-slate-100 dark:border-slate-700">
                      <Link
                        to={`/complaints/${complaint._id}`}
                        className="inline-flex items-center justify-center gap-1 w-full py-1.5 rounded-lg bg-navy-950 dark:bg-emerald-600 text-white text-[11px] font-bold hover:bg-navy-900 dark:hover:bg-emerald-700 transition-colors"
                      >
                        <span>View Details</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>

        {/* Status Legend Floating Bar */}
        <div className="absolute bottom-3 right-3 z-[400] bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-md text-[11px] font-medium text-slate-700 dark:text-slate-300 space-y-1">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
            Status
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
            <span>Submitted</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <span>Assigned</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
            <span>In Progress</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span>Resolved</span>
          </div>
        </div>
      </div>
    </div>
  );
};
