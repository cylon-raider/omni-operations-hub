// Payroll domain constants: departments, job roles, and overhead targets.

export const DEPARTMENTS = ['General', 'Oral Surgery', 'Ortho', 'Front Desk', 'Dr', 'Pod 1', 'Pod 2', 'Pod 3'];

export const JOB_ROLES = {
  'Front Desk': ['Concierge', 'Receptionist', 'Scheduler', 'Supervisor', 'General', 'Treatment Coordinator'],
  'Hygiene': ['Hygiene Assistant', 'Hygienist'],
  'Assistants': ['Assistant', 'OS Assistant', 'Ortho Tech', 'Sterilization Tech', 'Float', 'EFDA', 'Supervisor', 'Treatment Coordinator'],
  'Doctor': ['Doctor', 'Associate Doctor', 'Partner'],
};

export const ALL_ROLES = Object.values(JOB_ROLES).flat();

// Office locations for the Financials & Payroll toggle — kept in sync with
// LiveDispatch.jsx's own LOCATION_OPTIONS so both toggles look and behave
// the same way. A payroll_staff doc with no `location` field (every one
// created before this existed) defaults to 'glendale' wherever it's read.
export const LOCATIONS = [
  { value: 'glendale', label: 'Glendale' },
  { value: 'litchfield', label: 'Litchfield' },
];

export const TARGETS = {
  STAFF_OVERHEAD: 0.25,  // Staff costs target limit (25%)
  DOCTOR_OVERHEAD: 0.28, // Doctor costs target limit (28%)
  CLINIC_HOURS: 59,      // Standard scheduled clinic operating hours
};

// Users with these emails are bootstrapped as payroll admins on first login
// and cannot be demoted from the Team → App Access screen.
// Kept in sync with the delete-privileged emails in firestore.rules.
export const OWNER_EMAILS = ['luckyj5521@gmail.com', 'cmarkel@gmail.com'];

// Owners are always approved (by email, in firestore.rules); everyone else
// needs `approved: true` on their users doc. Shared by the App Access panel
// and the pending-approvals badge so "who still needs approving" is defined
// in exactly one place.
export function isUserApproved(u) {
  return OWNER_EMAILS.includes(u.email) || u.approved === true;
}
