# Portfolio Studio review

This branch is a preview. Production main is unchanged. Existing Firebase projects, security rules, and original media are not migrated or overwritten. The preview uses eight existing repository screenshot directories and verified repository/domain links, not a Firestore export; actual project descriptions and publication ordering return when Firebase is configured.

## Configuration / launch gate
Revoke the previously exposed Firebase private key, GitHub token, admin passcode and session secret. Configure replacements directly in Vercel (do not commit them):
- FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY
- GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO, GITHUB_BRANCH, GITHUB_STORAGE_PATH
- ADMIN_PASSCODE, ADMIN_SESSION_SECRET (64 hex chars), ADMIN_SESSION_DURATION
- ADMIN_ALLOWED_ORIGINS=https://fahadsiam.vercel.app (include approved preview URL only if preview is intentionally connected)
- PORTFOLIO_DATA_ENABLED=true **only after rotation, backup, and verification**
- PORTFOLIO_ADMIN_ENABLED=true **only after rotation and verification**
- NEXT_PUBLIC_SITE_URL=https://fahadsiam.vercel.app

Before enabling admin, export/backup the original Firestore data via the Firebase/Google Cloud Console or an authorized local export and verify the backup. This branch deliberately has not authenticated using exposed secrets. portfolioContent/current defaults to the agreed profile, jobs, education, resume and SEO until the owner saves from CMS. inquiries stores private form messages. No direct email service is configured; direct email is available and messages are stored in CMS.

## Media
Original project images remain in storage/projects. Five supplied logos are committed under public/logos. The supplied old resume contains a street address and conflicting dates: it is not committed. The dynamic PDF uses confirmed dates, includes Heritage Café only in resume and excludes MicroDeft from resume. A reviewed replacement PDF can be uploaded in Resume. Phone is shown in PDF only; populate PORTFOLIO_RESUME_PHONE as a server-side Vercel environment variable or enter it in the private CMS. It is deliberately not embedded in source and absent from the unconfigured preview.

Small direct logo / PDF / MP4 uploads use server-side GitHub credentials (3 MB cap to fit serverless request limit). MP4/PDF go to the portfolio-media release; large videos should be uploaded in GitHub Releases then pasted into the selected project editor. A walkthrough button exists only for a published project with valid video URL. GitHub Releases is not a streaming CDN; verify real asset playback before publishing.
No paid vendor or subscription added.

## Test in protected preview
Verify menu, project cards (four initial, show all eight), carousel, gallery, Details/Live Website/GitHub links, education, logo timeline and resume. Admin stays disabled until new credentials are installed. Verify authenticated CRUD, upload, inquiry, and real Firebase backup with a test record before production merge.
