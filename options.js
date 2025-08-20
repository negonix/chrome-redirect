// Options page script
document.addEventListener('DOMContentLoaded', function() {
  const apiKeyInput = document.getElementById('apiKey');
  const saveKeyButton = document.getElementById('saveKey');
  const testKeyButton = document.getElementById('testKey');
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

  // Test API key
  testKeyButton.addEventListener('click', async function() {
    const apiKey = apiKeyInput.value.trim();
    
    if (!apiKey) {
      showStatus('Please enter an API key to test', 'error');
      return;
    }

    showStatus('Testing API key...', 'info');
    
    try {
      const response = await fetch('https://api.openai.com/v1/models', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${apiKey}`
        }
      });

      if (response.ok) {
        showStatus('API key is valid and working!', 'success');
      } else if (response.status === 401) {
        showStatus('Invalid API key - please check and try again', 'error');
      } else {
        showStatus(`API test failed with status: ${response.status}`, 'error');
      }
    } catch (error) {
      showStatus('Network error - please check your connection', 'error');
    }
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
    
    // Hide after 5 seconds for options page
    setTimeout(() => {
      statusDiv.style.display = 'none';
    }, 5000);
  }
});