// src/components/SalesAnalyticsPanel.jsx
import React, { useState } from 'react';
import { useSalesAnalytics } from '../hooks/useSalesAnalytics';
import './SalesAnalyticsPanel.css';

const fmt = (n) =>
  `₱${Number(n || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function SalesAnalyticsPanel() {
  const { daily, monthly, yearly, byDay, byMonth, byYear, loading, error, refetch } =
    useSalesAnalytics();
  const [view, setView] = useState('month'); // 'day' | 'month' | 'year'

  if (loading) return <div className="sales-analytics-loading">Loading sales data…</div>;
  if (error) return <div className="sales-analytics-error">⚠️ {error}</div>;

  const cards = [
    { label: 'Today', icon: '📅', data: daily },
    { label: 'This Month', icon: '🗓️', data: monthly },
    { label: 'This Year', icon: '📈', data: yearly },
  ];

  const breakdown =
    view === 'day' ? byDay : view === 'year' ? byYear : byMonth;

  const viewLabel =
    view === 'day' ? 'Daily Breakdown' : view === 'year' ? 'Yearly Breakdown' : 'Monthly Breakdown';

  return (
    <div className="sales-analytics-panel">
      <div className="sales-panel-header">
        <h2>💰 Sales Analytics</h2>
        <button className="btn-refresh-sales" onClick={refetch}>
          🔄 Refresh
        </button>
      </div>

      {/* Summary Cards */}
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

      {/* Breakdown Toggle */}
      <div className="sales-breakdown-toggle">
        {['day', 'month', 'year'].map((v) => (
          <button
            key={v}
            className={`breakdown-tab ${view === v ? 'active' : ''}`}
            onClick={() => setView(v)}
          >
            {v === 'day' ? 'Daily' : v === 'month' ? 'Monthly' : 'Yearly'}
          </button>
        ))}
      </div>

      {/* Breakdown Table */}
      <div className="sales-breakdown">
        <h3>{viewLabel}</h3>
        {breakdown.length === 0 ? (
          <p className="sales-empty">No sales recorded yet.</p>
        ) : (
          <div className="sales-table">
            <div className="sales-table-header">
              <span>Period</span>
              <span>Orders</span>
              <span>Items</span>
              <span>Total</span>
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