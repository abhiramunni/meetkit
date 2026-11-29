/* MeetKit QA — headless jsdom, no external resources.
   Ground truth (hand-verified 29 Nov 2026, MK.NOW='2026-11-29', Sunday):
   - Offsets (29/30 Nov 2026, standard time north, DST south):
     IST +330, Rome +60, London 0, Dubai +240, New York -300,
     Sydney +660, Singapore +480, Tokyo +540, Los Angeles -480,
     Berlin +60, Toronto -300, Kathmandu +345.
   - wallToUTC: 09:00 Rome 30 Nov -> 08:00 UTC; 09:00 New York 30 Nov ->
     14:00 UTC; 09:00 Sydney 30 Nov -> 22:00 UTC 29 Nov; 09:00 Dubai ->
     05:00 UTC.
   - personWindow, Mon 30 Nov 2026 (IST minutes): You 540-1080;
     Devika (Rome 9-18) 810-1350; Priya (London 9-17:30) 870-1380;
     Arjun (NY 9-17) 1170-2010.
   - overlapFor('2026-11-30'): total 4, best 3, ranges [{870,1080},
     {1170,1350}] (You+Devika+Priya 2:30-6:00 PM IST, then
     Devika+Priya+Arjun 7:30-10:30 PM IST); top slots 870, 900, 930.
     Slot 870: You 2:30 PM Bengaluru, Devika 10:00 AM Rome,
     Priya 9:00 AM London.
   - convertTime('2026-11-30','15:00','Asia/Kolkata'): Rome 10:30 AM,
     London 9:30 AM, New York 4:30 AM, Sydney 8:30 PM, Dubai 1:30 PM,
     Bengaluru 3:00 PM.
   - fmtMin: 0 -> '12:00 AM', 720 -> '12:00 PM', 870 -> '2:30 PM'.
   - fmtDateLong('2026-11-30') -> 'Monday, 30 November 2026';
     ('2026-11-29') -> 'Sunday, 29 November 2026'.
   - With MK.NOW noon UTC: hero (IST) 5:30 PM, Rome stat 1:00 PM.   - hourVerdict: 10 good, 8 warn, 4 bad, 20 warn, 23 bad.
*/
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('/home/hatch/workspace/publish/washkit/node_modules/jsdom');

const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => {
  const msg = e.detail && e.detail.stack ? e.detail.stack.split('\n')[0] : e.message;
  if (/Could not load|getContext|Not implemented/.test(msg)) return;
  errors.push('jsdomError: ' + msg);
});
vc.on('error', e => errors.push('console.error: ' + (e && e.message ? e.message : e)));

let pass = 0, fail = 0;
let document, window;
function ok(cond, label) {
  if (cond) { pass++; }
  else { fail++; console.log('FAIL: ' + label); }
}
function eq(a, b, label) { ok(a === b, label + ' (got ' + JSON.stringify(a) + ', want ' + JSON.stringify(b) + ')'); }
function txt(id) { const el = document.getElementById(id); return el ? el.textContent.trim() : null; }
function click(el) { if (el) el.click(); }

(async () => {
const dom = new JSDOM(html, {
  url: 'https://abhiramunni.github.io/meetkit/',
  runScripts: 'dangerously',
  pretendToBeVisual: true,
  virtualConsole: vc
});
window = dom.window;
document = window.document;
const MK = window.MeetKit;
MK.NOW = '2026-11-29';
MK.renderAll();

/* --- structure --- */
ok(!/@@NEXT@@/.test(html), 'no @@NEXT@@ markers');
ok(!/\{\{HERO_IMG\}\}|\{\{FLATLAY_IMG\}\}/.test(html), 'no image placeholders');
eq((html.match(/data:image\/webp;base64/g) || []).length, 2, '2 embedded images');
ok(html.trimEnd().endsWith('</html>'), 'ends with </html>');
ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(html), 'no pictographic emoji');
ok(!/[✓★⚠✔✕✅❌]/.test(html), 'no dingbat glyphs');
eq(html.split('replace(/[&<>"]/g').length - 1, 1, 'esc() regex exactly once, correct form');
ok(!html.includes('replace(/[&<>"/g'), 'no corrupted esc() variant (missing ])');
ok(!/lorem ipsum/i.test(html), 'no lorem ipsum');

/* --- time-zone maths --- */
const noon = new Date('2026-11-29T12:00:00Z');
eq(MK.tzOffsetMin('Asia/Kolkata', noon), 330, 'IST offset +330');
eq(MK.tzOffsetMin('Europe/Rome', noon), 60, 'Rome offset +60 (CET)');
eq(MK.tzOffsetMin('Europe/London', noon), 0, 'London offset 0 (GMT)');
eq(MK.tzOffsetMin('Asia/Dubai', noon), 240, 'Dubai offset +240');
eq(MK.tzOffsetMin('America/New_York', noon), -300, 'New York offset -300 (EST)');
eq(MK.tzOffsetMin('Australia/Sydney', noon), 660, 'Sydney offset +660 (AEDT)');
eq(MK.tzOffsetMin('Asia/Singapore', noon), 480, 'Singapore offset +480');
eq(MK.tzOffsetMin('Asia/Tokyo', noon), 540, 'Tokyo offset +540');
eq(MK.tzOffsetMin('America/Los_Angeles', noon), -480, 'Los Angeles offset -480 (PST)');
eq(MK.tzOffsetMin('Asia/Kathmandu', noon), 345, 'Kathmandu offset +345');
eq(new Date(MK.wallToUTC('Europe/Rome', 2026, 11, 30, 9, 0)).toISOString(), '2026-11-30T08:00:00.000Z', 'wallToUTC 09:00 Rome 30 Nov = 08:00 UTC');
eq(new Date(MK.wallToUTC('America/New_York', 2026, 11, 30, 9, 0)).toISOString(), '2026-11-30T14:00:00.000Z', 'wallToUTC 09:00 NY 30 Nov = 14:00 UTC');
eq(new Date(MK.wallToUTC('Australia/Sydney', 2026, 11, 30, 9, 0)).toISOString(), '2026-11-29T22:00:00.000Z', 'wallToUTC 09:00 Sydney 30 Nov = 22:00 UTC 29 Nov');
eq(new Date(MK.wallToUTC('Asia/Dubai', 2026, 11, 30, 9, 0)).toISOString(), '2026-11-30T05:00:00.000Z', 'wallToUTC 09:00 Dubai 30 Nov = 05:00 UTC');

/* --- formatters --- */
eq(MK.fmtMin(0), '12:00 AM', 'fmtMin 0');
eq(MK.fmtMin(720), '12:00 PM', 'fmtMin 720');
eq(MK.fmtMin(870), '2:30 PM', 'fmtMin 870');
eq(MK.fmtMin(1080), '6:00 PM', 'fmtMin 1080');
eq(window.MeetKit && document.getElementById('heroTime') ? txt('heroTime') : null, '5:30 PM', 'hero time 5:30 PM IST at noon UTC');
eq(txt('statRome'), '1:00 PM', 'Rome stat 1:00 PM at noon UTC');
eq(MK.hourVerdict(10).cls, 'good', 'verdict 10 good');
eq(MK.hourVerdict(8).cls, 'warn', 'verdict 8 warn');
eq(MK.hourVerdict(4).cls, 'bad', 'verdict 4 bad');
eq(MK.hourVerdict(20).cls, 'warn', 'verdict 20 warn');
eq(MK.hourVerdict(23).cls, 'bad', 'verdict 23 bad');

/* --- person windows + overlap (Mon 30 Nov 2026) --- */
const st = MK.getState();
const wins = st.people.map(p => MK.personWindow(p, '2026-11-30'));
eq(wins[0].startMin, 540, 'You window start 540');
eq(wins[0].endMin, 1080, 'You window end 1080');
eq(wins[1].startMin, 810, 'Devika window start 810 (13:30 IST)');
eq(wins[1].endMin, 1350, 'Devika window end 1350 (22:30 IST)');
eq(wins[2].startMin, 870, 'Priya window start 870 (14:30 IST)');
eq(wins[2].endMin, 1380, 'Priya window end 1380 (23:00 IST)');
eq(wins[3].startMin, 1170, 'Arjun window start 1170 (19:30 IST)');
eq(wins[3].endMin, 1650, 'Arjun window end 1650 (03:30 IST next day = 1440+210)');
const ov = MK.overlapFor('2026-11-30');
eq(ov.total, 4, 'overlap total 4');
eq(ov.best, 3, 'overlap best 3');
eq(ov.ranges.length, 2, 'two best ranges (You+Devika+Priya, then Devika+Priya+Arjun)');
eq(ov.ranges[0].start, 870, 'best range 1 starts 870');
eq(ov.ranges[0].end, 1080, 'best range 1 ends 1080');
eq(ov.ranges[1].start, 1170, 'best range 2 starts 1170');
eq(ov.ranges[1].end, 1350, 'best range 2 ends 1350');
eq(ov.top.map(t => t.start).join(','), '870,900,930', 'top slots 870,900,930');

/* --- converter (30 Nov, 15:00 IST) --- */
const conv = MK.convertTime('2026-11-30', '15:00', 'Asia/Kolkata');
const byCity = {};
conv.forEach(r => { byCity[r.city] = r; });
eq(byCity['Bengaluru'].time, '3:00 PM', 'convert Bengaluru 3:00 PM');
eq(byCity['Rome'].time, '10:30 AM', 'convert Rome 10:30 AM');
eq(byCity['London'].time, '9:30 AM', 'convert London 9:30 AM');
eq(byCity['New York'].time, '4:30 AM', 'convert New York 4:30 AM');
eq(byCity['Sydney'].time, '8:30 PM', 'convert Sydney 8:30 PM');
eq(byCity['Dubai'].time, '1:30 PM', 'convert Dubai 1:30 PM');
eq(byCity['New York'].verdict.cls, 'bad', 'NY 4:30 AM verdict bad');
eq(byCity['Rome'].verdict.cls, 'good', 'Rome 10:30 AM verdict good');

/* --- rendered sections --- */
eq(document.querySelectorAll('#wall .city').length, 6, 'wall has 6 city cards');
eq(document.querySelectorAll('#wall .city .dig').length, 6, '6 digital times');
ok(txt('heroDate').indexOf('Sunday, 29 November 2026') === 0, 'hero date Sunday 29 Nov 2026 (got ' + txt('heroDate') + ')');
ok(txt('heroDate').indexOf('Bengaluru') > -1, 'hero date names Bengaluru');
document.getElementById('ovDate').value = '2026-11-30';
MK.renderOverlap();
ok(txt('verdict').indexOf('No single time works for all 4 of you.') > -1, 'verdict: no time works for all 4');
ok(txt('verdict').indexOf('Best is 3 of you, 2:30 PM–6:00 PM, 7:30 PM–10:30 PM IST') > -1, 'verdict: best 3 of you, both windows listed');
eq(document.querySelectorAll('#slots .slot').length, 3, '3 best slots shown');
ok(txt('slots').indexOf('2:30 PM IST') > -1, 'first slot 2:30 PM IST');
ok(txt('slots').indexOf('Devika 10:00 AM in Rome') > -1, 'slot 1: Devika 10:00 AM Rome');
ok(txt('slots').indexOf('Priya 9:00 AM in London') > -1, 'slot 1: Priya 9:00 AM London');
ok(document.querySelectorAll('#strip .band').length >= 4, 'strip has person bands');
ok(document.querySelectorAll('#strip .overlap').length >= 1, 'strip has green overlap band');
ok(!/undefined/.test(txt('verdict') + txt('slots') + txt('heroTime')), 'no undefined in rendered text');
document.getElementById('cvDate').value = '2026-11-30';
document.getElementById('cvTime').value = '15:00';
document.getElementById('cvFrom').value = 'Asia/Kolkata';
MK.renderAll();
ok(txt('convOut').indexOf('10:30 AM') > -1, 'converter shows Rome 10:30 AM');
ok(txt('convOut').indexOf('4:30 AM') > -1, 'converter shows NY 4:30 AM');
ok(txt('callOut').indexOf('1:00 PM') > -1, 'call check Rome 1:00 PM');
ok(txt('callOut').indexOf('Yes — good time to call.') > -1, 'call check says good time');
eq(document.querySelectorAll('#ppl .person').length, 4, '4 people cards');
eq(document.querySelectorAll('#guides .guide').length, 6, '6 guide cards');
eq(txt('statCities'), '6', 'stat cities 6');
eq(txt('statPeople'), '4', 'stat people 4');
eq(txt('statBest'), '2:30 PM–6:00 PM', 'stat best window');
ok(document.getElementById('intro'), 'intro present');
ok(!document.getElementById('coach').classList.contains('open'), 'coach closed at boot');
ok(document.querySelectorAll('.hero .photo img').length === 1, 'hero photo present');
ok(document.querySelectorAll('.band img').length === 1, 'flat-lay photo present');

/* --- interactions: add person --- */
document.getElementById('npName').value = 'Rahul';
document.getElementById('npZone').value = 'Asia/Singapore';
document.getElementById('npStart').value = '540';
document.getElementById('npEnd').value = '1080';
click(document.getElementById('addPersonBtn'));
eq(MK.getState().people.length, 5, 'add person -> 5 people');
eq(document.querySelectorAll('#ppl .person').length, 5, '5 person cards rendered');
const saved = JSON.parse(window.localStorage.getItem('meetkit-v1'));
eq(saved.people.length, 5, 'person persisted to localStorage');
const rahul = MK.getState().people.find(p => p.name === 'Rahul');
ok(!!rahul && rahul.zone === 'Asia/Singapore', 'Rahul saved with Singapore zone');
// toggle first person off -> overlap total drops
const firstToggle = document.querySelector('#ppl .person [data-toggle]');
click(firstToggle);
eq(MK.overlapFor('2026-11-30').total, 4, 'toggle off -> overlap total 4 (Rahul still on)');
click(firstToggle); // back on
eq(MK.overlapFor('2026-11-30').total, 5, 'toggle on -> overlap total 5');
// delete Rahul
const cards = document.querySelectorAll('#ppl .person');
click(cards[cards.length - 1].querySelector('[data-del]'));
eq(MK.getState().people.length, 4, 'delete person -> 4 people');

/* --- interactions: add + remove city --- */
document.getElementById('addCitySel').value = 'Asia/Singapore';
click(document.getElementById('addCityBtn'));
eq(MK.getState().cities.length, 7, 'add city -> 7 cities');
eq(document.querySelectorAll('#wall .city').length, 7, '7 city cards rendered');
const wallCards = document.querySelectorAll('#wall .city');
click(wallCards[wallCards.length - 1].querySelector('[data-remove]'));
eq(MK.getState().cities.length, 6, 'remove city -> 6 cities');
// erase arming (do not confirm)
click(document.getElementById('resetAll'));
eq(txt('resetAll'), 'Tap again to erase everything', 'erase arms on first tap');
// summary builder
const sum = MK.buildSummary();
ok(sum.indexOf('Best shared window: 2:30 PM–6:00 PM IST, 7:30 PM–10:30 PM IST') > -1, 'summary has best windows');
ok(sum.indexOf('Devika (Casoria, Italy, Rome)') > -1, 'summary lists Devika');

/* --- remove samples (last: destructive) --- */
click(document.getElementById('removeSamples'));
eq(MK.getState().people.length, 0, 'remove samples -> 0 people');
MK.renderOverlap();
ok(txt('verdict').indexOf('Nobody is switched on.') > -1, 'verdict with nobody on');

/* --- errors --- */
eq(errors.length, 0, 'zero uncaught JS errors' + (errors.length ? ' — ' + errors.join(' | ') : ''));

console.log('\nMeetKit QA: ' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
})();
