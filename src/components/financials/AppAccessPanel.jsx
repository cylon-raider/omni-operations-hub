// -----------------------------------------------------------------------------
// AppAccessPanel.jsx
// -----------------------------------------------------------------------------
// The "App Access" screen: payroll admins approve new sign-ups (nobody sees
// practice data until approved — see useAccess.js and firestore.rules) and
// promote/demote users' `payrollRole`.
//
// Extracted from TeamDirectory so it can be rendered both there (Financials →
// Team → App Access) and on the dedicated, admin-only Staff Access page, from
// one implementation. firestore.rules — not this UI — is what actually enforces
// who may approve, so a non-admin who reaches it still can't read or change
// anything; `enabled` just avoids starting a listener that would be refused.
// -----------------------------------------------------------------------------
import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { Shield, Lock, UserCheck, UserX, MailCheck, MailWarning } from 'lucide-react';
import { db } from '../../config/firebase';
import { OWNER_EMAILS, isUserApproved } from '../../utils/payrollConstants';

function formatSignedUp(createdAt) {
  const d = createdAt?.toDate ? createdAt.toDate() : null;
  return d ? d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : null;
}

export default function AppAccessPanel({ user, onToast, enabled = true }) {
  const [appUsers, setAppUsers] = useState([]);
  const [confirmRevokeUid, setConfirmRevokeUid] = useState(null);

  useEffect(() => {
    if (!enabled) { setAppUsers([]); return; }
    const unsub = onSnapshot(collection(db, 'users'), (s) => {
      setAppUsers(s.docs.map((d) => {
        const data = d.data();
        return { ...data, uid: data.uid || d.id, email: data.email || 'No Email' };
      }));
    }, (err) => console.error('Error fetching users:', err));
    return () => unsub();
  }, [enabled]);

  const toggleAdmin = async (targetUid, currentRole) => {
    if (targetUid === user?.uid) return;
    const newRole = currentRole === 'admin' ? 'viewer' : 'admin';
    await updateDoc(doc(db, 'users', targetUid), { payrollRole: newRole });
  };

  // approvedBy/approvedAt record who made the latest approve/revoke decision.
  // Revoking also drops payroll admin, so re-approving someone later doesn't
  // silently hand their old admin rights back.
  const setApproval = async (target, approved) => {
    if (target.uid === user?.uid) return;
    try {
      await updateDoc(doc(db, 'users', target.uid), {
        approved,
        approvedBy: user?.email || user?.uid,
        approvedAt: serverTimestamp(),
        ...(approved ? {} : { payrollRole: 'viewer' }),
      });
      onToast?.(approved ? `Approved ${target.email}` : `Removed access for ${target.email}`, 'success');
    } catch (err) {
      console.error('Error changing approval:', err);
      onToast?.('Failed to update access', 'error');
    } finally {
      setConfirmRevokeUid(null);
    }
  };

  const sortedAppUsers = [...appUsers].sort((a, b) =>
    (isUserApproved(a) - isUserApproved(b)) || (a.email || '').localeCompare(b.email || ''));

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden max-w-3xl">
      <div className="bg-gray-50 px-6 py-4 border-b border-gray-100">
        <h3 className="font-black text-gray-800 text-xs uppercase tracking-wider flex items-center gap-2">
          <Shield size={16} className="text-primary-600" /> System Users
        </h3>
        <p className="text-gray-500 text-xs mt-1">
          Approve new sign-ups before they can see calls and patient information, and choose who can manage payroll.
          Only approve people you recognize — anyone can create an account on the sign-in page. An account can be
          approved once its owner has confirmed their email address.
        </p>
      </div>
      <div className="divide-y divide-gray-50">
        {sortedAppUsers.map((u) => {
          const payrollRole = u.payrollRole || 'viewer';
          const isOwner = OWNER_EMAILS.includes(u.email);
          const isSelf = u.uid === user?.uid;
          const approved = isUserApproved(u);
          const fullName = [u.firstName, u.lastName].filter(Boolean).join(' ');
          const signedUp = formatSignedUp(u.createdAt);
          // Owner emails auto-bootstrap to admin the first time *they* open this
          // page — until then they can still show as viewer, so only lock the
          // control once they're actually admin (self is always locked).
          const isRoleLocked = isSelf || (isOwner && payrollRole === 'admin');
          return (
            <div key={u.uid} className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${approved ? 'hover:bg-gray-50/60' : 'bg-amber-50/60'}`}>
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-9 h-9 shrink-0 rounded-xl flex items-center justify-center font-black text-white text-sm ${!approved ? 'bg-amber-400' : payrollRole === 'admin' ? 'bg-primary-500' : 'bg-gray-300'}`}>
                  {u.email?.[0]?.toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-gray-800 text-sm break-all">{u.email}</div>
                  <div className="text-[10px] text-gray-400 flex flex-wrap items-center gap-2 mt-0.5">
                    {fullName && <span className="font-semibold text-gray-500">{fullName}</span>}
                    {signedUp && <span>Signed up {signedUp}</span>}
                    <span className="font-mono bg-gray-100 px-1.5 rounded">{u.uid.slice(0, 8)}...</span>
                    {isSelf && <span className="bg-primary-100 text-primary-700 px-1.5 py-0.5 rounded-full text-[9px] font-bold">YOU</span>}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap sm:justify-end">
                {!approved ? (
                  <>
                    {/* firestore.rules only lets an account be approved once
                        its email is verified (they clicked the link). */}
                    {u.emailVerified === true ? (
                      <div className="text-[10px] font-bold px-3 py-1 rounded-full border uppercase tracking-wider bg-emerald-50 text-emerald-700 border-emerald-200 flex items-center gap-1">
                        <MailCheck size={12} /> Email confirmed
                      </div>
                    ) : (
                      <div
                        title="They need to click the link in the verification email we sent them. They can send a new one from their waiting screen."
                        className="text-[10px] font-bold px-3 py-1 rounded-full border uppercase tracking-wider bg-amber-50 text-amber-700 border-amber-200 flex items-center gap-1"
                      >
                        <MailWarning size={12} /> Email not confirmed yet
                      </div>
                    )}
                    <button
                      onClick={() => setApproval(u, true)}
                      disabled={u.emailVerified !== true}
                      title={u.emailVerified === true ? undefined : 'Available once they confirm their email address'}
                      className="text-xs font-bold text-white bg-primary-600 hover:bg-primary-500 disabled:bg-gray-300 disabled:cursor-not-allowed px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5"
                    >
                      <UserCheck size={14} /> Approve
                    </button>
                  </>
                ) : (
                  <>
                    <div className={`text-[10px] font-bold px-3 py-1 rounded-full border uppercase tracking-wider ${payrollRole === 'admin' ? 'bg-primary-50 text-primary-700 border-primary-100' : 'bg-gray-50 text-gray-500 border-gray-200'}`}>
                      {payrollRole}
                    </div>
                    {!isRoleLocked && (
                      <button
                        onClick={() => toggleAdmin(u.uid, payrollRole)}
                        className="text-xs font-bold text-gray-500 hover:text-primary-600 hover:bg-primary-50 px-3 py-1.5 rounded-lg transition-colors"
                      >
                        {payrollRole === 'admin' ? 'Demote to Viewer' : 'Promote to Admin'}
                      </button>
                    )}
                    {!isSelf && !isOwner && (
                      confirmRevokeUid === u.uid ? (
                        <>
                          <button
                            onClick={() => setApproval(u, false)}
                            className="text-xs font-bold text-white bg-red-600 hover:bg-red-500 px-3 py-1.5 rounded-lg transition-colors"
                          >
                            Confirm remove
                          </button>
                          <button
                            onClick={() => setConfirmRevokeUid(null)}
                            className="text-xs font-bold text-gray-500 hover:bg-gray-100 px-3 py-1.5 rounded-lg transition-colors"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => setConfirmRevokeUid(u.uid)}
                          title="Remove this person's access to the hub"
                          className="text-xs font-bold text-gray-400 hover:text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5"
                        >
                          <UserX size={14} /> Remove access
                        </button>
                      )
                    )}
                    {isRoleLocked && (
                      <div className="text-gray-300 p-2"><Lock size={16} /></div>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })}
        {sortedAppUsers.length === 0 && (
          <div className="text-center text-gray-400 py-10">
            <p className="text-xs font-semibold">No accounts yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
