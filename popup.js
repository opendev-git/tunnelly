const presetInput = document.getElementById("preset");
const hostInput = document.getElementById("host");
const portInput = document.getElementById("port");
const toggle = document.getElementById("toggle");
const status = document.getElementById("status");
const privacyStatus = document.getElementById("privacyStatus");
const checkIpButton = document.getElementById("checkIp");
const ipStatus = document.getElementById("ipStatus");
const PRESETS = {
  torDaemon: { host: "127.0.0.1", port: 9050 },
  torBrowser: { host: "127.0.0.1", port: 9150 },
  shadowsocks: { host: "127.0.0.1", port: 1080 },
  i2p: { host: "127.0.0.1", port: 4447 }
};
let enabled = false;
let exitIp = "";
let exitIpCheckedAt = 0;
let rtcProtected = false;

async function request(message) {
  return browser.runtime.sendMessage(message);
}

function render() {
  toggle.textContent = enabled ? "Disconnect proxy" : "Connect proxy";
  toggle.classList.toggle("off", enabled);
  presetInput.disabled = enabled;
  hostInput.disabled = enabled;
  portInput.disabled = enabled;
  checkIpButton.hidden = !enabled;
  status.textContent = enabled ? "Proxy connected." : "Disconnected";
  ipStatus.textContent = exitIp
    ? `Last checked exit IP: ${exitIp}${exitIpCheckedAt ? ` • ${new Date(exitIpCheckedAt).toLocaleString()}` : ""}`
    : (enabled ? "Exit IP has not been checked." : "");
  privacyStatus.textContent = enabled
    ? (rtcProtected ? "WebRTC public/local IP limiting is on." : "WebRTC IP protection is unavailable.")
    : "WebRTC setting restored when disconnected.";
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
    exitIp = response.settings.exitIp || "";
    exitIpCheckedAt = response.settings.exitIpCheckedAt || 0;
    rtcProtected = Boolean(response.rtcProtected);
    const preset = response.settings.preset || "custom";
    setPreset(preset);
    hostInput.value = response.settings.host || PRESETS[preset]?.host || "127.0.0.1";
    portInput.value = response.settings.port || PRESETS[preset]?.port || 9050;
    render();
  } catch (error) {
    status.textContent = error.message || "Could not read extension settings.";
  }
}

presetInput.addEventListener("change", () => setPreset(presetInput.value));
hostInput.addEventListener("input", () => { presetInput.value = "custom"; });
portInput.addEventListener("input", () => { presetInput.value = "custom"; });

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
    exitIp = response.exitIp || "";
    exitIpCheckedAt = response.settings.exitIpCheckedAt || 0;
    rtcProtected = Boolean(response.settings.rtcProtected);
    render();
    if (response.privacyWarning) privacyStatus.textContent = `Setting left unchanged: ${response.privacyWarning}`;
  } catch (error) {
    status.textContent = error.message || "Could not apply settings.";
  } finally {
    toggle.disabled = false;
  }
});

checkIpButton.addEventListener("click", async () => {
  checkIpButton.disabled = true;
  ipStatus.textContent = "Requesting optional permissions…";
  try {
    const granted = await browser.permissions.request({
      origins: ["https://api.ipify.org/*"],
      data_collection: ["personallyIdentifyingInfo"]
    });
    if (!granted) {
      ipStatus.textContent = "Permission declined; proxy remains connected.";
      return;
    }
    ipStatus.textContent = "Checking through the configured proxy…";
    const response = await request({ type: "check-ip" });
    if (!response?.ok) throw new Error(response?.error || "Exit IP check failed.");
    exitIp = response.exitIp;
    exitIpCheckedAt = response.exitIpCheckedAt;
    render();
  } catch (error) {
    ipStatus.textContent = error.message || "Exit IP check failed.";
  } finally {
    checkIpButton.disabled = false;
  }
});

load();
