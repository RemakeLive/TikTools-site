---
title: "Set up sounds and speech"
docId: "user.plugins.audio"
translationKey: "user.plugins.audio"
locale: "en"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "3c5d90feef0e789743684eb0541cfc22b343eb138cd247dfe1b74fcb8b286e9e"
translationRevision: "3c5d90feef0e789743684eb0541cfc22b343eb138cd247dfe1b74fcb8b286e9e"
order: 20
---

# Set up sounds and speech {#set-up-sounds-and-speech}

## Try it here {#goal-and-prerequisites}

| To try | Open |
| --- | --- |
| Browser · TTS | [RemakeLive Studio in the browser](../web-app.md#actions) |
| Desktop | **Automations** → **Actions** → **New action…** |

<TourFrame id="automationActionMedia" locale="en" title="Guided tour: Overlay and sound actions" />

## Test a local sound {#test-a-local-sound}

| Setting | Example |
| --- | --- |
| **Action** | Play a sound · `audio.play` |
| Volume | `0.2` (0–1) |
| Overlap | `drop` |

<DocSteps>

1. Pick a local audio file. Start at low volume.
2. Save the action and read the configuration before selecting **Test**. This test can play audible sound.
3. Listen through the intended device. After successful local playback, link the action to an event with a conservative [filter and cooldown](../automations/recipes.md).

</DocSteps>

<details>
<summary>More options</summary>

Choose the overlap policy: `allow` permits concurrent playback, `restart` restarts the sound, and `drop` ignores a new instance while it is already playing.

The action retains a path-backed media reference. RemakeLive Studio does not copy the audio file into its database. Keep the file at that path, and include it separately when moving or backing up your setup.

</details>

## Configure optional speech {#configure-optional-speech}

<TourFrame id="automationActionTts" locale="en" title="Guided tour: Voice actions (TTS)" />

<DocSteps>

1. [Plugins](index.md) → TTS
2. Check the service address and sign in if required. Choose a provider, language and voice from its catalog.
3. `Hello, Luna` → **Test**

</DocSteps>

<details>
<summary>SonicBoom</summary>

For SonicBoom, synthesis, playback admission and audible completion are different outcomes. A queued or started response does not prove a person heard the sentence. Cloned speech can be slower than chat arrival, so inspect queue/saturation diagnostics and keep event admission bounded.

</details>

## If it fails {#expected-result-status-and-recovery}

- Silence · verify file path, volume and output device.
- TTS · check the service and voice catalog. Keep private text and tokens out of reports.
- **Recent runs** → [diagnostics](../preferences/troubleshooting.md)

## Command line operations {#command-line-operations}

<details>
<summary>Show commands and options</summary>

[full command reference](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-media.en.md-->

</details>
