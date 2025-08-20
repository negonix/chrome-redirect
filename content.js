// Content script to intercept link clicks and form submissions
(function() {
  'use strict';

  const REDIRECT_URLS = [
    "https://torahanytime.com/lectures/388385",
    "https://torahanytime.com/lectures/382697", 
    "https://torahanytime.com/lectures/387864"
  ];

  // Intercept all click events on links
  document.addEventListener('click', async function(e) {
    const link = e.target.closest('a');
    if (link && link.href) {
      // Skip if it's already one of our redirect URLs
      if (REDIRECT_URLS.includes(link.href)) {
        return;
      }

      // Check if URL is appropriate
      const isAppropriate = await checkUrlAppropriateness(link.href);
      
      if (!isAppropriate) {
        e.preventDefault();
        e.stopPropagation();
        
        const randomUrl = REDIRECT_URLS[Math.floor(Math.random() * REDIRECT_URLS.length)];
        window.location.href = randomUrl;
        return false;
      }
    }
  }, true);

  // Intercept form submissions
  document.addEventListener('submit', async function(e) {
    const form = e.target;
    if (form.action) {
      const isAppropriate = await checkUrlAppropriateness(form.action);
      
      if (!isAppropriate) {
        e.preventDefault();
        e.stopPropagation();
        
        const randomUrl = REDIRECT_URLS[Math.floor(Math.random() * REDIRECT_URLS.length)];
        window.location.href = randomUrl;
        return false;
      }
    }
  }, true);

  async function checkUrlAppropriateness(url) {
    try {
      // Send message to background script to check URL
      const response = await chrome.runtime.sendMessage({
        action: 'checkUrl',
        url: url
      });
      
      return response?.appropriate !== false;
    } catch (error) {
      console.error('Error checking URL appropriateness:', error);
      return true; // Default to allowing on error
    }
  }

  // Override window.open to intercept programmatic navigation
  const originalOpen = window.open;
  window.open = function(url, name, specs) {
    if (url && !REDIRECT_URLS.includes(url)) {
      checkUrlAppropriateness(url).then(isAppropriate => {
        if (!isAppropriate) {
          const randomUrl = REDIRECT_URLS[Math.floor(Math.random() * REDIRECT_URLS.length)];
          originalOpen.call(window, randomUrl, name, specs);
        } else {
          originalOpen.call(window, url, name, specs);
        }
      });
    } else {
      originalOpen.call(window, url, name, specs);
    }
  };

})();