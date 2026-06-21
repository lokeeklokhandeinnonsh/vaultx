// Background Service Worker for VaultX Extension
// Note: Background workers don't have access to the DOM but do have access to window.crypto.

chrome.runtime.onInstalled.addListener(() => {
  console.log('VaultX Extension installed.');
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'GET_CREDENTIALS') {
    const url = sender.tab?.url;
    if (url) {
      const domain = new URL(url).hostname;
      sendResponse({ status: 'fetching', domain });
    } else {
      sendResponse({ error: 'No URL found' });
    }
    // We are calling sendResponse synchronously, so we do not need to return true.
    return false;
  }
});
