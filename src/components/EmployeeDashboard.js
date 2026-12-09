// src/components/EmployeeDashboard.js
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createWorker } from 'tesseract.js';
import { supabase } from '../supabaseClient';
import { useOrders, useMenuItems, useCategories } from '../hooks/useSupabase';
import { useSalesAnalytics } from '../hooks/useSalesAnalytics';
import { initStorage, uploadImage as uploadImageUtil, testDirectBucketAccess } from '../utils/storage';
import './EmployeeDashboard.css';
import './EmployeePOS.css';
import './SalesAnalyticsPanel.css';

import logo from '../assets/logo.jpg';

// ============================================
// ICONS
// ============================================
const LogOutIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
    <polyline points="16 17 21 12 16 7"/>
    <line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
);

const OrdersIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
    <line x1="3" y1="6" x2="21" y2="6"/>
    <path d="M16 10a4 4 0 01-8 0"/>
  </svg>
);

const CheckIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);

const ClockIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <polyline points="12 6 12 12 16 14"/>
  </svg>
);

const PackageIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2L2 7l10 5 10-5-10-5z"/>
    <path d="M2 17l10 5 10-5"/>
    <path d="M2 12l10 5 10-5"/>
  </svg>
);

const TruckIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="3" width="15" height="13"/>
    <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/>
    <circle cx="5.5" cy="18.5" r="2.5"/>
    <circle cx="18.5" cy="18.5" r="2.5"/>
  </svg>
);

const XIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"/>
    <line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);

const UserIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>
);

const SaveIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
    <polyline points="17 21 17 13 7 13 7 21"/>
    <polyline points="7 3 7 8 15 8"/>
  </svg>
);

const EditIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>
);

const WarningIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
    <line x1="12" y1="9" x2="12" y2="13"/>
    <line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
);

const UploadIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
    <polyline points="17 8 12 3 7 8"/>
    <line x1="12" y1="3" x2="12" y2="15"/>
  </svg>
);

const MinusIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);

const PlusIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19"/>
    <line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);

const EyeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>
);

const RefreshIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 4 23 10 17 10"/>
    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
  </svg>
);

// ============================================
// CONFIRMATION MODAL
// ============================================
function ConfirmModal({
  isOpen, title, message, confirmText = 'Yes, Confirm', cancelText = 'No, Cancel',
  onConfirm, onCancel, isLoading = false, variant = 'warning'
}) {
  if (!isOpen) return null;
  return (
    <div className="confirm-modal-overlay" onClick={onCancel}>
      <div className={`confirm-modal-content confirm-modal-${variant}`} onClick={(e) => e.stopPropagation()}>
        <div className="confirm-modal-icon"><WarningIcon /></div>
        <h3 className="confirm-modal-title">{title}</h3>
        <p className="confirm-modal-message">{message}</p>
        <div className="confirm-modal-actions">
          <button className="confirm-btn confirm-btn-no" onClick={onCancel} disabled={isLoading}>{cancelText}</button>
          <button className={`confirm-btn confirm-btn-yes confirm-btn-yes-${variant}`} onClick={onConfirm} disabled={isLoading}>
            {isLoading ? '⏳ Processing...' : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================
// OCR PARSER
// ============================================
const matchReference = (text) => {
  if (!text) return '';
  const cleaned = String(text)
    .replace(/\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\b.*$/i, '')
    .replace(/\b(?:AM|PM)\b.*$/i, '')
    .trim();
  const tokens = cleaned.split(/\s+/);
  const tokenIsAlnumRef = (tok) => /^[A-Z0-9]{3,}$/i.test(tok.replace(/[^\w]/g, ''));

  for (let start = 0; start < tokens.length; start++) {
    let accumulated = '';
    for (let j = start; j < Math.min(start + 5, tokens.length); j++) {
      const raw = tokens[j].replace(/[^\w]/g, '');
      if (!tokenIsAlnumRef(raw)) break;
      accumulated += raw.toUpperCase();
      if (accumulated.length === 12 && /[A-Z]/.test(accumulated) && /\d/.test(accumulated)) return accumulated;
      if (accumulated.length > 12) break;
    }
  }
  for (let start = 0; start < tokens.length; start++) {
    let accumulated = '';
    for (let j = start; j < Math.min(start + 5, tokens.length); j++) {
      const raw = tokens[j].replace(/[^\w]/g, '');
      if (!/^\d+$/.test(raw)) break;
      accumulated += raw;
      if (accumulated.length === 13) return accumulated;
      if (accumulated.length > 13) break;
    }
  }
  const compactUpper = cleaned.replace(/[^\w]/g, ' ').toUpperCase();
  const mayaFallback = compactUpper.match(/\b[A-Z0-9]{12}\b/);
  if (mayaFallback && /[A-Z]/.test(mayaFallback[0]) && /\d/.test(mayaFallback[0])) return mayaFallback[0];
  const gcash13 = cleaned.match(/\d{13}/); if (gcash13) return gcash13[0];
  const gcash12 = cleaned.match(/\d{12}/); if (gcash12) return gcash12[0];
  return '';
};

const matchSender = (lines, compact) => {
  const phoneFlexible = /(\+?63[\s-]?\d{3}[\s-]?\d{3}[\s-]?\d{4}|09\d{2}[\s-]?\d{3}[\s-]?\d{4})/i;
  const numberLabels = /(?:account\s*(?:number|no\.?|#)|mobile\s*(?:number|no\.?|#)|phone\s*(?:number|no\.?|#)|contact\s*(?:number|no\.?|#)|sender|from|gcash|maya)\s*[:\-]?\s*/i;
  for (let i = 0; i < lines.length; i++) {
    if (!numberLabels.test(lines[i])) continue;
    let candidate = lines[i].replace(numberLabels, '').trim();
    if (!candidate && lines[i + 1]) candidate = lines[i + 1].trim();
    const m = candidate.match(phoneFlexible);
    if (m) return { value: m[1].replace(/\s{2,}/g, ' ').trim(), kind: 'phone' };
  }
  const globalPhone = compact.match(/(\+?63[\s-]?\d{3}[\s-]?\d{3}[\s-]?\d{4}|09\d{2}[\s-]?\d{3}[\s-]?\d{4})/);
  if (globalPhone) return { value: globalPhone[1].replace(/\s{2,}/g, ' ').trim(), kind: 'phone' };

  const nameLabel = /(?:^|\s|[-–])\s*(?:from|sender(?:\s*name)?|paid\s*by|sent\s*by)\s*[:\-]?\s*/i;
  for (let i = 0; i < lines.length; i++) {
    if (!nameLabel.test(lines[i])) continue;
    let candidate = lines[i].replace(nameLabel, '').trim().replace(/[^A-Za-zÀ-ÿ\s.'\-]/g, '').trim();
    if (candidate && candidate.length >= 3 && candidate.length <= 80 && /[A-Za-zÀ-ÿ]/.test(candidate)) {
      return { value: candidate, kind: 'name' };
    }
  }
  return { value: '', kind: 'unknown' };
};

const parsePaymentReceiptText = (rawText) => {
  const normalized = String(rawText || '').replace(/\u00a0/g, ' ').replace(/[\t ]+/g, ' ').replace(/\r/g, '\n').replace(/\n{2,}/g, '\n').trim();
  const lines = normalized.split('\n').map(l => l.trim()).filter(Boolean);
  const compact = normalized.replace(/\n/g, ' ');

  const labeledAmount = compact.match(/(?:amount(?:\s+(?:sent|paid|transferred|received))?|total\s+amount|amount\s+of|payment\s+amount|you\s+sent|sent\s+amount|sent\s+money)\s*[:\-]?\s*(?:PHP|₱|\bP\.?\s*)?\s*([0-9][0-9,]*(?:\.\d{1,2})?)/i);
  const totalAmount = compact.match(/\btotal\s*[:\-]?\s*(?:PHP|₱|\bP\.?\s*)?\s*([0-9][0-9,]*(?:\.\d{1,2})?)/i);
  const bareAmount = compact.match(/[–\-]\s*(?:PHP|₱|\bP\.?\s*)\s*([0-9][0-9,]*(?:\.\d{1,2})?)/);
  const amountCandidate = labeledAmount || totalAmount || bareAmount;
  let amount = null;
  if (amountCandidate) {
    const parsed = Number(amountCandidate[1].replace(/,/g, ''));
    if (Number.isFinite(parsed) && parsed > 0) amount = parsed;
  }

  let reference = '';
  const refLabel = /(?:reference(?:\s*(?:id|number|no\.?|#))?|ref\.?\s*(?:number|no\.?|#)?|transaction\s*(?:id|number|no\.?|#)|txn\.?\s*(?:id|no\.?|#)|trace\s*(?:id|number|no\.?|#))/i;
  for (let i = 0; i < lines.length && !reference; i++) {
    if (!refLabel.test(lines[i])) continue;
    let candidateText = lines[i].replace(refLabel, '').replace(/^[\s:#\-\.]+/, '').trim();
    reference = matchReference(candidateText);
    if (!reference && candidateText.length < 25 && i + 1 < lines.length) reference = matchReference(lines[i + 1]);
  }
  if (!reference) {
    const mayaFallback = compact.replace(/[^\w]/g, ' ').toUpperCase().match(/\b[A-Z0-9]{12}\b/);
    if (mayaFallback && /[A-Z]/.test(mayaFallback[0]) && /\d/.test(mayaFallback[0])) reference = mayaFallback[0];
  }
  if (!reference) { const g = compact.match(/\d{13}/); if (g) reference = g[0]; }

  const sender = matchSender(lines, compact);

  const dateRegex = /\b((?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)[a-z]*\s+\d{1,2}(?:,?\s+\d{4})?|\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4})\b/i;
  let transactionDate = '';
  const dm = normalized.match(dateRegex); if (dm) transactionDate = dm[1];

  const timeRegex = /\b(\d{1,2}:\d{2}(?::\d{2})?\s*(?:AM|PM|am|pm)?)\b/;
  let transactionTime = '';
  const tm = normalized.match(timeRegex); if (tm) transactionTime = tm[1];

  return {
    text: normalized, amount, reference,
    accountNumber: sender.value, senderKind: sender.kind,
    transactionDate, transactionTime
  };
};

const recognizePaymentReceipt = async (worker, image) => {
  const candidates = [];
  for (const pageSegMode of ['6', '11']) {
    try { if (worker.setParameters) await worker.setParameters({ tessedit_pageseg_mode: pageSegMode, tessedit_char_whitelist: '' }); } catch {}
    const { data } = await worker.recognize(image);
    const parsed = parsePaymentReceiptText(data?.text || '');
    const score = [parsed.amount != null, !!parsed.reference, !!parsed.accountNumber].filter(Boolean).length * 1000 + Math.min(parsed.text.length, 999);
    candidates.push({ parsed, score });
  }
  try {
    if (worker.setParameters) await worker.setParameters({ tessedit_pageseg_mode: '6', tessedit_char_whitelist: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-. ' });
    const { data } = await worker.recognize(image);
    const parsed = parsePaymentReceiptText(data?.text || '');
    const score = [parsed.amount != null, !!parsed.reference, !!parsed.accountNumber].filter(Boolean).length * 1000 + Math.min(parsed.text.length, 999) + 500;
    candidates.push({ parsed, score });
  } catch {}
  candidates.sort((a, b) => b.score - a.score);
  return candidates[0]?.parsed || parsePaymentReceiptText('');
};

// ============================================
// RECEIPT URL FINDER
// ============================================
const getReceiptUrl = (order) => {
  if (!order) return null;
  const knownFields = [
    'payment_proof_url', 'payment_receipt_url', 'receipt_url', 'payment_proof',
    'proof_of_payment', 'proof_of_payment_url', 'payment_proof_image',
    'payment_proof_image_url', 'payment_image', 'payment_image_url',
    'payment_screenshot', 'payment_screenshot_url', 'receipt_image',
    'receipt_image_url', 'proof_image', 'proof_image_url', 'slip_url',
    'payment_slip', 'payment_slip_url', 'gcash_receipt', 'gcash_receipt_url',
    'maya_receipt', 'maya_receipt_url', 'screenshot_url', 'image_url', 'proof_url',
  ];
  for (const field of knownFields) {
    const val = order[field];
    if (val && typeof val === 'string' && val.trim()) return val.trim();
  }
  return null;
};

// ============================================
// SALES ANALYTICS PANEL
// ============================================
function SalesAnalyticsPanel() {
  const { daily, monthly, yearly, byDay, byMonth, byYear, loading, error, refetch } = useSalesAnalytics();
  const [view, setView] = useState('month');

  const fmt = (n) =>
    `₱${Number(n || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  if (loading) return <div className="sales-analytics-loading">Loading sales data…</div>;
  if (error) return <div className="sales-analytics-error">⚠️ {error}</div>;

  const cards = [
    { label: 'Today', icon: '📅', data: daily },
    { label: 'This Month', icon: '🗓️', data: monthly },
    { label: 'This Year', icon: '📈', data: yearly },
  ];

  const breakdown = view === 'day' ? byDay : view === 'year' ? byYear : byMonth;
  const viewLabel = view === 'day' ? 'Daily Breakdown' : view === 'year' ? 'Yearly Breakdown' : 'Monthly Breakdown';

  return (
    <div className="sales-analytics-panel">
      <div className="sales-panel-header">
        <h2>💰 Sales Analytics</h2>
        <button className="btn-refresh-sales" onClick={refetch}><RefreshIcon /> Refresh</button>
      </div>
      <div className="sales-summary-cards">
        {cards.map((c) => (
          <div key={c.label} className="sales-card">
            <div className="sales-card-icon">{c.icon}</div>
            <div className="sales-card-label">{c.label}</div>
            <div className="sales-card-total">{fmt(c.data.total)}</div>
            <div className="sales-card-meta">
              <span>{c.data.orderCount} orders</span>
              <span>·</span>
              <span>{c.data.itemsSold} items</span>
            </div>
          </div>
        ))}
      </div>
      <div className="sales-breakdown-toggle">
        {['day', 'month', 'year'].map((v) => (
          <button key={v} className={`breakdown-tab ${view === v ? 'active' : ''}`} onClick={() => setView(v)}>
            {v === 'day' ? 'Daily' : v === 'month' ? 'Monthly' : 'Yearly'}
          </button>
        ))}
      </div>
      <div className="sales-breakdown">
        <h3>{viewLabel}</h3>
        {breakdown.length === 0 ? (
          <p className="sales-empty">No sales recorded yet.</p>
        ) : (
          <div className="sales-table">
            <div className="sales-table-header">
              <span>Period</span><span>Orders</span><span>Items</span><span>Total</span>
            </div>
            {breakdown.slice(0, 30).map((row) => (
              <div key={row.key} className="sales-table-row">
                <span className="sales-period">{row.key}</span>
                <span>{row.orderCount}</span>
                <span>{row.itemsSold}</span>
                <span className="sales-total">{fmt(row.total)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
// ============================================
// MAIN COMPONENT
// ============================================
function EmployeeDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('orders');
  const [notification, setNotification] = useState(null);
  const [notificationType, setNotificationType] = useState('info');

  // Order filters
  const [orderFilter, setOrderFilter] = useState('active'); // 'active' | 'all' | 'pending' | 'preparing' | 'completed' | 'delivery'
  const [orderSearch, setOrderSearch] = useState('');

  const { items: menuItems, loading: menuLoading, refetch: refetchMenuItems } = useMenuItems();
  const { categories, loading: categoriesLoading } = useCategories();
  const { orders, updateOrderStatus, updatePaymentStatus, refresh: refreshOrders } = useOrders();

  // ---- Drivers ----
  const [drivers, setDrivers] = useState([]);
  const [driversLoading, setDriversLoading] = useState(false);

  // ---- POS state ----
  const [posCart, setPosCart] = useState([]);
  const [posOrderType, setPosOrderType] = useState('dine-in');
  const [posPaymentMethod, setPosPaymentMethod] = useState('cash');
  const [posWalkInName, setPosWalkInName] = useState('');
  const [posCategory, setPosCategory] = useState('all');
  const [posSearch, setPosSearch] = useState('');
  const [posSubmitting, setPosSubmitting] = useState(false);
  const [posLastOrder, setPosLastOrder] = useState(null);

  // ---- Add Product state ----
  const [uploadForm, setUploadForm] = useState({ name: '', category_id: '', price: '', description: '', is_available: true });
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [storageError, setStorageError] = useState(null);
  const { addMenuItem } = useMenuItems();

  // ---- Profile ----
  const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '' });
  const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  // ---- Review modal ----
  const [reviewOrder, setReviewOrder] = useState(null);
  const [reviewOcr, setReviewOcr] = useState(null);
  const [reviewOcrRunning, setReviewOcrRunning] = useState(false);
  const [reviewOcrError, setReviewOcrError] = useState('');
  const [receiptViewerUrl, setReceiptViewerUrl] = useState(null);
  const [reviewActionLoading, setReviewActionLoading] = useState(false);
  const [reviewStatusMsg, setReviewStatusMsg] = useState(null);

  // ---- Driver assign modal ----
  const [assigningOrder, setAssigningOrder] = useState(null);
  const [selectedDriverId, setSelectedDriverId] = useState('');
  const [assignLoading, setAssignLoading] = useState(false);

  const ocrWorkerRef = useRef(null);

  const [confirmModal, setConfirmModal] = useState({
    isOpen: false, title: '', message: '', confirmText: 'Yes, Confirm', cancelText: 'No, Cancel',
    onConfirm: null, variant: 'warning', isLoading: false
  });

  const openConfirm = ({ title, message, confirmText, cancelText, onConfirm, variant = 'warning' }) => {
    setConfirmModal({ isOpen: true, title, message, confirmText: confirmText || 'Yes, Confirm', cancelText: cancelText || 'No, Cancel', onConfirm, variant, isLoading: false });
  };
  const closeConfirm = () => setConfirmModal(prev => ({ ...prev, isOpen: false, onConfirm: null, isLoading: false }));

  // ---- Notification helper ----
  const showNotification = (msg, type = 'info') => {
    setNotification(msg);
    setNotificationType(type);
    setTimeout(() => setNotification(null), 3500);
  };

  // ---- Load drivers on mount ----
  useEffect(() => {
    let cancelled = false;
    const loadDrivers = async () => {
      setDriversLoading(true);
      try {
        const { data, error } = await supabase
          .from('users')
          .select('id, name, email, role')
          .eq('role', 'driver')
          .order('name');
        if (error) throw error;
        if (!cancelled) setDrivers(data || []);
      } catch (err) {
        console.warn('Failed to load drivers:', err.message);
        if (!cancelled) setDrivers([]);
      } finally {
        if (!cancelled) setDriversLoading(false);
      }
    };
    loadDrivers();
    return () => { cancelled = true; };
  }, []);

  // ---- Storage check ----
  useEffect(() => {
    (async () => {
      try {
        await initStorage();
        await testDirectBucketAccess();
      } catch (err) {
        setStorageError(err.message);
      }
    })();
  }, []);

  // ---- Auto-refresh orders every 30s ----
  useEffect(() => {
    const interval = setInterval(() => {
      if (typeof refreshOrders === 'function') refreshOrders();
    }, 30000);
    return () => clearInterval(interval);
  }, [refreshOrders]);

  // ---- POS totals ----
  const posSubtotal = useMemo(() => posCart.reduce((s, i) => s + i.price * i.qty, 0), [posCart]);
  const posTotal = posSubtotal;
  const posItemCount = useMemo(() => posCart.reduce((s, i) => s + i.qty, 0), [posCart]);

  const posVisibleItems = useMemo(() => {
    const q = posSearch.trim().toLowerCase();
    return menuItems.filter(item => {
      if (item.is_available === false) return false;
      if (posCategory !== 'all' && item.category?.slug !== posCategory) return false;
      if (q && !item.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [menuItems, posCategory, posSearch]);

  const posGroupedItems = useMemo(() => {
    const groups = [];
    categories.forEach(cat => {
      const items = posVisibleItems.filter(i => i.category_id === cat.id);
      if (items.length > 0) groups.push({ category: cat, items });
    });
    const orphans = posVisibleItems.filter(i => !categories.some(c => c.id === i.category_id));
    if (orphans.length) groups.push({
      category: { id: 'uncategorized', name: 'Uncategorized', slug: 'uncategorized', icon: '📦', color: '#9ca3af' },
      items: orphans
    });
    return groups;
  }, [posVisibleItems, categories]);

  // ---- Order stats ----
  const orderStats = useMemo(() => {
    const pending = orders.filter(o => o.status === 'pending').length;
    const preparing = orders.filter(o => o.status === 'preparing' || o.status === 'processing').length;
    const completed = orders.filter(o => o.status === 'completed').length;
    const delivery = orders.filter(o => o.order_type === 'delivery' && ['pending', 'preparing', 'processing'].includes(o.status)).length;
    const revenue = orders
      .filter(o => o.status === 'completed')
      .reduce((s, o) => s + Number(o.total_amount || 0), 0);
    return { pending, preparing, completed, delivery, revenue };
  }, [orders]);

  // ---- Filtered orders ----
  const filteredOrders = useMemo(() => {
    let list = orders;
    if (orderFilter === 'active') {
      list = list.filter(o => ['pending', 'preparing', 'processing'].includes(o.status));
    } else if (orderFilter === 'delivery') {
      list = list.filter(o => o.order_type === 'delivery');
    } else if (orderFilter !== 'all') {
      list = list.filter(o => o.status === orderFilter);
    }
    const q = orderSearch.trim().toLowerCase();
    if (q) {
      list = list.filter(o => {
        const num = String(o.order_number || o.id.slice(0, 8)).toLowerCase();
        const name = String(o.users?.name || o.walk_in_name || '').toLowerCase();
        return num.includes(q) || name.includes(q);
      });
    }
    return list;
  }, [orders, orderFilter, orderSearch]);

  // ============================================
  // POS handlers
  // ============================================
  const posAddItem = (item) => {
    setPosCart(prev => {
      const found = prev.find(p => p.id === item.id);
      if (found) return prev.map(p => p.id === item.id ? { ...p, qty: p.qty + 1 } : p);
      return [...prev, { id: item.id, name: item.name, price: Number(item.price), qty: 1, image_url: item.image_url }];
    });
  };

  const posIncrement = (id) => setPosCart(prev => prev.map(p => p.id === id ? { ...p, qty: p.qty + 1 } : p));
  const posDecrement = (id) => setPosCart(prev => prev.map(p => p.id === id ? { ...p, qty: p.qty - 1 } : p).filter(p => p.qty > 0));
  const posRemove = (id) => setPosCart(prev => prev.filter(p => p.id !== id));

  const posClear = () => {
    openConfirm({
      title: 'Clear POS Cart?',
      message: `Remove all ${posItemCount} item(s) from the POS cart?`,
      confirmText: 'Yes, Clear', cancelText: 'No, Keep', variant: 'danger',
      onConfirm: () => { closeConfirm(); setPosCart([]); setPosWalkInName(''); setPosLastOrder(null); }
    });
  };

  const posCheckout = async () => {
    if (posCart.length === 0) { showNotification('POS cart is empty', 'error'); return; }
    setPosSubmitting(true);
    try {
      const orderData = {
        customer_id: null,
        status: 'completed',
        payment_status: posPaymentMethod === 'cash' ? 'confirmed' : 'unverified',
        payment_method: posPaymentMethod,
        total_amount: posTotal,
        order_type: posOrderType,
        walk_in_name: posWalkInName.trim() || null,
        created_by_employee: user?.id || null,
      };
      const { data: newOrder, error: orderError } = await supabase
        .from('orders')
        .insert([orderData])
        .select()
        .single();
      if (orderError) throw orderError;

      const orderItems = posCart.map(item => ({
        order_id: newOrder.id,
        menu_item_id: item.id,
        quantity: item.qty,
        price_at_time: item.price,
      }));
      const { error: itemsError } = await supabase.from('order_items').insert(orderItems);
      if (itemsError) throw itemsError;

      setPosLastOrder(newOrder);
      setPosCart([]);
      setPosWalkInName('');
      await refreshOrders();
      showNotification(`✅ POS order created: #${newOrder.order_number || newOrder.id.slice(0, 8)}`, 'success');
    } catch (err) {
      console.error(err);
      showNotification('❌ POS checkout failed: ' + err.message, 'error');
    } finally {
      setPosSubmitting(false);
    }
  };

  // ============================================
  // Add Product handlers
  // ============================================
  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { alert('Please select an image file'); return; }
    if (file.size > 5 * 1024 * 1024) { alert('Image must be < 5MB'); return; }
    if (imagePreview?.startsWith('blob:')) URL.revokeObjectURL(imagePreview);
    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!uploadForm.name.trim()) { alert('Product name is required'); return; }
    if (!uploadForm.price || Number(uploadForm.price) <= 0) { alert('Valid price is required'); return; }
    if (!uploadForm.category_id) { alert('Please choose a category'); return; }
    if (!selectedImage) { alert('Please upload a product image'); return; }

    setUploading(true);
    setUploadProgress(10);
    try {
      setUploadProgress(35);
      const imageUrl = await uploadImageUtil(selectedImage);
      setUploadProgress(70);
      await addMenuItem({
        name: uploadForm.name.trim(),
        category_id: uploadForm.category_id,
        price: Number(uploadForm.price),
        description: uploadForm.description.trim(),
        image_url: imageUrl,
        is_available: uploadForm.is_available,
      });
      setUploadProgress(100);
      await refetchMenuItems();
      showNotification('✅ Product added successfully!', 'success');
      setUploadForm({ name: '', category_id: '', price: '', description: '', is_available: true });
      setSelectedImage(null);
      if (imagePreview?.startsWith('blob:')) URL.revokeObjectURL(imagePreview);
      setImagePreview(null);
      setActiveTab('pos');
    } catch (err) {
      console.error(err);
      showNotification('❌ Failed to add product: ' + err.message, 'error');
    } finally {
      setUploading(false);
      setTimeout(() => setUploadProgress(0), 800);
    }
  };

  // ============================================
  // Order handlers
  // ============================================
  const changeOrderStatus = async (orderId, newStatus) => {
    try {
      await updateOrderStatus(orderId, newStatus);
      await refreshOrders();
      showNotification(`✅ Order → ${newStatus}`, 'success');
    } catch (err) {
      showNotification('❌ ' + err.message, 'error');
    }
  };

  const changePaymentStatus = async (orderId, newStatus) => {
    try {
      await updatePaymentStatus(orderId, newStatus);
      await refreshOrders();
      showNotification(`✅ Payment → ${newStatus}`, 'success');
    } catch (err) {
      showNotification('❌ ' + err.message, 'error');
    }
  };

  // ---- DRIVER ASSIGNMENT ----
  const openAssignDriver = (order) => {
    setAssigningOrder(order);
    setSelectedDriverId(order.driver_id || '');
  };

  const closeAssignDriver = () => {
    setAssigningOrder(null);
    setSelectedDriverId('');
    setAssignLoading(false);
  };

  const assignDriver = async () => {
    if (!assigningOrder) return;
    if (!selectedDriverId) { showNotification('Please select a driver', 'error'); return; }

    const driver = drivers.find(d => d.id === selectedDriverId);
    if (!driver) { showNotification('Driver not found', 'error'); return; }

    setAssignLoading(true);
    try {
      const { error } = await supabase
        .from('orders')
        .update({
          driver_id: driver.id,
          driver_name: driver.name,
          assigned_at: new Date().toISOString(),
        })
        .eq('id', assigningOrder.id);
      if (error) throw error;

      await refreshOrders();
      showNotification(`✅ Driver ${driver.name} assigned to order #${assigningOrder.order_number || assigningOrder.id.slice(0, 8)}`, 'success');
      closeAssignDriver();
    } catch (err) {
      console.error(err);
      showNotification('❌ Failed to assign driver: ' + err.message, 'error');
    } finally {
      setAssignLoading(false);
    }
  };

  const unassignDriver = async (order) => {
    openConfirm({
      title: 'Unassign Driver?',
      message: `Remove ${order.driver_name || 'the driver'} from order #${order.order_number || order.id.slice(0, 8)}?`,
      confirmText: 'Yes, Unassign', cancelText: 'No, Keep', variant: 'danger',
      onConfirm: async () => {
        closeConfirm();
        try {
          const { error } = await supabase
            .from('orders')
            .update({ driver_id: null, driver_name: null, assigned_at: null })
            .eq('id', order.id);
          if (error) throw error;
          await refreshOrders();
          showNotification('✅ Driver unassigned', 'success');
        } catch (err) {
          showNotification('❌ Failed to unassign driver: ' + err.message, 'error');
        }
      }
    });
  };

  // ============================================
  // Review modal
  // ============================================
  const openReviewModal = async (order) => {
    setReviewOrder(order);
    setReviewStatusMsg(null);
    setReviewOcrError('');
    setReviewOcr(null);
    const receiptUrl = getReceiptUrl(order);
    if (!receiptUrl) return;

    setReviewOcrRunning(true);
    try {
      if (!ocrWorkerRef.current) {
        ocrWorkerRef.current = await createWorker('eng');
      }
      const result = await recognizePaymentReceipt(ocrWorkerRef.current, receiptUrl);
      setReviewOcr(result);
    } catch (err) {
      console.error('Review OCR failed:', err);
      setReviewOcrError(err.message || 'OCR failed. Review the screenshot manually.');
    } finally {
      setReviewOcrRunning(false);
    }
  };

  const closeReviewModal = () => {
    setReviewOrder(null);
    setReviewOcr(null);
    setReviewOcrError('');
    setReviewStatusMsg(null);
  };

  const approveReview = async () => {
    if (!reviewOrder) return;
    setReviewActionLoading(true);
    try {
      await changePaymentStatus(reviewOrder.id, 'confirmed');
      await changeOrderStatus(reviewOrder.id, 'preparing');
      setReviewStatusMsg({ type: 'success', text: '✅ Payment confirmed & order now preparing.' });
      setTimeout(() => closeReviewModal(), 1200);
    } catch (err) {
      setReviewStatusMsg({ type: 'error', text: '❌ ' + err.message });
    } finally {
      setReviewActionLoading(false);
    }
  };

  const rejectReview = async () => {
    if (!reviewOrder) return;
    setReviewActionLoading(true);
    try {
      await changePaymentStatus(reviewOrder.id, 'rejected');
      await changeOrderStatus(reviewOrder.id, 'declined');
      setReviewStatusMsg({ type: 'error', text: '❌ Payment rejected & order declined.' });
      setTimeout(() => closeReviewModal(), 1200);
    } catch (err) {
      setReviewStatusMsg({ type: 'error', text: '❌ ' + err.message });
    } finally {
      setReviewActionLoading(false);
    }
  };

  // ============================================
  // Profile
  // ============================================
  const handleProfileUpdate = (e) => {
    e.preventDefault();
    if (profile.name === user?.name) { alert('No changes to save.'); return; }
    openConfirm({
      title: 'Update Profile?', message: `Change your name to "${profile.name}"?`,
      confirmText: 'Yes, Update', cancelText: 'No, Cancel',
      onConfirm: async () => {
        closeConfirm(); setProfileLoading(true); setProfileError(''); setProfileSuccess('');
        try {
          const { error } = await supabase.from('users').update({ name: profile.name }).eq('id', user.id);
          if (error) throw error;
          setProfileSuccess('✅ Profile updated');
          setIsEditingProfile(false);
          user.name = profile.name;
          setTimeout(() => setProfileSuccess(''), 3000);
        } catch (err) { setProfileError(err.message); }
        finally { setProfileLoading(false); }
      }
    });
  };

  const handlePasswordUpdate = (e) => {
    e.preventDefault();
    setProfileError(''); setProfileSuccess('');
    if (passwordData.newPassword !== passwordData.confirmPassword) { setProfileError('Passwords do not match'); return; }
    if (passwordData.newPassword.length < 6) { setProfileError('Password must be at least 6 chars'); return; }
    openConfirm({
      title: 'Change Password?', message: 'Change your password?',
      confirmText: 'Yes, Change', cancelText: 'No, Cancel',
      onConfirm: async () => {
        closeConfirm(); setProfileLoading(true);
        try {
          const { error } = await supabase.auth.updateUser({ password: passwordData.newPassword });
          if (error) throw error;
          setProfileSuccess('✅ Password updated');
          setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
          setTimeout(() => setProfileSuccess(''), 3000);
        } catch (err) { setProfileError(err.message); }
        finally { setProfileLoading(false); }
      }
    });
  };

  const handleLogout = () => {
    openConfirm({
      title: 'Log Out?', message: 'Are you sure you want to log out?',
      confirmText: 'Yes, Log Out', cancelText: 'No, Stay',
      onConfirm: () => { closeConfirm(); onLogout(); }
    });
  };

  if (menuLoading || categoriesLoading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }
    return (
    <div className="employee-dashboard">
      {/* ========== HEADER ========== */}
      <header className="employee-header">
        <div className="employee-brand">
          <img src={logo} alt="1of1 Coffee" className="employee-brand-logo" />
          <div>
            <h1>1of1 Coffee</h1>
            <span className="employee-brand-sub">Employee Portal</span>
          </div>
        </div>
        <div className="employee-header-right">
          <div className="employee-user">
            <span className="employee-user-avatar">👤</span>
            <span>{user?.name || 'Employee'}</span>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <LogOutIcon /> Logout
          </button>
        </div>
      </header>

      {/* ========== NAV ========== */}
      <nav className="employee-nav">
        <button className={`nav-tab ${activeTab === 'orders' ? 'active' : ''}`} onClick={() => setActiveTab('orders')}>
          <OrdersIcon /><span>Orders</span>
          {orderStats.pending > 0 && <span className="nav-badge">{orderStats.pending}</span>}
        </button>
        <button className={`nav-tab ${activeTab === 'pos' ? 'active' : ''}`} onClick={() => setActiveTab('pos')}>
          <PackageIcon /><span>POS</span>
        </button>
        <button className={`nav-tab ${activeTab === 'add-product' ? 'active' : ''}`} onClick={() => setActiveTab('add-product')}>
          <UploadIcon /><span>Add Product</span>
        </button>
        <button className={`nav-tab ${activeTab === 'sales' ? 'active' : ''}`} onClick={() => setActiveTab('sales')}>
          💰 <span>Sales</span>
        </button>
        <button className={`nav-tab ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')}>
          <UserIcon /><span>Profile</span>
        </button>
      </nav>

      {/* ========== NOTIFICATION ========== */}
      {notification && (
        <div className={`employee-notification employee-notification-${notificationType}`}>
          {notification}
        </div>
      )}

      {/* ========== ORDERS VIEW ========== */}
      {activeTab === 'orders' && (
        <div className="employee-orders-view">
          {/* Stats bar */}
          <div className="emp-stats-bar">
            <div className="emp-stat-card pending">
              <div className="emp-stat-icon">⏳</div>
              <div>
                <div className="emp-stat-num">{orderStats.pending}</div>
                <div className="emp-stat-label">Pending</div>
              </div>
            </div>
            <div className="emp-stat-card preparing">
              <div className="emp-stat-icon">🔄</div>
              <div>
                <div className="emp-stat-num">{orderStats.preparing}</div>
                <div className="emp-stat-label">Preparing</div>
              </div>
            </div>
            <div className="emp-stat-card delivery">
              <div className="emp-stat-icon">🛵</div>
              <div>
                <div className="emp-stat-num">{orderStats.delivery}</div>
                <div className="emp-stat-label">Delivery</div>
              </div>
            </div>
            <div className="emp-stat-card completed">
              <div className="emp-stat-icon">✅</div>
              <div>
                <div className="emp-stat-num">{orderStats.completed}</div>
                <div className="emp-stat-label">Completed</div>
              </div>
            </div>
            <div className="emp-stat-card revenue">
              <div className="emp-stat-icon">💰</div>
              <div>
                <div className="emp-stat-num">₱{orderStats.revenue.toLocaleString()}</div>
                <div className="emp-stat-label">Revenue</div>
              </div>
            </div>
          </div>

          {/* Toolbar */}
          <div className="emp-orders-toolbar">
            <div className="emp-filter-pills">
              {[
                { key: 'active', label: '🔥 Active' },
                { key: 'pending', label: '⏳ Pending' },
                { key: 'preparing', label: '🔄 Preparing' },
                { key: 'delivery', label: '🛵 Delivery' },
                { key: 'completed', label: '✅ Completed' },
                { key: 'all', label: '📋 All' },
              ].map(f => (
                <button key={f.key}
                  className={`emp-filter-pill ${orderFilter === f.key ? 'active' : ''}`}
                  onClick={() => setOrderFilter(f.key)}>
                  {f.label}
                </button>
              ))}
            </div>
            <div className="emp-orders-search">
              <input
                type="text"
                placeholder="Search order # or customer..."
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
              />
            </div>
            <button className="emp-refresh-btn" onClick={refreshOrders} title="Refresh">
              <RefreshIcon />
            </button>
          </div>

          {/* Orders list */}
          {filteredOrders.length === 0 ? (
            <div className="emp-empty">
              <div className="emp-empty-icon">📭</div>
              <h3>No orders to display</h3>
              <p>Try a different filter or refresh.</p>
            </div>
          ) : (
            <div className="emp-orders-grid">
              {filteredOrders.map(order => {
                const receiptUrl = getReceiptUrl(order);
                const itemCount = order.order_items?.reduce((s, i) => s + i.quantity, 0) || 0;
                const isDelivery = order.order_type === 'delivery';
                const hasDriver = !!order.driver_id;
                const canAssignDriver = isDelivery && !hasDriver && ['pending', 'preparing', 'processing'].includes(order.status);

                return (
                  <div key={order.id} className={`emp-order-card status-${order.status}`}>
                    {/* Header */}
                    <div className="emp-order-header">
                      <div>
                        <div className="emp-order-num">#{order.order_number || order.id.slice(0, 8)}</div>
                        <div className="emp-order-time">
                          {new Date(order.created_at).toLocaleString('en-PH', {
                            month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                          })}
                        </div>
                      </div>
                      <div className="emp-order-badges">
                        <span className={`emp-badge type-${order.order_type || 'dine-in'}`}>
                          {order.order_type === 'takeout' && '📦 Takeout'}
                          {order.order_type === 'delivery' && '🛵 Delivery'}
                          {(order.order_type === 'dine-in' || !order.order_type) && '🍽️ Dine In'}
                        </span>
                        <span className={`emp-badge status-${order.status}`}>
                          {order.status === 'pending' && '⏳ Pending'}
                          {order.status === 'preparing' && '🔄 Preparing'}
                          {order.status === 'processing' && '📦 Processing'}
                          {order.status === 'completed' && '✅ Completed'}
                          {order.status === 'cancelled' && '❌ Cancelled'}
                          {order.status === 'declined' && '🚫 Declined'}
                        </span>
                      </div>
                    </div>

                    {/* Customer */}
                    <div className="emp-order-customer">
                      <span>👤</span>
                      <strong>{order.users?.name || order.walk_in_name || 'Guest'}</strong>
                    </div>

                    {/* Delivery info */}
                    {isDelivery && (
                      <div className="emp-delivery-block">
                        <div className="emp-delivery-row">
                          <span>📍</span>
                          <span>{order.delivery_zone || order.delivery_address || '—'}</span>
                        </div>
                        {Number(order.delivery_fee) > 0 && (
                          <div className="emp-delivery-row">
                            <span>🛵</span>
                            <span>Delivery fee: ₱{Number(order.delivery_fee).toFixed(2)}</span>
                          </div>
                        )}
                        {hasDriver ? (
                          <div className="emp-driver-assigned">
                            <span>🚗</span>
                            <span>Driver: <strong>{order.driver_name}</strong></span>
                            {['pending', 'preparing'].includes(order.status) && (
                              <button className="emp-driver-change" onClick={() => openAssignDriver(order)}>Change</button>
                            )}
                          </div>
                        ) : canAssignDriver ? (
                          <button className="emp-assign-driver-btn" onClick={() => openAssignDriver(order)}>
                            <TruckIcon /> Assign Driver
                          </button>
                        ) : null}
                      </div>
                    )}

                    {/* Items */}
                    <div className="emp-order-items">
                      {order.order_items?.slice(0, 4).map((item, idx) => (
                        <div key={idx} className="emp-order-item">
                          <span>{item.menu_items?.name || 'Item'} <small>×{item.quantity}</small></span>
                          <span>₱{(Number(item.price_at_time) * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                      {(order.order_items?.length || 0) > 4 && (
                        <div className="emp-order-more">+{order.order_items.length - 4} more item(s)</div>
                      )}
                    </div>

                    {/* Footer */}
                    <div className="emp-order-footer">
                      <div className="emp-order-total">
                        <span>Total</span>
                        <strong>₱{Number(order.total_amount).toFixed(2)}</strong>
                      </div>
                      {order.payment_method && (
                        <span className={`emp-badge pay-${order.payment_method}`}>
                          {order.payment_method === 'gcash' && '💙 GCash'}
                          {order.payment_method === 'paymaya' && '💚 PayMaya'}
                          {order.payment_method === 'cash' && '💵 Cash'}
                        </span>
                      )}
                      <span className={`emp-badge paystatus-${order.payment_status}`}>
                        {order.payment_status === 'confirmed' && '✅ Paid'}
                        {order.payment_status === 'unverified' && '⏳ Unverified'}
                        {order.payment_status === 'rejected' && '❌ Rejected'}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="emp-order-actions">
                      {receiptUrl && (
                        <button className="emp-btn emp-btn-secondary" onClick={() => { setReceiptViewerUrl(receiptUrl); openReviewModal(order); }}>
                          <EyeIcon /> Review
                        </button>
                      )}
                      {isDelivery && canAssignDriver && (
                        <button className="emp-btn emp-btn-info" onClick={() => openAssignDriver(order)}>
                          <TruckIcon /> Assign Driver
                        </button>
                      )}
                      {order.status === 'pending' && order.payment_status === 'confirmed' && (
                        <button className="emp-btn emp-btn-primary" onClick={() => changeOrderStatus(order.id, 'preparing')}>
                          <ClockIcon /> Start Preparing
                        </button>
                      )}
                      {order.status === 'preparing' && (
                        <button className="emp-btn emp-btn-info" onClick={() => changeOrderStatus(order.id, 'processing')}>
                          <PackageIcon /> Mark Processing
                        </button>
                      )}
                      {order.status === 'processing' && (
                        <button className="emp-btn emp-btn-success" onClick={() => changeOrderStatus(order.id, 'completed')}>
                          <CheckIcon /> Complete Order
                        </button>
                      )}
                      {['pending', 'preparing'].includes(order.status) && (
                        <button className="emp-btn emp-btn-danger" onClick={() => {
                          openConfirm({
                            title: 'Cancel Order?',
                            message: `Cancel order #${order.order_number || order.id.slice(0, 8)}? This cannot be undone.`,
                            confirmText: 'Yes, Cancel', cancelText: 'No', variant: 'danger',
                            onConfirm: async () => { closeConfirm(); await changeOrderStatus(order.id, 'cancelled'); }
                          });
                        }}>
                          <XIcon /> Cancel
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ========== POS VIEW ========== */}
      {activeTab === 'pos' && (
        <div className="employee-pos-view">
          <div className="pos-layout">
            <div className="pos-items-panel">
              <div className="pos-toolbar">
                <input type="text" className="pos-search" placeholder="Search menu..."
                  value={posSearch} onChange={(e) => setPosSearch(e.target.value)} />
                <select className="pos-category-select" value={posCategory} onChange={(e) => setPosCategory(e.target.value)}>
                  <option value="all">All Categories</option>
                  {categories.map(c => (<option key={c.id} value={c.slug}>{c.icon} {c.name}</option>))}
                </select>
              </div>
              {posGroupedItems.length === 0 ? (
                <div className="empty-state"><p>No items match your filter.</p></div>
              ) : (
                posGroupedItems.map(group => (
                  <div key={group.category.id} className="pos-category-group">
                    <h4 className="pos-category-heading">{group.category.icon} {group.category.name}</h4>
                    <div className="pos-items-grid">
                      {group.items.map(item => (
                        <button key={item.id} className="pos-item-card" onClick={() => posAddItem(item)}>
                          <img src={item.image_url} alt={item.name} className="pos-item-image" />
                          <div className="pos-item-name">{item.name}</div>
                          <div className="pos-item-price">₱{item.price}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="pos-cart-panel">
              <div className="pos-cart-header">
                <h3>Current Order</h3>
                {posCart.length > 0 && (<button className="pos-clear-btn" onClick={posClear}><XIcon /> Clear</button>)}
              </div>
              <div className="pos-cart-inputs">
                <input type="text" placeholder="Walk-in customer name (optional)"
                  value={posWalkInName} onChange={(e) => setPosWalkInName(e.target.value)}
                  className="pos-walkin-input" />
                <div className="pos-order-type">
                  {['dine-in', 'takeout'].map(t => (
                    <button key={t} className={`pos-type-btn ${posOrderType === t ? 'active' : ''}`} onClick={() => setPosOrderType(t)}>
                      {t === 'dine-in' ? '🍽️ Dine In' : '📦 Takeout'}
                    </button>
                  ))}
                </div>
                <div className="pos-payment-method">
                  {['cash', 'gcash', 'paymaya'].map(m => (
                    <button key={m} className={`pos-pay-btn ${posPaymentMethod === m ? 'active' : ''}`} onClick={() => setPosPaymentMethod(m)}>
                      {m === 'cash' ? '💵 Cash' : m === 'gcash' ? '💙 GCash' : '💚 PayMaya'}
                    </button>
                  ))}
                </div>
              </div>
              <div className="pos-cart-items">
                {posCart.length === 0 ? (
                  <p className="pos-empty">Tap menu items to add them here.</p>
                ) : (
                  posCart.map(item => (
                    <div key={item.id} className="pos-cart-item">
                      <div className="pos-cart-item-info">
                        <span className="pos-cart-item-name">{item.name}</span>
                        <span className="pos-cart-item-price">₱{item.price} each</span>
                      </div>
                      <div className="pos-cart-item-controls">
                        <button className="pos-qty-btn" onClick={() => posDecrement(item.id)}><MinusIcon /></button>
                        <span className="pos-qty-val">{item.qty}</span>
                        <button className="pos-qty-btn" onClick={() => posIncrement(item.id)}><PlusIcon /></button>
                        <button className="pos-remove-btn" onClick={() => posRemove(item.id)}><XIcon /></button>
                      </div>
                      <span className="pos-cart-item-total">₱{(item.price * item.qty).toFixed(2)}</span>
                    </div>
                  ))
                )}
              </div>
              <div className="pos-cart-totals">
                <div className="pos-total-row"><span>Subtotal</span><span>₱{posSubtotal.toFixed(2)}</span></div>
                <div className="pos-total-row pos-grand-total"><span>Total</span><span>₱{posTotal.toFixed(2)}</span></div>
              </div>
              <button className="pos-checkout-btn" disabled={posCart.length === 0 || posSubmitting} onClick={posCheckout}>
                {posSubmitting ? 'Processing...' : `Checkout (₱${posTotal.toFixed(2)})`}
              </button>
              {posLastOrder && (
                <div className="pos-last-order">
                  ✅ Last: #{posLastOrder.order_number || posLastOrder.id.slice(0, 8)} — ₱{Number(posLastOrder.total_amount).toFixed(2)}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========== ADD PRODUCT VIEW ========== */}
      {activeTab === 'add-product' && (
        <div className="employee-add-product-view">
          <div className="add-product-form-card">
            <h2>Add New Product</h2>
            {storageError && (<div className="form-warning">⚠️ Storage issue: {storageError}</div>)}
            <form onSubmit={handleAddProduct} className="add-product-form">
              <div className="form-group">
                <label>Product Name *</label>
                <input type="text" value={uploadForm.name} onChange={(e) => setUploadForm({ ...uploadForm, name: e.target.value })} placeholder="e.g. Caramel Macchiato" required />
              </div>
              <div className="form-group">
                <label>Category *</label>
                <select value={uploadForm.category_id} onChange={(e) => setUploadForm({ ...uploadForm, category_id: e.target.value })} required>
                  <option value="">— Select category —</option>
                  {categories.map(c => (<option key={c.id} value={c.id}>{c.icon} {c.name}</option>))}
                </select>
              </div>
              <div className="form-group">
                <label>Price (₱) *</label>
                <input type="number" min="1" step="0.01" value={uploadForm.price} onChange={(e) => setUploadForm({ ...uploadForm, price: e.target.value })} placeholder="0.00" required />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea value={uploadForm.description} onChange={(e) => setUploadForm({ ...uploadForm, description: e.target.value })} placeholder="Short description..." rows={3} />
              </div>
              <div className="form-group">
                <label>Product Image *</label>
                <input type="file" accept="image/*" onChange={handleImageSelect} className="file-input-hidden" id="product-image-input" />
                <label htmlFor="product-image-input" className="image-upload-dropzone">
                  {imagePreview ? (
                    <img src={imagePreview} alt="Preview" className="image-preview" />
                  ) : (
                    <>
                      <UploadIcon />
                      <span>Click to upload image</span>
                      <span className="upload-hint">JPG, PNG, WEBP (Max 5MB)</span>
                    </>
                  )}
                </label>
              </div>
              <div className="form-group form-checkbox">
                <label>
                  <input type="checkbox" checked={uploadForm.is_available} onChange={(e) => setUploadForm({ ...uploadForm, is_available: e.target.checked })} />
                  Available for sale
                </label>
              </div>
              {uploading && (
                <div className="upload-progress-bar">
                  <div className="upload-progress-fill" style={{ width: `${uploadProgress}%` }} />
                </div>
              )}
              <button type="submit" className="btn-save-product" disabled={uploading}>
                {uploading ? `Uploading… ${uploadProgress}%` : <><SaveIcon /> Save Product</>}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ========== SALES VIEW ========== */}
      {activeTab === 'sales' && <SalesAnalyticsPanel />}

      {/* ========== PROFILE VIEW ========== */}
      {activeTab === 'profile' && (
        <div className="employee-profile-view">
          <div className="profile-container">
            <div className="profile-header">
              <div className="profile-avatar"><span className="avatar-icon">👤</span></div>
              <div>
                <h2>My Profile</h2>
                <p>Manage your account</p>
              </div>
            </div>
            {profileSuccess && <div className="profile-success">✅ {profileSuccess}</div>}
            {profileError && <div className="profile-error">❌ {profileError}</div>}
            <div className="profile-grid">
              <div className="profile-card">
                <div className="profile-card-header">
                  <h3>📝 Profile Information</h3>
                  {!isEditingProfile && <button className="edit-profile-btn" onClick={() => setIsEditingProfile(true)}><EditIcon /> Edit</button>}
                </div>
                {isEditingProfile ? (
                  <form onSubmit={handleProfileUpdate} className="profile-form">
                    <div className="form-group">
                      <label>Full Name</label>
                      <input type="text" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} required />
                    </div>
                    <div className="form-group">
                      <label>Email</label>
                      <input type="email" value={profile.email} disabled />
                      <span className="input-hint">Email cannot be changed</span>
                    </div>
                    <div className="profile-actions">
                      <button type="button" className="btn-cancel" onClick={() => { setIsEditingProfile(false); setProfile({ ...profile, name: user?.name || '' }); }}>Cancel</button>
                      <button type="submit" className="btn-save" disabled={profileLoading}>{profileLoading ? 'Saving...' : <><SaveIcon /> Save</>}</button>
                    </div>
                  </form>
                ) : (
                  <div className="profile-display">
                    <div className="profile-field"><span className="field-label">Name</span><span className="field-value">{profile.name}</span></div>
                    <div className="profile-field"><span className="field-label">Email</span><span className="field-value">{profile.email}</span></div>
                    <div className="profile-field"><span className="field-label">Role</span><span className="field-value role-badge">Employee</span></div>
                  </div>
                )}
              </div>
              <div className="profile-card">
                <div className="profile-card-header"><h3>🔒 Change Password</h3></div>
                <form onSubmit={handlePasswordUpdate} className="profile-form">
                  <div className="form-group"><label>Current Password</label><input type="password" value={passwordData.currentPassword} onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })} required /></div>
                  <div className="form-group"><label>New Password</label><input type="password" value={passwordData.newPassword} onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })} required minLength={6} /></div>
                  <div className="form-group"><label>Confirm New Password</label><input type="password" value={passwordData.confirmPassword} onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })} required minLength={6} /></div>
                  <button type="submit" className="btn-save-password" disabled={profileLoading}>{profileLoading ? 'Updating...' : 'Update Password'}</button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
            {/* ========== DRIVER ASSIGN MODAL ========== */}
      {assigningOrder && (
        <div className="emp-modal-overlay" onClick={closeAssignDriver}>
          <div className="emp-modal emp-driver-modal" onClick={(e) => e.stopPropagation()}>
            <div className="emp-modal-header">
              <h3>
                <TruckIcon /> Assign Driver
              </h3>
              <button className="emp-modal-close" onClick={closeAssignDriver}>×</button>
            </div>

            <div className="emp-driver-modal-body">
              <div className="emp-driver-order-info">
                <div><strong>Order:</strong> #{assigningOrder.order_number || assigningOrder.id.slice(0, 8)}</div>
                <div><strong>Customer:</strong> {assigningOrder.users?.name || assigningOrder.walk_in_name || 'Guest'}</div>
                <div><strong>Delivery to:</strong> {assigningOrder.delivery_zone || assigningOrder.delivery_address || '—'}</div>
                <div><strong>Total:</strong> ₱{Number(assigningOrder.total_amount).toFixed(2)}</div>
              </div>

              <div className="emp-driver-list-label">Select a driver:</div>

              {driversLoading ? (
                <div className="emp-driver-loading">Loading drivers...</div>
              ) : drivers.length === 0 ? (
                <div className="emp-driver-empty">
                  <p>No drivers available.</p>
                  <p className="emp-driver-empty-hint">
                    Ask the owner to create a driver account from the Owner Dashboard → Staff.
                  </p>
                </div>
              ) : (
                <div className="emp-driver-list">
                  {drivers.map(driver => (
                    <label key={driver.id} className={`emp-driver-option ${selectedDriverId === driver.id ? 'selected' : ''}`}>
                      <input
                        type="radio"
                        name="driver"
                        value={driver.id}
                        checked={selectedDriverId === driver.id}
                        onChange={(e) => setSelectedDriverId(e.target.value)}
                      />
                      <div className="emp-driver-avatar">
                        {driver.name?.charAt(0).toUpperCase() || 'D'}
                      </div>
                      <div className="emp-driver-info">
                        <div className="emp-driver-name">{driver.name}</div>
                        <div className="emp-driver-email">{driver.email}</div>
                      </div>
                      {selectedDriverId === driver.id && (<span className="emp-driver-check">✓</span>)}
                    </label>
                  ))}
                </div>
              )}
            </div>

            <div className="emp-modal-actions">
              <button className="emp-btn emp-btn-secondary" onClick={closeAssignDriver} disabled={assignLoading}>
                Cancel
              </button>
              <button className="emp-btn emp-btn-primary" onClick={assignDriver} disabled={assignLoading || !selectedDriverId}>
                {assignLoading ? '⏳ Assigning...' : '✅ Assign Driver'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========== RECEIPT VIEWER MODAL ========== */}
      {receiptViewerUrl && (
        <div className="emp-modal-overlay" onClick={() => setReceiptViewerUrl(null)}>
          <div className="emp-modal emp-receipt-modal" onClick={(e) => e.stopPropagation()}>
            <button className="emp-modal-close emp-receipt-close" onClick={() => setReceiptViewerUrl(null)}>×</button>
            <h3>Payment Proof</h3>
            <img src={receiptViewerUrl} alt="Receipt" className="emp-receipt-image" />
          </div>
        </div>
      )}

      {/* ========== REVIEW PAYMENT MODAL ========== */}
      {reviewOrder && (
        <div className="emp-modal-overlay" onClick={closeReviewModal}>
          <div className="emp-modal emp-review-modal" onClick={(e) => e.stopPropagation()}>
            <button className="emp-modal-close" onClick={closeReviewModal}>×</button>
            <h3>Review Payment — #{reviewOrder.order_number || reviewOrder.id.slice(0, 8)}</h3>

            <div className="emp-review-body">
              <div className="emp-review-left">
                {getReceiptUrl(reviewOrder) ? (
                  <img src={getReceiptUrl(reviewOrder)} alt="Payment proof" className="emp-review-image" />
                ) : (
                  <div className="emp-review-no-image">No receipt uploaded</div>
                )}
              </div>

              <div className="emp-review-right">
                <div className="emp-review-summary">
                  <div className="emp-review-row"><span>Total</span><strong>₱{Number(reviewOrder.total_amount).toFixed(2)}</strong></div>
                  <div className="emp-review-row"><span>Method</span><strong>{reviewOrder.payment_method || '—'}</strong></div>
                  {Number(reviewOrder.delivery_fee) > 0 && (
                    <div className="emp-review-row"><span>Delivery Fee</span><strong>₱{Number(reviewOrder.delivery_fee).toFixed(2)}</strong></div>
                  )}
                </div>

                <div className="emp-review-ocr">
                  <h4>OCR Extraction</h4>
                  {reviewOcrRunning ? (
                    <p>⏳ Reading receipt…</p>
                  ) : reviewOcrError ? (
                    <p className="emp-ocr-error">{reviewOcrError}</p>
                  ) : reviewOcr ? (
                    <>
                      <div className="emp-ocr-fields">
                        <div><span>Amount</span><strong>{reviewOcr.amount !== null ? `₱${reviewOcr.amount.toFixed(2)}` : '—'}</strong></div>
                        <div><span>Reference</span><strong>{reviewOcr.reference || '—'}</strong></div>
                        <div><span>Sender</span><strong>{reviewOcr.accountNumber || '—'}</strong></div>
                      </div>
                      {reviewOcr.amount !== null && Math.abs(reviewOcr.amount - Number(reviewOrder.total_amount)) > 0.01 && (
                        <p className="emp-ocr-warning">⚠️ Amount mismatch!</p>
                      )}
                    </>
                  ) : (
                    <p>No OCR data.</p>
                  )}
                </div>

                {reviewStatusMsg && (
                  <div className={`emp-review-status emp-review-status-${reviewStatusMsg.type}`}>
                    {reviewStatusMsg.text}
                  </div>
                )}
              </div>
            </div>

            <div className="emp-review-actions">
              <button className="emp-btn emp-btn-danger" onClick={rejectReview} disabled={reviewActionLoading}>
                ❌ Reject Payment
              </button>
              <button className="emp-btn emp-btn-success" onClick={approveReview} disabled={reviewActionLoading}>
                ✅ Approve & Start Preparing
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========== CONFIRM MODAL ========== */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmText={confirmModal.confirmText}
        cancelText={confirmModal.cancelText}
        variant={confirmModal.variant}
        isLoading={confirmModal.isLoading}
        onConfirm={confirmModal.onConfirm}
        onCancel={closeConfirm}
      />
    </div>
  );
}

export default EmployeeDashboard;