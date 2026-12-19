// All people, recruiters and applications below are MADE UP for this prototype.
// Company names are real employers (allowed by the brief); nothing here comes from a real Handshake account.
//
// In the real product these fields would come from Handshake's backend:
// - viewedAt: Handshake already lets employers mark an application "reviewed"; this prototype shows that to the student.
// - employer.medianReplyDays / replyRate / sample: an aggregate of how fast this employer moved
//   applicants out of "Applied" this hiring season. Faked here.

window.DEMO_TODAY = "2026-12-19"; // fixed "today" so the demo always looks the same

window.STUDENT = { name: "Priya Raman", initials: "PR", school: "Northbridge University (made up)" };

window.EMPLOYERS = {
  stripe:  { name: "Stripe",  color: "#635BFF", medianReplyDays: 14, replyRate: 0.71, sample: 412 },
  grab:    { name: "Grab",    color: "#00B14F", medianReplyDays: 10, replyRate: 0.58, sample: 296 },
  canva:   { name: "Canva",   color: "#00C4CC", medianReplyDays: 7,  replyRate: 0.80, sample: 188 },
  notion:  { name: "Notion",  color: "#191919", medianReplyDays: 18, replyRate: 0.46, sample: 141 },
  shopee:  { name: "Shopee",  color: "#EE4D2D", medianReplyDays: 9,  replyRate: 0.64, sample: 355 },
  spotify: { name: "Spotify", color: "#1DB954", medianReplyDays: 12, replyRate: 0.69, sample: 230 },
  figma:   { name: "Figma",   color: "#A259FF", medianReplyDays: 16, replyRate: 0.52, sample: 97 }
};

// stage: "applied" | "in_review" | "interviewing" | "declined"
window.APPLICATIONS = [
  {
    id: "a1", employer: "grab", title: "Associate Product Manager, Graduate Programme",
    location: "Singapore", type: "Full-time", appliedAt: "2026-11-05", viewedAt: null,
    stage: "applied", stageAt: "2026-11-05", closesAt: "2026-12-01",
    recruiter: "Marcus Lee", via: "Applied on Handshake"
  },
  {
    id: "a2", employer: "stripe", title: "Software Engineering Intern, Summer 2027",
    location: "Singapore", type: "Internship", appliedAt: "2026-11-20", viewedAt: "2026-11-22",
    stage: "in_review", stageAt: "2026-11-24", closesAt: "2027-01-10",
    recruiter: "Dana Whitfield", via: "Applied on Handshake"
  },
  {
    id: "a3", employer: "canva", title: "Product Operations Associate",
    location: "Remote (APAC)", type: "Full-time", appliedAt: "2026-12-15", viewedAt: "2026-12-17",
    stage: "applied", stageAt: "2026-12-15", closesAt: "2027-01-31",
    recruiter: "Ellie Tran", via: "Applied on Handshake"
  },
  {
    id: "a4", employer: "notion", title: "Program Manager, New Grad",
    location: "Remote", type: "Full-time", appliedAt: "2026-12-10", viewedAt: null,
    stage: "applied", stageAt: "2026-12-10", closesAt: "2027-02-15",
    recruiter: "Sam Okafor", via: "Applied on Handshake"
  },
  {
    id: "a5", employer: "shopee", title: "Business Analyst Intern",
    location: "Singapore", type: "Internship", appliedAt: "2026-10-28", viewedAt: "2026-11-01",
    stage: "interviewing", stageAt: "2026-11-12", closesAt: "2026-12-31",
    recruiter: "Wei Ling Tan", via: "Applied on Handshake", interviewNote: "Interview booked for Jan 8"
  },
  {
    id: "a6", employer: "figma", title: "Associate Project Manager",
    location: "Remote (US time zones)", type: "Full-time", appliedAt: "2026-11-02", viewedAt: "2026-11-09",
    stage: "in_review", stageAt: "2026-12-08", closesAt: "2027-01-20",
    recruiter: "Jordan Alvarez", via: "Applied on company site"
  },
  {
    id: "a7", employer: "spotify", title: "Associate Project Manager, Ads",
    location: "Singapore", type: "Full-time", appliedAt: "2026-10-15", viewedAt: "2026-10-20",
    stage: "declined", stageAt: "2026-11-03", closesAt: "2026-11-30",
    recruiter: "Nora Lindqvist", via: "Applied on Handshake"
  }
];

window.SAVED = [
  { employer: "canva", title: "Associate Product Manager", location: "Sydney", type: "Full-time" },
  { employer: "stripe", title: "Program Manager Intern", location: "Singapore", type: "Internship" }
];
