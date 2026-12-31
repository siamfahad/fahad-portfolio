# Portfolio media and setup

The existing hero, equipment images and project screenshots are preserved. In
production, the Firebase CMS remains the authoritative source of project data.
Before Firebase is configured, the public page shows five selected portfolio
previews using screenshots already stored in this repository; it does not write
to Firebase, simulate CMS records, or expose unpublished Firestore documents.

## Video walkthroughs
Copy these actual screen recordings into the following exact directories, with
H.264/AAC MP4, 1080p, and a sensible file size (prefer 5–20 MB; large videos consume
hosting bandwidth). The videos are optional and never auto-download on page load.
Only record public/demo data; remove credentials, customer information and notifications.

| Project | File |
|---|---|
| BuildCost Studio | public/videos/buildcost-studio/walkthrough.mp4 |
| MillForge CAM | public/videos/millforge-cam/walkthrough.mp4 |
| LinguaCore AI | public/videos/linguacore-ai/walkthrough.mp4 |
| StockPilot | public/videos/stockpilot/walkthrough.mp4 |
| QueryLab | public/videos/querylab/walkthrough.mp4 |
| NCT Scheduling Hub 3.0 | public/videos/nct-scheduling-hub-3-0/walkthrough.mp4 |
| Built Wright | public/videos/built-wright/walkthrough.mp4 |
| Firewook | public/videos/https-firewook-vercel-app-utm-source-chatgpt-com/walkthrough.mp4 |

For each, optionally add `captions.vtt` to that same directory. Commit the files
and deploy. In the admin editor paste the respective URL beginning `/videos/`,
and the optional captions path. The browser activates the native player only
after the visitor clicks Open walkthrough. Direct HTTPS MP4/WebM also works.
Avoid Git LFS storage or paid video services unless deliberately approved.
The existing MillForge tutorial can be used for its recording.

## Authentic photos (optional)
The existing supplied machine images are equipment references, not proof of
employment. No AI image is presented as a personal or workplace photo.
Recommended additions for a future update:
- `public/experience/fahad-portrait.webp` — your professional headshot.
- `public/experience/provincial-edgebanding.webp` — actual permitted workplace/equipment photo.
- `public/experience/wright-cnc.webp` — actual permitted CNC or cabinet project photo.
- `public/experience/baldini-kitchen.webp` — your own permitted culinary work photo.
- `public/experience/microdeft-work.webp` — permitted software work photo, without confidential information.
These are optional, not broken image placeholders; the current site deliberately
does not reference absent files.

## Vercel environment variables
Configure the existing values from your local .env.local directly in the Vercel
project settings, never in Git or chat:
- FIREBASE_PROJECT_ID
- FIREBASE_CLIENT_EMAIL
- FIREBASE_PRIVATE_KEY
- FIREBASE_STORAGE_BUCKET (if configured)
- ADMIN_PASSCODE
- ADMIN_SESSION_SECRET (64 hexadecimal characters)
- GITHUB_TOKEN (fine-grained repository contents read/write only)
- GITHUB_OWNER=siamfahad
- GITHUB_REPO=fahad-portfolio
- GITHUB_BRANCH=main
- ADMIN_ALLOWED_ORIGINS=https://fahadsiam.vercel.app
- NEXT_PUBLIC_SITE_URL=https://fahadsiam.vercel.app
After saving production variables, redeploy. The existing CMS will use the
same original Firestore collection. No migration or new database required.
