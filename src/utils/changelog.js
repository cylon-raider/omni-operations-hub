// User-facing changelog shown in the sidebar's "What's New" panel. Newest
// entry first. Add a new { date, items } entry here whenever a change is
// worth surfacing to staff — the panel's pulsing dot re-activates
// automatically for anyone who hasn't seen the newest date yet.
export const CHANGELOG = [
  {
    date: '2026-12-12',
    items: [
      'For owners & office managers: the hub now watches whether call recordings are flowing for each office and shows a red banner at the top if an office stops getting them (so a stuck connection gets noticed in hours, not weeks). If you see it, it tells you exactly how to fix it.',
    ],
  },
  {
    date: '2026-12-07',
    items: [
      'For owners & office managers: approving new sign-ups is now one click away. A new "Staff Access" link appears under an "Admin" section in the sidebar (only admins can see it), with a badge showing how many accounts are waiting for approval.',
      'It opens the same approval screen that lives under Financials → Team → App Access — now you don\'t have to dig for it. Everyone else\'s view is unchanged.',
    ],
  },
  {
    date: '2026-11-21',
    items: [
      'New accounts now need approval: if someone creates an account on the sign-in page, they\'ll see a "Waiting for approval" screen until a practice owner or manager approves them (Financials → Team → App Access). Nothing changes for anyone who already uses the hub.',
      'New accounts also confirm their email first: we send a link when they sign up, and they can be approved once they\'ve clicked it. App Access shows who has confirmed.',
      'New "Morning Huddle" page: everyone on today\'s or tomorrow\'s schedule with what to know before they arrive — unconfirmed, new patients, balances due, insurance that needs verifying, unscheduled treatment (a chance to do more while they\'re here), lab cases that aren\'t back yet, and premeds. Tap a tile to see just those patients. It\'s built at 5:30am and 12:30pm; use "Refresh now" any time.',
      'New "Treatment Follow-up" page: patients with treatment planned in Dentrix that isn\'t booked yet, biggest dollar amount first, with phone numbers. Book it in Dentrix as usual and they drop off the list on their own. The list fills in over the coming nights as the hub works back through past visits.',
      'Call cards on phones: the buttons now always show and wrap neatly instead of running off the screen.',
    ],
  },
  {
    date: '2026-11-20',
    items: [
      'AI transcripts are back: the hub now pulls call recordings from our phone system automatically again, so new calls get their summary, priority, sentiment, and transcript a few minutes after they end — no more "Add Recording" needed.',
      'Calls from the past few weeks that came in without a transcript are being filled in gradually in the background. A call you already resolved stays resolved when its transcript shows up.',
      'Missed calls and voicemails are now marked with a red "Missed call" or amber "Voicemail" tag, and voicemails get an AI summary and transcript too. When someone calls that number back, the missed call closes by itself.',
      'New "Confirmations" page in the sidebar: every appointment for today and the next 3 days that isn\'t confirmed in Dentrix yet, with the patient\'s phone number. Confirm in Dentrix as usual and it moves to "Confirmed" here automatically; use the buttons to note "Left message", "No answer", etc.',
    ],
  },
  {
    date: '2026-11-19',
    items: [
      'Calls now show who the caller is in Dentrix: the hub looks up the caller\'s phone number in that office\'s Dentrix Ascend and shows the patient\'s name, chart number, and their next appointment (with whether it\'s confirmed) right on the call card.',
      'If several family members share one phone number, you\'ll see each of them listed. If the number isn\'t in Dentrix at all, the card says so — that\'s often a new patient calling.',
      'For calls that came in before this was turned on, click the blue "Find in Dentrix" button on the call to look it up.',
    ],
  },
  {
    date: '2026-10-17',
    items: [
      'Heads up: on Oct 13 our phone system (Dentrix Ascend Phones / Mango) stopped sending call recordings to the hub, so newer calls come in without an AI transcript, summary, or priority. We\'re working with the vendor on a permanent fix.',
      'New "Add Recording" button: on any call that\'s missing a transcript, you\'ll now see a purple "Add Recording" button in the call\'s actions — use it to get the AI summary, priority, sentiment, and transcript back for that call.',
      'How to use it: in Dentrix Ascend Phones, open the call, click the "⋮" menu, and choose "Download audio." Then back here, click "Add Recording" on that same call and pick the file you just downloaded.',
      'Give it about 20 seconds and the call fills in automatically, just like before. You only need to do this for the calls that matter — not every single one.',
    ],
  },
  {
    date: '2026-09-15',
    items: [
      'Fixed a bug where some outbound calls were being misfiled as inbound on the Live Dispatch board.',
      'Added an AI sentiment gauge to each call with a transcript, plus a Caller Sentiment card (Day/Week/Month/All-Time) with negative/neutral/positive filtering and transcript viewing.',
      'Added a Glendale/Litchfield toggle to Financials & Payroll, matching Live Dispatch.',
      'Made the "What\'s New" pulsing indicator (this one) actually visible — it was too subtle to notice at first.',
    ],
  },
];

export const LATEST_CHANGE_DATE = CHANGELOG[0]?.date || null;
