# Cutline

[Open the live release tracker](https://cutline-studio-pi.vercel.app/)

Cutline helps a film and music studio see what launches next, which releases need attention and where the schedule overlaps. The first visit loads 17 fictional releases dated relative to today.

![Cutline overview with a launch countdown, artwork and release schedule](preview.webp)

## Try it

- Swipe the featured artwork, select a dated frame or focus the carousel and use the arrow keys. Open **Library** to browse film cases and record sleeves.
- Open **Needs attention**, choose **Velvet Static** and check **Promotional assets**. The warning clears and readiness reaches 100%.
- Drag a release to another day in **Calendar**, then try **Undo**. On mobile, tap a date to see its agenda and edit a release to reschedule it.
- Create a release with your own artwork. Choose a format to get a film or music checklist. Export an event with **Add to calendar**.
- Use **Ctrl/⌘ + K** to focus search. Filter by format, platform, status or month.

Times use your browser’s local clock. Edits and uploaded covers stay in local storage for this browser and site. Clearing site data resets the demo. Publication status is manual.

## Run locally

Use Node.js 22.13+ and npm. No API keys are required.

```sh
npm ci
npm run dev
```

Run `npm test` for scheduling checks and `npm run build` for type checking and a static build in `dist/`. Run `npm run preview` to serve that build.

## Design notes

I used React, TypeScript and Vite with plain CSS and Lucide icons. One set of release records drives the overview, calendar, weekly timeline and artwork library. The next launch gets a full-width still, while compact rows keep dates, platforms and readiness easy to compare. A side panel keeps the schedule in view during edits.

I used Codex for implementation, Taste Skill for layout and responsive review, [Imagegen for original covers](ARTWORK.md) and Playwright for Chrome workflow checks. [Public Sans](public/OFL.txt), [Archivo](public/Archivo-OFL.txt) and [Anton](public/Anton-OFL.txt) are bundled under the SIL Open Font License.

[Zenvy Studios](https://zenvystudios.com/) inspired the poster typography. I drew on [React Bits Dock](https://reactbits.dev/components/dock) to make a filmstrip that lifts nearby frames on hover. Every frame shows its launch date, and the same artwork appears in the calendar. Music releases open with a CSS 3D sleeve and a vinyl record. [Motion](https://motion.dev/examples/react-smooth-tabs) moves the selection between frames and tabs. [NumberFlow](https://number-flow.barvian.me/showcase/) rolls the countdown digits. The interface respects reduced motion.

In a first-use walkthrough, I found three places where the next action was easy to miss. I added arrows to editable statuses, exposed the calendar’s format filters and named the last unfinished task directly in the schedule.

Next I’d add a shared workspace with assignees and a studio time zone so teammates can coordinate approvals across devices.
