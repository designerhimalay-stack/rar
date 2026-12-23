# Enquiries: Google Sheet and email

Every enquiry (the Enquire drawer) and every visit request (the booking card under Hot Deals) is
added as a row in a Google Sheet and emailed to the team. The team can reply to the email to answer
the visitor directly (Reply-To is the visitor's address).

It costs nothing: a Google Sheet, a Google Apps Script attached to it, and the Google account's own
email allowance (100 emails a day on a free Gmail account, 1,500 on Google Workspace; each address in
`NOTIFY_TO` counts once per enquiry).

```
visitor's browser ──> /api/enquiry (our server) ──> Apps Script web app ──> row in the sheet + email
```

The website knows only two settings, held on the server: the script's address and a shared secret.
Nothing in the code is tied to a Google account, which is what makes the move below simple.

> **Current status (2026-12-23):** to be set up on the developer's Google account for now, and
> **moved to the client's Google account later** (see "Moving to the client's Google account").

## Set-up (about 15 minutes)

1. **Create the sheet.** In the Google account that should hold the enquiries, create a Google Sheet,
   e.g. "R A R Properties - Website enquiries". Leave it empty; the script adds the headings.
2. **Add the script.** In the sheet: *Extensions > Apps Script*. Delete the sample code, paste the
   whole of [`integrations/google-apps-script/enquiries.gs`](../integrations/google-apps-script/enquiries.gs),
   and save (name the project e.g. "Website enquiries").
3. **Set the two script properties.** In the script editor: *Project Settings* (gear icon) >
   *Script properties* > *Add script property*:
   - `SECRET`: a long random string. Generate one with
     `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. Keep it; step 6 needs it.
   - `NOTIFY_TO`: who receives the emails, e.g. `admin@rarproperties.ae` (several: comma separated).
4. **Authorise and test.** Back in the editor, choose `testSetup` in the function list and press
   *Run*. Google asks for permission to use the sheet and send email; as this is your own script it
   shows "Google hasn't verified this app": choose *Advanced > Go to … (unsafe)* and *Allow*. A test
   row appears in an "Enquiries" tab and a test email arrives. Delete the test row.
5. **Deploy.** *Deploy > New deployment* > type *Web app*:
   - *Execute as*: **Me**
   - *Who has access*: **Anyone** (the site's server calls it without a Google sign-in; the secret is
     what keeps others out)

   *Deploy*, then copy the **Web app URL**. It ends in `/exec`. (Opening it in a browser shows
   "R A R Properties enquiry script is running.")
6. **Give the website the two settings.** In Vercel: *Project > Settings > Environment Variables*,
   for Production (and Preview if wanted):
   - `ENQUIRY_WEBHOOK_URL` = the `/exec` URL
   - `ENQUIRY_WEBHOOK_SECRET` = the `SECRET` from step 3

   Then redeploy (environment variables apply to new deployments only). For local testing put the same
   two lines in `.env.local`.
7. **Check it.** Send an enquiry and book a visit on the live site; both should appear in the sheet
   and in the inbox within a few seconds.

The sheet's last two columns, *Status* (starts as "New") and *Notes*, are for the team.

### Changing the script later

After editing the code: *Deploy > Manage deployments* > the pencil icon > *Version: New version* >
*Deploy*. This keeps the same URL. (*New deployment* would make a new URL that the website does not
know.)

## Moving to the client's Google account

Planned for later. Nothing in the website's code changes; only the two settings do.

1. **Share the sheet** with the client's Google account (Editor).
2. **Signed in as the client**, open it and *File > Make a copy*. The copy includes the rows and the
   attached script. Script properties are **not** copied.
3. In the copy: *Extensions > Apps Script* and repeat steps 3 to 5 above (a **new** `SECRET`, the
   client's `NOTIFY_TO`, run `testSetup`, deploy). Emails now come from the client's account.
4. In Vercel, set `ENQUIRY_WEBHOOK_URL` and `ENQUIRY_WEBHOOK_SECRET` to the new values and redeploy.
5. Send a test enquiry and confirm it lands in the **client's** sheet.
6. In the old account: *Deploy > Manage deployments > Archive* the old deployment, then delete the old
   sheet once the client confirms they have everything. It holds visitors' personal details, so do
   not keep a copy you do not need.

Any enquiry sent between steps 3 and 4 still goes to the old sheet; copy those rows across, or do steps
3 and 4 within a few minutes of each other.

## What the website does (for developers)

- `src/lib/booking.ts`: the forms post to `/api/enquiry`.
- `src/app/api/enquiry/route.ts`: refuses other sites (Origin check), bodies over 16 KB and more than
  6 submissions per address per 10 minutes; quietly drops bots that fill the hidden `website` field
  (`src/components/enquiry/Honeypot.tsx`).
- `src/lib/enquiries.ts`: checks every field (types, lengths, email, phone, visit date and time; line
  breaks removed from single-line fields) and posts `{ secret, record }` to the script with a 15 s
  timeout. Only a reply of `{"ok":true}` counts as delivered.
- If the script cannot be reached or refuses, the visitor sees the form's failure line beside the
  phone and WhatsApp links; the server log records the reason without any personal details. A
  production server without the two settings refuses every submission (503) rather than pretend; in
  development it accepts and logs one line.
- The script writes every value as text: a value starting with `=`, `+`, `-` or `@` gets a leading
  apostrophe so it can never run as a formula.

## Personal data

The sheet holds names, emails, phone numbers and messages. Share it only with the people who answer
enquiries, and agree with the client how long rows are kept (e.g. delete after 24 months). The
enquiry drawer tells visitors "We only use your details to reply to this enquiry"; keep that true.
