# Handshake prototype: "Is anyone looking at my application?"

**Live:** LIVE_LINK_HERE
**Repo:** https://github.com/shalmamuji/handshake-prototype

> Prototype with made-up data. Not affiliated with Handshake. Every student, recruiter and application in it is invented; company names are real employers used only as examples.

## The problem

On Handshake's **My jobs → Applied** page, an application shows **Applied** until the employer makes a decision. Most never move, so after every application I'm left guessing: did anyone open it, is it still open, should I follow up or move on? It turns every job into a waiting game.

Handshake already lets *employers* mark an application as reviewed and already knows how fast each employer responds (it uses that to label responsive employers in Inbox). Students just don't see any of it on their applications.

## What the prototype does

One screen: **My jobs → Applied**, rebuilt inside Handshake's navigation, with three additions (marked **NEW**):

1. **A status pill on every application:** *Not viewed yet*, *Viewed 2 days ago*, *In review*, *Not viewed in 44 days*, *Interviewing* or *Not moving forward*.
2. **A timeline and "what to expect"** for the selected application: Applied → Viewed by employer → In review → Decision, plus that employer's usual reply time, how many applicants hear back, and a bar showing how long you've waited against the usual time.
3. **"Going quiet" nudges:** when an application has had no update for 1.5× the employer's usual reply time, it's flagged. A banner groups them, and each one offers **Draft a follow-up** (pre-written, editable, never sent), **Remind me in 7 days** and **I've moved on** (archives it, with Undo).

**Before / after:** switch **My change on** off in the black prototype label to see the page as students see it today (every pending job just says "Applied").

Also included:
- Filters (Going quiet, Not viewed yet, Viewed, Interviewing, Closed) and a "Needs attention first" sort.
- **Loading, empty and error states:** pick them from the dropdown in the prototype label, or open `?state=loading`, `?state=empty` or `?state=error`.
- **Phone layout:** below 820px the side nav becomes a bottom bar and the detail opens full-screen with a back button.

## How to run it

No build step and no install.
- **Online:** open the live link above.
- **Locally:** download the repo and open `index.html` in a browser.

Files:
```
index.html        page layout and Handshake shell (nav, top bar, tabs)
src/data.js       made-up applications, employers and a fixed "today"
src/signals.js    rules that turn an application into what the student sees
src/app.js        rendering, filters, actions, demo states
src/styles.css    Handshake-matched styles and the phone layout
```

## How I worked with AI

**Tools:** Claude (Anthropic) for researching student complaints, writing the code, and drafting this README.

**My rules when working with an agent:**
- Plan first, code second: the agent says what it will build before writing code.
- One step at a time, and I review each step before the next.
- Made-up data only. No real students, recruiters or my own Handshake account.
- The agent can suggest; I decide the problem, the scope and what ships.
- Every claim about Handshake has to come from a page I can point to.

**One AI output I changed:** the first version of the "going quiet" rule measured time from when the employer *viewed* an application. It flagged 3 of 7 applications as quiet, including one that had just moved into review, which would nag students about applications that are actually moving. I changed it to measure from the **latest status change** and gave "in review" its own calm label, so only applications that have really stalled get flagged.

## One choice in the code

I kept the rules in `src/signals.js` as **pure functions with no page code**: given one application, its employer and today's date, `getSignals()` returns the label, colour, summary, timeline and whether it needs attention. The UI only displays what it returns. That way the product rules (what counts as "quiet", what each label says) live in one small file that's easy to read, test and tune, and the real feature could run the same logic on the server. The data lives in one file (`src/data.js`) with a fixed "today" (Dec 19, 2026), so the demo looks the same for every reviewer on any day.

## Assumptions

- Handshake can show students the "reviewed" flag that employers already set. (In real life an employer opening an application might need to count as "viewed", and employers might want to opt in.)
- Usual reply time = median days before an applicant's status changed, per employer, this hiring season, shown only when there are enough applicants (I'd suggest at least 30).
- 1.5× the usual reply time is a fair point to call an application quiet. This would need testing.
- Applications made on a company's own site have no employer signals, so they'd show only what the student entered.
- The page layout follows Handshake's current student web app as closely as I could match it; colours come from Handshake's own pages.

## What's faked

- **All data** (`src/data.js`): applications, recruiters, the student "Priya Raman", reply times and percentages.
- **The network call:** the page waits 0.65 seconds to imitate loading, then reads the local data.
- **Follow-up messages** are never sent. "Copy message" copies the text, and nothing leaves the page.
- **Reminders and archive** are saved in your browser's local storage only.

## How I'd tell if it works better for students

- **Fewer "dead" applications:** the share of applications a student follows up on or archives within 30 days should go up, instead of sitting at "Applied" forever.
- **Less checking:** visits to My jobs per application should drop, because the answer is on the page.
- **Follow-ups that land:** employer reply rate to follow-ups sent from a "going quiet" nudge, compared with messages students send unprompted.
- **Run it as an A/B test** on a share of students, and ask a few in each group one question after two weeks: "Do you know where your applications stand?"
