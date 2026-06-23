import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Settings, 
  Cpu, 
  Activity, 
  Leaf, 
  Zap, 
  Landmark, 
  ShoppingBag,
  Sparkles, 
  Search, 
  ChevronRight, 
  CheckCircle2, 
  AlertTriangle, 
  X,
  FileText,
  PieChart,
  BarChart3,
  ExternalLink,
  Loader2
} from 'lucide-react';

const CATEGORIES = [
  {
    id: 'tech',
    icon: <Cpu className="category-icon" style={{ color: '#00d2ff' }} />,
    name: 'Technology & AI',
    thaiName: 'กลุ่มเทคโนโลยี & AI',
    query: 'Semiconductors, Cloud Computing, and Artificial Intelligence Infrastructure',
    desc: 'ชิปเซ็ต, ซอฟต์แวร์, และระบบคลาวด์'
  },
  {
    id: 'healthcare',
    icon: <Activity className="category-icon" style={{ color: '#ff0055' }} />,
    name: 'Biotech & Pharma',
    thaiName: 'กลุ่มยา & สุขภาพ',
    query: 'Biotechnology, Pharmaceuticals, and Healthcare Equipment',
    desc: 'ยารักษาโรค, ไบโอเทค, และเครื่องมือแพทย์'
  },
  {
    id: 'resources',
    icon: <Leaf className="category-icon" style={{ color: '#00ff87' }} />,
    name: 'Natural Resources',
    thaiName: 'กลุ่มทรัพยากรธรรมชาติ',
    query: 'Rare Earth Minerals, Copper, and Sustainable Mining Resources',
    desc: 'แร่ธาตุหายาก, โลหะอุตสาหกรรม, และเหมืองแร่'
  },
  {
    id: 'ev',
    icon: <Zap className="category-icon" style={{ color: '#ffb700' }} />,
    name: 'Clean Energy & EV',
    thaiName: 'กลุ่มพลังงานสะอาด & EV',
    query: 'Electric Vehicles, Battery Technology, and Solar/Wind Energy Systems',
    desc: 'ยานยนต์ไฟฟ้า, แบตเตอรี่, และพลังงานสะอาด'
  },
  {
    id: 'finance',
    icon: <Landmark className="category-icon" style={{ color: '#7000ff' }} />,
    name: 'FinTech & Finance',
    thaiName: 'กลุ่มการเงินยุคใหม่',
    query: 'Financial Technology, Digital Payments, and Decentralized Finance Platforms',
    desc: 'บริการชำระเงินดิจิทัล, และธนาคารยุคใหม่'
  },
  {
    id: 'consumer',
    icon: <ShoppingBag className="category-icon" style={{ color: '#e0f2fe' }} />,
    name: 'Premium Brands',
    thaiName: 'กลุ่มแบรนด์ & ค้าปลีก',
    query: 'Premium Consumer Brands and Global E-Commerce Leaders',
    desc: 'สินค้าฟุ่มเฟือย และผู้นำอีคอมเมิร์ซระดับโลก'
  }
];

export default function App() {
  const [selectedCat, setSelectedCat] = useState(CATEGORIES[0].id);
  const [customIndustry, setCustomIndustry] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  
  // App state
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(1);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [selectedStock, setSelectedStock] = useState(null);
  const [stockRealtime, setStockRealtime] = useState(null);
  const [loadingRealtime, setLoadingRealtime] = useState(false);
  const [detailTab, setDetailTab] = useState('swot');

  // Load API Key from local storage on mount
  useEffect(() => {
    const savedKey = localStorage.getItem('gemini_api_key');
    if (savedKey) {
      setApiKey(savedKey);
    }
  }, []);

  // Handle clicking row
  const handleSelectStock = (stock) => {
    setSelectedStock(stock);
    fetchRealtimeData(stock.ticker);
  };

  // Fetch real-time quotes from Express backend
  const fetchRealtimeData = async (ticker) => {
    setLoadingRealtime(true);
    setStockRealtime(null);
    try {
      const response = await fetch(`/api/stock-details/${ticker}`);
      if (response.ok) {
        const data = await response.json();
        setStockRealtime(data);
      }
    } catch (err) {
      console.warn("Could not load real-time ticker data:", err.message);
    } finally {
      setLoadingRealtime(false);
    }
  };

  // Save API key
  const handleSaveApiKey = (e) => {
    e.preventDefault();
    localStorage.setItem('gemini_api_key', apiKey);
    setShowSettings(false);
  };

  // Main Analyze Button Trigger (Single Click!)
  const handleAnalyze = async () => {
    setError('');
    setResult(null);
    setSelectedStock(null);
    setStockRealtime(null);
    setLoading(true);
    setLoadingStep(1);

    // Get current industry prompt string
    const categoryObj = CATEGORIES.find(c => c.id === selectedCat);
    const targetIndustry = customIndustry.trim() || (categoryObj ? categoryObj.query : 'Technology');

    // Interval to fake loading progress through steps for rich experience
    const progressInterval = setInterval(() => {
      setLoadingStep(prev => {
        if (prev < 3) return prev + 1;
        return prev; // Step 4 triggered manually when API returns
      });
    }, 4500);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          industry: targetIndustry,
          apiKey: apiKey || undefined // Use backend env key if empty
        })
      });

      clearInterval(progressInterval);

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || errData.details || 'Analysis failed.');
      }

      const data = await response.json();
      setLoadingStep(4);
      
      // Artificial delay on final step to let the user see the complete checkmark
      setTimeout(() => {
        setResult(data);
        setLoading(false);
        if (data.stocks && data.stocks.length > 0) {
          // Select first stock or the winner by default
          const winnerStock = data.stocks.find(s => s.ticker === data.winner.ticker) || data.stocks[0];
          handleSelectStock(winnerStock);
        }
      }, 1000);

    } catch (err) {
      clearInterval(progressInterval);
      setError(err.message);
      setLoading(false);
    }
  };

  // Dynamic style import for TradingViewChart to prevent SSR/early load issues
  const LazyTradingViewChart = React.lazy(() => import('./components/TradingViewChart'));

  return (
    <div className="container">
      {/* Header */}
      <header>
        <div className="logo-container">
          <div className="logo-icon">
            <TrendingUp size={24} color="#06070d" strokeWidth={2.5} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span className="logo-text">JarvisTrade</span>
              <span className="logo-badge">AI</span>
            </div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              1-Click Real-time Pullback & SWOT Stock Screener
            </span>
          </div>
        </div>
        <button className="settings-btn" onClick={() => setShowSettings(true)}>
          <Settings size={18} />
          <span>Settings</span>
        </button>
      </header>

      {/* Settings Modal */}
      {showSettings && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel">
            <div className="modal-header">
              <h3 className="modal-title">Settings & API Setup</h3>
              <button className="close-btn" onClick={() => setShowSettings(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSaveApiKey} className="form-group">
              <label className="form-label">Gemini API Key</label>
              <input 
                type="password" 
                className="form-input" 
                placeholder="AIzaSy..." 
                value={apiKey} 
                onChange={(e) => setApiKey(e.target.value)}
              />
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                Your API key is saved locally in your browser and never sent anywhere else. 
                If empty, the server will fall back to the environment variable <code>GEMINI_API_KEY</code>.
              </p>
              <button type="submit" className="save-btn">Save Key</button>
            </form>
          </div>
        </div>
      )}

      {/* Main search and selector */}
      {!loading && !result && (
        <div className="selector-section">
          <h2 className="section-title">
            <Sparkles size={18} color="var(--color-primary)" />
            เลือกกลุ่มธุรกิจที่น่าสนใจ (Select Industry Category)
          </h2>
          
          <div className="categories-grid">
            {CATEGORIES.map((cat) => (
              <div 
                key={cat.id} 
                className={`category-card glass-panel ${selectedCat === cat.id ? 'selected' : ''}`}
                onClick={() => {
                  setSelectedCat(cat.id);
                  setCustomIndustry(''); // Clear custom input on select preset
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  {cat.icon}
                  {selectedCat === cat.id && <CheckCircle2 size={16} color="var(--color-primary)" />}
                </div>
                <div>
                  <div className="category-name">{cat.name}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--color-primary)', fontWeight: '600', margin: '0.1rem 0 0.3rem 0' }}>
                    {cat.thaiName}
                  </div>
                  <div className="category-desc">{cat.desc}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="search-bar-container">
            <div className="custom-input-wrapper">
              <input 
                type="text" 
                className="custom-input" 
                placeholder="ระบุอุตสาหกรรมด้วยตัวเอง... เช่น Cybersecurity, EV Batteries, Aerospace หรือกดเลือกด้านบน" 
                value={customIndustry}
                onChange={(e) => {
                  setCustomIndustry(e.target.value);
                  setSelectedCat(null); // Deselect category if custom text is typed
                }}
              />
              <Search 
                size={20} 
                color="var(--text-muted)" 
                style={{ position: 'absolute', right: '16px', top: '18px' }}
              />
            </div>
            
            <button 
              className="analyze-button" 
              onClick={handleAnalyze}
              disabled={loading}
            >
              <Sparkles size={20} />
              <span>วิเคราะห์ทันที (1-Click Run)</span>
            </button>
          </div>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem', borderColor: 'var(--color-danger)' }}>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <AlertTriangle color="var(--color-danger)" size={32} />
            <div>
              <h3 style={{ color: 'var(--color-danger)', fontFamily: 'var(--font-display)', marginBottom: '0.25rem' }}>
                เกิดข้อผิดพลาดในการวิเคราะห์ (Analysis Error)
              </h3>
              <p style={{ color: 'var(--text-secondary)' }}>{error}</p>
            </div>
          </div>
          <button 
            className="settings-btn" 
            style={{ marginTop: '1.5rem', borderColor: 'var(--color-primary)', color: 'var(--color-primary)' }}
            onClick={() => {
              setError('');
              setResult(null);
            }}
          >
            ลองอีกครั้ง (Try Again)
          </button>
        </div>
      )}

      {/* Loading Progress State */}
      {loading && (
        <div className="loading-container glass-panel">
          <div className="pulse-spinner">
            <Sparkles className="pulse-icon" />
          </div>
          
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.75rem', marginBottom: '0.5rem' }}>
              กำลังวิเคราะห์หุ้นอัจฉริยะ (Analyzing Stocks...)
            </h2>
            <p style={{ color: 'var(--text-secondary)' }}>
              กรุณารอสักครู่ ระบบกำลังนำ AI ไปเจาะฐานข้อมูลเรียลไทม์ผ่าน 3 ขั้นตอนของคุณ
            </p>
          </div>

          <div className="progress-steps">
            <div className={`progress-step ${loadingStep === 1 ? 'active' : loadingStep > 1 ? 'completed' : 'pending'}`}>
              <div className="step-indicator">1</div>
              <div className="step-label">ค้นหาบริษัทที่มีการย่อตัว 20-35% จากจุดสูงสุด (ATH)</div>
            </div>
            
            <div className={`progress-step ${loadingStep === 2 ? 'active' : loadingStep > 2 ? 'completed' : 'pending'}`}>
              <div className="step-indicator">2</div>
              <div className="step-label">ตรวจสอบอัตราการเติบโตรายได้ย้อนหลัง 3 ปี และ 4 ไตรมาสล่าสุด</div>
            </div>
            
            <div className={`progress-step ${loadingStep === 3 ? 'active' : loadingStep > 3 ? 'completed' : 'pending'}`}>
              <div className="step-indicator">3</div>
              <div className="step-label">ประเมินความได้เปรียบทางธุรกิจด้วย SWOT Analysis แบบเจาะลึก</div>
            </div>

            <div className={`progress-step ${loadingStep === 4 ? 'active' : loadingStep > 4 ? 'completed' : 'pending'}`}>
              <div className="step-indicator">4</div>
              <div className="step-label">คัดเลือกหุ้นผู้ชนะ (Winner) และจัดเตรียมรายงาน UI หรูหรา</div>
            </div>
          </div>
        </div>
      )}

      {/* Results Dashboard */}
      {result && (
        <div>
          {/* Dashboard Header Bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '2.5rem' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <span className="logo-badge" style={{ fontSize: '0.75rem' }}>REPORT READY</span>
                {result.usedFallback ? (
                  <span 
                    style={{ fontSize: '0.85rem', color: 'var(--color-warning)', fontWeight: '600', background: 'rgba(255, 183, 0, 0.1)', border: '1px solid rgba(255, 183, 0, 0.2)', padding: '0.1rem 0.5rem', borderRadius: '4px' }}
                    title={result.fallbackReason}
                  >
                    ⚠️ AI Knowledge Base (Search Grounding Unavailable)
                  </span>
                ) : (
                  <span style={{ fontSize: '0.85rem', color: 'var(--color-accent)', fontWeight: '600', background: 'rgba(0, 255, 135, 0.1)', border: '1px solid rgba(0, 255, 135, 0.2)', padding: '0.1rem 0.5rem', borderRadius: '4px' }}>
                    ✓ Real-time Grounded Web Data
                  </span>
                )}
              </div>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.25rem', fontWeight: 800, marginTop: '0.25rem' }}>
                ผลวิเคราะห์กลุ่ม "{result.industry}"
              </h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                วิเคราะห์เมื่อ: {new Date(result.searchTimestamp).toLocaleString()}
              </p>
            </div>
            <button 
              className="settings-btn"
              style={{ background: 'var(--bg-glass-hover)', borderColor: 'var(--color-primary)' }}
              onClick={() => {
                setResult(null);
                setSelectedStock(null);
                setStockRealtime(null);
              }}
            >
              ค้นหากลุ่มอื่น (New Search)
            </button>
          </div>

          <div className="dashboard-grid">
            
            {/* Left side: Stock Tickers List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div className="glass-panel table-panel">
                <div className="dashboard-title-bar">
                  <h3 className="dashboard-title">
                    <BarChart3 size={18} color="var(--color-primary)" />
                    หุ้นที่ผ่านเกณฑ์ ({result.stocks?.length})
                  </h3>
                  <span className="dashboard-subtitle">คลิกแถวเพื่อดูข้อมูลเจาะลึก</span>
                </div>
                
                <div className="table-wrapper">
                  <table className="stock-table">
                    <thead>
                      <tr>
                        <th>หุ้น</th>
                        <th>ราคา</th>
                        <th>ย่อจาก ATH</th>
                        <th>Market Cap</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.stocks?.map((stock) => (
                        <tr 
                          key={stock.ticker} 
                          className={`stock-row ${selectedStock?.ticker === stock.ticker ? 'selected' : ''}`}
                          onClick={() => handleSelectStock(stock)}
                        >
                          <td style={{ paddingLeft: selectedStock?.ticker === stock.ticker ? '0.75rem' : '1rem' }}>
                            <div className="stock-ticker-cell">
                              <span className="stock-symbol">
                                {stock.ticker}
                                {result.winner?.ticker === stock.ticker && (
                                  <span style={{ marginLeft: '4px', fontSize: '0.85rem' }}>🏆</span>
                                )}
                              </span>
                              <span className="stock-fullname">{stock.companyName}</span>
                            </div>
                          </td>
                          <td>
                            <span style={{ fontWeight: '600' }}>{stock.currentPrice}</span>
                          </td>
                          <td>
                            <span className="pullback-badge">-{stock.athPullbackPercent}</span>
                          </td>
                          <td>
                            <span style={{ color: 'var(--text-secondary)' }}>{stock.marketCap}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Final Winner Card (Highlights the chosen winner) */}
              {result.winner && (
                <div className="winner-card">
                  <div className="winner-badge">
                    <Sparkles size={12} />
                    <span>WINNER CHOICE</span>
                  </div>
                  <div className="winner-header">
                    <span className="winner-ticker">{result.winner.ticker}</span>
                    <span className="winner-name">{result.winner.companyName}</span>
                  </div>
                  <p style={{ fontSize: '0.95rem', lineHeight: 1.5, marginBottom: '1.25rem' }}>
                    {result.winner.reasonStandingOut}
                  </p>
                  
                  <div className="winner-grid">
                    <div className="winner-detail-block">
                      <div className="winner-block-title">จุดแข็งและคูเมือง (Competitive Moat)</div>
                      <div className="winner-block-text">{result.winner.competitiveEdge}</div>
                    </div>
                    <div className="winner-detail-block">
                      <div className="winner-block-title">โอกาสโตระยะยาว (Growth Potential)</div>
                      <div className="winner-block-text">{result.winner.longTermOutperformance}</div>
                    </div>
                  </div>
                  
                  <div style={{ marginTop: '1.25rem', paddingTop: '1.25rem', borderTop: '1px solid rgba(255, 183, 0, 0.15)' }}>
                    <div className="winner-block-title">ความเสี่ยงที่ต้องติดตาม (Key Risks)</div>
                    <ul className="winner-risks-list">
                      {result.winner.keyRisks?.map((risk, i) => (
                        <li key={i}>{risk}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>

            {/* Right side: Detailed Analysis for active ticker */}
            {selectedStock && (
              <div className="detail-panels-wrapper">
                
                {/* Active stock details header */}
                <div className="glass-panel" style={{ padding: '1.5rem 2rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 800 }}>
                          {selectedStock.ticker}
                        </h2>
                        {result.winner?.ticker === selectedStock.ticker && (
                          <span className="winner-badge" style={{ position: 'static', padding: '0.2rem 0.6rem', borderBottomLeftRadius: '0', borderRadius: '4px' }}>
                            TOP PICK
                          </span>
                        )}
                      </div>
                      <p style={{ color: 'var(--text-secondary)', fontWeight: '500' }}>{selectedStock.companyName}</p>
                    </div>

                    {/* Real-time stats from backend server */}
                    <div style={{ textAlign: 'right' }}>
                      {loadingRealtime ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
                          <Loader2 className="animate-spin" size={16} />
                          <span style={{ fontSize: '0.85rem' }}>Loading live price...</span>
                        </div>
                      ) : stockRealtime ? (
                        <div>
                          <div style={{ fontSize: '1.75rem', fontWeight: '800', fontFamily: 'var(--font-mono)' }}>
                            {stockRealtime.currency === 'USD' ? '$' : ''}{stockRealtime.price?.toFixed(2)}
                          </div>
                          <div style={{ 
                            fontSize: '0.9rem', 
                            fontWeight: '700',
                            color: stockRealtime.change >= 0 ? 'var(--color-accent)' : 'var(--color-danger)'
                          }}>
                            {stockRealtime.change >= 0 ? '+' : ''}{stockRealtime.change?.toFixed(2)} ({stockRealtime.changePercent?.toFixed(2)}%)
                          </div>
                        </div>
                      ) : (
                        <div>
                          <div style={{ fontSize: '1.5rem', fontWeight: '800', fontFamily: 'var(--font-mono)' }}>
                            {selectedStock.currentPrice}
                          </div>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Gemini Searched price</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Tabs */}
                <div className="glass-panel" style={{ padding: '1.5rem' }}>
                  <div className="tabs-header">
                    <button 
                      className={`tab-btn ${detailTab === 'swot' ? 'active' : ''}`}
                      onClick={() => setDetailTab('swot')}
                    >
                      SWOT Analysis
                    </button>
                    <button 
                      className={`tab-btn ${detailTab === 'revenue' ? 'active' : ''}`}
                      onClick={() => setDetailTab('revenue')}
                    >
                      การเงิน & รายได้ (Revenue Trend)
                    </button>
                    <button 
                      className={`tab-btn ${detailTab === 'chart' ? 'active' : ''}`}
                      onClick={() => setDetailTab('chart')}
                    >
                      กราฟเทคนิค (Technical Chart)
                    </button>
                  </div>

                  {/* SWOT Tab */}
                  {detailTab === 'swot' && selectedStock.swot && (
                    <div className="swot-grid">
                      <div className="swot-box strengths">
                        <div className="swot-box-title">
                          <span>💪 Strengths (จุดแข็ง)</span>
                        </div>
                        <ul className="swot-list">
                          {selectedStock.swot.strengths?.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="swot-box weaknesses">
                        <div className="swot-box-title">
                          <span>⚠️ Weaknesses (จุดอ่อน)</span>
                        </div>
                        <ul className="swot-list">
                          {selectedStock.swot.weaknesses?.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="swot-box opportunities">
                        <div className="swot-box-title">
                          <span>🚀 Opportunities (โอกาส)</span>
                        </div>
                        <ul className="swot-list">
                          {selectedStock.swot.opportunities?.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="swot-box threats">
                        <div className="swot-box-title">
                          <span>⚡ Threats (อุปสรรค/ความเสี่ยง)</span>
                        </div>
                        <ul className="swot-list">
                          {selectedStock.swot.threats?.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* Revenue Tab */}
                  {detailTab === 'revenue' && (
                    <div className="revenue-detail-card">
                      <div className="revenue-metric-grid">
                        <div className="revenue-metric-box">
                          <div className="revenue-metric-label">รายได้ 3 ปีย้อนหลัง (3-Year Fiscal Revenue Growth)</div>
                          <div className="revenue-metric-value">{selectedStock.revenueGrowth3Years}</div>
                        </div>
                        <div className="revenue-metric-box">
                          <div className="revenue-metric-label">รายได้ 4 ไตรมาสล่าสุด (Last 4 Quarters Growth)</div>
                          <div className="revenue-metric-value">{selectedStock.revenueGrowth4Quarters}</div>
                        </div>
                      </div>
                      
                      <div style={{ marginTop: '1rem', background: 'rgba(255, 255, 255, 0.01)', border: '1px solid var(--border-glass)', borderRadius: '10px', padding: '1.25rem' }}>
                        <h4 style={{ fontFamily: 'var(--font-display)', color: 'var(--color-primary)', marginBottom: '0.5rem', fontSize: '0.95rem', fontWeight: '700' }}>
                          บทวิเคราะห์แนวโน้มรายได้ (Financial Evaluation)
                        </h4>
                        <p style={{ fontSize: '0.9rem', lineHeight: 1.6, color: 'var(--text-primary)' }}>
                          {selectedStock.revenueAnalysis}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Chart Tab (TradingView widget loading lazily) */}
                  {detailTab === 'chart' && (
                    <div className="chart-panel">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          Real-time chart powered by TradingView
                        </span>
                        <a 
                          href={`https://www.tradingview.com/symbols/${selectedStock.ticker}/`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="source-tag"
                          style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem', borderRadius: '4px' }}
                        >
                          Open in TradingView <ExternalLink size={12} />
                        </a>
                      </div>
                      <React.Suspense fallback={
                        <div className="chart-fallback-message">
                          <Loader2 className="animate-spin" size={24} />
                          <span>Loading technical chart...</span>
                        </div>
                      }>
                        <LazyTradingViewChart symbol={selectedStock.ticker} />
                      </React.Suspense>
                    </div>
                  )}
                </div>

                {/* Grounding sources tags */}
                {result.searchSources && result.searchSources.length > 0 && (
                  <div className="glass-panel sources-panel">
                    <span className="sources-title">ข้อมูลอ้างอิงจากเว็บบอร์ด / แหล่งข่าวล่าสุด (Sources):</span>
                    {result.searchSources.slice(0, 5).map((source, i) => (
                      <a 
                        key={i} 
                        href={source.uri} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="source-tag"
                      >
                        {source.title.length > 25 ? `${source.title.slice(0, 25)}...` : source.title}
                        <ExternalLink size={12} />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
