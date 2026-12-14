// src/components/LiveTrackingMap.jsx
import React, { useEffect, useState, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// ============================================
// STORE ORIGIN — 1of1 Coffee, Crossing Mangga, Kidapawan
// ============================================
export const STORE_LAT = 7.0084;
export const STORE_LNG = 125.0893;

// ============================================
// MARKER ICONS
// ============================================
const storeIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41],
});
const driverIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41],
});
const customerIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41],
});
const tempPinIcon = new L.DivIcon({
  className: 'temp-pin-icon',
  html: `<div style="
    background:#fbbf24;
    width:32px;height:32px;
    border-radius:50% 50% 50% 0;
    transform:rotate(-45deg);
    border:3px solid #fff;
    box-shadow:0 4px 12px rgba(0,0,0,0.4);
    display:flex;align-items:center;justify-content:center;
  "><span style="transform:rotate(45deg);font-size:14px;">📍</span></div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

// ============================================
// ROUTE FETCHER (OSRM — free, no key)
// ============================================
export const fetchRoute = async (from, to) => {
  try {
    const url =
      `https://router.project-osrm.org/route/v1/driving/` +
      `${from[1]},${from[0]};${to[1]},${to[0]}` +
      `?overview=full&geometries=geojson`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Routing failed: ${res.status}`);
    const data = await res.json();
    if (!data.routes || data.routes.length === 0) return null;
    const route = data.routes[0];
    return {
      geometry: route.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
      distanceKm: route.distance / 1000,
      durationMin: Math.round(route.duration / 60),
    };
  } catch (err) {
    console.warn('Route fetch failed:', err);
    return null;
  }
};

// ============================================
// AUTO-FIT MAP TO MARKERS
// ============================================
function FitBounds({ points }) {
  const map = useMap();
  const serialized = JSON.stringify(points);
  useEffect(() => {
    const valid = points.filter(p => p && Array.isArray(p) && !isNaN(p[0]) && !isNaN(p[1]));
    if (valid.length === 0) return;
    if (valid.length === 1) {
      map.setView(valid[0], 16);
    } else {
      map.fitBounds(L.latLngBounds(valid), { padding: [50, 50], maxZoom: 16 });
    }
    setTimeout(() => map.invalidateSize(), 200);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serialized, map]);
  return null;
}

// ============================================
// 🔑 CLICK HANDLER — uses useMapEvents (react-leaflet@4)
// This is the fix. `whenCreated` doesn't fire reliably in v4.
// ============================================
function MapClickHandler({ enabled, onPick }) {
  useMapEvents({
    click(e) {
      if (!enabled) return;
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

// ============================================
// RECENTER — triggers map.invalidateSize() when height changes
// ============================================
function InvalidateOnMount() {
  const map = useMap();
  useEffect(() => {
    setTimeout(() => map.invalidateSize(), 100);
    setTimeout(() => map.invalidateSize(), 500);
  }, [map]);
  return null;
}

// ============================================
// MAIN COMPONENT
// ============================================
export default function LiveTrackingMap({
  mode = 'customer',
  order,
  myLocation,
  onPinLocation,
  height = 420,
  showPinButton = false,
}) {
  const [route, setRoute] = useState(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [pinMode, setPinMode] = useState(false);
  const [tempPin, setTempPin] = useState(null);

  const customerPos =
    order?.delivery_lat != null && order?.delivery_lng != null
      ? [Number(order.delivery_lat), Number(order.delivery_lng)]
      : null;

  const driverPos =
    order?.driver_current_lat != null && order?.driver_current_lng != null
      ? [Number(order.driver_current_lat), Number(order.driver_current_lng)]
      : null;

  const storePos = [STORE_LAT, STORE_LNG];

  const routeFrom = mode === 'driver' && myLocation ? myLocation : storePos;
  const routeTo = customerPos || (mode === 'driver' ? null : myLocation);

  // Fetch route
  useEffect(() => {
    if (!routeTo) {
      setRoute(null);
      return;
    }
    let cancelled = false;
    setRouteLoading(true);
    fetchRoute(routeFrom, routeTo)
      .then(r => { if (!cancelled) setRoute(r); })
      .finally(() => { if (!cancelled) setRouteLoading(false); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(routeFrom), JSON.stringify(routeTo)]);

  // Handle map click in pin mode
  const handlePickFromMap = useCallback((lat, lng) => {
    setTempPin([lat, lng]);
  }, []);

  const enablePinMode = () => {
    setPinMode(true);
    setTempPin(null);
  };

  const cancelPin = () => {
    setPinMode(false);
    setTempPin(null);
  };

  const confirmPin = () => {
    if (!tempPin) return;
    if (typeof onPinLocation === 'function') {
      onPinLocation(tempPin[0], tempPin[1]);
    } else {
      console.error('LiveTrackingMap: onPinLocation callback is missing!');
    }
    setPinMode(false);
    setTempPin(null);
  };

  const boundsPoints = [storePos, customerPos, driverPos, myLocation, tempPin].filter(Boolean);
  const center = customerPos || myLocation || storePos;

  return (
    <div className="live-tracking-wrapper" style={{ height, position: 'relative' }}>
      {/* PIN MODE BANNER */}
      {pinMode && (
        <div className="pin-mode-banner">
          📍 Tap the map to drop a pin at your location
        </div>
      )}

      {/* CONTROLS */}
      {showPinButton && onPinLocation && (
        <div className="map-controls">
          {!pinMode ? (
            <button
              type="button"
              className="map-control-btn primary"
              onClick={enablePinMode}
            >
              📍 Pin My Location
            </button>
          ) : (
            <>
              <button
                type="button"
                className="map-control-btn success"
                onClick={confirmPin}
                disabled={!tempPin}
              >
                ✅ Confirm Pin
              </button>
              <button
                type="button"
                className="map-control-btn cancel"
                onClick={cancelPin}
              >
                ✖ Cancel
              </button>
            </>
          )}
        </div>
      )}

      {/* ROUTE INFO */}
      {route && (
        <div className="map-route-info">
          🛣️ <strong>{route.distanceKm.toFixed(1)} km</strong>
          <span className="map-route-sep">·</span>
          ⏱️ <strong>{route.durationMin} min</strong>
          {routeLoading && <span className="map-route-loading"> (updating…)</span>}
        </div>
      )}

      <MapContainer
        center={center}
        zoom={15}
        style={{
          height: '100%',
          width: '100%',
          cursor: pinMode ? 'crosshair' : 'grab',
        }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />

        {/* 🔑 FIX: click handler inside map context */}
        <MapClickHandler enabled={pinMode} onPick={handlePickFromMap} />
        <InvalidateOnMount />
        <FitBounds points={boundsPoints} />

        {/* Store */}
        <Marker position={storePos} icon={storeIcon}>
          <Popup>
            <strong>🏪 1of1 Coffee</strong><br />
            Crossing Mangga, Kidapawan
          </Popup>
        </Marker>

        {/* Customer */}
        {customerPos && !tempPin && (
          <Marker position={customerPos} icon={customerIcon}>
            <Popup>
              <strong>📍 Customer</strong><br />
              {order?.delivery_zone || order?.delivery_address || '—'}
              {order?.delivery_pinned_at && (
                <><br /><small>Pinned: {new Date(order.delivery_pinned_at).toLocaleTimeString()}</small></>
              )}
            </Popup>
          </Marker>
        )}

        {/* Temp pin */}
        {tempPin && (
          <Marker position={tempPin} icon={tempPinIcon}>
            <Popup>📌 New pin — tap Confirm to save</Popup>
          </Marker>
        )}

        {/* Driver live */}
        {driverPos && (
          <Marker position={driverPos} icon={driverIcon}>
            <Popup>
              <strong>🛵 Driver</strong>
              {order?.driver_last_ping && (
                <><br /><small>Updated: {new Date(order.driver_last_ping).toLocaleTimeString()}</small></>
              )}
            </Popup>
          </Marker>
        )}

        {/* My own live GPS (driver mode) */}
        {mode === 'driver' && myLocation && (
          <Marker position={myLocation} icon={driverIcon}>
            <Popup><strong>🚗 You</strong></Popup>
          </Marker>
        )}

        {/* Route */}
        {route?.geometry && (
          <Polyline positions={route.geometry} color="#3b82f6" weight={5} opacity={0.85} />
        )}
      </MapContainer>
    </div>
  );
}