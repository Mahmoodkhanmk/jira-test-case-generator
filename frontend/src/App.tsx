import { useState } from 'react';
import './App.css';

interface TestCaseRow {
  id: string;
  description: string;
  type: string;
  priority: string;
  steps: string[];
  expectedResult: string;
}

function App() {
  const [requirements, setRequirements] = useState('Generate test cases for https://login.circle.so/sign_in?\nrequest_host=www.sdetclub.com#email');
  const [activeProvider, setActiveProvider] = useState('ollama'); // 'ollama' or 'openai' (which handles groq inside under 'apiKey')
  const [numCases, setNumCases] = useState(5);
  
  // Basic config for providers (just exposing Ollama Model and OpenAI Key for simplicity matching UI extension)
  const [apiConfig, setApiConfig] = useState({
    ollamaModel: 'gpt-oss:20b',
    openAiKey: '',
    groqKey: ''
  });

  const [loading, setLoading] = useState(false);
  const [testCases, setTestCases] = useState<TestCaseRow[]>([]);
  const [errorMsg, setErrorMsg] = useState('');

  // Sample history state
  const [history, setHistory] = useState([
    { time: "Mar 9, 01:05 AM", text: "Generate test cases for https://login.ci...", count: 5 }
  ]);

  const handleGenerate = async () => {
    setLoading(true);
    setErrorMsg('');
    setTestCases([]);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          requirements, 
          config: {
            activeProvider,
            ollamaModel: apiConfig.ollamaModel,
            openAiKey: apiConfig.openAiKey,
            groqKey: apiConfig.groqKey,
            numCases
          } 
        })
      });
      const data = await response.json();
      
      if(data.error) {
        setErrorMsg(`Failed to generate.\nReason: ${data.details || data.error}`);
      } else {
        // Try to parse the JSON returned from backend natively into exact array structure
        try {
          let rawData = typeof data.testCases === 'string' ? data.testCases : JSON.stringify(data.testCases);
          // Strip out markdown formatting that some local Ollama models leak
          rawData = rawData.replace(/```json/g, '').replace(/```/g, '').trim();
          
          const parsed = JSON.parse(rawData);
          setTestCases(Array.isArray(parsed) ? parsed : []);
          
          // Add to history
          setHistory([{
            time: new Date().toLocaleString([], {month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit'}),
            text: requirements.substring(0, 40) + "...",
            count: numCases
          }, ...history].slice(0, 10));

        } catch(err) {
            setErrorMsg('Received unparsable format from API. Ensure model properly respects JSON schema.');
        }
      }
    } catch (error) {
       setErrorMsg('Network error. Is the backend running?');
    }
    setLoading(false);
  }

  const downloadCSV = () => {
    if(testCases.length === 0) return;
    const headers = ["ID", "Description", "Type", "Priority", "Steps", "Expected Result"];
    const rows = testCases.map(tc => [
      tc.id,
      `"${tc.description.replace(/"/g, '""')}"`,
      tc.type,
      tc.priority,
      `"${tc.steps.join('\n').replace(/"/g, '""')}"`,
      `"${tc.expectedResult.replace(/"/g, '""')}"`
    ]);
    
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "test_cases.csv");
    document.body.appendChild(link);
    link.click();
  }

  return (
    <div className="app-wrapper">
      <header className="top-header">
        <h1>🧪 Test Case Generator</h1>
        <p>Generate test cases using AI-powered LLMs (Ollama, OpenAI)</p>
      </header>

      <div className="main-container">
        
        <div className="center-content">
          <div className="card form-card">
            <h2>Generate Test Cases</h2>
            
            {errorMsg && (
              <div className="error-box">{errorMsg}</div>
            )}

            <div className="form-group">
              <label>Requirements <span className="req">*</span></label>
              <textarea 
                className="req-input" 
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
              />
              <span className="hint">Provide clear requirements for the feature you want to test. The more detailed, the better the generated test cases.</span>
            </div>

            <div className="form-group">
              <label>LLM Provider <span className="req">*</span></label>
              <div className="provider-toggle" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
                <div className={`provider-btn ${activeProvider === 'ollama' ? 'active' : ''}`} onClick={() => setActiveProvider('ollama')}>
                  <div className="status-dot"></div>
                  Ollama
                  <span className="sub">(Local)</span>
                </div>
                <div className={`provider-btn ${activeProvider === 'groq' ? 'active' : ''}`} onClick={() => setActiveProvider('groq')}>
                  <div className="status-dot" style={{background: activeProvider === 'groq' ? '#f59e0b' : '#d1d5db'}}></div>
                  Groq
                  <span className="sub">(API)</span>
                </div>
                <div className={`provider-btn ${activeProvider === 'openai' ? 'active' : ''}`} onClick={() => setActiveProvider('openai')}>
                  <div className="status-dot" style={{background: activeProvider === 'openai' ? '#10b981' : '#d1d5db'}}></div>
                  OpenAI
                  <span className="sub">(API)</span>
                </div>
              </div>

              {activeProvider === 'ollama' && (
                <div className="api-settings-inline">
                  <label>Ollama Model Name</label>
                  <input type="text" value={apiConfig.ollamaModel} onChange={e => setApiConfig({...apiConfig, ollamaModel: e.target.value})} placeholder="e.g. gpt-oss:20b" />
                </div>
              )}
              {activeProvider === 'groq' && (
                <div className="api-settings-inline">
                  <label>Groq API Key</label>
                  <input type="password" value={apiConfig.groqKey} onChange={e => setApiConfig({...apiConfig, groqKey: e.target.value})} placeholder="gsk_..." />
                </div>
              )}
              {activeProvider === 'openai' && (
                <div className="api-settings-inline">
                  <label>OpenAI API Key</label>
                  <input type="password" value={apiConfig.openAiKey} onChange={e => setApiConfig({...apiConfig, openAiKey: e.target.value})} placeholder="sk-..." />
                </div>
              )}
            </div>

            <div className="form-group">
              <label>Number of Test Cases: {numCases}</label>
              <div className="slider-container">
                <input 
                  type="range" 
                  min="1" max="20" 
                  value={numCases} 
                  onChange={(e) => setNumCases(parseInt(e.target.value))}
                  className="slider"
                />
              </div>
              <span className="hint">Generate between 1 and 20 test cases (recommended: 5-10)</span>
            </div>

            <button className="generate-action-btn" onClick={handleGenerate} disabled={loading || !requirements.trim()}>
              {loading ? '⏳ Generating...' : '✓ Generate Test Cases'}
            </button>
          </div>

          {/* RESULTS TABLE SECTION */}
          {testCases.length > 0 && (
            <div className="card table-card">
              <div className="table-header">
                <h2>Generated Test Cases ({testCases.length})</h2>
                <button className="csv-btn" onClick={downloadCSV}>📥 Download CSV</button>
              </div>
              
              <table className="results-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Description</th>
                    <th>Type</th>
                    <th>Priority</th>
                    <th>Steps</th>
                    <th>Expected Result</th>
                  </tr>
                </thead>
                <tbody>
                  {testCases.map((tc, idx) => (
                    <tr key={idx} style={{backgroundColor: tc.description.toLowerCase().includes('blank') ? '#fffbeb' : 'transparent'}}>
                      <td style={{color: '#6b7280', fontSize: '0.8rem'}}>{tc.id}</td>
                      <td style={{fontWeight: 500}}>{tc.description}</td>
                      <td>
                        <span className={`chip ${tc.type.toLowerCase().includes('positive') ? 'positive' : 'negative'}`}>
                           {tc.type.toLowerCase().includes('positive') ? '✓ Positive' : 'X Negative'}
                        </span>
                      </td>
                      <td>
                        <span className={`chip ${tc.priority.toLowerCase()}`}>
                          {tc.priority}
                        </span>
                      </td>
                      <td>
                        <ol className="steps-list">
                          {tc.steps.map((step, sIdx) => <li key={sIdx}>{step}</li>)}
                        </ol>
                      </td>
                      <td>{tc.expectedResult}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </div>

        {/* SIDEBAR SECTION */}
        <div className="sidebar">
          <div className="card sidebar-card">
            <div className="sidebar-header">
              ⏳ History (Last 10)
            </div>
            <div className="history-list-sidebar">
              {history.map((h, i) => (
                <div key={i} className="history-block">
                  <div className="time">🟢 {h.time}</div>
                  <div>{h.text}</div>
                  <div style={{marginTop: '0.5rem', fontSize:'0.75rem', opacity: 0.8}}>{h.count} test cases</div>
                </div>
              ))}
            </div>
            <div className="history-footer">
              Showing {history.length} most recent generations
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

export default App;
