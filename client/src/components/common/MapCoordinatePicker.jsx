import React, { useState, useEffect, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { LUDHIANA_PRESETS } from '../../constants/categories';
import { LUDHIANA_CONFIG } from '../../constants/cityConfig';
import { Navigation, Check, AlertTriangle } from 'lucide-react';

const createPickerIcon = () => {
  return L.divIcon({
    className: 'picker-marker',
    html: `
      <div style="
        background: radial-gradient(circle, #10B981 0%, #047857 100%);
        width: 32px;
        height: 32px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        border: 2px solid #ffffff;
        box-shadow: 0 4px 10px rgba(0,0,0,0.4);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="width: 10px; height: 10px; background: white; border-radius: 50%; transform: rotate(45deg);"></div>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32]
  });
};

const MapEventsHandler = ({ onLocationSelected, position }) => {
  const map = useMap();

  useMapEvents({
    click(e) {
      onLocationSelected(e.latlng.lat, e.latlng.lng);
    }
  });

  useEffect(() => {
    if (position && !isNaN(position[0]) && !isNaN(position[1])) {
      map.flyTo(position, map.getZoom(), { duration: 0.8 });
    }
  }, [position, map]);

  return null;
};

export const MapCoordinatePicker = ({
  coordinates = [75.8573, 30.9010],
  onChange,
  onAddressSelect
}) => {
  const [detecting, setDetecting] = useState(false);
  const [detectedSuccess, setDetectedSuccess] = useState(false);
  const markerRef = useRef(null);

  const [lng, lat] = coordinates;
  const currentPos = [lat, lng];

  const markerIcon = useMemo(() => createPickerIcon(), []);

  const isOutOfService =
    lat < LUDHIANA_CONFIG.BOUNDING_BOX.minLat ||
    lat > LUDHIANA_CONFIG.BOUNDING_BOX.maxLat ||
    lng < LUDHIANA_CONFIG.BOUNDING_BOX.minLng ||
    lng > LUDHIANA_CONFIG.BOUNDING_BOX.maxLng;

  const handleDetectGPS = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    setDetecting(true);
    setDetectedSuccess(false);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const detectedLng = parseFloat(pos.coords.longitude.toFixed(5));
        const detectedLat = parseFloat(pos.coords.latitude.toFixed(5));

        const inside =
          detectedLat >= LUDHIANA_CONFIG.BOUNDING_BOX.minLat &&
          detectedLat <= LUDHIANA_CONFIG.BOUNDING_BOX.maxLat &&
          detectedLng >= LUDHIANA_CONFIG.BOUNDING_BOX.minLng &&
          detectedLng <= LUDHIANA_CONFIG.BOUNDING_BOX.maxLng;

        if (inside) {
          onChange([detectedLng, detectedLat]);
        } else {
          onChange([75.8573, 30.9010]);
          alert('Current location is outside Ludhiana limits. Pinned to central Ludhiana.');
        }

        setDetecting(false);
        setDetectedSuccess(true);
        setTimeout(() => setDetectedSuccess(false), 3000);
      },
      (err) => {
        console.warn('Geolocation detection error:', err.message);
        onChange([75.8573, 30.9010]);
        setDetecting(false);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const handlePresetSelect = (preset) => {
    onChange(preset.coordinates);
    if (onAddressSelect) {
      onAddressSelect(preset.name);
    }
  };

  const eventHandlers = useMemo(
    () => ({
      dragend() {
        const marker = markerRef.current;
        if (marker != null) {
          const newPos = marker.getLatLng();
          onChange([
            parseFloat(newPos.lng.toFixed(5)),
            parseFloat(newPos.lat.toFixed(5))
          ]);
        }
      }
    }),
    [onChange]
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
          Pin Location on Map
        </label>
        <button
          type="button"
          onClick={handleDetectGPS}
          disabled={detecting}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
        >
          {detecting ? (
            <div className="w-3.5 h-3.5 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
          ) : detectedSuccess ? (
            <Check className="w-3.5 h-3.5 text-emerald-600" />
          ) : (
            <Navigation className="w-3.5 h-3.5 text-emerald-600" />
          )}
          <span>{detecting ? 'Locating...' : detectedSuccess ? 'GPS Pinned' : 'Detect My Location'}</span>
        </button>
      </div>

      {/* Preset Landmark Quick Selector */}
      <div className="flex items-center gap-2">
        <span className="text-[11px] text-slate-400 dark:text-slate-500 font-semibold uppercase flex-shrink-0">
          Landmark:
        </span>
        <select
          onChange={(e) => {
            const found = LUDHIANA_PRESETS.find((p) => p.name === e.target.value);
            if (found) handlePresetSelect(found);
          }}
          className="w-full text-xs py-1.5 px-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="">Select a landmark / ward preset...</option>
          {LUDHIANA_PRESETS.map((p) => (
            <option key={p.name} value={p.name}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      {/* Map Container */}
      <div className="relative rounded-2xl overflow-hidden border border-slate-300 dark:border-slate-700 shadow-sm h-64 z-0">
        <MapContainer
          center={currentPos}
          zoom={14}
          scrollWheelZoom={false}
          className="w-full h-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapEventsHandler
            position={currentPos}
            onLocationSelected={(clickedLat, clickedLng) => {
              onChange([
                parseFloat(clickedLng.toFixed(5)),
                parseFloat(clickedLat.toFixed(5))
              ]);
            }}
          />
          <Marker
            draggable={true}
            eventHandlers={eventHandlers}
            position={currentPos}
            ref={markerRef}
            icon={markerIcon}
          >
            <Popup minWidth={160}>
              <div className="text-xs font-sans text-center">
                <p className="font-bold text-slate-800 dark:text-slate-100">Selected Location</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Drag marker or click to place</p>
                <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono mt-1">
                  {lat.toFixed(4)}, {lng.toFixed(4)}
                </p>
              </div>
            </Popup>
          </Marker>
        </MapContainer>

        <div className="absolute bottom-2 left-2 z-[400] bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[10px] font-mono text-slate-700 dark:text-slate-300 shadow-sm">
          📍 {lat.toFixed(4)}° N, {lng.toFixed(4)}° E
        </div>
      </div>

      {isOutOfService && (
        <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
          <span>Coordinates are outside Ludhiana boundary. Please pin within city limits.</span>
        </div>
      )}

      {/* Manual Lat/Lng Inputs */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-0.5">Latitude (N)</label>
          <input
            type="number"
            step="0.0001"
            value={lat}
            onChange={(e) => onChange([lng, parseFloat(e.target.value) || 30.9010])}
            className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-0.5">Longitude (E)</label>
          <input
            type="number"
            step="0.0001"
            value={lng}
            onChange={(e) => onChange([parseFloat(e.target.value) || 75.8573, lat])}
            className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>
    </div>
  );
};
