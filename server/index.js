import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';
import yahooFinance from 'yahoo-finance2';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());


// Endpoint: Check server status
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date() });
});

// Endpoint: Fetch Yahoo Finance real-time quote and history
app.get('/api/stock-details/:ticker', async (req, res) => {
  const ticker = req.params.ticker.trim().toUpperCase();
  try {
    const quote = await yahooFinance.quote(ticker);
    
    // Fetch some historical data for basic chart representation if needed (e.g. 1 month)
    const today = new Date();
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(today.getMonth() - 1);
    
    let history = [];
    try {
      history = await yahooFinance.historical(ticker, {
        period1: oneMonthAgo.toISOString().split('T')[0],
        period2: today.toISOString().split('T')[0],
        interval: '1d'
      });
    } catch (histError) {
      console.warn(`Could not fetch history for ${ticker}:`, histError.message);
    }

    res.json({
      ticker,
      name: quote.longName || quote.shortName || ticker,
      price: quote.regularMarketPrice,
      change: quote.regularMarketChange,
      changePercent: quote.regularMarketChangePercent,
      high52Week: quote.fiftyTwoWeekHigh,
      low52Week: quote.fiftyTwoWeekLow,
      marketCap: quote.marketCap,
      volume: quote.regularMarketVolume,
      currency: quote.currency,
      history: history.map(h => ({
        date: h.date,
        close: h.close,
        open: h.open,
        high: h.high,
        low: h.low
      }))
    });
  } catch (error) {
    console.error(`Error fetching Yahoo Finance data for ${ticker}:`, error.message);
    res.status(500).json({ error: `Failed to fetch data for ticker ${ticker}: ${error.message}` });
  }
});

// Endpoint: Main Stock Analysis
app.post('/api/analyze', async (req, res) => {
  const { industry, apiKey } = req.body;

  if (!industry) {
    return res.status(400).json({ error: 'Industry name is required.' });
  }

  // Determine which API key to use
  const keyToUse = apiKey || process.env.GEMINI_API_KEY;
  if (!keyToUse) {
    return res.status(400).json({ 
      error: 'Gemini API Key is missing. Please provide it in the request or set GEMINI_API_KEY in the server environment.' 
    });
  }

  try {
    console.log(`Starting stock analysis for industry: "${industry}"...`);
    const genAI = new GoogleGenerativeAI(keyToUse);
    
    const prompt = `
You are a top-tier financial analyst. Perform a comprehensive 3-step stock analysis for the "${industry}" industry using real-time search data.
Follow these exact instructions:

Step 1: Search for publicly traded companies within the "${industry}" industry.
Identify approximately 5 to 10 stocks that satisfy MOST of the following conditions:
- Trading approximately 20–35% below their all-time high (ATH). (Crucial!)
- Pullback should appear to be a healthy correction/consolidation rather than structural business deterioration.

Step 2: Retrieve and analyze revenue growth for each candidate:
- Revenue growth over the past 3 fiscal years.
- Revenue growth over the past 4 quarters.
- Year-over-year growth consistency.
Filter out companies with declining long-term revenue trends, unstable financials, or clear signs of business failure. Prefer stable or accelerating revenue.

Step 3: Perform a detailed SWOT analysis for EVERY remaining company:
- Strengths: Economic moat, tech, brand power, leadership, customer loyalty.
- Weaknesses: Concentration risk, debt, supplier dependency, margin pressure.
- Opportunities: New markets, AI adoption, product innovation, expanding TAM.
- Threats: Competition, regulations, macro risks, cyclicality.

Finally, select a single "Final Winner" among the remaining candidates. Explain why it stands out, its competitive edge, long-term outperformance rationale, and key risks to monitor.

Return your response strictly as a JSON object matching this schema. Do not output any backticks or markdown besides the JSON object.
{
  "industry": "${industry}",
  "searchTimestamp": "${new Date().toISOString()}",
  "stocks": [
    {
      "ticker": "TICKER_SYMBOL",
      "companyName": "Company Name",
      "currentPrice": "Current Price with Currency (e.g. $150.20)",
      "marketCap": "Market Cap (e.g. $2.5T or $45B)",
      "athPullbackPercent": "Pullback % from ATH (e.g. 24%)",
      "revenueGrowth3Years": "Description of last 3 years revenue (e.g., FY23: +12%, FY22: +15%, FY21: +8%)",
      "revenueGrowth4Quarters": "Description of last 4 quarters revenue (e.g., Q1: +4%, Q2: +6%, Q3: +2%, Q4: -1%)",
      "revenueAnalysis": "Summary of revenue stability and why it passed the filter.",
      "swot": {
        "strengths": ["Strength 1", "Strength 2", "Strength 3"],
        "weaknesses": ["Weakness 1", "Weakness 2"],
        "opportunities": ["Opportunity 1", "Opportunity 2"],
        "threats": ["Threat 1", "Threat 2"]
      }
    }
  ],
  "winner": {
    "ticker": "TICKER_SYMBOL",
    "companyName": "Company Name",
    "reasonStandingOut": "Detailed explanation of why this company stands out as the best choice.",
    "competitiveEdge": "Description of its economic moat and proprietary advantages.",
    "longTermOutperformance": "Why it is poised to beat competitors in the long run.",
    "keyRisks": ["Risk 1 to monitor", "Risk 2 to monitor"]
  }
}
`;

    let result;
    let usedFallback = false;
    let fallbackReason = "";
    
    // Model configurations to try sequentially
    const configsToTry = [
      { model: 'gemini-3.5-flash', useSearch: true },
      { model: 'gemini-3.1-flash-lite', useSearch: true },
      { model: 'gemini-2.5-flash', useSearch: true },
      { model: 'gemini-flash-latest', useSearch: true },
      { model: 'gemini-pro-latest', useSearch: true },
      { model: 'gemini-2.0-flash', useSearch: true },
      
      { model: 'gemini-3.5-flash', useSearch: false },
      { model: 'gemini-3.1-flash-lite', useSearch: false },
      { model: 'gemini-2.5-flash', useSearch: false },
      { model: 'gemini-flash-latest', useSearch: false },
      { model: 'gemini-pro-latest', useSearch: false },
      { model: 'gemini-2.0-flash', useSearch: false }
    ];

    let lastError = null;
    for (const config of configsToTry) {
      try {
        console.log(`Attempting analysis with model: ${config.model} (Google Search Grounding: ${config.useSearch})...`);
        
        const modelOptions = {
          model: config.model,
          generationConfig: {
            responseMimeType: 'application/json',
          }
        };

        if (config.useSearch) {
          modelOptions.tools = [{ googleSearch: {} }];
        }

        const activeModel = genAI.getGenerativeModel(modelOptions);
        
        // Adjust prompt slightly if search is disabled
        const currentPrompt = config.useSearch ? prompt : prompt.replace('using real-time search data', 'using your internal financial knowledge base');

        result = await activeModel.generateContent(currentPrompt);
        
        console.log(`Successfully completed analysis with model: ${config.model}!`);
        if (!config.useSearch) {
          usedFallback = true;
          fallbackReason = "Google Search grounding was disabled due to API limits or regional restrictions.";
        }
        break; 
      } catch (err) {
        console.warn(`Attempt failed with ${config.model} (Search: ${config.useSearch}):`, err.message);
        lastError = err;
      }
    }

    if (!result) {
      throw lastError || new Error("Failed all generative model fallback configurations.");
    }

    const textResponse = result.response.text();
    console.log("Response received from Gemini. Parsing JSON...");
    
    // Grounding metadata check (optional logging)
    let searchSources = [];
    try {
      const metadata = result.response.candidates?.[0]?.groundingMetadata;
      if (metadata && metadata.groundingChunks) {
        searchSources = metadata.groundingChunks.map(chunk => ({
          title: chunk.web?.title || 'Web Search Link',
          uri: chunk.web?.uri
        })).filter(s => s.uri);
        console.log(`Found ${searchSources.length} search grounding sources.`);
      }
    } catch (e) {
      console.warn("Could not extract search sources:", e.message);
    }

    const jsonParsed = JSON.parse(textResponse);
    jsonParsed.searchSources = searchSources;
    jsonParsed.usedFallback = usedFallback;
    jsonParsed.fallbackReason = fallbackReason;

    res.json(jsonParsed);

  } catch (error) {
    console.error('Error during stock analysis:', error);

    // List available models to console to help debug what this key supports
    try {
      console.log(`[DEBUG] Querying available models for key ending in ...${keyToUse.slice(-4)}`);
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${keyToUse}`);
      const data = await response.json();
      if (data.models) {
        console.log('[DEBUG] Available models list:');
        console.log(data.models.map(m => m.name.replace('models/', '')));
      } else {
        console.warn('[DEBUG] Could not list models:', data);
      }
    } catch (debugError) {
      console.error('[DEBUG] Failed to list models:', debugError.message);
    }

    res.status(500).json({ 
      error: 'An error occurred during analysis.',
      details: error.message 
    });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`JarvisTrade Backend Server running on port ${PORT}`);
});
