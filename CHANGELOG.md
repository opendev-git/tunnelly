# Changelog

## 1.1.0

- Restore the popup.html layout and remove the IP lookup and greeting.
- Add optional site-opened tab/window closing and cross-host top-level redirect blocking.
- Hide the settings panel's scrollbar while preserving scrolling.

## 1.0.9

- Restore the popup.html layout while retaining the user-triggered IP and country lookup.
- Keep the greeting synced to the lookup country and the active power button free of glow.

## 1.0.8

- Add a user-triggered IP and country lookup that syncs the greeting to the returned country.
- Request ipwho.is host access and IP/location data consent only when the user starts a lookup; do not save lookup results.

## 1.0.7

- Add the supplied greeting table and show a greeting based on Firefox's locale, without making a network request.
- Adopt the supplied popup layout while keeping the exit IP check as a user-opened external link.

## 1.0.6

- Use the replacement circular power button design from the updated popup file.
- Keep the active button free of glow and retain only implemented settings controls.

## 1.0.5

- Remove the power button's active glow.
- Constrain popup content to its width to prevent horizontal scrolling.

## 1.0.4

- Use the compact popup design from the supplied `popup.html`, wired to the existing proxy controls.
- Keep exit-IP checking as a user-opened external link; the extension does not fetch IP or location data.

## 1.0.3

- Remove the extension's exit-IP request and related permissions.
- Replace the in-extension check with an optional link that opens ipify in Firefox.

## 1.0.2

- Refresh the popup layout with clearer connection and exit-IP sections.
- Improve labels, focus visibility, and small-screen spacing.

## 1.0.1

- Replace the colliding placeholder Gecko add-on ID with a unique stable UUID for AMO submission.
- Restore proxy and WebRTC settings only while Tunnelly still controls the values it applied.
- Make exit-IP checks explicit and request the ipify site and data permissions only when the user asks.
- Add a SOCKS5 transport encryption warning and an extension page content security policy.

## 1.0.0

- Initial Firefox build with SOCKS5 presets and custom host/port support.
- Restores the prior Firefox proxy and WebRTC settings when disconnected.
- Provides an optional exit-IP lookup through the configured proxy.
