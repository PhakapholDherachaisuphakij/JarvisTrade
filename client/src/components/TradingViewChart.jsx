import React, { useEffect, useRef } from 'react';

export default function TradingViewChart({ symbol }) {
  const container = useRef();

  useEffect(() => {
    if (!symbol) return;
    
    // Clear previous widget elements if any exist
    if (container.current) {
      container.current.innerHTML = '';
    }

    const widgetContainer = document.createElement('div');
    widgetContainer.className = 'tradingview-widget-container__widget';
    widgetContainer.style.height = '100%';
    widgetContainer.style.width = '100%';
    container.current.appendChild(widgetContainer);

    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
    script.type = 'text/javascript';
    script.async = true;
    
    // Format symbol properly (default to NASDAQ for general US tickers if not prefixed)
    let formattedSymbol = symbol.trim().toUpperCase();
    if (!formattedSymbol.includes(':')) {
      // Check if it looks like a common crypto/forex or standard stock ticker.
      // For general stock tickers, TradingView usually resolves without prefix, but let's let it search.
      formattedSymbol = `NASDAQ:${formattedSymbol}`;
    }

    script.innerHTML = JSON.stringify({
      "autosize": true,
      "symbol": formattedSymbol,
      "interval": "D",
      "timezone": "Etc/UTC",
      "theme": "dark",
      "style": "1",
      "locale": "en",
      "enable_publishing": false,
      "allow_symbol_change": true,
      "calendar": false,
      "support_host": "https://www.tradingview.com"
    });

    container.current.appendChild(script);
  }, [symbol]);

  if (!symbol) {
    return (
      <div className="chart-fallback-message">
        <span>No stock selected</span>
      </div>
    );
  }

  return (
    <div 
      className="tradingview-container-wrapper" 
      ref={container} 
      style={{ height: '100%', width: '100%' }}
    />
  );
}
