// -----------------------------------------------------------------------------
// resolveCallerName — the best display name for the *other party* on a call.
// -----------------------------------------------------------------------------
// A call doc carries several name sources of varying quality:
//
//   call.dentrix   — patient(s) resolved from the phone number in that office's
//                    Dentrix Ascend (see functions/dentrix.js). Full first+last,
//                    chart-accurate. This is the source of truth when it matched.
//   call.patientName — the name the AI heard in the transcript (often first-only).
//   call.fromName  — Mango/telco caller ID. Partial first names, ALL-CAPS
//                    last-first CNAM, our own "Family Dental" on outbound, or a
//                    city ("Riverside, CA"). Worst quality, but always present.
//
// Historically the UI showed call.fromName, so a matched patient's real name
// (already stored on call.dentrix) never surfaced. This helper promotes the
// Dentrix match to the headline and keeps the old behavior as the fallback.
// -----------------------------------------------------------------------------

const GENERIC = ['family dental', 'chewy dental', 'unknown', 'wireless caller', 'toll free'];

function isGeneric(name) {
  if (!name || typeof name !== 'string') return true;
  const n = name.toLowerCase().trim();
  if (n === '') return true;
  return GENERIC.some((g) => n.includes(g));
}

/** Pick the right patient when a household shares one phone number. */
function disambiguateHousehold(patients, hintName) {
  const hint = (hintName || '').toLowerCase().trim();
  if (hint) {
    const firstHint = hint.split(/\s+/)[0];
    const hit = patients.find(
      (p) => p.name && firstHint && p.name.toLowerCase().includes(firstHint)
    );
    if (hit) return hit.name;
  }
  // No transcript name to match on — fall back to Dentrix's primary (first) match.
  return patients[0]?.name || null;
}

/**
 * The patient/caller name to show for a call.
 *
 * @param {object} call                 the call doc (expects .dentrix, .patientName,
 *                                       .fromName, .toName, .direction/.isOutbound, .fromNumber)
 * @param {object} [opts]
 * @param {Array}  [opts.allCalls]      other calls, for the historical-phone fallback
 * @param {string} [opts.fallback]      label when nothing resolves
 * @returns {string}
 */
export function resolveCallerName(call, { allCalls = [], fallback } = {}) {
  const isOutbound = call.direction === 'outbound' || call.isOutbound;
  const defaultFallback = fallback || (isOutbound ? 'Unknown Patient' : 'Unknown Caller');

  // 1. Dentrix match — the authoritative, full-name source.
  const dx = call.dentrix;
  const patients = Array.isArray(dx?.patients) ? dx.patients.filter((p) => p && p.name) : [];
  if (patients.length > 0) {
    if (dx.status === 'matched') return patients[0].name;
    if (dx.status === 'multiple') {
      const picked = disambiguateHousehold(patients, call.patientName);
      if (picked) return picked;
    }
  }

  // 2. Transcript-heard patient name (only if it looks like a real name).
  if (!isGeneric(call.patientName)) return call.patientName;

  // 3. Caller ID — our historical source. For outbound it's our own office line,
  //    so skip straight to the fallback chain.
  if (!isOutbound && !isGeneric(call.fromName)) return call.fromName;

  // 4. "Magic trick": for an outbound call to a number we've seen call us before,
  //    reuse the caller-ID name from that historical inbound call.
  const phone = isOutbound ? call.toNumber || call.fromNumber : call.fromNumber;
  if (phone) {
    const historical = allCalls.find(
      (c) =>
        (c.direction === 'inbound' || (!c.direction && !c.isOutbound)) &&
        c.fromNumber === phone &&
        !isGeneric(c.fromName)
    );
    if (historical) return historical.fromName;
  }

  // 5. Last resort.
  if (!isGeneric(call.toName)) return call.toName;
  if (!isGeneric(call.fromName)) return call.fromName;
  return defaultFallback;
}

export { isGeneric };
