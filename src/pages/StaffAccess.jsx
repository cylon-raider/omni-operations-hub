// -----------------------------------------------------------------------------
// StaffAccess.jsx
// -----------------------------------------------------------------------------
// Dedicated, admin-only page for approving new sign-ups and managing who can
// access the hub — reached from the "Staff Access" link in the sidebar (shown
// only to payroll admins). This is the same approval panel that lives under
// Financials → Team → App Access, surfaced on its own so it's easy to find.
//
// The sidebar hides the link from non-admins, but anyone could type /staff, so
// this page gates on role too. firestore.rules is the real enforcement: a
// non-admin can't read or change approvals even if they reach this screen.
// -----------------------------------------------------------------------------
import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { usePayrollRole } from '../hooks/usePayrollRole';
import AppAccessPanel from '../components/financials/AppAccessPanel';

export default function StaffAccess({ user, onToast }) {
  const { isPayrollAdmin, loading } = usePayrollRole(user);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 border-2 border-gray-200 border-t-primary-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!isPayrollAdmin) {
    return (
      <div className="max-w-md mx-auto text-center py-20">
        <div className="w-12 h-12 mx-auto rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center mb-4">
          <ShieldAlert size={22} className="text-amber-500" />
        </div>
        <h2 className="text-lg font-black text-gray-800">Admins only</h2>
        <p className="text-sm text-gray-500 mt-1">
          This page is for practice owners and office managers. Ask an admin if you need access here.
        </p>
      </div>
    );
  }

  return <AppAccessPanel user={user} onToast={onToast} enabled />;
}
