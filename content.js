// content.js - Scans the page for external ownership indicators and injects a warning banner

const DEFAULT_SETTINGS = {
  externalFileWarning:
    "Exercise caution when interacting with this file. It is owned by someone outside the school district/organization.",
  formWarningMessage:
    "Exercise caution when interacting with this form. {details}"
};

let currentSettings = { ...DEFAULT_SETTINGS };
let hasWarned = false;
let observer = null;

function resolveSetting(adminValue, fallbackValue) {
  if (typeof adminValue === "string" && adminValue.trim().length > 0) {
    return adminValue.trim();
  }
  return fallbackValue;
}

// Function to scan the DOM for the specific attributes
function checkForExternalOwnership() {
  if (hasWarned) return;

  const externalElement = document.querySelector(
    '[data-tooltip="Owned externally"], [aria-label="Owned externally"]'
  );

  if (externalElement) {
    hasWarned = true;
    showWarningBanner(currentSettings.externalFileWarning);
  }
}

// Function to check Google Forms for specific warning text
function checkForFormWarning() {
  if (hasWarned) return;

  if (window.location.href.startsWith("https://docs.google.com/forms")) {
    const formWarningElement = document.querySelector("div.v1CNvb.sId0Ce");
    if (formWarningElement && formWarningElement.textContent) {
      hasWarned = true;
      const beforePeriod = formWarningElement.textContent.split(".")[0].trim();
      const extractedText = beforePeriod ? `${beforePeriod}.` : "";
      const message = currentSettings.formWarningMessage
        .replace("{details}", extractedText)
        .replace(/\s+/g, " ")
        .trim();

      showWarningBanner(message);
    }
  }
}

// Function to create and display the warning popup/banner on the page
function showWarningBanner(message) {
  const existingBanner = document.getElementById("org-security-warning-banner");
  if (existingBanner) {
    const existingText = document.getElementById("org-security-warning-text");
    if (existingText) {
      existingText.textContent = message;
    }
    return;
  }

  const banner = document.createElement("div");
  banner.id = "org-security-warning-banner";

  banner.style.position = "fixed";
  banner.style.top = "20px";
  banner.style.left = "50%";
  banner.style.transform = "translateX(-50%)";
  banner.style.backgroundColor = "#FFFF00"; // Bright yellow
  banner.style.color = "#000000"; // Black for accessibility
  banner.style.border = "2px solid #000000"; // Darker border for contrast
  banner.style.padding = "16px 24px";
  banner.style.borderRadius = "8px";
  banner.style.boxShadow = "0 10px 25px rgba(0,0,0,0.2)";
  banner.style.zIndex = "9999999";
  banner.style.fontFamily = "system-ui, -apple-system, sans-serif";
  banner.style.fontSize = "20px";
  banner.style.fontWeight = "500";
  banner.style.display = "flex";
  banner.style.alignItems = "center";
  banner.style.gap = "20px";

  const messageContainer = document.createElement("span");

  const strongLabel = document.createElement("strong");
  strongLabel.textContent = "Warning: ";

  const textSpan = document.createElement("span");
  textSpan.id = "org-security-warning-text";
  textSpan.textContent = message;

  messageContainer.appendChild(strongLabel);
  messageContainer.appendChild(textSpan);

  const closeBtn = document.createElement("button");
  closeBtn.textContent = "✕";
  closeBtn.setAttribute("aria-label", "Close warning");
  closeBtn.style.background = "none";
  closeBtn.style.border = "none";
  closeBtn.style.fontSize = "24px";
  closeBtn.style.cursor = "pointer";
  closeBtn.style.color = "#000000";
  closeBtn.style.padding = "0";
  closeBtn.style.display = "flex";
  closeBtn.style.alignItems = "center";
  closeBtn.style.justifyContent = "center";

  closeBtn.onclick = () => {
    banner.remove();
  };

  banner.appendChild(messageContainer);
  banner.appendChild(closeBtn);
  document.body.appendChild(banner);
}

function runAllChecks() {
  if (!document.body) return;
  checkForExternalOwnership();
  checkForFormWarning();
}

function startScanning() {
  runAllChecks();

  if (!hasWarned && document.body) {
    observer = new MutationObserver(() => {
      if (!hasWarned) {
        runAllChecks();
      } else {
        observer.disconnect();
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
}

// Load Admin JSON settings first, then start scanning the page
if (chrome?.storage?.managed) {
  chrome.storage.managed.get(
    ["externalFileWarning", "formWarningMessage"],
    (policy) => {
      if (!chrome.runtime.lastError && policy) {
        currentSettings.externalFileWarning = resolveSetting(
          policy.externalFileWarning,
          DEFAULT_SETTINGS.externalFileWarning
        );
        currentSettings.formWarningMessage = resolveSetting(
          policy.formWarningMessage,
          DEFAULT_SETTINGS.formWarningMessage
        );
      }
      startScanning();
    }
  );

  // Update live if Admin policies refresh while a tab is open
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "managed") return;

    if ("externalFileWarning" in changes) {
      currentSettings.externalFileWarning = resolveSetting(
        changes.externalFileWarning.newValue,
        DEFAULT_SETTINGS.externalFileWarning
      );
    }
    if ("formWarningMessage" in changes) {
      currentSettings.formWarningMessage = resolveSetting(
        changes.formWarningMessage.newValue,
        DEFAULT_SETTINGS.formWarningMessage
      );
    }

    hasWarned = false;
    runAllChecks();
  });
} else {
  startScanning();
}