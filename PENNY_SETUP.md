# Penny AI: v0.66.70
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
Reload https://dice-and-dollars.web.app, start a short local test or resume a saved game, open Penny, tap AI off, read and accept the data notice. Ask “Should I get a second job?” and “How much would that add to my next payday?” The AI answer is marked as AI guidance; if unavailable, Penny states the reason and says if the allowance was counted. Retry manually or choose local advice without using an AI request. Check the Firebase AI Logic request count and provider status. Test iPad/iPhone and laptop, host off/rules-only, game resumed, and an auction. No AI calls should occur for gameplay alone, while rules-only/off, within an auction, or to prefill an automatic modal. No live provider testing has been performed in the development environment.

The default is 50 requests per browser per UTC day. Tap the AI status in Penny’s header to select 20, 50 or 100, view remaining requests, or turn AI off. All players in the same browser share the allowance. Changing the setting does not clear requests already used. Only requests dispatched to the model count locally (including provider errors or timeouts); setup failures and cancellations before dispatch do not count. Quick follow-ups wait for the five-second spacing limit instead of returning scripted guidance; the quota resets at midnight UTC (1 pm NZ daylight time / noon NZ standard time). These browser-local limits and 5-second spacing are convenience controls, not a project-wide money cap or a guaranteed Google quota. Google can stop requests sooner. App Check protects requests; Spark enforces its service quotas. Stay on Spark while using the free configuration; a later Blaze upgrade can incur Gemini charges. Disable cloud AI before switching plans. If quota is reached, local guidance stays available.

## Conversation test
Open a property or pending purchase and tap its Penny button. Ask “Is this worth buying?” followed by “What if I financed it instead?” or choose a share quantity and ask “How much cash would I have left?” Compare the figures against the game quotes. Use keyboard dictation if enabled on your device. Penny includes recent consented conversation, including local advice, in subsequent AI requests. Earlier pre-consent messages, failed-response notices, auction messages and history cleared on opt-out are excluded. Penny receives recognised decision context when you send a question, not screen images or background microphone audio. The current model and free-tier limits are unchanged; longer conversations may exhaust provider quota earlier.
