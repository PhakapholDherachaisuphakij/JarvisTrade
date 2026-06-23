import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config();

async function listModels() {
  const apiKey = process.argv[2] || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error('Usage: node list-models.js <API_KEY>');
    process.exit(1);
  }

  console.log(`Using API key: ${apiKey.slice(0, 6)}...${apiKey.slice(-4)}`);
  const genAI = new GoogleGenerativeAI(apiKey);
  
  try {
    // List models is not directly exposed on genAI standard object in this version,
    // but we can query it using fetch or check.
    // Let's do a direct fetch to the endpoint to see what models are available.
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.error) {
      console.error('API Error:', data.error);
    } else {
      console.log('\n--- Available Models ---');
      data.models?.forEach(m => {
        console.log(`Name: ${m.name}`);
        console.log(`Supported Methods: ${m.supportedGenerationMethods.join(', ')}`);
        console.log('---');
      });
    }
  } catch (error) {
    console.error('Error listing models:', error.message);
  }
}

listModels();
