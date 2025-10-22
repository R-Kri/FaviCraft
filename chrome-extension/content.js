// FaviCraft Chrome Extension - Content Script

// Detect images on the page that could be used as favicons
function detectPotentialFavicons() {
    const images = document.querySelectorAll('img');
    const potentialFavicons = [];
    
    images.forEach(img => {
        // Look for square images or images with favicon-like names
        if (img.naturalWidth === img.naturalHeight || 
            img.src.includes('logo') || 
            img.src.includes('icon') ||
            img.alt.toLowerCase().includes('logo')) {
            potentialFavicons.push({
                src: img.src,
                alt: img.alt,
                width: img.naturalWidth,
                height: img.naturalHeight
            });
        }
    });
    
    return potentialFavicons;
}

// Add context menu functionality for images
document.addEventListener('contextmenu', (e) => {
    if (e.target.tagName === 'IMG') {
        // Store the image data for potential use
        chrome.storage.local.set({
            contextImage: {
                src: e.target.src,
                alt: e.target.alt
            }
        });
    }
});

// Listen for messages from popup or background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'getPotentialFavicons') {
        const favicons = detectPotentialFavicons();
        sendResponse(favicons);
    }
    
    if (request.action === 'getContextImage') {
        chrome.storage.local.get(['contextImage'], (result) => {
            sendResponse(result.contextImage);
        });
        return true;
    }
});

// Optional: Add a floating button for quick access (can be toggled)
function addFloatingButton() {
    const button = document.createElement('div');
    button.id = 'favicraft-floating-btn';
    button.innerHTML = '🎯';
    button.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        width: 50px;
        height: 50px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 20px;
        cursor: pointer;
        z-index: 10000;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        transition: transform 0.2s;
    `;
    
    button.addEventListener('mouseenter', () => {
        button.style.transform = 'scale(1.1)';
    });
    
    button.addEventListener('mouseleave', () => {
        button.style.transform = 'scale(1)';
    });
    
    button.addEventListener('click', () => {
        chrome.runtime.sendMessage({action: 'openFullTool'});
    });
    
    // Only add if not already present
    if (!document.getElementById('favicraft-floating-btn')) {
        document.body.appendChild(button);
    }
}

// Uncomment to enable floating button
// addFloatingButton();
