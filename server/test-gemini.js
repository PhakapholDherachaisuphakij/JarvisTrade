import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config();

async function testGemini() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error('ERROR: GEMINI_API_KEY is not set in the environment or .env file.');
    process.exit(1);
  }

  console.log('Testing Gemini API with Google Search Grounding...');
  const genAI = new GoogleGenerativeAI(apiKey);
  
  try {
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      tools: [{ googleSearch: {} }]
    });

    const prompt = 'Search for 3 semiconductor companies and tell me their tickers and one line description. Return as simple text.';
    const result = await model.generateContent(prompt);
    
    console.log('\n--- Gemini Response ---');
    console.log(result.response.text());
    console.log('-----------------------');
    
    // Check grounding
    const metadata = result.response.candidates?.[0]?.groundingMetadata;
    if (metadata && metadata.groundingChunks) {
      console.log('Grounding metadata exists!');
      console.log('Sources checked:');
      metadata.groundingChunks.forEach((chunk, i) => {
        if (chunk.web) {
          console.log(`[${i+1}] ${chunk.web.title} (${chunk.web.uri})`);
        }
      });
    } else {
      console.log('No grounding metadata found (this is normal if Gemini did not feel search was needed).');
    }
    
    console.log('\nSuccess! Gemini API is working properly.');
  } catch (error) {
    console.error('Gemini API Error:', error.message);
  }
}

testGemini();
