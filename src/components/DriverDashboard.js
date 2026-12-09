// src/components/DriverDashboard.js
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { supabase } from '../supabaseClient';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { createWorker } from 'tesseract.js';
import './DriverDashboard.css';

import L from 'leaflet';
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({ iconRetinaUrl, iconUrl, shadowUrl });

// ============================================
// STORE ORIGIN — 1of1 Coffee, Crossing Mangga, Kidapawan
// Update these if the store moves.
// ============================================
const STORE_LAT = 7.0084;
const STORE_LNG = 125.0893;

// ============================================
// MARKER ICONS
// ============================================
const driverIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
});
const customerIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
});
const storeIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
});

// ============================================
// ICONS
// ============================================
const LogOutIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>);

const MapPinIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>);

const TruckIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>);

const PhoneIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>);

const NavigationIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>);

const CameraIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>);

const KeyIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>);

const RefreshIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>);

// ============================================
// GEOCODING FALLBACK (Nominatim / OpenStreetMap)
// ============================================
const geocodeAddress = async (address) => {
  if (!address) return null;
  try {
    const q = encodeURIComponent(`${address}, Kidapawan City, Cotabato, Philippines`);
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${q}&format=json&limit=1`,
      { headers: { Accept: 'application/json' } }
    );
    const data = await res.json();
    if (data[0]) {
      return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
    }
  } catch (e) {
    console.warn('Geocode failed:', e);
  }
  return null;
};

// ============================================
// FETCH DRIVING ROUTE FROM OSRM (free, no API key)
// ============================================
const fetchRoute = async (from, to) => {
  try {
    const url =
      `https://router.project-osrm.org/route/v1/driving/` +
      `${from[1]},${from[0]};${to[1]},${to[0]}` +
      `?overview=full&geometries=geojson&steps=true`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Routing failed: ${res.status}`);
    const data = await res.json();
    if (!data.routes || data.routes.length === 0) throw new Error('No route found');

    const route = data.routes[0];
    // OSRM returns [lng, lat] — Leaflet needs [lat, lng]
    const geometry = route.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
    const steps = (route.legs?.[0]?.steps || []).map((s) => ({
      instruction: s.name
        ? `${s.maneuver?.type || 'Continue'} on ${s.name}`
        : s.maneuver?.type || 'Continue',
      distance: s.distance,
      duration: s.duration,
      type: s.maneuver?.type,
      modifier: s.maneuver?.modifier,
    }));

    return {
      geometry,
      distanceKm: route.distance / 1000,
      durationMin: Math.round(route.duration / 60),
      steps,
    };
  } catch (err) {
    console.warn('Route fetch failed:', err);
    return null;
  }
};

// ============================================
// MAP SECTION with real driving route
// ============================================
function MapSection({ selectedOrder, myLocation, onRouteChange }) {
  const [route, setRoute] = useState(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState(null);

  const hasCustomerCoords =
    selectedOrder?.delivery_lat != null &&
    selectedOrder?.delivery_lng != null &&
    !isNaN(Number(selectedOrder.delivery_lat)) &&
    !isNaN(Number(selectedOrder.delivery_lng));

  const storePos = [STORE_LAT, STORE_LNG];
  const customerPos = hasCustomerCoords
    ? [Number(selectedOrder.delivery_lat), Number(selectedOrder.delivery_lng)]
    : null;

  const center = customerPos
    ? [(storePos[0] + customerPos[0]) / 2, (storePos[1] + customerPos[1]) / 2]
    : storePos;

  // Fetch driving route whenever customer coords change
  useEffect(() => {
    if (!customerPos) {
      setRoute(null);
      onRouteChange?.(null);
      return;
    }
    let cancelled = false;
    setRouteLoading(true);
    setRouteError(null);

    fetchRoute(storePos, customerPos)
      .then((r) => {
        if (cancelled) return;
        if (r) {
          setRoute(r);
          onRouteChange?.(r);
        } else {
          setRouteError('Could not compute route. Showing straight line.');
          onRouteChange?.(null);
        }
      })
      .finally(() => {
        if (!cancelled) setRouteLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedOrder?.id, selectedOrder?.delivery_lat, selectedOrder?.delivery_lng]);

  const mapsUrl = customerPos
    ? `https://www.google.com/maps/dir/?api=1&origin=${STORE_LAT},${STORE_LNG}&destination=${selectedOrder.delivery_lat},${selectedOrder.delivery_lng}`
    : `https://www.google.com/maps/dir/?api=1&origin=${STORE_LAT},${STORE_LNG}&destination=${encodeURIComponent(
        `${selectedOrder?.delivery_address || selectedOrder?.delivery_zone || ''}, Kidapawan City`
      )}`;

  return (
    <div className="map-section">
      <MapContainer
        key={selectedOrder?.id || 'map'}
        center={center}
        zoom={13}
        style={{ height: '100%', width: '100%', minHeight: '420px' }}
        scrollWheelZoom
        whenCreated={(map) => setTimeout(() => map.invalidateSize(), 100)}
      >
        {/* Free OpenStreetMap tiles — no API key */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />

        {/* Store marker */}
        <Marker position={storePos} icon={storeIcon}>
          <Popup>
            <strong>🏪 1of1 Coffee</strong><br />
            Crossing Mangga, Kidapawan
          </Popup>
        </Marker>

        {/* Customer marker */}
        {customerPos && (
          <Marker position={customerPos} icon={customerIcon}>
            <Popup>
              <strong>📍 Customer</strong><br />
              {selectedOrder.delivery_zone || selectedOrder.delivery_address || '—'}
            </Popup>
          </Marker>
        )}

        {/* Driver's live location */}
        {myLocation && (
          <Marker position={myLocation} icon={driverIcon}>
            <Popup><strong>🚗 You are here</strong></Popup>
          </Marker>
        )}

        {/* Real driving route (from OSRM) */}
        {route?.geometry && (
          <Polyline positions={route.geometry} color="#3b82f6" weight={5} opacity={0.85} />
        )}

        {/* Fallback straight line */}
        {!route && customerPos && (
          <Polyline
            positions={[storePos, customerPos]}
            color="#94a3b8" weight={3} opacity={0.5} dashArray="8, 12"
          />
        )}
      </MapContainer>

      {/* Route info overlay */}
      {routeLoading && (
        <div className="route-info-overlay">
          <span className="route-spinner" /> Computing route…
        </div>
      )}

      {!routeLoading && route && (
        <div className="route-info-overlay success">
          🛣️ <strong>{route.distanceKm.toFixed(1)} km</strong>
          <span className="route-sep">·</span>
          ⏱️ <strong>{route.durationMin} min</strong>
          <span className="route-sep">·</span>
          {route.steps.length} turns
        </div>
      )}

      {!routeLoading && routeError && (
        <div className="route-info-overlay error">{routeError}</div>
      )}

      {!hasCustomerCoords && (
        <div className="map-warning">
          ⚠️ No GPS coordinates saved for this order.<br />
          <small>Open Google Maps and navigate manually.</small>
        </div>
      )}

      <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="btn-google-maps">
        <NavigationIcon /> Open in Google Maps
      </a>
    </div>
  );
}

// ============================================
// MAIN COMPONENT
// ============================================
export default function DriverDashboard({ user, onLogout }) {
  const [assignedOrders, setAssignedOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [otpInput, setOtpInput] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState('');
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [myLocation, setMyLocation] = useState(null);
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [filterTab, setFilterTab] = useState('active');
  const [geocoding, setGeocoding] = useState(false);
  const [currentRoute, setCurrentRoute] = useState(null);
  const watchIdRef = useRef(null);
  const workerRef = useRef(null);

  // ============================================
  // FETCH ORDERS
  // ============================================
  const fetchOrders = async () => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select(`*, customer:users!orders_customer_id_fkey(name, phone)`)
        .in('status', ['pending', 'preparing', 'processing', 'out_for_delivery'])
        .eq('order_type', 'delivery')
        .order('created_at', { ascending: true });

      if (error) {
        setFetchError(error.message);
        setAssignedOrders([]);
        return;
      }

      const relevantOrders = (data || []).filter(o =>
        o.driver_id === user.id ||
        (!o.driver_id && ['preparing', 'processing'].includes(o.status))
      );

      setAssignedOrders(relevantOrders);
      setFetchError(null);

      if (selectedOrder) {
        const updated = relevantOrders.find(o => o.id === selectedOrder.id);
        setSelectedOrder(updated || null);
      }
    } catch (err) {
      setFetchError(err.message);
      setAssignedOrders([]);
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // INITIAL FETCH + LIVE SUBSCRIPTION
  // ============================================
  useEffect(() => {
    if (!user?.id) return;
    fetchOrders();

    const sub = supabase
      .channel('driver-orders-live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        () => fetchOrders()
      )
      .subscribe();

    return () => sub.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  // ============================================
  // AUTO-GEOCODE when order lacks coords
  // ============================================
  useEffect(() => {
    if (!selectedOrder) return;
    if (selectedOrder.delivery_lat != null && selectedOrder.delivery_lng != null) return;
    if (!selectedOrder.delivery_address && !selectedOrder.delivery_zone) return;

    let cancelled = false;
    setGeocoding(true);
    geocodeAddress(selectedOrder.delivery_address || selectedOrder.delivery_zone)
      .then((coords) => {
        if (cancelled || !coords) return;
        setSelectedOrder((prev) =>
          prev && prev.id === selectedOrder.id
            ? { ...prev, delivery_lat: coords.lat, delivery_lng: coords.lng }
            : prev
        );
      })
      .finally(() => {
        if (!cancelled) setGeocoding(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedOrder?.id]);

  // ============================================
  // GPS BROADCAST
  // ============================================
  useEffect(() => {
    if (isBroadcasting && selectedOrder) {
      if (navigator.geolocation) {
        watchIdRef.current = navigator.geolocation.watchPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            setMyLocation([latitude, longitude]);
            supabase
              .from('orders')
              .update({
                driver_current_lat: latitude,
                driver_current_lng: longitude,
                driver_last_ping: new Date().toISOString()
              })
              .eq('id', selectedOrder.id)
              .then();
          },
          (err) => console.error('GPS Error:', err),
          { enableHighAccuracy: true, maximumAge: 10000, timeout: 5000 }
        );
      }
    } else {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    }
    return () => {
      if (watchIdRef.current !== null) navigator.geolocation.clearWatch(watchIdRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isBroadcasting, selectedOrder?.id]);

  // ============================================
  // CLEANUP OCR WORKER
  // ============================================
  useEffect(
    () => () => {
      if (workerRef.current) {
        try {
          workerRef.current.terminate();
        } catch (e) {}
      }
    },
    []
  );

  // ============================================
  // STATS
  // ============================================
  const stats = useMemo(() => {
    const mine = assignedOrders.filter(o => o.driver_id === user.id);
    const available = assignedOrders.filter(o => !o.driver_id);
    const inTransit = mine.filter(o => o.status === 'out_for_delivery');
    const readyToStart = mine.filter(o => ['preparing', 'processing'].includes(o.status));
    return {
      total: mine.length,
      available: available.length,
      inTransit: inTransit.length,
      readyToStart: readyToStart.length
    };
  }, [assignedOrders, user.id]);

  // ============================================
  // FILTERED ORDERS
  // ============================================
  const filteredOrders = useMemo(() => {
    if (filterTab === 'available') return assignedOrders.filter(o => !o.driver_id);
    if (filterTab === 'mine') return assignedOrders.filter(o => o.driver_id === user.id);
    return assignedOrders;
  }, [assignedOrders, filterTab, user.id]);

  // ============================================
  // ACTIONS
  // ============================================
  const handleTakeOrder = async () => {
    if (!selectedOrder) return;
    try {
      await supabase.from('orders').update({ driver_id: user.id }).eq('id', selectedOrder.id);
      fetchOrders();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleStartDelivery = async () => {
    if (!selectedOrder) return;
    try {
      await supabase
        .from('orders')
        .update({ status: 'out_for_delivery' })
        .eq('id', selectedOrder.id);
      setSelectedOrder({ ...selectedOrder, status: 'out_for_delivery' });
      setIsBroadcasting(true);
      fetchOrders();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleScanProof = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setIsScanning(true);
    setScanError('');
    try {
      const fileName = `proof-${selectedOrder.id}-${Date.now()}.jpg`;
      await supabase.storage.from('payment-proofs').upload(fileName, file);
      const { data: urlData } = supabase.storage.from('payment-proofs').getPublicUrl(fileName);

      if (!workerRef.current) workerRef.current = await createWorker('eng');
      const { data: { text } } = await workerRef.current.recognize(file);
      const cleanText = text.replace(/\s+/g, '').toUpperCase();
      const expectedOtp = selectedOrder.delivery_otp?.replace(/\s+/g, '').toUpperCase() || '';

      if (expectedOtp && cleanText.includes(expectedOtp)) {
        await supabase
          .from('orders')
          .update({
            status: 'completed',
            delivery_proof_url: urlData.publicUrl,
            driver_current_lat: null,
            driver_current_lng: null
          })
          .eq('id', selectedOrder.id);
        alert('✅ Delivery Verified!');
        setIsBroadcasting(false);
        setSelectedOrder(null);
        fetchOrders();
      } else {
        setScanError(`Could not find OTP (${expectedOtp}).`);
      }
    } catch (err) {
      setScanError('Error: ' + err.message);
    } finally {
      setIsScanning(false);
      e.target.value = '';
    }
  };

  const handleManualOtp = async () => {
    if (otpInput.trim().toUpperCase() === selectedOrder.delivery_otp?.toUpperCase()) {
      await supabase
        .from('orders')
        .update({
          status: 'completed',
          driver_current_lat: null,
          driver_current_lng: null
        })
        .eq('id', selectedOrder.id);
      alert('✅ Completed!');
      setIsBroadcasting(false);
      setSelectedOrder(null);
      setOtpInput('');
      fetchOrders();
    } else {
      alert('❌ Invalid OTP.');
    }
  };

  // ============================================
  // RENDER
  // ============================================
  return (
    <div className="driver-dashboard">
      {/* ========== HEADER ========== */}
      <header className="driver-header">
        <div className="driver-brand">
          <div className="driver-brand-icon">
            <TruckIcon />
          </div>
          <div>
            <h1>Driver Portal</h1>
            <span className="driver-brand-sub">{user?.name || 'Driver'}</span>
          </div>
        </div>
        <div className="driver-header-right">
          {isBroadcasting && (
            <span className="live-badge">
              <span className="live-dot" /> LIVE TRACKING ON
            </span>
          )}
          <button onClick={onLogout} className="driver-logout-btn">
            <LogOutIcon /> Logout
          </button>
        </div>
      </header>

      {/* ========== STATS ========== */}
      <div className="driver-stats-bar">
        <div className="driver-stat-card">
          <div className="driver-stat-icon">📦</div>
          <div>
            <div className="driver-stat-num">{stats.readyToStart}</div>
            <div className="driver-stat-label">Ready to Start</div>
          </div>
        </div>
        <div className="driver-stat-card active">
          <div className="driver-stat-icon">🛵</div>
          <div>
            <div className="driver-stat-num">{stats.inTransit}</div>
            <div className="driver-stat-label">In Transit</div>
          </div>
        </div>
        <div className="driver-stat-card available">
          <div className="driver-stat-icon">✨</div>
          <div>
            <div className="driver-stat-num">{stats.available}</div>
            <div className="driver-stat-label">Available</div>
          </div>
        </div>
        <div className="driver-stat-card total">
          <div className="driver-stat-icon">📋</div>
          <div>
            <div className="driver-stat-num">{stats.total}</div>
            <div className="driver-stat-label">My Orders</div>
          </div>
        </div>
      </div>

      {/* ========== MAIN LAYOUT ========== */}
      <div className="driver-layout">
        {/* SIDEBAR */}
        <aside className="driver-sidebar">
          <div className="sidebar-header">
            <h2>Deliveries</h2>
            <button className="sidebar-refresh" onClick={fetchOrders} title="Refresh">
              <RefreshIcon />
            </button>
          </div>

          <div className="sidebar-tabs">
            <button
              className={`sidebar-tab ${filterTab === 'active' ? 'active' : ''}`}
              onClick={() => setFilterTab('active')}
            >
              All ({assignedOrders.length})
            </button>
            <button
              className={`sidebar-tab ${filterTab === 'mine' ? 'active' : ''}`}
              onClick={() => setFilterTab('mine')}
            >
              Mine ({stats.total})
            </button>
            <button
              className={`sidebar-tab ${filterTab === 'available' ? 'active' : ''}`}
              onClick={() => setFilterTab('available')}
            >
              Available ({stats.available})
            </button>
          </div>

          {fetchError && <div className="sidebar-error">⚠️ {fetchError}</div>}

          {loading ? (
            <div className="sidebar-loading">
              <div className="spinner"></div>
              <p>Loading orders...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="sidebar-empty">
              <div className="sidebar-empty-icon">📭</div>
              <p>
                {filterTab === 'available'
                  ? 'No available orders to claim.'
                  : filterTab === 'mine'
                  ? 'No orders assigned to you yet.'
                  : 'No active delivery orders.'}
              </p>
            </div>
          ) : (
            <div className="driver-order-list">
              {filteredOrders.map(order => (
                <div
                  key={order.id}
                  className={`driver-order-card ${selectedOrder?.id === order.id ? 'active' : ''}`}
                  onClick={() => setSelectedOrder(order)}
                >
                  <div className="card-top">
                    <span className="order-number">
                      #{order.order_number || order.id.slice(0, 6)}
                    </span>
                    <span className={`status-badge ${order.status}`}>
                      {order.status === 'pending' && '⏳ Pending'}
                      {order.status === 'preparing' && '🔄 Preparing'}
                      {order.status === 'processing' && '📦 Processing'}
                      {order.status === 'out_for_delivery' && '🛵 Out for Delivery'}
                    </span>
                  </div>
                  <h3 className="card-customer">
                    {order.customer?.name || order.walk_in_name || 'Customer'}
                  </h3>
                  <p className="card-address">
                    <MapPinIcon /> {order.delivery_zone || order.delivery_address || '—'}
                  </p>
                  {order.customer_notes && <p className="card-note">📝 Has note</p>}
                  {!order.driver_id && <span className="unassigned-tag">UNASSIGNED</span>}
                  {order.driver_id === user.id && <span className="mine-tag">YOURS</span>}
                </div>
              ))}
            </div>
          )}
        </aside>

        {/* MAIN PANEL */}
        <main className="driver-main">
          {selectedOrder ? (
            <div className="driver-content-wrapper">
              <MapSection
                selectedOrder={selectedOrder}
                myLocation={myLocation}
                onRouteChange={setCurrentRoute}
              />

              {/* Turn-by-turn directions */}
              {currentRoute && currentRoute.steps.length > 0 && (
                <div className="directions-panel">
                  <h3>🧭 Turn-by-Turn Directions</h3>
                  <ol className="directions-list">
                    {currentRoute.steps.map((step, idx) => (
                      <li key={idx} className={`direction-step ${step.type}`}>
                        <span className="direction-icon">
                          {step.type === 'depart' && '🏪'}
                          {step.type === 'arrive' && '📍'}
                          {step.type === 'turn' && step.modifier === 'left' && '⬅️'}
                          {step.type === 'turn' && step.modifier === 'right' && '➡️'}
                          {step.type === 'turn' && step.modifier === 'straight' && '⬆️'}
                          {!['depart', 'arrive', 'turn'].includes(step.type) && '🛣️'}
                        </span>
                        <span className="direction-text">{step.instruction}</span>
                        <span className="direction-distance">
                          {step.distance >= 1000
                            ? `${(step.distance / 1000).toFixed(1)} km`
                            : `${Math.round(step.distance)} m`}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              <div className="driver-action-panel">
                <div className="action-header">
                  <h2>Delivery Tasks</h2>
                  {selectedOrder.status === 'out_for_delivery' && (
                    <button
                      className={`toggle-broadcast-btn ${isBroadcasting ? 'active' : ''}`}
                      onClick={() => setIsBroadcasting(!isBroadcasting)}
                    >
                      {isBroadcasting ? '⏸ Pause Tracking' : '▶ Resume Tracking'}
                    </button>
                  )}
                </div>

                {geocoding && (
                  <div className="geocoding-notice">🌐 Looking up delivery location…</div>
                )}

                {selectedOrder.customer?.phone && (
                  <div className="info-block phone">
                    <div>
                      <p className="info-label">📞 Customer Phone</p>
                      <p className="info-value">{selectedOrder.customer.phone}</p>
                    </div>
                    <a href={`tel:${selectedOrder.customer.phone}`} className="info-action-btn">
                      <PhoneIcon /> Call
                    </a>
                  </div>
                )}

                {selectedOrder.customer_notes && (
                  <div className="info-block note">
                    <p className="info-label">📝 Customer Note</p>
                    <p className="info-value">{selectedOrder.customer_notes}</p>
                  </div>
                )}

                {!selectedOrder.driver_id ? (
                  <button className="btn-primary-full" onClick={handleTakeOrder}>
                    ✋ Claim Order
                  </button>
                ) : selectedOrder.status === 'preparing' ||
                  selectedOrder.status === 'processing' ? (
                  <button className="btn-primary-full" onClick={handleStartDelivery}>
                    🚀 Start Delivery & Broadcast Location
                  </button>
                ) : selectedOrder.status === 'out_for_delivery' ? (
                  <div className="verification-grid">
                    <div className="verify-box">
                      <h4>
                        <CameraIcon /> Scan Receipt
                      </h4>
                      <p className="verify-hint">
                        Take a photo of the customer's receipt to auto-verify the OTP
                      </p>
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={handleScanProof}
                        id="ocr-upload"
                        hidden
                      />
                      <label htmlFor="ocr-upload" className="btn-upload">
                        {isScanning ? '⏳ Scanning...' : '📸 Take Photo'}
                      </label>
                      {scanError && <p className="error-text">{scanError}</p>}
                    </div>

                    <div className="verify-box">
                      <h4>
                        <KeyIcon /> Manual OTP
                      </h4>
                      <p className="verify-hint">Ask the customer for their OTP code</p>
                      <div className="otp-inputs">
                        <input
                          type="text"
                          value={otpInput}
                          onChange={(e) => setOtpInput(e.target.value.toUpperCase())}
                          placeholder="DEL-XXXX"
                        />
                        <button onClick={handleManualOtp}>Verify</button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="status-info-block">
                    <p>
                      This order is currently <strong>{selectedOrder.status}</strong>. Waiting
                      for it to be ready for delivery.
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="empty-map-state">
              <div className="empty-map-icon">🗺️</div>
              <h2>Select an order to view the map</h2>
              <p>Pick a delivery from the sidebar to see the route and start delivery.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}