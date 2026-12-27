'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import api, { getAccessToken } from './api';

// Notification state for the bell: unread badge + list, fed by an SSE stream
// with a polling backstop (so counts stay correct even if SSE is blocked).
export default function useNotifications({ enabled }) {
  const [unread, setUnread] = useState(0);
  const [items, setItems] = useState([]);
  const [listLoaded, setListLoaded] = useState(false);
  const esRef = useRef(null);
  const pollRef = useRef(null);
  const reconnectRef = useRef(null);
  const aliveRef = useRef(false);
  const failRef = useRef(0);
  const MAX_SSE_RETRIES = 6;

  const refreshCount = useCallback(async () => {
    try {
      const { data } = await api.get('/feed/notifications/unread-count');
      setUnread(data.data.unreadCount);
      return true;
    } catch (_) {
      return false;
    }
  }, []);

  const loadList = useCallback(async () => {
    try {
      const { data } = await api.get('/feed/notifications', { params: { limit: 20 } });
      setItems(data.data.notifications || []);
      setUnread(data.data.unreadCount);
      setListLoaded(true);
    } catch (_) { /* ignore */ }
  }, []);

  const markRead = useCallback(async (id) => {
    setItems((p) => p.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
    try {
      const { data } = await api.post(`/feed/notifications/${id}/read`);
      setUnread(data.data.unreadCount);
    } catch (_) { /* ignore */ }
  }, []);

  const markAllRead = useCallback(async () => {
    setItems((p) => p.map((n) => ({ ...n, isRead: true })));
    setUnread(0);
    try { await api.post('/feed/notifications/read-all'); } catch (_) { /* ignore */ }
  }, []);

  // --- SSE lifecycle ---
  const connect = useCallback(() => {
    if (!aliveRef.current || typeof window === 'undefined' || !window.EventSource) return;
    const token = getAccessToken();
    if (!token) return;
    try {
      const es = new EventSource(`/api/feed/notifications/stream?token=${encodeURIComponent(token)}`);
      esRef.current = es;
      es.addEventListener('ready', (e) => {
        failRef.current = 0; // healthy connection resets backoff
        try { setUnread(JSON.parse(e.data).unreadCount); } catch (_) { /* ignore */ }
      });
      es.addEventListener('notification', (e) => {
        try {
          const n = JSON.parse(e.data);
          setItems((p) => [n, ...p.filter((x) => x._id !== n._id)].slice(0, 30));
          setUnread((u) => u + 1);
        } catch (_) { /* ignore */ }
      });
      es.onerror = () => {
        es.close();
        esRef.current = null;
        if (!aliveRef.current) return;
        failRef.current += 1;
        // Give up SSE after repeated failures — the 45s poll keeps the badge correct.
        if (failRef.current > MAX_SSE_RETRIES) return;
        // Exponential backoff (5s → 10s → … capped at 60s), refresh token, reconnect.
        const delay = Math.min(5000 * 2 ** (failRef.current - 1), 60000);
        clearTimeout(reconnectRef.current);
        reconnectRef.current = setTimeout(async () => {
          await refreshCount();
          connect();
        }, delay);
      };
    } catch (_) { /* SSE unavailable → polling covers it */ }
  }, [refreshCount]);

  useEffect(() => {
    if (!enabled) return undefined;
    aliveRef.current = true;
    refreshCount();
    connect();
    // Polling backstop (also reconciles if SSE missed anything).
    pollRef.current = setInterval(refreshCount, 45000);

    return () => {
      aliveRef.current = false;
      clearInterval(pollRef.current);
      clearTimeout(reconnectRef.current);
      if (esRef.current) { esRef.current.close(); esRef.current = null; }
    };
  }, [enabled, connect, refreshCount]);

  return { unread, items, listLoaded, loadList, markRead, markAllRead };
}
