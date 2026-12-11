// Review fixes (12 Dec 2026): preloaded interview summaries, interview lens, local/known-person view, student-project label.

// ---------- 1. The six interviews, preloaded (summaries in our own words, anonymised) ----------
const PRELOADED_INTERVIEWS = [
  { id: 'I-U1', category: 'AC service', totalBookings: '', returnGroup: 'No return after 90 days (reported)', eligibility: 'Yes, reported by participant',
    profile: 'Research analyst, Gurgaon, 28',
    text: 'Booked AC service in August only because his usual brand technician was unavailable; the visit was smooth and professional. Next needs went elsewhere: fridge repair to the brand (under warranty) and Diwali cleaning to local help. He did not think of UC. Chooses people whose work he has seen. Wants to know who is coming, their ratings and past jobs, like ride apps show drivers.' },
  { id: 'I-U2', category: 'Washing machine repair', totalBookings: '', returnGroup: 'No return after 90 days (reported)', eligibility: 'Yes, reported by participant',
    profile: 'School teacher, Allahabad, 42',
    text: 'Booked washing machine repair on 15 July after her children suggested UC; the professional found the real fault and cleaned up. For AC, carpentry and electrical work her husband asked around the neighbourhood and found two trusted local people: everyone nearby books them and word of mouth is strong. Worried strangers could learn her house; did not know UC offered those services. Wants real (not polished) photos, notes for the professional when booking, and voice directions.' },
  { id: 'I-U3', category: 'Waxing at home', totalBookings: '4-5', returnGroup: 'Returned within 90 days (reported)', eligibility: 'Yes, reported by participant',
    profile: 'HR executive, Bengaluru, 29',
    text: 'Booked waxing in August; mostly uses UC for beauty. In September a tap leaked; with no regular plumber she booked UC because she already knew the app, though trust did not fully carry across such different services. If she knew a good person she would call them first. Annoyed once by a booking cancelled within a minute of a missed call. Wants to understand what each service includes.' },
  { id: 'I-U4', category: 'Sofa cleaning', totalBookings: 'A few', returnGroup: 'No return after 90 days (reported)', eligibility: 'Yes, reported by participant',
    profile: 'Finance analyst, Hyderabad, 34',
    text: 'Booked sofa cleaning in July and was satisfied. No real need came up in the next three months; small tasks were postponed or done himself. Would return when something needs doing. Wants clear details of what is included and how long it takes; does not want reminders for every service.' },
  { id: 'I-U5', category: 'AC service', totalBookings: 'A couple', returnGroup: 'No return after 90 days (reported)', eligibility: 'Yes, reported by participant',
    profile: 'Operations manager, Bengaluru, 32',
    text: 'Booked AC service in August because his usual technician was unavailable; satisfied. In September he called a local plumber he already knew, because he knew his work. Would consider UC for a new job if he could see who is coming, their experience with that kind of job, reviews from similar work, and what the price includes.' },
  { id: 'I-U6', category: 'AC service', totalBookings: 'Several', returnGroup: 'Unknown / incomplete window', eligibility: 'Yes, reported by participant',
    profile: 'Student, Lucknow, 23',
    text: 'Booked AC service on 7 September; has also used UC for a water filter, computer repair (both disappointing), an electrician and a plumber (good), probably within three months, but no dates were given. Has no local contacts, so UC is the easy option. Wants clearer information, reviews, real photos, and a way to book for someone else.' },
];
(function preloadInterviews() {
  let added = 0;
  for (const i of PRELOADED_INTERVIEWS) if (!work.interviews.some(x => x.id === i.id)) { work.interviews.push({ ...i, preloaded: true }); added++; }
  if (added) { try { saveWork(); } catch {} }
})();

// Open interview summaries in the same evidence lens as review records.
const showRecord = show;
show = function (id) {
  const i = work.interviews.find(x => x.id === String(id));
  if (!i) return showRecord(id);
  $('#detail').innerHTML = `<div class="eyebrow">EVIDENCE LENS · INTERVIEW</div><h2>${esc(i.id)}${i.profile ? ' · ' + esc(i.profile) : ''}</h2><p class="source-name">${esc(i.category || '')} · ${esc(i.returnGroup || '')} · ${esc(i.totalBookings || 'Unknown')} bookings</p><blockquote>${esc(i.text)}</blockquote><p class="notice">${i.preloaded ? 'Summary of an anonymised interview transcript, written in our own words. Not a verbatim quote.' : 'Saved by the researcher on this device.'}</p>`;
  $('#lens').showModal();
};

// ---------- 2. Who customers turn to instead: a local or known person ----------
const LOCAL_RE = /\b(local\s+(person|people|guy|guys|technician|technicians|plumber|plumbers|electrician|electricians|vendor|vendors|service|services|provider|providers|worker|workers|mechanic|mechanics|carpenter|carpenters|painter|painters|maid|maids|cleaner|cleaners|shop|shops|parlou?r|salon|salons|beautician|professional|professionals|repair|repairman|market|labou?r|ac\s+(guy|technician|mechanic))|neighbou?rs?|my\s+(own\s+|regular\s+|usual\s+|trusted\s+)?(plumber|electrician|technician|carpenter|mechanic|painter|maid|beautician)|(regular|usual|trusted|known)\s+(technician|plumber|electrician|person|guy|beautician|mechanic|carpenter))\b/i;
const LOCAL_WORDS = '"local" + person, people, guy, technician, plumber, electrician, vendor, service, provider, worker, mechanic, carpenter, painter, maid, cleaner, shop, parlour, salon, beautician, professional, repair, market or labour · "neighbour(s)" · "my (own / regular / usual / trusted)" + plumber, electrician, technician, carpenter, mechanic, painter, maid or beautician · "regular / usual / trusted / known" + technician, plumber, electrician, person, guy, beautician, mechanic or carpenter';
function localRecords() { return records.filter(r => LOCAL_RE.test(String(r['Review Text'] || ''))); }
function localCard() {
  const hits = localRecords();
  const by = k => hits.filter(r => r.Satisfaction === k).length;
  const pos = hits.filter(r => r.Satisfaction === 'Positive');
  const sample = [...pos.slice(0, 3), ...hits.filter(r => r.Satisfaction !== 'Positive').slice(0, 3)];
  return `<section class="card local-card"><div class="section-head"><h2>Who customers turn to instead: a local or known person</h2><span class="badge">Counted by code</span></div>
    <p><b>${hits.length}</b> of ${records.length} records mention a local or known person (${by('Negative')} negative, ${by('Positive')} positive, ${hits.length - by('Negative') - by('Positive')} other). This links to the interviews: Users 1, 2 and 5 went to a known person for their next need (${evidenceLinks(['I-U1', 'I-U2', 'I-U5'])}).</p>
    <p class="muted">Keyword match, not a confirmed theme: some records only compare UC with a local option. Words searched: ${esc(LOCAL_WORDS)}.</p>
    <div class="local-sample">${sample.map(r => `<blockquote>“${esc(String(r['Review Text']).slice(0, 160))}${String(r['Review Text']).length > 160 ? '…' : ''}” <br>${evidenceLinks([r['Record ID']])} · ${esc(r.Satisfaction || '')}</blockquote>`).join('')}</div>
    <button class="primary" id="allLocal">Read all ${hits.length} records</button><div id="localList"></div></section>`;
}
function bindLocal() {
  const b = document.getElementById('allLocal'); if (!b) return;
  b.onclick = () => { const hits = localRecords(); document.getElementById('localList').innerHTML = `<p class="muted">${hits.length} records · tap a record to read it in full.</p><p>${evidenceLinks(hits.map(r => r['Record ID']))}</p>`; bindEvidence(); b.remove(); };
  bindEvidence();
}
const previousProblems = problems;
problems = function () { previousProblems(); const c = document.querySelector('#toolbody') || document.querySelector('#content'); if (c) { c.insertAdjacentHTML('afterbegin', localCard()); bindLocal(); } };

// ---------- 3. Student-project label ----------
(function studentLabel() {
  const brand = document.querySelector('aside .brand');
  const tag = document.createElement('div');
  tag.className = 'student-tag';
  tag.textContent = 'Independent student research project · not affiliated with Urban Company';
  if (brand) brand.insertAdjacentElement('afterend', tag); else document.body.prepend(tag);
})();

// Interview buttons read "Interview U1" instead of "Record I-U1".
const evidenceLinksRecord = evidenceLinks;
evidenceLinks = function (ids) { return ids.map(id => String(id).startsWith('I-') ? `<button data-eid="${esc(id)}">Interview ${esc(String(id).slice(2))}</button>` : evidenceLinksRecord([id])).join(' '); };
