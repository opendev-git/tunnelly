const presetInput = document.getElementById("preset");
const hostInput = document.getElementById("host");
const portInput = document.getElementById("port");
const toggle = document.getElementById("powerBtn");
const status = document.getElementById("powerLabel");
const privacyStatus = document.getElementById("shieldDisplay");
const gear = document.getElementById("settingsBtn");
const drawer = document.getElementById("configDrawer");
const errorBox = document.getElementById("errorBox");
const popupBlockerInput = document.getElementById("blockPopups");
const redirectBlockerInput = document.getElementById("blockRedirects");
const PRESETS = {
  torDaemon: { host: "127.0.0.1", port: 9050 },
  torBrowser: { host: "127.0.0.1", port: 9150 },
  shadowsocks: { host: "127.0.0.1", port: 1080 },
  i2p: { host: "127.0.0.1", port: 4447 }
};
const OPTIONAL_BLOCKER_PERMISSIONS = {
  popups: { permissions: ["webNavigation"] },
  redirects: { permissions: ["webRequest", "webRequestBlocking"], origins: ["<all_urls>"] }
};
let enabled = false;
let rtcProtected = false;

async function request(message) {
  return browser.runtime.sendMessage(message);
}

function showError(message) {
  errorBox.textContent = message;
  errorBox.hidden = !message;
}

function render() {
  showError("");
  toggle.setAttribute("aria-pressed", String(enabled));
  toggle.setAttribute("aria-label", enabled ? "Disconnect proxy" : "Connect proxy");
  status.textContent = enabled ? "Proxy on" : "Click to connect";
  document.getElementById("pillProxy").classList.toggle("ok", enabled);
  document.getElementById("pillDns").classList.toggle("ok", enabled);
  document.getElementById("endpointDisplay").textContent = `${hostInput.value || "127.0.0.1"}:${portInput.value || "9050"}`;
  privacyStatus.textContent = enabled
    ? (rtcProtected ? "WebRTC protected" : "WebRTC unavailable")
    : "Direct";
  toggle.classList.toggle("off", enabled);
  presetInput.disabled = enabled;
  hostInput.disabled = enabled;
  portInput.disabled = enabled;
}

function setPreset(value) {
  presetInput.value = value;
  if (PRESETS[value]) {
    hostInput.value = PRESETS[value].host;
    portInput.value = PRESETS[value].port;
  }
}

async function load() {
  try {
    const response = await request({ type: "get" });
    if (!response?.ok) throw new Error("Could not read extension settings.");
    enabled = response.settings.enabled;
    rtcProtected = Boolean(response.rtcProtected);
    const preset = response.settings.preset || "custom";
    setPreset(preset);
    hostInput.value = response.settings.host || PRESETS[preset]?.host || "127.0.0.1";
    portInput.value = response.settings.port || PRESETS[preset]?.port || 9050;
    popupBlockerInput.checked = Boolean(response.settings.blockPopups);
    redirectBlockerInput.checked = Boolean(response.settings.blockRedirects);
    render();
  } catch (error) {
    showError(error.message || "Could not read extension settings.");
  }
}

async function setBlocker(control, kind) {
  const desired = control.checked;
  control.disabled = true;
  showError("");
  try {
    if (desired) {
      const granted = await browser.permissions.request(OPTIONAL_BLOCKER_PERMISSIONS[kind]);
      if (!granted) throw new Error("Permission was not granted; this blocker remains off.");
    }
    const response = await request({
      type: "setBlockers",
      blockPopups: popupBlockerInput.checked,
      blockRedirects: redirectBlockerInput.checked
    });
    if (!response?.ok) throw new Error(response?.error || "Could not update blocker settings.");
  } catch (error) {
    control.checked = !desired;
    showError(error.message || "Could not update blocker settings.");
  } finally {
    control.disabled = false;
  }
}

presetInput.addEventListener("change", () => setPreset(presetInput.value));
hostInput.addEventListener("input", () => { presetInput.value = "custom"; });
portInput.addEventListener("input", () => { presetInput.value = "custom"; });
popupBlockerInput.addEventListener("change", () => setBlocker(popupBlockerInput, "popups"));
redirectBlockerInput.addEventListener("change", () => setBlocker(redirectBlockerInput, "redirects"));

gear.addEventListener("click", () => {
  drawer.classList.toggle("open");
  gear.setAttribute("aria-expanded", String(drawer.classList.contains("open")));
});

toggle.addEventListener("click", async () => {
  toggle.disabled = true;
  status.textContent = enabled ? "Disconnecting…" : "Applying proxy and WebRTC settings…";
  try {
    const response = await request({
      type: "save",
      host: hostInput.value,
      port: portInput.value,
      preset: presetInput.value,
      enabled: !enabled
    });
    if (!response?.ok) throw new Error(response?.error || "Could not apply settings.");
    enabled = response.settings.enabled;
    rtcProtected = Boolean(response.settings.rtcProtected);
    render();
    if (response.privacyWarning) privacyStatus.textContent = `Setting left unchanged: ${response.privacyWarning}`;
  } catch (error) {
    showError(error.message || "Could not apply settings.");
  } finally {
    toggle.disabled = false;
  }
});

load();
