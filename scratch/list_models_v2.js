const { GoogleGenerativeAI } = require("@google/generative-ai");

async function findModels() {
  try {
    const key = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (!key) {
      console.error("No API key found in NEXT_PUBLIC_GEMINI_API_KEY");
      return;
    }
    const genAI = new GoogleGenerativeAI(key);
    
    // In SDK v0.24.1, listModels is available on the client
    // We can also try a direct fetch to the endpoint if the SDK is being difficult
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${key}`);
    const data = await response.json();
    
    if (data.models) {
      const flashModels = data.models
        .map(m => m.name.replace('models/', ''))
        .filter(name => name.toLowerCase().includes('flash'));
      console.log("AVAILABLE FLASH MODELS:");
      console.log(JSON.stringify(flashModels, null, 2));
    } else {
      console.log("No models found or error in response:");
      console.log(JSON.stringify(data, null, 2));
    }
  } catch (e) {
    console.error("Script failed:", e);
  }
}

findModels();
