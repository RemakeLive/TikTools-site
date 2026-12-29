---
title: "Sign in to your Cloud account"
docId: "user.cloud.account"
translationKey: "user.cloud.account"
locale: "en"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "e97b820c2f9663208e290432524ef8b4d634e55b65cdc1f83345875e4a0908af"
translationRevision: "e97b820c2f9663208e290432524ef8b4d634e55b65cdc1f83345875e4a0908af"
order: 10
---

# Sign in to your Cloud account {#sign-in-to-your-cloud-account}

## Before you start {#goal-and-prerequisites}

| To try | Open |
| --- | --- |
| Browser | [Download or import web documents](../web-app.md#documents) |
| Desktop | **Settings** → **Account & Cloud** |
| TikTok LIVE | [Manage LIVE connections](../live/connections.md) |

## Sign in and verify identity {#sign-in-and-verify-identity}

Use the same account here and on the web. You can also use the desktop app without signing in.

Email → Password → **Sign in** / **Create account**

Preferences, rules and overlays saved on the web appear here. Desktop settings stay on this device.

<details>
<summary>Change or reset your Studio password</summary>

These options are for accounts with a Studio password. On desktop, use a version newer than **4.8.0-rc.2**. If you only sign in with Google, recover access through Google.

- **Know your password?** Open **Settings** → **Account & Cloud** → **Change password**. Enter your current password and choose a new one.
- **Forgot your password?** If email delivery is enabled, select **Forgot password?** on the sign-in screen. Enter your verified Studio email address. Use the one-time code from your email within **10 minutes** and choose a new password. Never share this code.

Choose a different password with **8 to 128 characters**. After changing or resetting it, sign back in on the web and on each desktop.

</details>

<details>
<summary>Sign in with Google on desktop</summary>

You need a desktop version newer than **4.8.0-rc.2**. The desktop session is independent of your Studio web session.

<DocSteps>

1. In **Settings** → **Account & Cloud**, select **Continue with Google**. Choose your Google account in the system browser.
2. If you already registered that email with a password, enter your **Studio password** when prompted to link Google to the existing account.
3. Check the email address and select **Copy code**. Paste the one-time code only into the Studio window where you started sign-in. Never share it.

</DocSteps>

Finish within **5 minutes** of starting. If time runs out, start again from the desktop app.

</details>

<details>
<summary>Manage the separate backup and sync account</summary>

Only if this option appears, open it and use the credentials for that service.

<DocSteps>

1. **Sign in**
2. Complete the service's login flow and return to RemakeLive Studio. If the browser did not open, use the login URL shown by the app for this attempt. Treat that URL as private and do not post it publicly.
3. Wait for the account state to become signed in. Confirm the displayed name or email before opening a private catalog or team.
4. When finished on a shared computer, select **Sign out** and verify the account state changed.

</DocSteps>

</details>

## Back up to your account {#back-up-to-your-account}

<GuideWalkthrough ids="backup backupRestore" />

**Settings** → **Account & Cloud** → Manage the separate backup and sync account → **Backup and restore**

| To try | Open |
| --- | --- |
| **In the cloud** | `Studio-1` → **Save to the cloud** |
| **On this PC** | **Export file** |
| Restore | **Restore backup** |

A backup never contains secrets, cookies or the local live-feed history. It is not a replacement for the closed-app copy described in [Back up and restore local work](../preferences/backups.md).

<details>
<summary>Contents and limits</summary>

To keep a copy on this PC, open **On this PC** and select **Export file**, which downloads your current cloud data as a `.json` file. **Choose file…** loads such a file, shows what it contains and lets you either **Save to my account** under a name or restore it directly.

Check the **Plan and storage** meters (Workspace, Assets, Overlays and Backups). Each one compares an item count and the space used with your plan's limits. When the backup count reaches its limit, saving is disabled until you delete one.

</details>

## Check the result {#expected-result-and-status}

Each saved backup can be downloaded, restored or deleted. **Restore backup** first shows how many records, documents and files it will import, and nothing changes until you confirm with **Restore now**. Deleting asks for confirmation and cannot be undone.

## If it fails {#recovery}

**Cancel** → **Sign in** → **Diagnostics**

Check secure storage and connectivity. Keep credentials and login links private.

[Changes](changes.md) · [collaboration](collaboration.md)

## Details and limits {#operational-details}

<details>
<summary>How it works</summary>

The native host handles the session token. It stores credentials through the operating system credential store and keeps only nonsecret status in the frontend. There is no plaintext-file fallback when secure storage is unavailable. A copied data folder is not a portable signed-in session.

Sign-out deletes local credentials and clears the local account context before attempting server revocation on a best-effort basis. A signed-out UI confirms local removal, not successful remote token revocation during network failure. Use service-side session administration if your service provides it. Export relevant Diagnostics before signing out or changing a known account; that UI history is cleared. TikTok cookies and remote-host sessions are separate identities.

</details>

## Command line operations {#command-line-operations}

<details>
<summary>Show commands and options</summary>

[full command reference](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-cloud.en.md-->

</details>
