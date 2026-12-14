// src/components/CustomerDashboard.js
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createWorker } from 'tesseract.js';
import { supabase } from '../supabaseClient';
import {
  useMenuItems,
  useOrders,
  useCategories,
  useBestSellers,
  useProductRatings
} from '../hooks/useSupabase';
import LiveTrackingMap from './LiveTrackingMap';
import './CustomerDashboard.css';
import './LiveTrackingMap.css';

import logo from '../assets/logo.jpg';
import gcashQR from '../assets/gcash-qr.png';
import paymayaQR from '../assets/paymaya-qr.png';

// ============================================
// DELIVERY ZONES — KIDAPAWAN CITY
// ============================================
const DELIVERY_CONFIG = {
  baseFee: 15,
  perKmFee: 5,
  freeKm: 2,
  freeDeliveryThreshold: 800,
};

const DELIVERY_ZONES = [
  { id: 'mangga',    label: 'Crossing Mangga / Purok Mangga', distanceKm: 0.5, lat: 7.0084, lng: 125.0893 },
  { id: 'poblacion', label: 'Poblacion (City Proper)',        distanceKm: 1.5, lat: 7.0084, lng: 125.0893 },
  { id: 'nuangan',   label: 'Nuangan',                        distanceKm: 3.0, lat: 7.0234, lng: 125.0821 },
  { id: 'lanao',     label: 'Lanao',                          distanceKm: 3.5, lat: 7.0210, lng: 125.0780 },
  { id: 'kalasuyan', label: 'Kalasuyan',                      distanceKm: 4.0, lat: 7.0350, lng: 125.0800 },
  { id: 'singao',    label: 'Singao',                         distanceKm: 6.0, lat: 7.0450, lng: 125.0800 },
  { id: 'balindog',  label: 'Balindog',                       distanceKm: 5.0, lat: 7.0200, lng: 125.0700 },
  { id: 'kalaisan',  label: 'Kalaisan',                       distanceKm: 6.0, lat: 7.0500, lng: 125.0750 },
  { id: 'luvimin',   label: 'Luvimin',                        distanceKm: 7.0, lat: 7.0550, lng: 125.0700 },
  { id: 'new-bohol', label: 'New Bohol',                      distanceKm: 8.0, lat: 7.0600, lng: 125.0650 },
  { id: 'indangan',  label: 'Indangan',                       distanceKm: 8.5, lat: 7.0650, lng: 125.0600 },
  { id: 'berada',    label: 'Berada (Birada)',                distanceKm: 9.0, lat: 7.0700, lng: 125.0550 },
  { id: 'junction',  label: 'Junction',                       distanceKm: 9.5, lat: 7.0750, lng: 125.0500 },
  { id: 'marbel',    label: 'Marbel (Embac)',                 distanceKm: 10.0, lat: 7.0800, lng: 125.0450 },
  { id: 'benoligan', label: 'Benoligan',                      distanceKm: 10.5, lat: 7.0850, lng: 125.0400 },
  { id: 'linangcob', label: 'Linangcob',                      distanceKm: 11.0, lat: 7.0900, lng: 125.0350 },
  { id: 'mua-an',    label: 'Mua-an',                         distanceKm: 11.5, lat: 7.0950, lng: 125.0300 },
  { id: 'balabag',   label: 'Balabag',                        distanceKm: 12.5, lat: 7.1000, lng: 125.0250 },
  { id: 'amas',      label: 'Amas',                           distanceKm: 14.0, lat: 7.1100, lng: 125.0200 },
  { id: 'katipunan', label: 'Katipunan',                      distanceKm: 14.5, lat: 7.1150, lng: 125.0150 },
  { id: 'amazion',   label: 'Amazion',                        distanceKm: 15.0, lat: 7.1200, lng: 125.0100 },
  { id: 'meochao',   label: 'Meochao',                        distanceKm: 15.5, lat: 7.1250, lng: 125.0050 },
  { id: 'gayola',    label: 'Gayola',                         distanceKm: 17.0, lat: 7.1300, lng: 125.0000 },
  { id: 'ginatilan', label: 'Ginatilan',                      distanceKm: 17.5, lat: 7.1350, lng: 124.9950 },
  { id: 'ilomavis',  label: 'Ilomavis',                       distanceKm: 21.0, lat: 7.1500, lng: 124.9800 },
  { id: 'malinan',   label: 'Malinan',                        distanceKm: 22.0, lat: 7.1550, lng: 124.9750 },
  { id: 'other',     label: 'Other / Not listed (contact store)', distanceKm: null, lat: null, lng: null },
];

const computeZoneFee = (zone) => {
  if (!zone || zone.distanceKm === null) return null;
  const chargeableKm = Math.max(0, zone.distanceKm - DELIVERY_CONFIG.freeKm);
  const fee = DELIVERY_CONFIG.baseFee + chargeableKm * DELIVERY_CONFIG.perKmFee;
  return Math.round(fee * 100) / 100;
};

// ============================================
// ICONS
// ============================================
const ShoppingCartIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>);

const TrashIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>);

const LogOutIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>);

const OrdersIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>);

const UserIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>);

const SaveIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>);

const EditIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>);

const CoffeeIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/></svg>);

const WarningIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>);

const XCircleIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>);

const UploadIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>);

const MinusIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/></svg>);

const PlusIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>);

const InfoIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>);

const ReceiptIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1-2-1z"/><path d="M8 7h8"/><path d="M8 11h8"/><path d="M8 15h5"/></svg>);

const EyeIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>);

const DownloadIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>);

const GCashIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>);

const PayMayaIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 12h8"/><path d="M12 8v8"/></svg>);

const TruckIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>);

// ============================================
// RATING STARS
// ============================================
function RatingStars({ value = 0, count = 0, size = 14 }) {
  const stars = [1, 2, 3, 4, 5];
  const rounded = Math.round(value * 2) / 2;
  return (
    <div className="rating-stars" aria-label={`Rating: ${value} of 5`}>
      {stars.map(s => {
        const filled = rounded >= s;
        const half = !filled && rounded >= s - 0.5;
        return (
          <span key={s} className={`rating-star ${filled ? 'filled' : half ? 'half' : ''}`} style={{ fontSize: size }}>
            {filled ? '★' : half ? '⯨' : '☆'}
          </span>
        );
      })}
      <span className="rating-count">
        {count > 0 ? `${value.toFixed(1)} (${count})` : 'No reviews yet'}
      </span>
    </div>
  );
}

// ============================================
// HELPERS
// ============================================
const getPaymentStatusInfo = (status) => {
  switch (status) {
    case 'confirmed': return { label: '✅ Confirmed', className: 'confirmed' };
    case 'rejected':  return { label: '❌ Rejected', className: 'rejected' };
    default:          return { label: '⏳ Awaiting Verification', className: 'unverified' };
  }
};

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
// CONFIRMATION MODAL
// ============================================
function ConfirmModal({
  isOpen, title, message, confirmText = 'Yes, Confirm', cancelText = 'No, Cancel',
  onConfirm, onCancel, isLoading = false, variant = 'warning', iconType = 'warning'
}) {
  if (!isOpen) return null;
  return (
    <div className="confirm-modal-overlay" onClick={onCancel}>
      <div className={`confirm-modal-content confirm-modal-${variant}`} onClick={(e) => e.stopPropagation()}>
        <div className="confirm-modal-icon">{iconType === 'x-circle' ? <XCircleIcon /> : <WarningIcon />}</div>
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
// RECEIPT VIEWER MODAL
// ============================================
function ReceiptViewerModal({ isOpen, imageUrl, onClose }) {
  if (!isOpen || !imageUrl) return null;
  return (
    <div className="receipt-viewer-overlay" onClick={onClose}>
      <div className="receipt-viewer-content" onClick={(e) => e.stopPropagation()}>
        <button className="receipt-viewer-close" onClick={onClose}>×</button>
        <h3 className="receipt-viewer-title">Payment Proof</h3>
        <img src={imageUrl} alt="Payment proof" className="receipt-viewer-image" />
      </div>
    </div>
  );
}

// ============================================
// LOCATION AUTOCOMPLETE
// ============================================
function LocationAutocomplete({ value, onChange, zones, computeZoneFee }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [highlightIdx, setHighlightIdx] = useState(0);
  const wrapRef = useRef(null);

  const selectedZone = zones.find(z => z.id === value) || null;

  useEffect(() => {
    if (selectedZone) setQuery(selectedZone.label);
    else if (!value) setQuery('');
  }, [value, selectedZone]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return zones;
    return zones.filter(z => z.label.toLowerCase().includes(q));
  }, [query, zones]);

  useEffect(() => {
    const handler = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const pickZone = (zone) => {
    onChange(zone.id);
    setQuery(zone.label);
    setOpen(false);
  };

  const handleKeyDown = (e) => {
    if (!open && (e.key === 'ArrowDown' || e.key === 'Enter')) { setOpen(true); return; }
    if (!open) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setHighlightIdx(i => Math.min(i + 1, filtered.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHighlightIdx(i => Math.max(i - 1, 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); if (filtered[highlightIdx]) pickZone(filtered[highlightIdx]); }
    else if (e.key === 'Escape') { setOpen(false); }
  };

  const renderHighlighted = (label, q) => {
    if (!q) return label;
    const lower = label.toLowerCase();
    const idx = lower.indexOf(q.toLowerCase());
    if (idx === -1) return label;
    return (
      <>
        {label.slice(0, idx)}
        <mark className="ac-mark">{label.slice(idx, idx + q.length)}</mark>
        {label.slice(idx + q.length)}
      </>
    );
  };

  return (
    <div className="location-autocomplete" ref={wrapRef}>
      <div className="ac-input-wrapper">
        <span className="ac-search-icon">🔍</span>
        <input type="text" className="delivery-input ac-input" placeholder="Type your barangay..."
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); setHighlightIdx(0); if (!e.target.value) onChange(''); }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          autoComplete="off" />
        {query && (<button type="button" className="ac-clear-btn" onClick={() => { setQuery(''); onChange(''); setOpen(true); }} title="Clear">×</button>)}
      </div>
      {open && (
        <div className="ac-dropdown">
          {filtered.length === 0 ? (
            <div className="ac-empty">No matching barangay. Pick "Other / Not listed".</div>
          ) : (
            filtered.map((zone, idx) => {
              const fee = zone.distanceKm === null ? null : computeZoneFee(zone);
              return (
                <button type="button" key={zone.id}
                  className={`ac-option ${idx === highlightIdx ? 'highlighted' : ''} ${zone.id === value ? 'selected' : ''}`}
                  onMouseEnter={() => setHighlightIdx(idx)}
                  onClick={() => pickZone(zone)}>
                  <span className="ac-option-label">{renderHighlighted(zone.label, query)}</span>
                  <span className={`ac-option-fee ${fee === null ? 'unavailable' : ''}`}>
                    {fee === null ? 'Contact store' : `₱${fee.toFixed(2)}`}
                  </span>
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
// ============================================
// MAIN COMPONENT
// ============================================
function CustomerDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('menu');
  const [cart, setCart] = useState([]);
  const [orderType, setOrderType] = useState('dine-in');
  const [paymentMethod, setPaymentMethod] = useState('gcash');

  // Delivery state
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryZoneId, setDeliveryZoneId] = useState('');
  const [deliveryLat, setDeliveryLat] = useState(null);
  const [deliveryLng, setDeliveryLng] = useState(null);

  const [gcashProof, setGcashProof] = useState(null);
  const [gcashProofPreview, setGcashProofPreview] = useState(null);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrResult, setOcrResult] = useState({
    text: '', amount: null, reference: '', accountNumber: '',
    senderKind: 'unknown', transactionDate: '', transactionTime: ''
  });
  const [ocrError, setOcrError] = useState('');
  const [reviewForm, setReviewForm] = useState({ orderId: null, rating: 5, text: '' });
  const [orderLoading, setOrderLoading] = useState(false);
  const [error, setError] = useState(null);
  const [cartNotification, setCartNotification] = useState(null);
  const [cancellingOrder, setCancellingOrder] = useState(null);
  const [viewingReceipt, setViewingReceipt] = useState(null);
  const [expandedOrder, setExpandedOrder] = useState(null);

  const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '' });
  const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  const [confirmModal, setConfirmModal] = useState({
    isOpen: false, title: '', message: '', confirmText: 'Yes, Confirm', cancelText: 'No, Cancel',
    onConfirm: null, variant: 'warning', iconType: 'warning', isLoading: false
  });

  const openConfirm = ({ title, message, confirmText, cancelText, onConfirm, variant = 'warning', iconType = 'warning' }) => {
    setConfirmModal({
      isOpen: true, title, message,
      confirmText: confirmText || 'Yes, Confirm',
      cancelText: cancelText || 'No, Cancel',
      onConfirm, variant, iconType, isLoading: false
    });
  };

  const closeConfirm = () => {
    setConfirmModal(prev => ({ ...prev, isOpen: false, onConfirm: null, isLoading: false }));
  };

  const { items: menuItems, loading: menuLoading, refetch: refetchMenuItems } = useMenuItems();
  const { categories } = useCategories();
  const { items: bestSellers, refetch: refetchBestSellers } = useBestSellers(6);
  const { refetch: refetchRatings } = useProductRatings();
  const { orders, createOrder, refresh: refreshOrders } = useOrders(user?.id);

  useEffect(() => {
    return () => {
      if (gcashProofPreview?.startsWith('blob:')) URL.revokeObjectURL(gcashProofPreview);
    };
  }, [gcashProofPreview]);

  // Poll active deliveries for live driver location
  useEffect(() => {
    const active = orders.filter(o => o.order_type === 'delivery' && ['preparing', 'processing', 'out_for_delivery'].includes(o.status));
    if (active.length === 0) return;
    const interval = setInterval(() => {
      if (typeof refreshOrders === 'function') refreshOrders();
    }, 5000);
    return () => clearInterval(interval);
  }, [orders, refreshOrders]);

  const menuCounts = useMemo(() => {
    const counts = { all: menuItems.length };
    categories.forEach(cat => { counts[cat.slug] = menuItems.filter(i => i.category_id === cat.id).length; });
    return counts;
  }, [menuItems, categories]);

  // File handlers
  const handleGcashProofSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!validTypes.includes(file.type)) { alert('Please select a valid image file (JPG, PNG, WEBP, or GIF)'); e.target.value = ''; return; }
    if (file.size > 5 * 1024 * 1024) { alert('Image size must be less than 5MB'); e.target.value = ''; return; }

    if (gcashProofPreview?.startsWith('blob:')) URL.revokeObjectURL(gcashProofPreview);
    setGcashProof(file);
    setGcashProofPreview(URL.createObjectURL(file));
    setOcrResult({ text: '', amount: null, reference: '', accountNumber: '', senderKind: 'unknown', transactionDate: '', transactionTime: '' });
    setOcrError('');
    setOcrLoading(true);

    let worker;
    try {
      worker = await createWorker('eng');
      const extracted = await recognizePaymentReceipt(worker, file);
      setOcrResult(extracted);
    } catch (err) {
      console.error('Payment receipt OCR failed:', err);
      setOcrError('Could not read the screenshot automatically. Please ensure the receipt is clear; you can still submit it for manual review.');
    } finally {
      if (worker) await worker.terminate();
      setOcrLoading(false);
    }
  };

  const clearProof = () => {
    if (gcashProofPreview?.startsWith('blob:')) URL.revokeObjectURL(gcashProofPreview);
    setGcashProof(null); setGcashProofPreview(null);
    setOcrResult({ text: '', amount: null, reference: '', accountNumber: '', senderKind: 'unknown', transactionDate: '', transactionTime: '' });
    setOcrError(''); setOcrLoading(false);
    const fileInput = document.getElementById('gcash-proof-input');
    if (fileInput) fileInput.value = '';
  };

  const handlePaymentMethodChange = (method) => {
    if (method === paymentMethod) return;
    if (gcashProof) {
      openConfirm({
        title: 'Change Payment Method?',
        message: `You've already uploaded a proof of payment. Switching to ${method === 'gcash' ? 'GCash' : 'PayMaya'} will remove your current upload. Continue?`,
        confirmText: 'Yes, Switch', cancelText: 'No, Keep Current', variant: 'warning',
        onConfirm: () => { closeConfirm(); setPaymentMethod(method); clearProof(); }
      });
    } else { setPaymentMethod(method); }
  };

  const downloadQR = async () => {
    const qrSrc = paymentMethod === 'gcash' ? gcashQR : paymayaQR;
    const fileName = `1of1-coffee-${paymentMethod}-qr.png`;
    try {
      const response = await fetch(qrSrc);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url; link.download = fileName;
      document.body.appendChild(link); link.click(); document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      setCartNotification(`QR code downloaded!`);
      setTimeout(() => setCartNotification(null), 3000);
    } catch (error) {
      alert('Failed to download QR code. Please try long-pressing the image instead.');
    }
  };

  // Cart operations
  const addToCart = (item) => {
    setError(null);
    const existing = cart.find(cartItem => cartItem.id === item.id);
    openConfirm({
      title: 'Add to Cart?',
      message: `Add "${item.name}" (₱${item.price}) to your cart?`,
      confirmText: 'Yes, Add to Cart', cancelText: 'No, Cancel', variant: 'warning',
      onConfirm: () => {
        closeConfirm();
        if (existing) {
          setCart(cart.map(c => c.id === item.id ? { ...c, qty: c.qty + 1 } : c));
          setCartNotification(`Added another ${item.name} to cart`);
        } else {
          setCart([...cart, { ...item, qty: 1 }]);
          setCartNotification(`${item.name} added to cart`);
        }
        setTimeout(() => setCartNotification(null), 2500);
      }
    });
  };

  const increaseQty = (id) => {
    const item = cart.find(c => c.id === id); if (!item) return;
    setCart(cart.map(c => c.id === id ? { ...c, qty: c.qty + 1 } : c));
    setCartNotification(`Added another ${item.name}`);
    setTimeout(() => setCartNotification(null), 2000);
  };

  const decreaseQty = (id) => {
    const item = cart.find(c => c.id === id); if (!item) return;
    if (item.qty === 1) {
      openConfirm({
        title: 'Remove Item?',
        message: `This will remove "${item.name}" from your cart entirely. Continue?`,
        confirmText: 'Yes, Remove', cancelText: 'No, Keep', variant: 'danger', iconType: 'x-circle',
        onConfirm: () => {
          closeConfirm();
          setCart(cart.filter(cartItem => cartItem.id !== id));
          setCartNotification(`Removed ${item.name} from cart`);
          setTimeout(() => setCartNotification(null), 2500);
        }
      });
      return;
    }
    setCart(cart.map(c => c.id === id ? { ...c, qty: c.qty - 1 } : c));
    setCartNotification(`Reduced ${item.name} quantity`);
    setTimeout(() => setCartNotification(null), 2000);
  };

  const removeFromCart = (id) => {
    const item = cart.find(c => c.id === id); if (!item) return;
    openConfirm({
      title: 'Remove Item from Cart?',
      message: `Are you sure you want to remove "${item.name}" from your cart?`,
      confirmText: 'Yes, Remove', cancelText: 'No, Keep', variant: 'danger', iconType: 'x-circle',
      onConfirm: () => {
        closeConfirm(); setError(null);
        setCart(cart.filter(cartItem => cartItem.id !== id));
        setCartNotification(`Removed ${item.name} from cart`);
        setTimeout(() => setCartNotification(null), 2500);
      }
    });
  };

  const clearCart = () => {
    openConfirm({
      title: 'Clear Entire Cart?',
      message: `Are you sure you want to remove all ${cartItemCount} item(s) from your cart? This action cannot be undone.`,
      confirmText: 'Yes, Clear All', cancelText: 'No, Keep Items', variant: 'danger',
      onConfirm: () => { closeConfirm(); setCart([]); setCartNotification('Cart cleared'); setTimeout(() => setCartNotification(null), 2500); }
    });
  };

  const cancelOrder = (order) => {
    openConfirm({
      title: 'Cancel Order?',
      message: `Cancel order #${order.order_number || order.id.slice(0, 8)}? This cannot be undone.`,
      confirmText: 'Yes, Cancel Order', cancelText: 'No, Keep Order', variant: 'danger',
      onConfirm: async () => {
        setCancellingOrder(order.id); closeConfirm();
        try {
          const { error: cancelError } = await supabase.from('orders').update({ status: 'cancelled' }).eq('id', order.id);
          if (cancelError) throw cancelError;
          await refreshOrders();
          alert('✅ Order cancelled successfully!');
        } catch (err) { alert('❌ Failed to cancel order: ' + err.message); }
        finally { setCancellingOrder(null); }
      }
    });
  };

  const cartTotal = cart.reduce((total, item) => total + (item.price * item.qty), 0);
  const cartItemCount = cart.reduce((count, item) => count + item.qty, 0);

  const selectedZone = DELIVERY_ZONES.find(z => z.id === deliveryZoneId) || null;

  // Delivery fee — prefer pinned GPS + selectedZone coords
  const computedDeliveryFee = useMemo(() => {
    if (orderType !== 'delivery') return 0;
    const zone = selectedZone;
    if (!zone) return null;
    if (zone.distanceKm === null) return null;
    if (cartTotal >= DELIVERY_CONFIG.freeDeliveryThreshold) return 0;
    return computeZoneFee(zone);
  }, [orderType, selectedZone, cartTotal]);

  const effectiveDeliveryFee = orderType === 'delivery' && computedDeliveryFee !== null ? computedDeliveryFee : 0;
  const grandTotal = cartTotal + effectiveDeliveryFee;

  const uploadProofImage = async (file) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `proofs/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
    const { error: uploadError } = await supabase.storage.from('product-images').upload(fileName, file, { cacheControl: '3600', upsert: false });
    if (uploadError) throw new Error('Failed to upload proof image: ' + uploadError.message);
    const { data: { publicUrl } } = supabase.storage.from('product-images').getPublicUrl(fileName);
    return publicUrl;
  };

  const handleCheckout = () => {
    if (!gcashProof) { alert(`Please upload your ${paymentMethod === 'gcash' ? 'GCash' : 'PayMaya'} payment proof to proceed.`); return; }
    if (cart.length === 0) { alert('Your cart is empty!'); return; }

    if (orderType === 'delivery') {
      if (!deliveryAddress.trim()) { alert('Please enter your delivery address.'); return; }
      if (!selectedZone) { alert('Please select your barangay / zone for delivery.'); return; }
      if (selectedZone.distanceKm === null && !deliveryLat && !deliveryLng) {
        alert('Your area is not yet in our delivery list. Please pin your location on the map or contact the store.');
        return;
      }
    }

    const itemSummary = cart.map(item => `• ${item.qty}x ${item.name} — ₱${(item.price * item.qty).toFixed(2)}`).join('\n');
    const typeLabel = orderType === 'takeout' ? '📦 Takeout' : orderType === 'delivery' ? '🛵 Delivery' : '🍽️ Dine In';
    const deliveryLine = orderType === 'delivery'
      ? `Delivery Fee: ${effectiveDeliveryFee === 0 ? 'FREE' : `₱${effectiveDeliveryFee.toFixed(2)}`}\nZone: ${selectedZone?.label || '—'}\nAddress: ${deliveryAddress}${deliveryLat ? `\nPin: ${deliveryLat.toFixed(5)}, ${deliveryLng.toFixed(5)}` : ''}\n`
      : '';

    openConfirm({
      title: 'Place Order?',
      message: `You are about to place an order:\n\n${itemSummary}\n\nOrder Type: ${typeLabel}\n${deliveryLine}Payment: ${paymentMethod === 'gcash' ? '💙 GCash' : '💚 PayMaya'}\nTotal: ₱${grandTotal.toFixed(2)}\n\nMake sure you've paid the exact amount and uploaded your receipt. This action cannot be undone.`,
      confirmText: 'Yes, Place Order', cancelText: 'No, Review Again', variant: 'warning',
      onConfirm: async () => {
        setConfirmModal(prev => ({ ...prev, isLoading: true }));
        setError(null); setOrderLoading(true);
        let ocrSaveWarning = false;
        try {
          let proofImageUrl = null;
          try { proofImageUrl = await uploadProofImage(gcashProof); }
          catch (uploadError) {
            setConfirmModal(prev => ({ ...prev, isLoading: false }));
            alert('Failed to upload payment proof: ' + uploadError.message);
            setOrderLoading(false); return;
          }

          // Use pinned coords first, then fall back to zone's built-in coords
          const finalLat = deliveryLat ?? selectedZone?.lat ?? null;
          const finalLng = deliveryLng ?? selectedZone?.lng ?? null;

          const orderData = {
            customer_id: user.id,
            status: 'pending',
            payment_status: 'unverified',
            payment_method: paymentMethod,
            total_amount: grandTotal,
            order_type: orderType,
            delivery_fee: effectiveDeliveryFee,
            delivery_address: orderType === 'delivery' ? deliveryAddress.trim() : null,
            delivery_zone: orderType === 'delivery' ? (selectedZone?.label || null) : null,
            delivery_lat: orderType === 'delivery' ? finalLat : null,
            delivery_lng: orderType === 'delivery' ? finalLng : null,
            delivery_pinned_at: orderType === 'delivery' && deliveryLat ? new Date().toISOString() : null,
            proof_image_url: proofImageUrl
          };

          let newOrder;
          try { newOrder = await createOrder(orderData); }
          catch (orderError) {
            setConfirmModal(prev => ({ ...prev, isLoading: false }));
            alert('Failed to create order: ' + (orderError.message || 'Please try again.'));
            setOrderLoading(false); return;
          }

          const ocrUpdate = {
            ocr_detected_amount: ocrResult.amount,
            ocr_reference_number: ocrResult.reference || null,
            ocr_account_number: ocrResult.accountNumber || null,
            ocr_transaction_date: ocrResult.transactionDate || null,
            ocr_transaction_time: ocrResult.transactionTime || null,
            ocr_extracted_text: ocrResult.text || null
          };
          try {
            const { error: ocrUpdateError } = await supabase.from('orders').update(ocrUpdate).eq('id', newOrder.id);
            if (ocrUpdateError) throw ocrUpdateError;
          } catch (ocrUpdateError) {
            ocrSaveWarning = true;
            console.warn('Order created, but OCR fields failed to save:', ocrUpdateError.message);
          }

          const orderItems = cart.map(item => ({
            order_id: newOrder.id, menu_item_id: item.id, quantity: item.qty, price_at_time: item.price
          }));
          const { error: itemsError } = await supabase.from('order_items').insert(orderItems);
          if (itemsError) {
            setConfirmModal(prev => ({ ...prev, isLoading: false }));
            alert('Failed to save order items: ' + itemsError.message);
            setOrderLoading(false); return;
          }

          setCart([]); clearProof();
          setDeliveryAddress(''); setDeliveryZoneId(''); setDeliveryLat(null); setDeliveryLng(null);
          setOrderType('dine-in');
          await refreshOrders();
          setActiveTab('orders');
          closeConfirm();
          alert(`✅ Order placed successfully!\nOrder #: ${newOrder.order_number || newOrder.id.slice(0, 8)}${ocrSaveWarning ? '\n\n⚠️ OCR details were not saved.' : ''}`);
        } catch (error) {
          setConfirmModal(prev => ({ ...prev, isLoading: false }));
          setError(error.message || 'Failed to place order. Please try again.');
          alert('❌ Failed to place order: ' + (error.message || 'Please try again.'));
        } finally { setOrderLoading(false); }
      }
    });
  };

  const submitReview = (orderId) => {
    if (!reviewForm.text.trim()) { alert("Please write a recommendation/review."); return; }
    openConfirm({
      title: 'Submit Review?',
      message: `Submit this ${reviewForm.rating}-star review?\n\n"${reviewForm.text}"\n\nThis will be visible on the owner's dashboard.`,
      confirmText: 'Yes, Submit Review', cancelText: 'No, Edit First', variant: 'warning',
      onConfirm: async () => {
        setConfirmModal(prev => ({ ...prev, isLoading: true }));
        try {
          const { error } = await supabase.from('reviews').insert([{
            order_id: orderId, customer_id: user.id, rating: reviewForm.rating, text: reviewForm.text
          }]);
          if (error) throw error;
          setReviewForm({ orderId: null, rating: 5, text: '' });
          await refreshOrders();
          if (typeof refetchRatings === 'function') await refetchRatings();
          if (typeof refetchBestSellers === 'function') await refetchBestSellers();
          if (typeof refetchMenuItems === 'function') await refetchMenuItems();
          closeConfirm();
          alert('✅ Review submitted successfully!');
        } catch (error) {
          setConfirmModal(prev => ({ ...prev, isLoading: false }));
          alert('❌ Failed to submit review: ' + error.message);
        }
      }
    });
  };

  const handleProfileUpdate = (e) => {
    e.preventDefault();
    if (profile.name === user?.name) { alert('No changes to save.'); return; }
    openConfirm({
      title: 'Update Profile?', message: `Change your name to "${profile.name}"?`,
      confirmText: 'Yes, Update', cancelText: 'No, Cancel', variant: 'warning',
      onConfirm: async () => {
        closeConfirm(); setProfileLoading(true); setProfileError(''); setProfileSuccess('');
        try {
          const { error: updateError } = await supabase.from('users').update({ name: profile.name }).eq('id', user.id);
          if (updateError) throw updateError;
          setProfileSuccess('✅ Profile updated successfully!');
          setIsEditingProfile(false);
          user.name = profile.name;
          setTimeout(() => setProfileSuccess(''), 3000);
        } catch (err) { setProfileError(err.message || 'Failed to update profile'); }
        finally { setProfileLoading(false); }
      }
    });
  };

  const handlePasswordUpdate = (e) => {
    e.preventDefault();
    setProfileError(''); setProfileSuccess('');
    if (passwordData.newPassword !== passwordData.confirmPassword) { setProfileError('New passwords do not match'); return; }
    if (passwordData.newPassword.length < 6) { setProfileError('New password must be at least 6 characters'); return; }
    openConfirm({
      title: 'Change Password?', message: 'Change your account password? You will need to use the new password on your next login.',
      confirmText: 'Yes, Change Password', cancelText: 'No, Cancel', variant: 'warning',
      onConfirm: async () => {
        closeConfirm(); setProfileLoading(true);
        try {
          const { error: passwordError } = await supabase.auth.updateUser({ password: passwordData.newPassword });
          if (passwordError) throw passwordError;
          setProfileSuccess('✅ Password updated successfully!');
          setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
          setTimeout(() => setProfileSuccess(''), 3000);
        } catch (err) { setProfileError(err.message || 'Failed to update password'); }
        finally { setProfileLoading(false); }
      }
    });
  };

  const handleLogout = () => {
    openConfirm({
      title: 'Log Out?', message: 'Are you sure you want to log out of your account?',
      confirmText: 'Yes, Log Out', cancelText: 'No, Stay', variant: 'warning',
      onConfirm: () => { closeConfirm(); onLogout(); }
    });
  };

  if (menuLoading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <p>Loading our coffee menu...</p>
      </div>
    );
  }
    return (
    <div className="customer-dashboard">
      {cartNotification && (
        <div className="cart-notification"><span className="notification-icon">✅</span>{cartNotification}</div>
      )}

      <header className="dashboard-header">
        <div className="header-left">
          <div className="brand-logo">
            <img src={logo} alt="1of1 Coffee" className="brand-logo-image" />
            <div className="brand-text">
              <h1>1of1 Coffee</h1>
              <span className="brand-subtitle">Bombshelter Ordering</span>
            </div>
          </div>
        </div>
        <div className="header-right">
          <div className="user-info">
            <span className="user-avatar">👤</span>
            <span className="user-name">{user?.name || 'Guest'}</span>
          </div>
          <button className="logout-btn" onClick={handleLogout}><LogOutIcon /> Logout</button>
        </div>
      </header>

      <nav className="dashboard-nav">
        <button className={`nav-tab ${activeTab === 'menu' ? 'active' : ''}`} onClick={() => setActiveTab('menu')}>
          <CoffeeIcon /><span>Menu</span>
        </button>
        <button className={`nav-tab ${activeTab === 'cart' ? 'active' : ''}`} onClick={() => setActiveTab('cart')}>
          <ShoppingCartIcon /><span>Cart</span>
          {cartItemCount > 0 && <span className="cart-badge">{cartItemCount}</span>}
        </button>
        <button className={`nav-tab ${activeTab === 'orders' ? 'active' : ''}`} onClick={() => setActiveTab('orders')}>
          <OrdersIcon /><span>Orders</span>
        </button>
        <button className={`nav-tab ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => { setActiveTab('profile'); setProfileError(''); setProfileSuccess(''); }}>
          <UserIcon /><span>Profile</span>
        </button>
      </nav>

      {error && (
        <div className="error-banner">
          <span className="error-icon">❌</span><span>{error}</span>
          <button className="error-close" onClick={() => setError(null)}>×</button>
        </div>
      )}

      {/* ============ MENU TAB ============ */}
      {activeTab === 'menu' && (
        <div className="menu-view">
          <div className="menu-header-section">
            <h2>Our Menu</h2>
            <p className="menu-subtitle">Handcrafted with love, brewed to perfection</p>
          </div>

          {bestSellers.length > 0 && (
            <div className="best-sellers-section">
              <div className="best-sellers-header">
                <h3>🔥 Best Sellers</h3>
                <span className="best-sellers-sub">Ranked by sales × customer rating</span>
              </div>
              <div className="best-sellers-row">
                {bestSellers.map((item, idx) => (
                  <div key={item.id} className="best-seller-card">
                    <div className="best-seller-image-wrapper">
                      <img src={item.image_url} alt={item.name} className="best-seller-image" />
                      <div className="best-seller-rank">#{idx + 1} · {item.total_sold} sold</div>
                    </div>
                    <div className="best-seller-info">
                      <h4>{item.name}</h4>
                      <div className="best-seller-meta">
                        <RatingStars value={Number(item.avg_rating) || 0} count={item.review_count} />
                        <span className="best-seller-price">₱{item.price}</span>
                      </div>
                    </div>
                    <button className="add-to-cart-btn compact" onClick={() => addToCart({ id: item.id, name: item.name, price: item.price, image_url: item.image_url, description: item.description })}>
                      <ShoppingCartIcon /> Add
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {categories.length > 0 && (
            <div className="category-jump-nav">
              <span className="category-jump-label">Jump to:</span>
              <div className="category-jump-pills">
                {categories.filter(cat => (menuCounts[cat.slug] || 0) > 0).map(cat => (
                  <button key={cat.id} className="category-jump-pill"
                    onClick={() => {
                      const el = document.getElementById(`category-${cat.slug}`);
                      if (el) {
                        const y = el.getBoundingClientRect().top + window.pageYOffset - 100;
                        window.scrollTo({ top: y, behavior: 'smooth' });
                      }
                    }}
                    style={{ '--cat-color': cat.color }}>
                    <span className="category-jump-icon">{cat.icon}</span>
                    <span>{cat.name}</span>
                    <span className="category-jump-count">{menuCounts[cat.slug] || 0}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="category-sections">
            {categories.filter(cat => (menuCounts[cat.slug] || 0) > 0).length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">☕</div>
                <h3>No items on the menu yet</h3>
                <p>Check back soon!</p>
              </div>
            ) : (
              categories.filter(cat => (menuCounts[cat.slug] || 0) > 0).map(cat => {
                const itemsInCategory = menuItems.filter(i => i.category_id === cat.id);
                return (
                  <section key={cat.id} id={`category-${cat.slug}`} className="category-section">
                    <div className="category-section-header" style={{ '--cat-color': cat.color }}>
                      <div className="category-section-title-wrap">
                        <span className="category-section-icon">{cat.icon}</span>
                        <div>
                          <h3 className="category-section-title">{cat.name}</h3>
                          <p className="category-section-count">{itemsInCategory.length} item{itemsInCategory.length !== 1 ? 's' : ''}</p>
                        </div>
                      </div>
                      <div className="category-section-accent" style={{ background: cat.color }} />
                    </div>
                    <div className="category-section-grid">
                      {itemsInCategory.map(item => (
                        <div key={item.id} className="menu-item-card">
                          <div className="item-image-wrapper">
                            <img src={item.image_url} alt={item.name} className="item-image" />
                            <div className="item-category">{item.category?.icon} {item.category?.name || item.type}</div>
                          </div>
                          <div className="item-content">
                            <div className="item-header">
                              <h3 className="item-title">{item.name}</h3>
                              <p className="item-price">₱{item.price}</p>
                            </div>
                            <div className="item-rating-row">
                              <RatingStars value={Number(item.avg_rating) || 0} count={item.review_count || 0} />
                            </div>
                            <p className="item-description">{item.description}</p>
                            <button className="add-to-cart-btn" onClick={() => addToCart(item)}>
                              <ShoppingCartIcon /> Add to Cart
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ============ CART TAB ============ */}
      {activeTab === 'cart' && (
        <div className="cart-view">
          <div className="cart-container">
            <div className="cart-items-section">
              <div className="cart-section-header">
                <h2>Your Order</h2>
                {cart.length > 0 && (<button className="clear-cart-btn" onClick={clearCart}><TrashIcon /> Clear All</button>)}
              </div>
              {cart.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">☕</div>
                  <h3>Your cart is empty</h3>
                  <p>Browse our coffee menu and add your favorites!</p>
                  <button className="browse-menu-btn" onClick={() => setActiveTab('menu')}>Browse Menu</button>
                </div>
              ) : (
                <>
                  {cart.map(item => (
                    <div key={item.id} className="cart-item">
                      <div className="cart-item-info">
                        <img src={item.image_url} alt={item.name} className="cart-item-img" />
                        <div className="cart-item-details">
                          <h3>{item.name}</h3>
                          <p className="cart-item-price">₱{item.price} each</p>
                        </div>
                      </div>
                      <div className="cart-item-actions">
                        <div className="qty-controls">
                          <button className="qty-btn qty-btn-minus" onClick={() => decreaseQty(item.id)}><MinusIcon /></button>
                          <span className="qty-value">{item.qty}</span>
                          <button className="qty-btn qty-btn-plus" onClick={() => increaseQty(item.id)}><PlusIcon /></button>
                        </div>
                        <span className="cart-item-total">₱{(item.price * item.qty).toFixed(2)}</span>
                        <button className="remove-btn" onClick={() => removeFromCart(item.id)}><TrashIcon /></button>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>

            {cart.length > 0 && (
              <div className="checkout-panel">
                <h2>Order Summary</h2>

                {/* ORDER TYPE */}
                <div className="order-type-selector">
                  <label>Order Type</label>
                  <div className="order-type-options">
                    <button className={`order-type-btn ${orderType === 'dine-in' ? 'active' : ''}`}
                      onClick={() => { setOrderType('dine-in'); setDeliveryAddress(''); setDeliveryZoneId(''); setDeliveryLat(null); setDeliveryLng(null); }}>
                      🍽️ Dine In
                    </button>
                    <button className={`order-type-btn ${orderType === 'takeout' ? 'active' : ''}`}
                      onClick={() => { setOrderType('takeout'); setDeliveryAddress(''); setDeliveryZoneId(''); setDeliveryLat(null); setDeliveryLng(null); }}>
                      📦 Takeout
                    </button>
                    <button className={`order-type-btn ${orderType === 'delivery' ? 'active' : ''}`}
                      onClick={() => setOrderType('delivery')}>
                      🛵 Delivery
                    </button>
                  </div>
                </div>

                {/* DELIVERY DETAILS */}
                {orderType === 'delivery' && (
                  <div className="delivery-section">
                    <label>Delivery Details</label>

                    <div className="form-group">
                      <input type="text" placeholder="Delivery address (house #, street, purok)"
                        value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)}
                        className="delivery-input" />
                    </div>

                    <div className="form-group">
                      <LocationAutocomplete
                        value={deliveryZoneId}
                        onChange={setDeliveryZoneId}
                        zones={DELIVERY_ZONES}
                        computeZoneFee={computeZoneFee}
                      />
                    </div>

                    {/* 🗺️ PIN LOCATION MAP */}
                    <div className="form-group">
                      <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>📍 Pin Your Location</span>
                        {deliveryLat && deliveryLng && (
                          <span style={{ fontSize: '0.72rem', color: '#34d399', fontWeight: 600 }}>
                            ✓ Set ({deliveryLat.toFixed(4)}, {deliveryLng.toFixed(4)})
                          </span>
                        )}
                      </label>
<LiveTrackingMap
  mode="customer"
  order={{ delivery_lat: deliveryLat, delivery_lng: deliveryLng }}
  showPinButton
  onPinLocation={(lat, lng) => {
    console.log('✅ Pin dropped at:', lat, lng); // ← remove after testing
    setDeliveryLat(lat);
    setDeliveryLng(lng);
  }}
  height={340}
/>
                      <p style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.4rem' }}>
                        💡 Click <strong>Pin My Location</strong>, then tap on the map to drop a pin. This helps the rider find you faster.
                      </p>
                    </div>

                    {selectedZone && (
                      selectedZone.distanceKm === null ? (
                        <p className="delivery-warning">
                          ⚠️ Your area isn't in our list yet. Please pin your location above OR contact the store.
                        </p>
                      ) : (
                        <div className="delivery-fee-preview">
                          <span>
                            Delivery Fee
                            {cartTotal >= DELIVERY_CONFIG.freeDeliveryThreshold && (
                              <span className="delivery-free-tag"> · FREE (₱{DELIVERY_CONFIG.freeDeliveryThreshold}+ order)</span>
                            )}
                          </span>
                          <strong>{effectiveDeliveryFee === 0 ? 'FREE' : `₱${effectiveDeliveryFee.toFixed(2)}`}</strong>
                        </div>
                      )
                    )}

                    <p className="delivery-note">
                      💡 Fee is based on your barangay's distance from our store at Crossing Mangga.
                    </p>
                  </div>
                )}

                {/* PAYMENT METHOD */}
                <div className="payment-method-selector">
                  <label>Payment Method</label>
                  <div className="payment-method-options">
                    <button className={`payment-method-btn gcash ${paymentMethod === 'gcash' ? 'active' : ''}`}
                      onClick={() => handlePaymentMethodChange('gcash')}>
                      <GCashIcon /><span>GCash</span>
                    </button>
                    <button className={`payment-method-btn paymaya ${paymentMethod === 'paymaya' ? 'active' : ''}`}
                      onClick={() => handlePaymentMethodChange('paymaya')}>
                      <PayMayaIcon /><span>PayMaya</span>
                    </button>
                  </div>
                </div>

                {/* PAYMENT SECTION */}
                <div className="payment-section">
                  <h3 className="payment-section-title">Pay via {paymentMethod === 'gcash' ? 'GCash' : 'PayMaya'}</h3>

                  <div className="payment-step">
                    <div className="step-header">
                      <span className="step-badge">Step 1</span>
                      <span className="step-title">Scan the QR code to pay</span>
                    </div>
                    <div className="qr-code-container">
                      <img src={paymentMethod === 'gcash' ? gcashQR : paymayaQR}
                        alt={`${paymentMethod === 'gcash' ? 'GCash' : 'PayMaya'} QR Code`}
                        className="qr-code-image" />
                      <div className="qr-amount-badge">Total: ₱{grandTotal.toFixed(2)}</div>
                    </div>
                    <button type="button" className="download-qr-btn" onClick={downloadQR}>
                      <DownloadIcon /><span>Download QR Code</span>
                    </button>
                    <p className="step-hint">
                      Open your {paymentMethod === 'gcash' ? 'GCash' : 'PayMaya'} app → <strong>Scan QR</strong> → Pay <strong>₱{grandTotal.toFixed(2)}</strong>
                    </p>
                  </div>

                  <div className="payment-step">
                    <div className="step-header">
                      <span className="step-badge">Step 2</span>
                      <span className="step-title">Upload your receipt / proof of payment</span>
                    </div>
                    <div className="gcash-upload">
                      {gcashProofPreview ? (
                        <div className="proof-preview">
                          <img src={gcashProofPreview} alt="Payment proof" />
                          <button type="button" className="remove-proof-btn" onClick={clearProof}>Remove</button>
                        </div>
                      ) : (
                        <div className="file-upload-wrapper">
                          <input id="gcash-proof-input" type="file" accept="image/*" className="file-input" onChange={handleGcashProofSelect} />
                          <div className="file-upload-label">
                            <UploadIcon />
                            <span>Click to upload screenshot</span>
                            <span className="upload-hint">JPG, PNG, WEBP (Max 5MB)</span>
                          </div>
                        </div>
                      )}
                      {gcashProof && (
                        <div className="payment-ocr-panel" aria-live="polite">
                          <strong>Receipt OCR extraction</strong>
                          {ocrLoading ? (
                            <p>Reading receipt text… This may take a few seconds.</p>
                          ) : ocrError ? (
                            <p className="payment-ocr-warning">{ocrError}</p>
                          ) : ocrResult.text ? (
                            <>
                              <div className="payment-ocr-fields">
                                <div><span>Detected amount</span><strong>{ocrResult.amount !== null ? `₱${ocrResult.amount.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : 'Not detected'}</strong></div>
                                <div><span>Reference</span><strong>{ocrResult.reference || 'Not detected'}</strong></div>
                                <div><span>Sender</span><strong>{ocrResult.accountNumber || 'Not detected'}</strong></div>
                                <div><span>Date</span><strong>{ocrResult.transactionDate || 'Not detected'}</strong></div>
                                <div><span>Time</span><strong>{ocrResult.transactionTime || 'Not detected'}</strong></div>
                              </div>
                              {ocrResult.amount !== null && Math.abs(ocrResult.amount - Number(grandTotal)) > 0.009 && (
                                <p className="payment-ocr-warning">
                                  Detected amount differs from your order total (₱{Number(grandTotal).toFixed(2)}). Please check the receipt.
                                </p>
                              )}
                              <details className="payment-ocr-details">
                                <summary>View extracted text</summary>
                                <pre>{ocrResult.text}</pre>
                              </details>
                              <p className="payment-ocr-disclaimer">OCR can make mistakes. The receipt and payment must still be verified by staff.</p>
                            </>
                          ) : (
                            <p>OCR extraction has not returned text. Please review the screenshot manually.</p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* TOTALS */}
                <div className="checkout-summary">
                  <div className="checkout-summary-row">
                    <span>Subtotal</span>
                    <span>₱{cartTotal.toFixed(2)}</span>
                  </div>
                  {orderType === 'delivery' && selectedZone && selectedZone.distanceKm !== null && (
                    <div className="checkout-summary-row">
                      <span>Delivery Fee ({selectedZone.label})</span>
                      <span>{effectiveDeliveryFee === 0 ? 'FREE' : `₱${effectiveDeliveryFee.toFixed(2)}`}</span>
                    </div>
                  )}
                  <div className="checkout-total">
                    <span>Total</span>
                    <span>₱{grandTotal.toFixed(2)}</span>
                  </div>
                </div>

                <button className={`checkout-btn ${!gcashProof ? 'disabled' : ''}`}
                  disabled={cart.length === 0 || !gcashProof || orderLoading}
                  onClick={handleCheckout}>
                  {orderLoading ? (<span className="btn-loading"><span className="btn-spinner"></span>Processing...</span>) : 'Place Order'}
                </button>

                {!gcashProof && (<p className="checkout-hint">ⓘ Please upload your proof of payment to enable checkout.</p>)}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============ ORDERS TAB ============ */}
      {activeTab === 'orders' && (
        <div className="orders-view">
          <div className="orders-header">
            <h2>Order History</h2>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <button className="btn btn-secondary btn-sm" onClick={refreshOrders}>🔄 Refresh</button>
              <span className="order-count">{orders.length} orders</span>
            </div>
          </div>

          {orders.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📝</div>
              <h3>No orders yet</h3>
              <p>Start ordering your favorite coffee!</p>
              <button className="browse-menu-btn" onClick={() => setActiveTab('menu')}>Browse Menu</button>
            </div>
          ) : (
            <div className="orders-list">
              {orders.map(order => {
                const paymentInfo = getPaymentStatusInfo(order.payment_status);
                const isExpanded = expandedOrder === order.id;
                const itemCount = order.order_items?.reduce((sum, i) => sum + i.quantity, 0) || 0;
                const isActiveDelivery = order.order_type === 'delivery' &&
                  ['preparing', 'processing', 'out_for_delivery'].includes(order.status);

                return (
                  <div key={order.id} className={`order-card ${isExpanded ? 'expanded' : ''}`}>
                    <div className="order-header">
                      <div className="order-info">
                        <span className="order-id">#{order.order_number || order.id.slice(0, 8)}</span>
                        <span className="order-date">
                          {new Date(order.created_at).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <div className="order-badges">
                        <span className={`order-type-badge ${order.order_type || 'dine-in'}`}>
                          {order.order_type === 'takeout' && '📦 Takeout'}
                          {order.order_type === 'delivery' && '🛵 Delivery'}
                          {(order.order_type === 'dine-in' || !order.order_type) && '🍽️ Dine In'}
                        </span>
                        <span className={`order-status ${order.status}`}>
                          {order.status === 'pending' && '⏳ Pending'}
                          {order.status === 'preparing' && '📦 Preparing'}
                          {order.status === 'processing' && '🔄 Processing'}
                          {order.status === 'completed' && '✅ Completed'}
                          {order.status === 'cancelled' && '❌ Cancelled'}
                          {order.status === 'declined' && '🚫 Declined'}
                          {order.status === 'out_for_delivery' && '🛵 Out for Delivery'}
                        </span>
                      </div>
                    </div>

                    <div className="order-summary-bar">
                      <div className="summary-chips">
                        {order.payment_method && (
                          <span className={`payment-method-badge ${order.payment_method}`}>
                            {order.payment_method === 'gcash' && '💙 GCash'}
                            {order.payment_method === 'paymaya' && '💚 PayMaya'}
                          </span>
                        )}
                        <span className={`payment-status-badge ${paymentInfo.className}`}>{paymentInfo.label}</span>
                        <span className="item-count-chip">🛍️ {itemCount} {itemCount === 1 ? 'item' : 'items'}</span>
                      </div>
                      <div className="summary-total">
                        <span className="total-label">Total</span>
                        <span className="total-value">₱{Number(order.total_amount).toFixed(2)}</span>
                        {Number(order.delivery_fee) > 0 && (
                          <div style={{ fontSize: '0.72rem', color: '#6b7280', marginTop: '0.15rem' }}>
                            (incl. ₱{Number(order.delivery_fee).toFixed(2)} delivery)
                          </div>
                        )}
                      </div>
                    </div>

                    {/* LIVE TRACKING MINI MAP */}
                    {isActiveDelivery && (
                      <div className="order-live-map" style={{ marginTop: '0.75rem' }}>
                        <LiveTrackingMap
                          mode="customer"
                          order={order}
                          height={220}
                        />
                        {order.driver_current_lat && order.driver_last_ping && (
                          <p style={{ fontSize: '0.72rem', color: '#34d399', marginTop: '0.35rem' }}>
                            🛵 Driver last updated: {new Date(order.driver_last_ping).toLocaleTimeString()}
                          </p>
                        )}
                        {!order.driver_current_lat && order.status === 'out_for_delivery' && (
                          <p style={{ fontSize: '0.72rem', color: '#fbbf24', marginTop: '0.35rem' }}>
                            ⏳ Waiting for driver location…
                          </p>
                        )}
                      </div>
                    )}

                    <button className="toggle-details-btn" onClick={() => setExpandedOrder(isExpanded ? null : order.id)}>
                      <InfoIcon />{isExpanded ? 'Hide Details' : 'View Full Details'}
                    </button>

                    {isExpanded && (
                      <div className="order-details-expanded">
                        <div className="detail-block">
                          <h4 className="detail-block-title"><ReceiptIcon /> Order Items</h4>
                          <div className="order-items-table">
                            <div className="order-items-table-header">
                              <span>Item</span><span>Qty</span><span>Price</span><span>Subtotal</span>
                            </div>
                            {order.order_items?.map((item, idx) => (
                              <div key={idx} className="order-items-table-row">
                                <span className="item-name-cell">{item.menu_items?.name || 'Item'}</span>
                                <span className="item-qty-cell">×{item.quantity}</span>
                                <span className="item-price-cell">₱{Number(item.price_at_time).toFixed(2)}</span>
                                <span className="item-subtotal-cell">₱{(Number(item.price_at_time) * item.quantity).toFixed(2)}</span>
                              </div>
                            ))}
                            <div className="order-items-table-total">
                              <span></span><span></span><span>Total</span>
                              <span>₱{Number(order.total_amount).toFixed(2)}</span>
                            </div>
                          </div>
                        </div>

                        <div className="detail-block">
                          <h4 className="detail-block-title">💳 Payment Information</h4>
                          <div className="detail-info-grid">
                            <div className="detail-info-row">
                              <span className="detail-info-label">Payment Method</span>
                              <span className="detail-info-value">
                                {order.payment_method === 'gcash' && '💙 GCash'}
                                {order.payment_method === 'paymaya' && '💚 PayMaya'}
                                {!order.payment_method && '—'}
                              </span>
                            </div>
                            <div className="detail-info-row">
                              <span className="detail-info-label">Payment Status</span>
                              <span className={`payment-status-badge ${paymentInfo.className}`}>{paymentInfo.label}</span>
                            </div>
                            <div className="detail-info-row">
                              <span className="detail-info-label">Order Type</span>
                              <span className="detail-info-value">
                                {order.order_type === 'takeout' ? '📦 Takeout' : order.order_type === 'delivery' ? '🛵 Delivery' : '🍽️ Dine In'}
                              </span>
                            </div>
                            {order.order_type === 'delivery' && (
                              <>
                                <div className="detail-info-row">
                                  <span className="detail-info-label">Delivery Address</span>
                                  <span className="detail-info-value">{order.delivery_address || '—'}</span>
                                </div>
                                {order.delivery_zone && (
                                  <div className="detail-info-row">
                                    <span className="detail-info-label">Zone</span>
                                    <span className="detail-info-value">{order.delivery_zone}</span>
                                  </div>
                                )}
                                <div className="detail-info-row">
                                  <span className="detail-info-label">Delivery Fee</span>
                                  <span className="detail-info-value">₱{Number(order.delivery_fee || 0).toFixed(2)}</span>
                                </div>
                                {order.driver_name && (
                                  <div className="detail-info-row">
                                    <span className="detail-info-label">Driver</span>
                                    <span className="detail-info-value">🛵 {order.driver_name}</span>
                                  </div>
                                )}
                              </>
                            )}
                            <div className="detail-info-row">
                              <span className="detail-info-label">Order Number</span>
                              <span className="detail-info-value mono">{order.order_number || order.id}</span>
                            </div>
                            <div className="detail-info-row">
                              <span className="detail-info-label">Placed On</span>
                              <span className="detail-info-value">
                                {new Date(order.created_at).toLocaleString('en-PH', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* FULL LIVE MAP */}
                        {order.order_type === 'delivery' && (
                          <div className="detail-block">
                            <h4 className="detail-block-title">🗺️ Live Tracking</h4>
                            <LiveTrackingMap mode="customer" order={order} height={340} />
                          </div>
                        )}

                        {order.proof_image_url && (
                          <div className="detail-block">
                            <h4 className="detail-block-title">📸 Payment Proof</h4>
                            <div className="proof-thumbnail-container">
                              <div className="proof-thumbnail" onClick={() => setViewingReceipt(order.proof_image_url)}>
                                <img src={order.proof_image_url} alt="Payment proof thumbnail" />
                                <div className="proof-thumbnail-overlay"><EyeIcon /><span>View</span></div>
                              </div>
                              <p className="proof-thumbnail-hint">Click to view full size</p>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {order.status === 'pending' && (
                      <button className="cancel-order-btn" onClick={() => cancelOrder(order)} disabled={cancellingOrder === order.id}>
                        {cancellingOrder === order.id ? '⏳ Cancelling...' : '❌ Cancel Order'}
                      </button>
                    )}

                    {!order.reviews && reviewForm.orderId !== order.id && order.status === 'completed' && (
                      <button className="write-review-btn" onClick={() => setReviewForm({ orderId: order.id, rating: 5, text: '' })}>
                        ✍️ Write a Review
                      </button>
                    )}

                    {!order.reviews && reviewForm.orderId === order.id && (
                      <div className="review-section">
                        <h4>Rate Your Experience</h4>
                        <div className="star-rating">
                          {[1, 2, 3, 4, 5].map(star => (
                            <span key={star} className={`star ${star <= reviewForm.rating ? 'active' : ''}`} onClick={() => setReviewForm({ ...reviewForm, rating: star })}>★</span>
                          ))}
                        </div>
                        <textarea className="review-input" placeholder="Would you recommend this coffee? Share your thoughts..." maxLength={300}
                          value={reviewForm.text} onChange={(e) => setReviewForm({ ...reviewForm, text: e.target.value })} />
                        <div className="review-char-count">{reviewForm.text.length} / 300</div>
                        <div className="review-actions">
                          <button className="submit-review-btn" onClick={() => submitReview(order.id)}>Submit Review</button>
                          <button className="cancel-review-btn" onClick={() => setReviewForm({ orderId: null, rating: 5, text: '' })}>Cancel</button>
                        </div>
                      </div>
                    )}

                    {order.reviews && (
                      <div className="review-display">
                        <div className="review-stars">{'★'.repeat(order.reviews.rating)}{'☆'.repeat(5 - order.reviews.rating)}</div>
                        <p className="review-text">"{order.reviews.text}"</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ============ PROFILE TAB ============ */}
      {activeTab === 'profile' && (
        <div className="profile-view">
          <div className="profile-container">
            <div className="profile-header">
              <div className="profile-avatar"><span className="avatar-icon">☕</span></div>
              <div className="profile-title"><h2>My Profile</h2><p>Manage your account settings</p></div>
            </div>
            {profileSuccess && <div className="profile-success"><span>✅</span>{profileSuccess}</div>}
            {profileError && <div className="profile-error"><span>❌</span>{profileError}</div>}

            <div className="profile-grid">
              <div className="profile-card">
                <div className="profile-card-header">
                  <h3><span className="card-icon">📝</span> Profile Information</h3>
                  {!isEditingProfile && (
                    <button className="edit-profile-btn" onClick={() => setIsEditingProfile(true)}><EditIcon /> Edit</button>
                  )}
                </div>
                {isEditingProfile ? (
                  <form onSubmit={handleProfileUpdate} className="profile-form">
                    <div className="form-group">
                      <label>Full Name</label>
                      <input type="text" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} required />
                    </div>
                    <div className="form-group">
                      <label>Email</label>
                      <input type="email" value={profile.email} disabled className="disabled-input" />
                      <span className="input-hint">Email cannot be changed</span>
                    </div>
                    <div className="profile-actions">
                      <button type="button" className="btn-cancel" onClick={() => { setIsEditingProfile(false); setProfile({ ...profile, name: user?.name || '' }); }}>Cancel</button>
                      <button type="submit" className="btn-save" disabled={profileLoading}>
                        {profileLoading ? 'Saving...' : <><SaveIcon /> Save Changes</>}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="profile-display">
                    <div className="profile-field"><span className="field-label">Name</span><span className="field-value">{profile.name}</span></div>
                    <div className="profile-field"><span className="field-label">Email</span><span className="field-value">{profile.email}</span></div>
                    <div className="profile-field"><span className="field-label">Role</span><span className="field-value role-badge">Customer</span></div>
                    <div className="profile-field">
                      <span className="field-label">Member Since</span>
                      <span className="field-value">
                        {user?.created_at ? new Date(user.created_at).toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A'}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="profile-card">
                <div className="profile-card-header"><h3><span className="card-icon">🔒</span> Change Password</h3></div>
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

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmText={confirmModal.confirmText}
        cancelText={confirmModal.cancelText}
        variant={confirmModal.variant}
        iconType={confirmModal.iconType}
        isLoading={confirmModal.isLoading}
        onConfirm={confirmModal.onConfirm}
        onCancel={closeConfirm}
      />

      <ReceiptViewerModal
        isOpen={!!viewingReceipt}
        imageUrl={viewingReceipt}
        onClose={() => setViewingReceipt(null)}
      />
    </div>
  );
}

export default CustomerDashboard;