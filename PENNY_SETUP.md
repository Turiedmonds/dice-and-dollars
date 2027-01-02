# Penny AI: v0.66.73
The default release makes zero Gemini requests. Existing games and saved rooms use their unchanged protocol and rules. You can pause and resume an unfinished game; no need to finish it before updating. All players should reload the updated app.

## Account setup (project owner)
1. Open https://console.firebase.google.com/project/dice-and-dollars/usage. Confirm the project and review the Spark downgrade warning; if it mentions a service or data loss you depend on, stop. Confirm Spark to prevent pay-as-you-go Gemini charges. Firestore's daily limits can interrupt play if exceeded; retain checkpoints and see FIREBASE_COST_PLAN.md.
2. Confirm Gemini Developer API is enabled in Firebase AI Logic. Do not select the billing-required Agent Platform.
3. Use https://console.cloud.google.com/security/recaptcha?project=dice-and-dollars and create a score-based website key with display name Penny, domains dice-and-dollars.web.app and dice-and-dollars.firebaseapp.com (no https:// or path). Do not use checkbox challenges or disable domain verification. If Google requests billing or a paid upgrade, stop.
4. In https://console.firebase.google.com/project/dice-and-dollars/appcheck/apps, register the existing Dice and Dollars web app using Fraud Defense/reCAPTCHA Enterprise and that public site key. Leave Firestore's existing enforcement untouched; AI Logic already requires App Check. Do not copy any API secret.
5. Review https://ai.google.dev/gemini-api/terms. The Gemini Developer API is intended for professional/business development and apps not directed toward or likely to be accessed by under-18s. Use the optional integration only for an eligible adult developer test. Ordinary recreational play is not established as eligible. Free-tier prompts/results may be used or reviewed by Google; never send real personal data. Local Penny works for everyone without AI.

## Deploy the test build from the Windows project folder
Only after the owner confirms the applicable terms, Spark and App Check:

```powershell
git pull --ff-only origin main
$env:DD_PENNY_SPARK_CONFIRMED = "yes"
$env:DD_PENNY_DEVELOPER_TEST_CONFIRMED = "yes"
$env:DD_PENNY_SITE_KEY = "PASTE_PUBLIC_SITE_KEY_HERE"
firebase deploy --only hosting
```

The hosting predeploy script generates a public configuration; it does not store the key in Git. Do not use a developer API key. If you skip the three environment variables, the deployment defaults to existing local Penny. Remove these variables and deploy again to switch back:

```powershell
Remove-Item Env:DD_PENNY_SPARK_CONFIRMED,Env:DD_PENNY_DEVELOPER_TEST_CONFIRMED,Env:DD_PENNY_SITE_KEY -ErrorAction SilentlyContinue
firebase deploy --only hosting
```

## Verify
Reload https://dice-and-dollars.web.app, start a short local test or resume a saved game, open Penny, tap AI off, read and accept the data notice. Ask “Should I get a second job?” and “How much would that add to my next payday?” The AI answer is marked as AI guidance; if unavailable, Penny states the reason and says if the allowance was counted. Retry manually or choose local advice without using an AI request. Check the Firebase AI Logic request count and provider status. Test iPad/iPhone and laptop, host off/rules-only, game resumed, and an auction. No AI calls should occur for gameplay alone, while rules-only/off, within an auction, or to prefill an automatic modal. The previous deployed release was tested in an isolated browser game and failed before generation; this release requires a new live verification after hosting deployment.

The default is 50 requests per browser per UTC day. Tap the AI status in Penny’s header to select 20, 50 or 100, view remaining requests, or turn AI off. All players in the same browser share the allowance. Changing the setting does not clear requests already used. Only requests dispatched to the model count locally (including provider errors or timeouts); setup failures and cancellations before dispatch do not count. Quick follow-ups wait for the five-second spacing limit instead of returning scripted guidance; the quota resets at midnight UTC (1 pm NZ daylight time / noon NZ standard time). These browser-local limits and 5-second spacing are convenience controls, not a project-wide money cap or a guaranteed Google quota. Google can stop requests sooner. App Check protects requests; Spark enforces its service quotas. Stay on Spark while using the free configuration; a later Blaze upgrade can incur Gemini charges. Disable cloud AI before switching plans. If quota is reached, local guidance stays available.

## Conversation test
Open a property or pending purchase and tap its Penny button. Ask “Is this worth buying?” followed by “What if I financed it instead?” or choose a share quantity and ask “How much cash would I have left?” Compare the figures against the game quotes. Use keyboard dictation if enabled on your device. Penny includes recent consented conversation, including local advice, in subsequent AI requests. Earlier pre-consent messages, failed-response notices, auction messages and history cleared on opt-out are excluded. Penny receives recognised decision context when you send a question, not screen images or background microphone audio. The current model and free-tier limits are unchanged; longer conversations may exhaust provider quota earlier.


## If secure access still fails
Penny checks the normal App Check session token before loading AI Logic and does not debit the allowance for failures before generation. It shows a safe diagnostic stage, SDK code and HTTP status when Google supplies them. No raw tokens, questions, API responses or user/game information are included in the diagnostic. Do not remove App Check, disable domain verification, upgrade billing, clear site data or repeatedly retry a throttled request.

- Security / appCheck/recaptcha-error: check that the score-based website key is registered for this existing web app and the current hostname; check blocked reCAPTCHA resources or browser content blockers.
- Security / appCheck/fetch-status-error (401 or 403): check the matching public site key in Firebase App Check and Fraud Defense, the allowed hostnames, the Firebase App Check API and the Firebase client key's restrictions. Keep API restrictions and enforcement in place; only correct the confirmed mismatch. A 403 is not proof of billing failure.
- Security / appCheck/throttled or appCheck/initial-throttle: wait for Google’s retry window; do not reset client state to evade throttling.
- Generation / ai/... (401 or 403): valid session-token preflight succeeded, but Google rejected the AI call. Check AI Logic permissions, the Gemini Developer API provider and current free-tier model access.
- 429: check the relevant security or Gemini quota; wait or use local Penny.
- If the message does not identify a reason, open F12 → Network in a separate browser test session and look for exchangeRecaptchaEnterpriseToken or the AI Logic generateContent request. Copy only the response error message and status, never the URL with key, headers or token body. No need to delete or modify any saved games.

Official references: https://firebase.google.com/docs/app-check/web/recaptcha-enterprise-provider and https://firebase.google.com/docs/projects/api-keys.

### 2 January 2027 live diagnostic (v0.66.71)

Confirmed on the deployed `dice-and-dollars.web.app` site in an isolated local test: Penny reports `security · appCheck/recaptcha-error` and retains all 50 requests. No Gemini generation is dispatched. Google’s Enterprise loader, its gstatic client script and the Enterprise anchor iframe are present in the document. The deployed public site key visually matches the owner’s screenshot; the screenshot is not a machine-readable verification of every character or of the Firebase registration. The screenshot shows a Website/Score key, the production hostname, and domain verification enabled. The SDK version (13.5.0), Enterprise provider and named Firebase app are unchanged from v0.66.65, which previously returned AI guidance. Repository Hosting headers and HTML do not set a CSP blocking these scripts.

Firebase SDK source for [13.5.0 reCAPTCHA](https://github.com/firebase/firebase-js-sdk/blob/firebase%4013.5.0/packages/app-check/src/recaptcha.ts) and [providers](https://github.com/firebase/firebase-js-sdk/blob/firebase%4013.5.0/packages/app-check/src/providers.ts) shows that this error can occur while rendering or executing the verification widget, before exchanging its attestation with Firebase. The SDK can hide the original error. A similar [upstream report](https://github.com/firebase/firebase-js-sdk/issues/10385) was resolved after multiple configuration changes, but does not establish the cause here. Do not revert the SDK's attestation validation, modify game data, or change Spark based on this error alone.

**Next decisive check (Windows Chrome or Edge):**
1. Open the live website in a separate InPrivate/Incognito window (do not delete existing site data). Press F12, select Network, enable Preserve log if available, and type `recaptcha` in the filter. Reload the page.
2. Start a short local developer test, enable Penny AI, and send one fictional game question. Stop after it reports the error. No AI request is spent if security fails before dispatch.
3. Record only request names and HTTP status values (or blocked/error labels) for Enterprise `anchor`, `reload`, `clr` and `exchangeRecaptchaEnterpriseToken` if present. Also check the Console for an explicit invalid-key, domain, or script-policy message. Do not share request URLs, headers, cookies, response tokens or secret keys.
4. If the Enterprise request fails and there is no exchange request, investigate the reCAPTCHA key/service or blocked resource first; a failed telemetry request alone is not proof. If an exchange request fails, investigate App Check registration/API restrictions based on the actual status and safe error message. If the exchange is 200, investigate AI Logic separately.
5. If a key mismatch is confirmed, copy the public site key using the Google Cloud key ID copy control (do not transcribe it from screenshots), verify the same key in the existing Firebase web-app registration, keep domain verification and App Check enforced, and redeploy Hosting only. If the key is correct and Google reports an invalid key/service configuration, investigate the explicit provider error before considering a replacement score-based key. Do not request a paid plan or weaken security.

For a corrected public key, run in the Windows project folder, after confirming the project still uses Spark and the developer test is eligible:

```powershell
git pull --ff-only origin main
$env:DD_PENNY_SITE_KEY = (Read-Host "Paste the copied public reCAPTCHA site key").Trim()
$env:DD_PENNY_SPARK_CONFIRMED = "yes"
$env:DD_PENNY_DEVELOPER_TEST_CONFIRMED = "yes"
firebase deploy --only hosting
```

A documentation-only update needs no deployment. The underlying Google failure remains unverified without the failing request details. No runtime change, billing change, security change or saved-game migration was made in this diagnostic.

**Owner network evidence (2 January 2027):** Enterprise loader, client script, anchor and stylesheet returned HTTP 200; Enterprise `clr` returned HTTP 400, and neither `reload` nor `exchangeRecaptchaEnterpriseToken` appeared in the captured requests. Penny reported `appCheck/recaptcha-error` and 50 remaining. This locates the failure before the Firebase token exchange, not in Gemini. The specific reason for the Enterprise rejection is still unknown. The next controlled configuration test is to create a fresh Website/Score key in the same Spark project with domain verification enabled, update only the existing web app's Enterprise App Check registration, copy its public key directly into the Hosting deployment variables, and test one question. Keep the old key until successful verification; do not change enforcement, billing, risk settings or saved games. If the new key fails identically, stop and check the project's reCAPTCHA API status and free assessment quota rather than cycling keys or changing billing. See https://github.com/firebase/firebase-js-sdk/issues/10385 (similar failure; key rotation and billing-account remediation were concurrent, so the individual cause was not established) and https://docs.cloud.google.com/recaptcha/docs/billing-information (no billing required within Essentials quota).

## 0.66.72 — Penny game-backed strategy calculations
- Penny now calculates supported multi-Payday scenarios on a cloned game position before requesting Gemini. The calculation uses the actual Payday service, promotion, salary, investment costs, income tax, training, purchase, loan servicing and net worth functions. No game action, random draw, Firebase read/write or AI request is used.
- Career training is paid when it begins, after the required service years. The promotion applies BEFORE the salary calculation on the completion Payday. Net recurring cash already excludes tax and living/work costs.
- Compare career progression without a purchase against the same career with one named whole property (cash) or business share purchase (cash or financed). Between 1 and 40 Paydays; models the next promotion, not an automatic chain of promotions. Current market and council values are frozen; no random setbacks, repairs, bonuses, board charges or other player actions. Ineligible purchases are refused; future eligible landings are conditional, not available now. Complex private finance, court, ventures, projects and special future payments are not projected. The calculator validates cash and net worth identities before displaying figures.
- Conversation and consent, App Check, model, Spark, browser quota, save key, multiplayer protocol and Firestore rules remain unchanged. Questions outside the supported calculator continue through existing Penny chat; Gemini is instructed not to make up future totals. Cloud prose with an explicit dollar amount missing from the current structured game facts is withheld (the sent request still counts); this is a conservative amount check, not a proof of semantic correctness.
- Test: Police Officer starting with $100,000, one $40,000 Harbour House share bundle hypothetically purchased before Payday 1, fixed prices, no random events, no debt, standard living. Training starts only after 3 completed service years, costs $4,000, completes before Payday 4 salary. After 5 Paydays: career only $252,470 cash/net worth; career plus share $221,850 cash, $40,000 holding, $261,850 net worth. Difference $9,380 net worth and $30,620 less cash. The regression compares each projected cash balance and tax with the real Payday engine and freezes market/council values for valuation comparisons.

### Deploy 0.66.72
Keep the existing registered Penny V2 public site key and domain verification, Spark and App Check enforcement. No new key is required. On Windows, in the Dice and Dollars project folder:

```powershell
git pull --ff-only origin main
$env:DD_PENNY_SITE_KEY = (Read-Host "Paste your existing Penny V2 public site key").Trim()
$env:DD_PENNY_SPARK_CONFIRMED = "yes"
$env:DD_PENNY_DEVELOPER_TEST_CONFIRMED = "yes"
firebase deploy --only hosting
```

Reload the app without clearing site data. In a new local Police Officer game, ask: "Compare career alone versus career and buying one Harbour House share bundle over five Paydays." The response source should say Game calculation · no AI request and the allowance should remain unchanged. Ask "Why is the investment outcome better?" and then "What if I bought two shares instead?" Check the same calculation and conditional eligibility. Ask a general game strategy question to test Gemini separately. Do not delete multiplayer saves or change billing/security.

## First-purchase questions (0.66.73)
Ask “What should I look to buy first?” Penny keeps useful AI advice even if it omits an unsupported explicit dollar amount, and appends independently calculated cash-purchase options. These show the exact upfront quote, remaining cash and estimated net recurring income, and distinguish immediate eligibility from hypothetical future purchases. No automatic retry or extra request is made. Matching an AI amount to game facts is not semantic verification; use the labelled game quotes for exact figures. Reuse the existing registered public site key to deploy this update.
