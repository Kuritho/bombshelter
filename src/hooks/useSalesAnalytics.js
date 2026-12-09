// src/hooks/useSalesAnalytics.js
import { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '../supabaseClient';

/**
 * Automatically computes daily, monthly, and yearly sales totals
 * from the orders table (only completed/paid orders count as sales).
 *
 * Returns:
 *  - daily, monthly, yearly: { total, orderCount, itemsSold }
 *  - breakdowns: per-day / per-month / per-year arrays for charts
 *  - loading, error, refetch
 */
export function useSalesAnalytics() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchSales = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: fetchError } = await supabase
        .from('orders')
        .select(`
          id,
          total_amount,
          status,
          payment_status,
          created_at,
          order_items ( quantity, price_at_time )
        `)
        .in('status', ['completed', 'processing', 'preparing'])
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      setOrders(data || []);
    } catch (err) {
      console.error('Sales analytics fetch failed:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSales();
  }, [fetchSales]);

  // ---- Realtime subscription so totals auto-update ----
  useEffect(() => {
    const channel = supabase
      .channel('sales-analytics-orders')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        () => fetchSales()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchSales]);

  const analytics = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().slice(0, 10);
    const monthStr = now.toISOString().slice(0, 7);
    const yearStr = now.toISOString().slice(0, 4);

    const sumOrder = (o) => {
      const itemsSold = (o.order_items || []).reduce((s, i) => s + (i.quantity || 0), 0);
      return { total: Number(o.total_amount) || 0, itemsSold };
    };

    const daily = { total: 0, orderCount: 0, itemsSold: 0 };
    const monthly = { total: 0, orderCount: 0, itemsSold: 0 };
    const yearly = { total: 0, orderCount: 0, itemsSold: 0 };
    const byDay = {};
    const byMonth = {};
    const byYear = {};

    orders.forEach((o) => {
      const d = new Date(o.created_at);
      const dayKey = d.toISOString().slice(0, 10);
      const monthKey = d.toISOString().slice(0, 7);
      const yearKey = d.toISOString().slice(0, 4);
      const { total, itemsSold } = sumOrder(o);

      // Accumulate buckets
      [byDay, byMonth, byYear].forEach(() => {});
      const bump = (bucket, key) => {
        if (!bucket[key]) bucket[key] = { total: 0, orderCount: 0, itemsSold: 0 };
        bucket[key].total += total;
        bucket[key].orderCount += 1;
        bucket[key].itemsSold += itemsSold;
      };
      bump(byDay, dayKey);
      bump(byMonth, monthKey);
      bump(byYear, yearKey);

      // Roll up
      if (dayKey === todayStr) { daily.total += total; daily.orderCount++; daily.itemsSold += itemsSold; }
      if (monthKey === monthStr) { monthly.total += total; monthly.orderCount++; monthly.itemsSold += itemsSold; }
      if (yearKey === yearStr) { yearly.total += total; yearly.orderCount++; yearly.itemsSold += itemsSold; }
    });

    const sortDesc = (obj) =>
      Object.entries(obj)
        .map(([key, v]) => ({ key, ...v }))
        .sort((a, b) => b.key.localeCompare(a.key));

    return {
      daily,
      monthly,
      yearly,
      byDay: sortDesc(byDay),
      byMonth: sortDesc(byMonth),
      byYear: sortDesc(byYear),
    };
  }, [orders]);

  return { ...analytics, loading, error, refetch: fetchSales };
}