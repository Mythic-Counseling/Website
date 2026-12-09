# 2. The Book Now form and Google Workspace

Every **Book now** button leads to the **Book Now** page (`/book-now/`). It's for the **free 30-minute phone consultation** (group counseling and IPS training use their own Google Forms, section 7). It explains the three steps (interest form → you reach out within 48 hours to schedule → the consultation by phone; sessions after that are in person at the office) and has the interest form:

- name;
- a phone number, an email address or both (at least one is required; with both, the visitor picks how they'd like to be contacted);
- an optional message and "How did you hear about me?";
- two optional boxes: the email newsletter (shown under Email once a valid address is typed) and text-message updates (under Phone once a valid number is typed).

When someone presses **Send**, the form emails everything to **evan@mythic-counseling.com**, from **contact@mythic-counseling.com**, and clears itself. A browser can't send email by itself, so a small **Google Apps Script** on your Workspace account does the sending through Gmail: the message never passes through another company. Until the script is connected, the form opens the visitor's own email app with everything filled in, so nothing breaks in the meantime.

The old Contact page now redirects to Book Now. The booking calendar pop-up, Acuity, and the cookie notice are gone from the site.

Menu labels change over time; check them against Google's current help pages.

**Order of work:** account and BAA (step 1) → the contact@ address (2) → the script (3) → connect it (4) → test (5). Then: opt-ins (6), interest forms (7), retiring Acuity (8).

## 1. Account and HIPAA prerequisites

1. Use a **paid Google Workspace** account on the practice domain (`evan@mythic-counseling.com`). Free `@gmail.com` accounts can't sign a BAA.
2. As the Workspace super admin, accept the **HIPAA Business Associate Amendment**: Admin console (admin.google.com) → **Account** → **Account settings** → **Legal and compliance** → *Security and Privacy Additional Terms* → **Google Workspace/Cloud Identity HIPAA Business Associate Amendment** → **Review and Accept**, and answer its three questions. Take a screenshot of the accepted amendment for your records.
3. Google's [HIPAA Included Functionality](https://workspace.google.com/terms/2015/1/hipaa_functionality/) list covers both **Apps Script** (which receives the form) and **Gmail** (where it lands), so the whole path is under the BAA once it's accepted. Add-ons and other third-party apps are not covered. The form also asks visitors to keep health details for the first conversation.
4. Turn on 2-Step Verification for every account that can see client information.

Whether HIPAA formally applies depends on whether the practice is a covered entity; confirm with a compliance adviser.

## 2. The contact@ address

The emails come *from* contact@mythic-counseling.com, so that address must be one Evan's Gmail can send as. An alias is free (no extra license):

1. Admin console → **Directory → Users** → click Evan's name → **Add Alternate Emails** (at the left, under the name; on some screens it's **User information → Alternate email addresses**) → **Alternate email** → type `contact` → **Save**. Mail sent to contact@ now lands in Evan's inbox too. It can take up to 24 hours to start working, though it's usually much quicker.
2. In Gmail (as evan@): ⚙ → **See all settings → Accounts → Send mail as → Add another email address** → `contact@mythic-counseling.com`, **Treat as an alias** ticked → **Next step**. For a Workspace alias it's added straight away; if Gmail asks for verification, use the code it emails to contact@ (which arrives in the same inbox).

If you skip this step, the forms still arrive, sent from evan@ instead.

## 3. Create the script

1. Signed in as **evan@mythic-counseling.com**, go to [script.google.com](https://script.google.com) → **New project**.
2. Click **Untitled project** at the top and name it `Book Now form`.
3. Delete everything in the editor, then paste the whole of [`docs/booking-form-email.gs`](booking-form-email.gs) from this repository (on GitHub: open the file → **Copy raw file**). The two addresses at the top (`TO` and `FROM`) are where forms go and who they're from; change them here if those ever change.
4. **Save** (💾).
5. In the function menu next to **▶ Run**, choose **sendTest** → **Run**. Google asks for permission: **Review permissions** → choose evan@ → **Allow**. The script asks to send email as you; that's what it's for. (If Google warns that the app isn't verified, it's because you wrote it: **Advanced → Go to Book Now form**.)
6. A test email titled **Interest form: Test Form** should arrive in the inbox within a minute, from contact@.

## 4. Publish it and connect the site

1. In the script editor: **Deploy → New deployment** → ⚙ next to "Select type" → **Web app**.
2. **Execute as:** *Me (evan@mythic-counseling.com)*. **Who has access:** *Anyone*. (This lets website visitors send the form without a Google account. They can only send a form; they can't see anything.)
3. **Deploy** → copy the **Web app URL**. It looks like `https://script.google.com/macros/s/AKfycb…/exec`.
4. **Pages CMS** → **Settings** → **Book Now form → Email-sending web app URL** → paste → **Save**. (By hand: `book_endpoint:` under `forms:` in `content/_data/settings.yml`.)

If *Anyone* isn't offered in step 2, the Workspace admin settings don't allow sharing outside mythic-counseling.com. In the Admin console: **Apps → Google Workspace → Drive and Docs → Sharing settings → Sharing options** → turn **Sharing outside of** *(your organization)* on, and tick the option that lets users publish files on the web or make them public. Save, wait a few minutes, then try again. (This only allows sharing; nothing is shared until someone chooses to.)

**Changing the script later:** paste the new code → **Save** → **Deploy → Manage deployments** → ✏️ → **Version: New version** → **Deploy**. The URL stays the same, so the site needs no change. (**New deployment** would create a new URL.)

## 5. Test

From a phone or a private browser window, after the site has published (about two minutes):

1. Open the Book Now page and send a test with only a phone number, then one with both a phone number and an email address (the "How would you prefer I contact you?" question should appear).
2. Each time, the form should clear and show the thank-you message, and an email should arrive within a minute. **Reply** in Gmail should go to the visitor's email address.
3. If the thank-you shows but nothing arrives: open the script → **Executions** (left sidebar) to see any error, and check that the URL in Settings ends in `/exec`.

## 6. Opt-ins: newsletter and text messages

Each email says whether the visitor ticked **Newsletter and email updates** or **Marketing text messages**. Nothing is added anywhere automatically:

- **Newsletter:** add their email address to your newsletter service ([guide 4](4-newsletter.md)), tagged as coming from the website form.
- **Text messages:** marketing texts need the person's written consent, which the checkbox and its wording provide (U.S. TCPA rules). Keep the email as your record of it, send texts only through a service that handles STOP replies, and stop as soon as someone asks. Appointment scheduling isn't marketing, so replying to schedule is fine either way.

The checkbox wording is in Pages CMS → **Page copy → Book Now page and form**.

## 7. Group and IPS interest forms

The **Group Counseling Interest Form** and **IPS Core Training Interest Form** buttons on those service pages open Google Forms in a new tab. If either was made on a personal Gmail account, make a copy on the Workspace account (⋮ → **Make a copy**), turn on **Responses → ⋮ → Get email notifications for new responses**, and paste its link in Pages CMS → **Services** → that service → *Interest form link*.

## 8. Retire Acuity

The site no longer links to Acuity.

1. In Acuity, **stop new bookings** (block off all future availability, or turn off the scheduling page), but keep the account while existing appointments are still ahead.
2. Export upcoming appointments (**Reports → Import/Export**) and add them to Google Calendar.
3. When the last Acuity appointment has passed, download what you need to keep for your records, then cancel the subscription.

**Scheduling tip:** a Google Calendar **appointment schedule** (Calendar → **Create → Appointment schedule**) gives you a private booking link you can send in your 48-hour reply, so the person picks a time that's free on your calendar.
