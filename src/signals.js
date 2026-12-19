// Pure functions: turn one application + its employer into what the student sees.
// No DOM here, so the rules are easy to read and test on their own.

const DAY = 86400000;
function d(s) { return new Date(s + "T00:00:00"); }
function daysBetween(a, b) { return Math.round((d(b) - d(a)) / DAY); }
function fmt(s) { return d(s).toLocaleDateString("en-US", { month: "short", day: "numeric" }); }

// "Going quiet" = no update for 1.5x this employer's usual reply time.
const QUIET_FACTOR = 1.5;

function getSignals(app, employer, today) {
  const sinceApplied = daysBetween(app.appliedAt, today);
  const sinceUpdate = daysBetween(app.stageAt > (app.viewedAt || "") ? app.stageAt : (app.viewedAt || app.stageAt), today);
  const usual = employer.medianReplyDays;
  const closed = app.closesAt < today;
  const quietLimit = Math.round(usual * QUIET_FACTOR);

  let key, label, tone, summary;
  if (app.stage === "declined") {
    key = "declined"; label = "Not moving forward"; tone = "grey";
    summary = `${employer.name} closed your application on ${fmt(app.stageAt)}.`;
  } else if (app.stage === "interviewing") {
    key = "interviewing"; label = "Interviewing"; tone = "green";
    summary = app.interviewNote || `You moved to interviews on ${fmt(app.stageAt)}.`;
  } else if (!app.viewedAt && sinceApplied > quietLimit) {
    key = "quiet"; label = `Not viewed in ${sinceApplied} days`; tone = "amber";
    summary = `${employer.name} usually replies within ${usual} days, and it's been ${sinceApplied}.` + (closed ? " The posting has closed." : "");
  } else if (!app.viewedAt) {
    key = "waiting"; label = "Not viewed yet"; tone = "blue";
    summary = `Still within ${employer.name}'s usual ${usual} days. Expect a first look by ${fmt(addDays(app.appliedAt, usual))}.`;
  } else if (sinceUpdate > quietLimit) {
    key = "quiet"; label = `Quiet for ${sinceUpdate} days`; tone = "amber";
    summary = `Viewed on ${fmt(app.viewedAt)}` + (app.stage === "in_review" ? ` and in review since ${fmt(app.stageAt)}` : "") +
      `. No update for ${sinceUpdate} days, and ${employer.name} usually moves within ${usual}.`;
  } else if (app.stage === "in_review") {
    key = "viewed"; label = "In review"; tone = "lime";
    summary = `Viewed on ${fmt(app.viewedAt)} and in review since ${fmt(app.stageAt)}. That's within ${employer.name}'s usual pace.`;
  } else {
    key = "viewed"; label = `Viewed ${relative(daysBetween(app.viewedAt, today))}`; tone = "lime";
    summary = `${employer.name} opened your application on ${fmt(app.viewedAt)}.` + (app.stage === "in_review" ? " It's in review now." : "");
  }

  return { key, label, tone, summary, sinceApplied, sinceUpdate, usual, quietLimit, closed,
           timeline: buildTimeline(app), needsAttention: key === "quiet" };
}

function buildTimeline(app) {
  const steps = [
    { name: "Applied", date: app.appliedAt, done: true },
    { name: "Viewed by employer", date: app.viewedAt, done: !!app.viewedAt },
    { name: "In review", date: ["in_review", "interviewing", "declined"].includes(app.stage) ? (app.stage === "in_review" ? app.stageAt : app.viewedAt) : null,
      done: ["in_review", "interviewing", "declined"].includes(app.stage) },
    { name: app.stage === "declined" ? "Not moving forward" : app.stage === "interviewing" ? "Interviewing" : "Decision",
      date: ["interviewing", "declined"].includes(app.stage) ? app.stageAt : null,
      done: ["interviewing", "declined"].includes(app.stage) }
  ];
  const current = steps.map(s => s.done).lastIndexOf(true);
  return steps.map((s, i) => ({ ...s, current: i === current, label: s.date ? fmt(s.date) : "Not yet" }));
}

function addDays(s, n) { const x = d(s); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); }
function relative(n) { return n === 0 ? "today" : n === 1 ? "yesterday" : `${n} days ago`; }

window.Signals = { getSignals, fmt, daysBetween, addDays };
