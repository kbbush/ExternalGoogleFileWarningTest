// content.js - Scans the page for external ownership indicators and injects a warning banner

let hasWarned = false;

// Function to scan the DOM for the specific attributes
function checkForExternalOwnership() {
    if (hasWarned) return;

    // Check for either the data-tooltip or aria-label indicating external ownership
    const externalElement = document.querySelector('[data-tooltip="Owned externally"], [aria-label="Owned externally"]');

    if (externalElement) {
        hasWarned = true;
        showWarningBanner();
    }
}

// Function to check Google Forms for specific warning text
function checkForFormWarning() {
    if (hasWarned) return;

    if (window.location.href.startsWith('https://docs.google.com/forms')) {
        const formWarningElement = document.querySelector('div.v1CNvb.sId0Ce');
        if (formWarningElement && formWarningElement.textContent) {
            hasWarned = true;
            const extractedText = formWarningElement.textContent.split('.')[0].trim() + '.';
            showWarningBanner(`<strong>Warning:</strong> Exercise caution when interacting with this form. ${extractedText}`);
        }
    }
}

const DEFAULT_SETTINGS = {
  externalFileWarning:
    "Exercise caution when interacting with this file. It is owned by someone outside the school district/organization.",
  formWarningMessage:
    "Exercise caution when interacting with this form. {details}"
};

let currentSettings = { ...DEFAULT_SETTINGS };
let lastDismissedMessage = null;

// Function to create and display the warning popup/banner on the page
function showWarningBanner(customMessage) {
    // Create the main banner container
    const banner = document.createElement('div');
    
    // Style the banner to look like a prominent warning popup
    banner.style.position = 'fixed';
    banner.style.top = '20px';
    banner.style.left = '50%';
    banner.style.transform = 'translateX(-50%)';
    banner.style.backgroundColor = '#FFFF00'; // Bright yellow
    banner.style.color = '#000000'; // Black for accessibility
    banner.style.border = '2px solid #000000'; // Darker border for contrast
    banner.style.padding = '16px 24px';
    banner.style.borderRadius = '8px';
    banner.style.boxShadow = '0 10px 25px rgba(0,0,0,0.2)';
    banner.style.zIndex = '9999999'; // Ensure it sits on top of everything
    banner.style.fontFamily = 'system-ui, -apple-system, sans-serif';
    banner.style.fontSize = '20px'; // Bigger font
    banner.style.fontWeight = '500';
    banner.style.display = 'flex';
    banner.style.alignItems = 'center';
    banner.style.gap = '20px';

    // Add the warning text
    const textSpan = document.createElement('span');
    const defaultMessage = '<strong>Warning:</strong> Exercise caution when interacting with this file. It is owned by someone outside the school district/organization.';
    textSpan.innerHTML = customMessage || defaultMessage;
    
    // Add a close button
    const closeBtn = document.createElement('button');
    closeBtn.textContent = '✕';
    closeBtn.style.background = 'none';
    closeBtn.style.border = 'none';
    closeBtn.style.fontSize = '24px'; // Scaled up slightly to match the bigger text
    closeBtn.style.cursor = 'pointer';
    closeBtn.style.color = '#000000'; // Black for accessibility
    closeBtn.style.padding = '0';
    closeBtn.style.display = 'flex';
    closeBtn.style.alignItems = 'center';
    closeBtn.style.justifyContent = 'center';

    // Remove the banner when the close button is clicked
    closeBtn.onclick = () => {
        banner.remove();
    };

    // Assemble and inject into the page
    banner.appendChild(textSpan);
    banner.appendChild(closeBtn);
    document.body.appendChild(banner);
}

// Function to run all defined checks
function runAllChecks() {
    checkForExternalOwnership();
    checkForFormWarning();
}

// 1. Initial check when the script loads
runAllChecks();

// 2. Set up a MutationObserver for modern web apps (like Google Drive) 
// that load elements dynamically without refreshing the page.
const observer = new MutationObserver((mutations) => {
    if (!hasWarned) {
        runAllChecks();
    } else {
        // Stop observing once the warning has been triggered to save resources
        observer.disconnect();
    }
});

// Start observing the body for any newly added elements
if (document.body) {
    observer.observe(document.body, { childList: true, subtree: true });
}