# Sport in Budapest — setup
1. Create a Google Sheet. Extensions > Apps Script. Paste `apps-script/Code.gs` and, in Project Settings, enable "Show appsscript.json" and paste its content.
2. Run `setup()` once (authorise). Deploy > New deployment > Web app > Execute as: Me, Access: Anyone. Copy the Web app URL.
3. In `app/app.js`, replace `PASTE_YOUR_APPS_SCRIPT_WEB_APP_URL_HERE` with that URL.
4. Drag the `app/` folder onto Netlify (or connect your repo). Open the site on your phone and install it.
5. Revoke the old Airtable token before retiring the old site.
