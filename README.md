# College Matters on Vercel

Deploy the repository root or extract the deployment ZIP into an empty folder and import that folder through Git. Keep index.html, api/, server/, src/, public/ and vercel.json together. The dist folder by itself does not include the backend.

1. Import the project at https://vercel.com/new and leave Root Directory at the repository root. Use Node.js 22. The included vercel.json sets Vite, npm ci, npm run build:vercel and dist automatically.
2. Add these three variables in Vercel before deploying. Use the production environment for live credentials.

| Variable | Value |
| --- | --- |
| VITE_FIREBASE_API_KEY | Firebase public web API key from the local .env file |
| FIREBASE_SERVICE_ACCOUNT_JSON | Full JSON for a dedicated college-matters service account with Firestore read and write access. Paste the JSON object as one value. |
| SMTP_APP_PASSWORD | Gmail app password for singhabhimanyu9838@gmail.com |

3. Deploy and test /, /guest, /admin/login and /admin/content. Add your deployment domain under Firebase Authentication authorized domains for email links. Verify a guest application appears in the dashboard and inspect both email statuses.

The browser uses Firebase Authentication, Firestore and Storage. Keep the Firebase rules active. The logo uploader requires the configured Storage bucket. The same-origin /api/college function handles guest submissions and the YouTube feed. It does not require Firebase Cloud Functions. Keep the service account and app password out of source files and VITE_ variables. Gmail acceptance does not guarantee inbox placement.

To deploy from an extracted ZIP with the Vercel CLI, run npx vercel link, configure the variables in the linked project, then run npx vercel --prod. For local Vercel testing use npx vercel dev with development credentials. Local npm run dev in the full repository uses the Firebase emulator workflow described below.

## Alternative Firebase deployment from the full repository

Use Node 22, npm and the Firebase CLI from the repository root. The Vite entry is index.html. Firebase Hosting serves the built dist directory with a fallback to dist/index.html for direct visits to /guest and /admin/login.

```powershell
npm.cmd ci
npm.cmd ci --prefix functions
firebase.cmd login
npm.cmd run dev
```

The dev script starts Vite and the Functions emulator on 127.0.0.1 port 5001. Restart after editing functions. Firestore still uses the college-matters Firebase project. Changes to content and guest applications affect live data. The web SDK reads the public app key from VITE_FIREBASE_API_KEY. Keep private credentials out of Vite variables.

## Project layout

| Path | Purpose |
| --- | --- |
| index.html, src/, public/ | Vite entry, React application and static files |
| functions/ | Server code, Gmail transport and server dependencies |
| firestore.rules, storage.rules | Firebase access controls |
| firebase.json, .firebaserc | Hosting routes, build hooks and project selection |
| dist/ | Generated web files served by Hosting |
| functions/index.cjs | Generated server bundle for Cloud Functions |

## Deployment

Use the Firebase console to set up the default bucket college-matters.firebasestorage.app and enable Cloud Functions. Check billing before activating paid services. The email/password provider and default Firestore database must be enabled.

```powershell
# Set the Gmail secret on the first deployment or when rotating it
firebase.cmd functions:secrets:set SMTP_APP_PASSWORD
npm.cmd run deploy
```

To validate without publishing, run `npm.cmd run check` and `npm.cmd run build`. Deployment runs the checks and Firebase predeploy hooks rebuild both targets. Only dist/ is public.

The guest form and playlist feed use callable functions in us-central1. The guest function stores submissions even when owner notifications are unavailable. Gmail SMTP sends owner alerts and guest confirmations after the application is saved. Generate a Google app password for singhabhimanyu9838@gmail.com. Admin alerts go to singhabhi983886@gmail.com. Set SMTP_APP_PASSWORD in functions/.secret.local for the emulator and restart npm.cmd run dev. Enter the app password only at the hidden prompt. Keep it out of Vite variables, source code and chat.

## Admin and migration

Use /admin/login and the reset password link. Access requires the verified password provider email configured in firestore.rules, storage.rules and the admin route. Legacy roles and passwords are intentionally not reused.

The public snapshot in src/lib/initial-content.json contains settings and 28 content rows. Firestore is authoritative. Only the public read path falls back to the snapshot on a network error. The editor requires a successful read.

Keep the previous database and private uploads until guest records and files have been transferred and checked. The old generated integration and schema history are managed by Lovable and excluded from the application build.
