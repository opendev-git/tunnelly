# AMO listing draft

## Version notes for 1.1.0

Restored the popup.html layout and removed the IP lookup and greeting. Added optional controls to close site-opened tabs/windows and block cross-host top-level redirects. Their permissions are requested only when each control is enabled.

## Name

Tunnelly - Onion Proxy

## Summary

Control Firefox's SOCKS5 proxy with presets for Tor, Shadowsocks, I2P, and custom local proxies.

## Description

Tunnelly lets you connect Firefox to a SOCKS5 proxy running on your device or another host. Choose a preset for common local listeners or enter a custom host and port. DNS requests are sent through the SOCKS5 proxy. When connected, the add-on applies Firefox's `disable_non_proxied_udp` WebRTC policy and restores the prior proxy and WebRTC settings when disconnected.

Optional blockers are available in settings. Popup blocking closes tabs or windows opened by websites and may also close intentional new-tab links. Cross-host redirect blocking cancels top-level HTTP redirects to different hostnames, which may interrupt sign-in flows or outbound links. These features are off by default and request permissions only when enabled. Redirect blocking asks for access to requests on all sites; URLs and response headers are processed locally and are not saved or transmitted.

This add-on is a browser proxy switch. It is not Tor Browser and does not guarantee anonymity. Tor bridges and pluggable transports must be configured in a separate Tor client.

## Suggested categories

- Privacy & Security

## Reviewer notes

- Test with a local SOCKS5 listener, or use a reachable SOCKS5 endpoint supplied by the publisher.
- Connect and disconnect, then verify Firefox's original proxy settings and WebRTC policy are restored.
- Enable popup blocking and confirm that page-opened tabs/windows are closed; confirm that turning it off restores normal behavior.
- Enable redirect blocking and check that a top-level HTTP redirect to another hostname is canceled while same-host redirects continue.
- The extension requests `webNavigation` only when popup blocking is enabled.
- The extension requests `webRequest`, `webRequestBlocking`, and all-sites host access only when cross-host redirect blocking is enabled.
- The JavaScript included in the package is readable and is not minified, bundled, or generated. There is no separate build step or third-party library.

## Publisher must complete in AMO

- Choose a support email and (optionally) support website.
- Select the license that matches the publisher's intent and rights to distribute this code.
- Publish `PRIVACY-POLICY.md` at a stable public HTTPS URL and enter that URL in AMO. The policy currently points privacy questions to the support contact on the AMO listing.
- Confirm whether the add-on is experimental and whether it requires paid services or hardware.
- Confirm listing name, summary, description, category, platform compatibility, and reviewer instructions.
