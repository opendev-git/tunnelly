Tunnelly - Onion Proxy for Firefox
==================================

Firefox build of Tunnelly - Onion Proxy. The main file is manifest.json.

Install for local use
---------------------
1. Start and configure your local SOCKS5 proxy.
2. In Firefox, open about:debugging#/runtime/this-firefox.
3. Choose “Load Temporary Add-on…” and select this folder's manifest.json.
4. In Add-ons Manager, allow the add-on to run in Private Windows. Firefox
   requires this permission because proxy settings apply to private and regular
   windows. Then open the toolbar popup and connect.

Presets
-------
- Tor Daemon: 127.0.0.1:9050
- Tor Browser: 127.0.0.1:9150
- SSH / Shadowsocks: 127.0.0.1:1080
- I2P: 127.0.0.1:4447
- Custom: enter a host and port

The preset uses SOCKS5 with remote DNS. SOCKS5 itself does not encrypt the
connection to the proxy. Use a proxy you trust; HTTPS sites still use TLS.
Disconnect restores the saved Firefox proxy configuration only if Tunnelly
still controls the same proxy it set. If another setting or extension has taken
control, Tunnelly leaves that newer configuration untouched.

Privacy behavior
----------------
- While connected, Firefox uses the disable_non_proxied_udp WebRTC policy.
  This limits WebRTC from using network interfaces outside the configured
  proxy. Calls, games, and other real-time features may stop working or slow
  down.
- Disconnect restores the WebRTC policy that was active before connecting if
  Tunnelly still controls the policy it set. Otherwise, the current policy is
  left untouched.
- Optional popup blocking closes tabs or windows opened by websites. It may
  also close intentional new-tab links.
- Optional redirect blocking cancels top-level HTTP redirects to a different
  hostname and may interrupt sign-in or outbound links. When enabled, URLs and
  response headers are checked locally and are not saved or transmitted.
- Firefox asks for the required optional permissions only when you enable a
  blocker. Redirect blocking requires access to requests on all sites.

Bridges and pluggable transports
--------------------------------
The extension only points your browser at the local SOCKS5 listener. Configure
unlisted bridge lines and pluggable transports in the Tor client itself before
connecting. Tor's little-t guide explains the Tor Expert Bundle torrc setup for
obfs4, Snowflake, and WebTunnel:
https://support.torproject.org/little-t-tor/circumvention/using-bridges/

This is a browser proxy switch, not Tor Browser, and does not guarantee
anonymity.
