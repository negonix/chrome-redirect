// Background service worker for URL filtering
const REDIRECT_URLS = [
  "https://torahanytime.com/lectures/388385",
  "https://torahanytime.com/lectures/382697",
  "https://torahanytime.com/lectures/387864",
];

// Cache for analyzed URLs to avoid repeated API calls
const urlCache = new Map();

// Listen for navigation events
chrome.webNavigation.onBeforeNavigate.addListener(async (details) => {
  if (details.frameId === 0) {
    // Main frame only
    const url = details.url;
    console.log("url:", url);

    // Skip if it's already one of our redirect URLs
    if (REDIRECT_URLS.includes(url)) {
      return;
    }

    // Check cache first
    if (urlCache.has(url)) {
      if (!urlCache.get(url)) {
        redirectToRandomUrl(details.tabId);
      }
      return;
    }

    // Analyze URL with ChatGPT
    const isAppropriate = await analyzeUrlWithChatGPT(url);
    urlCache.set(url, isAppropriate);

    if (!isAppropriate) {
      redirectToRandomUrl(details.tabId);
    }
  }
});

async function analyzeUrlWithChatGPT(url) {
  try {
    // Get API key from storage
    let result = await chrome.storage.sync.get(["openaiApiKey"]);
    const apiKey = result.openaiApiKey;

    if (!apiKey) {
      console.warn("OpenAI API key not set");
      return false; // Default to allowing if no API key
    }

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        prompt: {
          id: "pmpt_68a641bf549c81908dd0905500ebfca30088248743614b8a",
          version: "1",
          variables: {
            url: url,
          },
        },
      }),
    });

    console.log(response);

    if (!response.ok) {
      console.error("ChatGPT API error:", response.status);
      return false; // Default to allowing on error
    }

    const data = await response.json();

    result = data.output[1].content[0].text;
    console.log("result: ", result);

    // result = data.choices[0]?.message?.content?.trim().toLowerCase();

    return result.trim().toUpperCase() === "APPROPRIATE";
  } catch (error) {
    console.error("Error analyzing URL:", error);
    return false; // Default to allowing on error
  }
}

function redirectToRandomUrl(tabId) {
  const randomUrl =
    REDIRECT_URLS[Math.floor(Math.random() * REDIRECT_URLS.length)];
  chrome.tabs.update(tabId, { url: randomUrl });
}

// Listen for messages from popup/options
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "clearCache") {
    urlCache.clear();
    sendResponse({ success: true });
  }
});
