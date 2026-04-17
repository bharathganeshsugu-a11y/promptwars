const { GoogleGenerativeAI } = require("@google/generative-ai");
const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GEMINI_API_KEY);

async function listModels() {
  try {
    const list = await genAI.listModels();
    console.log(JSON.stringify(list, null, 2));
  } catch (e) {
    console.error(e);
  }
}

listModels();
