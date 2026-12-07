// -----------------------------------------------------------------------------
// usePendingApprovals.js (Custom React Hook)
// -----------------------------------------------------------------------------
// Tells the UI whether the signed-in user is a payroll admin and, if so, how
// many accounts are still waiting to be approved. Used by the Sidebar (to show
// the admin-only "Staff Access" link and its waiting badge) and by the
// Financials → Team sub-tab label.
//
// Only admins subscribe to the `users` collection — firestore.rules refuses it
// for everyone else, so there's nothing to listen to and count stays 0.
// -----------------------------------------------------------------------------
import { useState, useEffect } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';
import { isUserApproved } from '../utils/payrollConstants';
import { usePayrollRole } from './usePayrollRole';

export function usePendingApprovals(user) {
  const { isPayrollAdmin, loading } = usePayrollRole(user);
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    if (!user || !isPayrollAdmin) { setPendingCount(0); return; }
    const unsub = onSnapshot(collection(db, 'users'), (s) => {
      setPendingCount(s.docs.filter((d) => !isUserApproved(d.data())).length);
    }, (err) => {
      console.error('Pending approvals listener error:', err);
      setPendingCount(0);
    });
    return () => unsub();
  }, [user, isPayrollAdmin]);

  return { isPayrollAdmin, pendingCount, loading };
}
