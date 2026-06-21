// Content Script for VaultX Extension

// Look for login forms on the page
function scanForLoginForms() {
  const passwordInputs = document.querySelectorAll('input[type="password"]');
  if (passwordInputs.length > 0) {
    console.log('VaultX: Found password fields. Requesting credentials from background...');
    
    // Ask background script for credentials for this domain
    chrome.runtime.sendMessage({ type: 'GET_CREDENTIALS' }, (response) => {
      if (response && response.credentials) {
        // Logic to show an autofill dropdown near the input field
        console.log('VaultX: Credentials received', response);
      }
    });
  }
}

// Run scan on load
scanForLoginForms();
