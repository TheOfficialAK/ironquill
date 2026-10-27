# Ironquill — M1

A guild that runs itself. M1 is one contract, the Crypt of Ash (three floors and a Deathmark boss). The party plays it on its own at about 10 minutes for floor 1, 11.5 for floor 2 and 13 for floor 3. It keeps going while you are away, up to 24 hours.

## Run it locally
```
python3 -m http.server 8765
# open http://localhost:8765
```
No build step is needed. It is plain ES modules.

## Firebase setup (one time, about 10 minutes)
1. **Create the project.** Go to https://console.firebase.google.com, choose **Add project** and name it (for example `ironquill`). Google Analytics can stay off.
2. **Register the web app.** In **Project settings → General → Your apps**, add a **Web app**. Leave "Also set up Firebase Hosting" unticked, because the CLI does that later. Copy the `firebaseConfig` object it shows.
3. **Turn on sign-in.** In **Build → Authentication → Get started → Sign-in method**, enable both:
   - **Anonymous** (guest play)
   - **Google** (choose a support email)
4. **Allow the hosting domain.** In **Authentication → Settings → Authorized domains**, check that `<project-id>.web.app` is listed. Add it if it is missing.
5. **Create the database.** In **Build → Firestore Database → Create database**, choose **Production mode** and a location near you. For Hong Kong or Asia, `asia-east2` is a good choice. You cannot change the location later.
6. **Paste the config.** Put the config into `src/net/firebase-config.js` and change `authDomain` to `<project-id>.web.app`. Google sign-in redirects through that domain, so it also works inside the installed iPhone app.
7. **Set the project id.** In `.firebaserc`, replace `YOUR-PROJECT-ID` with your project id.
8. **Deploy:**
   ```
   npm install -g firebase-tools
   firebase login
   firebase deploy --only hosting,firestore:rules
   ```
9. **Install on iPhone.** Open `https://<project-id>.web.app` in Safari, then **Share → Add to Home Screen**.

Everything stays on the free Spark plan. The game writes about once every 30 seconds while it is open, which is far under the daily free quota.

## How saves work
- **First launch** signs you in as a guest. Your guild saves to this device and to the cloud.
- **SIGN IN** (on the save bar under the dungeon card) links the guest to your Google account. Your progress carries over.
- **One device runs the guild at a time.** If you open it on a second device, you get **RUN IT HERE**, which picks up from the cloud.
- **If two saves really disagree** (both changed while offline), you choose which one to keep. The other is kept in the cloud as `run_backup`. Nothing is ever deleted automatically.
- **The last sync problem** is stored in localStorage under `ironquill.cloud.last`.

## Every release
Bump `VERSION` in `sw.js` and `APP_VERSION` in `index.html` together, and never reuse an old value. Installed phones only pick up a new build when `sw.js` changes.

## Tools
- `node tools/pace.mjs 20` — floor timings and win rate over 20 seeds
- `node tools/batch.mjs 30` — per-seed outcome table
- `node tools/cloudtest.mjs` — save-decision paths against a fake Firestore
- `python3 tools/shot.py <ticks...>` — phone-size screenshots (needs the local server)
- Open `http://localhost:8765/?dev=1` to skip the Google sign-in on your own machine (local save only)
- `tools/art/sprites.py` — regenerates `assets/atlas.png` and `src/gfx/atlas-meta.js`
