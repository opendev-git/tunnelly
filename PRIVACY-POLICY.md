# Tunnelly - Onion Proxy Privacy Policy

**Last updated: December 16, 2026**

Tunnelly - Onion Proxy lets you point Firefox at a SOCKS5 proxy that you configure. It does not operate or provide the proxy server.

## Information handled by the extension

- **Settings:** The proxy host, port, selected preset, connection state, and the Firefox proxy and WebRTC settings that were active before connecting are stored in Firefox local extension storage so the add-on can apply and restore settings. They are not sent to the extension author.
- **Optional popup blocking:** If enabled, Firefox provides new-tab/window navigation events so the extension can close pages opened by websites. The extension does not save or send those events.
- **Optional redirect blocking:** If enabled, the extension checks top-level HTTP redirect response headers and cancels redirects to a different hostname. This requires optional access to all sites. URLs and headers are processed locally and are not saved or sent elsewhere.
- **Proxy traffic:** While connected, Firefox routes browser traffic through the SOCKS5 server you selected. That server and its operator may process connection metadata and destinations as part of handling your traffic. Their collection and retention practices are controlled by them, not by this extension.

The extension author does not operate an analytics or account service and does not receive proxy settings, navigation events, URLs, or response headers.

## Retention and controls

Proxy settings, blocker choices, and the saved Firefox proxy and WebRTC settings remain in Firefox local extension storage. Disconnecting restores the saved browser settings when Tunnelly still controls the values it applied; if control changed, it leaves the newer settings untouched. The popup and redirect blocker permissions are optional and requested only when you enable those features. You can turn the features off in the popup or revoke their permissions in Firefox Add-ons settings.

## Contact

For privacy questions, contact the add-on publisher through the support email shown on the Tunnelly AMO listing.

## Policy updates

If the extension's data handling changes, this policy and the AMO listing should be updated before distributing that version.
