const DEFAULTS = {
  enabled: false,
  host: "127.0.0.1",
  port: 9050,
  preset: "torDaemon",
  rtcProtected: false,
  blockPopups: false,
  blockRedirects: false,
  originalRtcPolicy: null,
  originalProxyConfig: null
};
const ICONS = { connected: "icons/shield-check.png", off: "icons/shield-off.png", error: "icons/shield-x.png" };
async function getSettings() {
  const saved = await browser.storage.local.get();
  const settings = { ...DEFAULTS, ...saved };
  if (!saved.preset) {
    settings.preset = ({ 9050: "torDaemon", 9150: "torBrowser", 1080: "shadowsocks", 4447: "i2p" })[settings.port] || "custom";
  }
  return settings;
}

async function store(values) {
  return browser.storage.local.set(values);
}

async function removeStored(keys) {
  return browser.storage.local.remove(keys);
}

function setIcon(state) {
  return browser.browserAction.setIcon({ path: ICONS[state] });
}

function getRtcPolicy() {
  const setting = browser.privacy?.network?.webRTCIPHandlingPolicy;
  if (!setting) return Promise.reject(new Error("This Firefox build does not expose the WebRTC IP setting."));
  return setting.get({}).then((details) => ({ setting, details }));
}

async function setRtcPolicy(setting, value) {
  const result = await setting.set({ value });
  if (result === false) throw new Error("Firefox could not change its WebRTC IP setting.");
}

async function protectWebRtc(enabled) {
  const saved = await browser.storage.local.get({ originalRtcPolicy: null });
  const { setting, details } = await getRtcPolicy();
  if (enabled) {
    if (saved.originalRtcPolicy === null) await store({ originalRtcPolicy: details.value });
    await setRtcPolicy(setting, "disable_non_proxied_udp");
    await store({ rtcProtected: true });
    return true;
  }
  if (saved.originalRtcPolicy !== null) {
    if (details.levelOfControl === "controlled_by_this_extension" && details.value === "disable_non_proxied_udp") {
      await setRtcPolicy(setting, saved.originalRtcPolicy);
      await removeStored(["originalRtcPolicy"]);
    } else {
      await removeStored(["originalRtcPolicy"]);
      await store({ rtcProtected: false });
      return "WebRTC settings changed or are controlled elsewhere; they were left untouched.";
    }
  }
  await store({ rtcProtected: false });
  return false;
}

async function setProxy(host, port) {
  if (!isValidProxyHost(host)) throw new Error("Enter a hostname or IP address without a scheme or path.");
  const allowed = await browser.extension.isAllowedIncognitoAccess();
  if (!allowed) {
    throw new Error("Allow this add-on to run in Private Windows in Firefox Add-ons settings before connecting.");
  }
  const saved = await browser.storage.local.get({ originalProxyConfig: null });
  if (saved.originalProxyConfig === null) {
    const current = await browser.proxy.settings.get({});
    await store({ originalProxyConfig: current.value });
  }
  const result = await browser.proxy.settings.set({
    value: {
      proxyType: "manual",
      socks: `${host}:${Number(port)}`,
      socksVersion: 5,
      proxyDNS: true
    }
  });
  if (result === false) throw new Error("Firefox did not allow the proxy setting to change.");
}

function isValidProxyHost(host) {
  if (typeof host !== "string" || host.length > 253 || host !== host.trim()) return false;
  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(host)) return host.split(".").every((part) => Number(part) <= 255);
  return /^(?=.{1,253}$)(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)(?:\.(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?))*\.?$/.test(host);
}

async function restoreProxy() {
  const saved = await browser.storage.local.get({ originalProxyConfig: null });
  if (saved.originalProxyConfig === null) return { restored: false, reason: "" };
  const settings = await getSettings();
  const current = await browser.proxy.settings.get({});
  const value = current.value || {};
  const stillTunnellyProxy = current.levelOfControl === "controlled_by_this_extension" &&
    value.proxyType === "manual" && value.socksVersion === 5 &&
    value.socks === `${settings.host}:${Number(settings.port)}` && value.proxyDNS === true;
  if (!stillTunnellyProxy) {
    await removeStored(["originalProxyConfig"]);
    return { restored: false, reason: "Firefox proxy settings changed or are controlled elsewhere; they were left untouched." };
  }
  const result = await browser.proxy.settings.set({ value: saved.originalProxyConfig });
  if (result === false) throw new Error("Firefox did not allow the previous proxy settings to be restored.");
  await removeStored(["originalProxyConfig"]);
  return { restored: true, reason: "" };
}

function closeSiteOpenedTarget(details) {
  if (!Number.isInteger(details.sourceTabId) || details.sourceTabId < 0 ||
      !Number.isInteger(details.tabId) || details.tabId < 0) return;
  browser.tabs.remove(details.tabId).catch(() => {});
}

function blockCrossHostRedirect(details) {
  if (details.type !== "main_frame" || details.statusCode < 300 || details.statusCode >= 400 || details.statusCode === 304) return {};
  const location = details.responseHeaders?.find((header) => header.name.toLowerCase() === "location")?.value;
  if (!location) return {};
  try {
    const source = new URL(details.url);
    const destination = new URL(location, details.url);
    if (!["http:", "https:"].includes(destination.protocol)) return {};
    if (source.hostname.toLowerCase() !== destination.hostname.toLowerCase()) return { cancel: true };
  } catch { /* Leave malformed or unsupported redirect targets to Firefox. */ }
  return {};
}

async function configureBlockers() {
  const settings = await getSettings();
  const popupPermission = await browser.permissions.contains({ permissions: ["webNavigation"] });
  const redirectPermission = await browser.permissions.contains({
    permissions: ["webRequest", "webRequestBlocking"],
    origins: ["<all_urls>"]
  });
  const blockPopups = settings.blockPopups && popupPermission;
  const blockRedirects = settings.blockRedirects && redirectPermission;

  if ((settings.blockPopups && !popupPermission) || (settings.blockRedirects && !redirectPermission)) {
    await store({ blockPopups, blockRedirects });
  }

  const popupEvent = browser.webNavigation?.onCreatedNavigationTarget;
  if (popupEvent) {
    try {
      if (blockPopups && !popupEvent.hasListener(closeSiteOpenedTarget)) {
        popupEvent.addListener(closeSiteOpenedTarget);
      } else if (!blockPopups && popupEvent.hasListener(closeSiteOpenedTarget)) {
        popupEvent.removeListener(closeSiteOpenedTarget);
      }
    } catch { /* Firefox may revoke the optional permission between checks. */ }
  }

  const redirectEvent = browser.webRequest?.onHeadersReceived;
  if (redirectEvent) {
    try {
      if (blockRedirects && !redirectEvent.hasListener(blockCrossHostRedirect)) {
        redirectEvent.addListener(blockCrossHostRedirect, {
          urls: ["http://*/*", "https://*/*"],
          types: ["main_frame"]
        }, ["blocking", "responseHeaders"]);
      } else if (!blockRedirects && redirectEvent.hasListener(blockCrossHostRedirect)) {
        redirectEvent.removeListener(blockCrossHostRedirect);
      }
    } catch { /* Firefox may revoke the optional permission between checks. */ }
  }
}

async function syncSavedSettings() {
  const settings = await getSettings();
  await removeStored(["exitIp", "exitIpCheckedAt"]);
  if (!settings.enabled) {
    try { await protectWebRtc(false); } catch { /* Retain Firefox's current policy if it cannot be restored. */ }
    try { await restoreProxy(); } catch { await setIcon("error"); return; }
    await setIcon("off");
    return;
  }
  try {
    await protectWebRtc(true);
    await setProxy(settings.host, settings.port);
    await setIcon("connected");
  } catch {
    try { await protectWebRtc(false); } catch { /* Keep the current policy if Firefox refuses restoration. */ }
    try { await restoreProxy(); } catch { /* Firefox may be locked by another setting. */ }
    await store({ enabled: false, rtcProtected: false });
    await setIcon("error");
  }
}

browser.runtime.onInstalled.addListener(async () => {
  await removeStored(["exitIp", "exitIpCheckedAt"]);
  try { await browser.permissions.remove({ origins: ["https://ipwho.is/*"] }); } catch { /* The previous optional lookup permission may already be absent. */ }
  await syncSavedSettings();
  await configureBlockers();
});
browser.runtime.onStartup.addListener(async () => {
  await syncSavedSettings();
  await configureBlockers();
});
browser.permissions.onAdded.addListener(configureBlockers);
browser.permissions.onRemoved.addListener(configureBlockers);

configureBlockers();

browser.runtime.onMessage.addListener(async (message, sender) => {
  if (sender.url !== browser.runtime.getURL("popup.html")) return { ok: false, error: "Request rejected." };
  if (message.type === "get") {
    const settings = await getSettings();
    return { ok: true, settings, rtcProtected: settings.rtcProtected };
  }

  if (message.type === "setBlockers") {
    const blockPopups = Boolean(message.blockPopups);
    const blockRedirects = Boolean(message.blockRedirects);
    const popupPermission = await browser.permissions.contains({ permissions: ["webNavigation"] });
    const redirectPermission = await browser.permissions.contains({
      permissions: ["webRequest", "webRequestBlocking"],
      origins: ["<all_urls>"]
    });
    if (blockPopups && !popupPermission) return { ok: false, error: "Popup blocking permission is not available." };
    if (blockRedirects && !redirectPermission) return { ok: false, error: "Redirect blocking site access is not available." };
    await store({ blockPopups, blockRedirects });
    await configureBlockers();
    return { ok: true, blockPopups, blockRedirects };
  }

  if (message.type === "save") {
    const enabled = Boolean(message.enabled);
    const previous = await getSettings();
    const host = enabled ? String(message.host || "").trim() : previous.host;
    const port = enabled ? Number(message.port) : previous.port;
    const preset = enabled ? String(message.preset || "custom") : previous.preset;
    if (enabled && (!host || !Number.isInteger(port) || port < 1 || port > 65535)) {
      return { ok: false, error: "Enter a valid host and port (1–65535)." };
    }

    try {
      if (enabled) {
        await protectWebRtc(true);
        try {
          await setProxy(host, port);
        } catch (error) {
          await protectWebRtc(false);
          await restoreProxy();
          throw error;
        }
        const settings = { enabled, host, port, preset, rtcProtected: true };
        await store(settings);
        await setIcon("connected");
        return { ok: true, settings };
      }

      const restoreResult = await restoreProxy();
      let privacyWarning = restoreResult.reason;
      try { privacyWarning = (await protectWebRtc(false)) || privacyWarning; } catch (error) { privacyWarning = error.message; }
      const settings = { enabled: false, host, port, preset, rtcProtected: false };
      await store(settings);
      await setIcon("off");
      return { ok: true, settings, privacyWarning: privacyWarning || restoreResult.reason };
    } catch (error) {
      await setIcon("error");
      return { ok: false, error: error.message };
    }
  }
});
