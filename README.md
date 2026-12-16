# tunnelly
Open source Tunnelly extension for Firefox (soon to be https://addons.mozilla.org/en-US/firefox/addon/tunnelly/)

# Note for Windows Users Downloading Source .zip

# Tunnelly - Onion Proxy

A lightweight Firefox and Mullvad Browser extension for routing traffic through a local Tor SOCKS5 proxy—complete with WebRTC leak protection, clean settings restoration, and an optional exit-IP check.

> [!NOTE]
> Tunnelly is a proxy controller and **does not bundle or operate a Tor client or proxy server**. You must have Tor (such as Tor Browser or the standalone Tor daemon) running locally before connecting.

---

## Features

- **One-Click SOCKS5 Presets:** Quickly connect using standard local Tor presets (`127.0.0.1:9050` for the Tor daemon or `127.0.0.1:9150` for Tor Browser) or configure a custom SOCKS5 host and port.
- **Remote DNS Resolution:** Routes DNS queries through the SOCKS5 proxy so `.onion` addresses resolve cleanly without local DNS leaks.
- **WebRTC Leak Protection:** Automatically updates `network.webRTCIPHandlingPolicy` while connected to help prevent real IP leaks, and restores your previous policy on disconnect.
- **Safe Disconnect Restoration:** Restores your prior Firefox proxy and WebRTC settings when disconnecting—while leaving newer settings untouched if another extension or manual change took control.
- **Optional Exit-IP Check:** Verify your proxy exit IP on demand via `api.ipify.org` using an optional runtime permission (zero background or automatic lookups).

---

## Prerequisites

Before clicking **Connect** in Tunnelly, start a local SOCKS5 proxy on your machine:

1. **Tor Browser:** Open Tor Browser and click **Connect** (listens on `127.0.0.1:9150`), **or**
2. **Standalone Tor Service:** Run the `tor` daemon / Tor Expert Bundle (listens on `127.0.0.1:9050`).

---

## Installation

### Recommended: Firefox Add-ons (AMO)
Install the signed extension directly from the **Firefox Add-ons (AMO)** store *(link coming once review completes)*.

### Manual / Developer Testing
1. Clone this repository or download the source files.
2. Open **Firefox** or **Mullvad Browser** and go to `about:debugging#/runtime/this-firefox`.
3. Click **Load Temporary Add-on...** and select `manifest.json`.

> [!WARNING]
> **Note for Windows Users Downloading Source `.zip`:**  
> If you download this repository as an unsigned `.zip` archive on Windows, **Microsoft Defender** may occasionally flag the archive or HTML/JS files with a generic machine-learning heuristic (such as `Trojan:Script/Wacatac` or `!ml`). This is a false positive common to unsigned browser extension archives that configure `SOCKS5` proxies, `WebRTC` policies, and `.onion` routing.  
>
> All code in this repository is plain, unminified HTML, CSS, JSON, and JavaScript that you can inspect directly on GitHub before downloading. Installing the signed release from **Firefox Add-ons (AMO)** avoids archive download warnings.

---

## Privacy

- **No tracking or telemetry:** Tunnelly does not collect analytics, usage data, or browsing history.
- **Local storage only:** Proxy presets, connection state, and temporary pre-connection browser settings stay strictly in local browser extension storage.
- **On-demand IP check only:** `api.ipify.org` is only contacted when you explicitly click **Check exit IP** and grant the optional runtime permission.

---

## Disclaimer

Tunnelly - Onion Proxy is an independent project and is not affiliated with or endorsed by The Tor Project.
