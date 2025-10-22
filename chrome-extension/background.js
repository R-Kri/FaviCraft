// FaviCraft Chrome Extension - Background Service Worker

// Handle extension installation
chrome.runtime.onInstalled.addListener((details) => {
    if (details.reason === 'install') {
        console.log('FaviCraft extension installed');
        
        // Set default settings
        chrome.storage.local.set({
            cropLevel: 5,
            paddingLevel: 8,
            transparentBackground: false
        });
    }
});

// Handle messages from content script or popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'openFullTool') {
        chrome.tabs.create({
            url: 'https://your-domain.com/main.html' // Update with your actual domain
        });
    }
    
    if (request.action === 'saveSettings') {
        chrome.storage.local.set(request.settings);
    }
    
    if (request.action === 'getSettings') {
        chrome.storage.local.get(['cropLevel', 'paddingLevel', 'transparentBackground'], (result) => {
            sendResponse(result);
        });
        return true; // Keep message channel open for async response
    }
});

// Handle context menu (optional)
chrome.contextMenus.create({
    id: 'favicraft-generate',
    title: 'Generate favicon with FaviCraft',
    contexts: ['image']
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === 'favicraft-generate') {
        // Open extension popup or full tool with the image
        chrome.action.openPopup();
    }
});
