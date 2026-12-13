// -----------------------------------------------------------------------------
// SyncHealthBanner.jsx
// -----------------------------------------------------------------------------
// Admin-only banner that warns when an office's call recordings have stopped
// flowing. Each office's recording sync writes a heartbeat to
// `mango_sync_health/{office}` every 2 minutes (see functions/mango.js); if an
// office hasn't had a successful sync in a few hours, its Mango Voice session is
// probably locked/down and new calls are arriving with no transcript. This is
// what turns a silent, weeks-long outage (as happened to Litchfield) into a
// same-day heads-up. Only payroll admins see it, since only they can fix it.
// -----------------------------------------------------------------------------
import React, { useState, useEffect } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { AlertTriangle, X } from 'lucide-react';
import { db } from '../config/firebase';
import { usePayrollRole } from '../hooks/usePayrollRole';

const STALE_MS = 3 * 60 * 60 * 1000;      // no successful sync in 3h => alert
const FAILING_STREAK = 30;                // ~1h of 2-min failures with no prior success
const OFFICE_LABELS = { glendale: 'Glendale', litchfield: 'Litchfield' };

function toMillis(v) {
  if (!v) return 0;
  if (typeof v.toMillis === 'function') return v.toMillis();
  if (typeof v.seconds === 'number') return v.seconds * 1000;
  return 0;
}

function ago(ms) {
  if (!ms) return 'never';
  const mins = Math.round((Date.now() - ms) / 60000);
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 48) return `${hrs}h ago`;
  return `${Math.round(hrs / 24)} days ago`;
}

export default function SyncHealthBanner({ user }) {
  const { isPayrollAdmin } = usePayrollRole(user);
  const [health, setHealth] = useState([]);
  const [dismissed, setDismissed] = useState({});

  useEffect(() => {
    if (!isPayrollAdmin) { setHealth([]); return; }
    const unsub = onSnapshot(collection(db, 'mango_sync_health'), (snap) => {
      setHealth(snap.docs.map((d) => ({ office: d.id, ...d.data() })));
    }, (err) => {
      console.error('Sync health listener error:', err);
      setHealth([]);
    });
    return () => unsub();
  }, [isPayrollAdmin]);

  if (!isPayrollAdmin) return null;

  const now = Date.now();
  const affected = health.filter((h) => {
    const lastOk = toMillis(h.lastSuccessAt);
    if (lastOk) return now - lastOk > STALE_MS;          // was working, then stopped
    return (h.consecutiveFailures || 0) >= FAILING_STREAK; // never succeeded, keeps failing
  });

  const visible = affected.filter((h) => !dismissed[h.office]);
  if (visible.length === 0) return null;

  return (
    <div className="space-y-2">
      {visible.map((h) => {
        const label = OFFICE_LABELS[h.office] || h.office;
        const lastOk = toMillis(h.lastSuccessAt);
        return (
          <div
            key={h.office}
            className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm"
          >
            <AlertTriangle size={18} className="text-red-500 shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="font-bold text-red-800">
                {label} call recordings have stopped syncing
              </p>
              <p className="text-red-700/90 mt-0.5 leading-relaxed">
                Last successful sync {lastOk ? <strong>{ago(lastOk)}</strong> : <strong>not in days</strong>} — new {label} calls are
                coming in without a transcript, summary, or priority. The Mango Voice connection is likely
                locked. Fix: reconnect it at <strong>app.zatanna.ai → Integrations → Mango Voice</strong>, then it
                recovers on its own within minutes.
              </p>
            </div>
            <button
              onClick={() => setDismissed((d) => ({ ...d, [h.office]: true }))}
              aria-label={`Dismiss ${label} recording alert`}
              className="shrink-0 p-1 rounded-lg text-red-400 hover:text-red-600 hover:bg-red-100 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
