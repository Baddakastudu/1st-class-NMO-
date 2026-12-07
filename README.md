# NMO Champions — starter project

A mobile-first Olympiad practice website for primary-school learners.

## Included
- Mixed practice and subject-specific practice
- 25 questions per completed session
- Immediate right/wrong feedback and explanations
- Five-completed-attempt exclusion rule in the local demo
- Nickname-based learner profiles
- Parent progress view and mistake notebook
- Original generated practice questions
- Supabase SQL schema and configuration template

## Run locally
1. Extract the ZIP.
2. Open `index.html` in a modern browser.
3. The app starts in **Demo mode** and saves profiles/progress in that browser's local storage.

For a local web server on Windows, open PowerShell in this folder and run:
`py -m http.server 8000`
Then visit `http://localhost:8000`.

## Publish a demo with GitHub Pages
1. Create a GitHub repository, for example `nmo-champions`.
2. Upload all files and folders from this ZIP to the repository root.
3. In GitHub, open **Settings → Pages**.
4. Select **Deploy from a branch**, choose `main` and `/ (root)`, then save.
5. GitHub will provide the public website URL after deployment.

## Enable Supabase
1. Create a Supabase project.
2. In **SQL Editor**, run `supabase/schema.sql`.
3. Enable Email authentication in **Authentication → Providers**.
4. Copy `config.example.js` to `config.js`.
5. Put the Supabase Project URL and anon/public key in `config.js`.

**Important:** The current UI is a working browser-local demo. The schema is supplied as the foundation for cloud accounts, but the starter does not yet implement parent sign-in or server-side question delivery. Therefore, progress is not yet synced between devices, and the five-attempt exclusion is enforced only against the current browser's local history. Do not advertise cross-device persistence or tamper-proof anti-repeat behaviour until the next backend integration step is completed.

## Question quality and syllabus note
Questions in this starter are original practice items, not copied from official NMO papers. They are illustrative practice material and have not been endorsed by an Olympiad organiser. Mixed practice uses 10 Mathematics, 7 Logical Reasoning, 3 Science, 3 English and 2 General Knowledge questions. Science, English and General Knowledge are enrichment practice areas and may not be part of every NMO syllabus. Confirm the target Olympiad's current syllabus before presenting this as exam-aligned preparation.

## Child privacy
Use nicknames only. Do not collect a learner's full name, school, date of birth, phone number, location or photograph. Parent account ownership and appropriate consent are required before cloud accounts are enabled.
