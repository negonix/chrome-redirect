// Popup script for managing extension settings
document.addEventListener('DOMContentLoaded', function() {
  const apiKeyInput = document.getElementById('apiKey');
  const saveKeyButton = document.getElementById('saveKey');
  const clearCacheButton = document.getElementById('clearCache');
  const statusDiv = document.getElementById('status');

  // Load saved API key
  chrome.storage.sync.get(['openaiApiKey'], function(result) {
    if (result.openaiApiKey) {
      apiKeyInput.value = result.openaiApiKey;
    }
  });

  // Save API key
  saveKeyButton.addEventListener('click', function() {
    const apiKey = apiKeyInput.value.trim();
    
    if (!apiKey) {
      showStatus('Please enter an API key', 'error');
      return;
    }

    chrome.storage.sync.set({ openaiApiKey: apiKey }, function() {
      showStatus('API key saved successfully!', 'success');
    });
  });

  // Clear cache
  clearCacheButton.addEventListener('click', function() {
    chrome.runtime.sendMessage({ action: 'clearCache' }, function(response) {
      if (response && response.success) {
        showStatus('Cache cleared successfully!', 'success');
      } else {
        showStatus('Failed to clear cache', 'error');
      }
    });
  });

  function showStatus(message, type) {
    statusDiv.textContent = message;
    statusDiv.className = `status ${type}`;
    statusDiv.style.display = 'block';
    
    // Hide after 3 seconds
    setTimeout(() => {
      statusDiv.style.display = 'none';
    }, 3000);
  }
});