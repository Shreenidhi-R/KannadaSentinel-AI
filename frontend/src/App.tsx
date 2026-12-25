
import { useState } from 'react'
import './App.css'
import BatchAnalysis from './components/BatchAnalysis'
import History from './components/History'


type Sentiment = 'Positive' | 'Negative' | 'Neutral'

type Prediction = {
  text: string
  sentiment: Sentiment
  confidence: number
}

const HISTORY_KEY = 'kannadaSentinelHistory'

const examples = [
  'ಈ ಬೆಲೆಗೆ ತಕ್ಕಂತೆ ತುಂಬಾ ಉತ್ತಮವಾಗಿದೆ! ಚೆನ್ನಾಗಿದೆ ಮತ್ತು ಬಳಸಲು ಸುಲಭ.',
  'ಸೇವೆ ತುಂಬಾ ಕಳಪೆಯಾಗಿದೆ ಮತ್ತು ನನಗೆ ತೃಪ್ತಿ ಇಲ್ಲ.',
  'ಇಂದು ಬೆಂಗಳೂರಿನಲ್ಲಿ ಸಾಮಾನ್ಯ ವಾತಾವರಣವಿದೆ.',
  'ಕನ್ನಡ ಭಾಷೆ ಮತ್ತು ಸಂಸ್ಕೃತಿ ತುಂಬಾ ಮೆಚ್ಚುಗೆ!',
]

const navigation = [
  { key: 'Live Analyzer', kn: 'ಮುನ್ಸೂಚನೆ', en: 'Live Analyzer' },
  { key: 'Batch Upload', kn: 'ಬ್ಯಾಚ್ ವಿಶ್ಲೇಷಣೆ', en: 'Batch Analysis' },
  { key: 'History', kn: 'ಇತಿಹಾಸ', en: 'History' },
  
]

function App() {
  const [text, setText] = useState(examples[0])
  const [result, setResult] = useState<Prediction | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [activePage, setActivePage] = useState('Live Analyzer')
  const [language] = useState<'kn' | 'en'>('kn')

  const labels = language === 'kn'
    ? {
        heading: 'ಕನ್ನಡ ಪಠ್ಯ ಭಾವನೆ ವಿಶ್ಲೇಷಣೆ',
        subtitle: 'AI ಬಳಸಿ ಕನ್ನಡ ಪಠ್ಯದ ಭಾವನೆಯನ್ನು ತಕ್ಷಣ ಗುರುತಿಸಿ',
        samples: 'ಉದಾಹರಣೆಗಳು',
        analyze: 'ಭಾವನೆ ವಿಶ್ಲೇಷಿಸಿ',
        clear: 'ಅಳಿಸಿ',
        result: 'ವಿಶ್ಲೇಷಣೆಯ ಫಲಿತಾಂಶ',
        confidence: 'ವಿಶ್ವಾಸಾರ್ಹತೆಯ ಮಟ್ಟ',
        waiting: 'ನಿಮ್ಮ ವಿಶ್ಲೇಷಣೆಯ ಫಲಿತಾಂಶ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ',
        positive: 'ಧನಾತ್ಮಕ',
        negative: 'ಋಣಾತ್ಮಕ',
        neutral: 'ತಟಸ್ಥ',
        analyzedText: 'ವಿಶ್ಲೇಷಿಸಿದ ಕನ್ನಡ ಪಠ್ಯ',
      }
    : {
        heading: 'Kannada Text Sentiment Analysis',
        subtitle: 'Analyze Kannada text to detect positive, neutral, or negative sentiment instantly using AI',
        samples: 'Sample Sentences',
        analyze: 'Analyze Sentiment',
        clear: 'Clear',
        result: 'Analysis Result',
        confidence: 'Confidence Breakdown',
        waiting: 'Your analysis result will appear here',
        positive: 'Positive',
        negative: 'Negative',
        neutral: 'Neutral',
        analyzedText: 'Analyzed Text',
      }

  function saveToHistory(data: Prediction) {
    try {
      const saved = localStorage.getItem(HISTORY_KEY)
      const existing = saved ? JSON.parse(saved) : []

      const newRecord = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        text: data.text,
        sentiment: data.sentiment,
        confidence: data.confidence,
        source: 'Live',
        date: new Date().toISOString(),
      }

      localStorage.setItem(
        HISTORY_KEY,
        JSON.stringify([newRecord, ...existing])
      )

      window.dispatchEvent(new Event('historyUpdated'))
    } catch (err) {
      console.error('Could not save prediction history:', err)
    }
  }

  async function analyze() {
    if (!text.trim()) {
      setError('Please enter some Kannada text.')
      return
    }

    setLoading(true)
    setError('')
    setResult(null)

    try {
      const response = await fetch(
        'http://127.0.0.1:8000/predict',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ text }),
        }
      )

      if (!response.ok) {
        throw new Error('Prediction request failed')
      }

      const data: Prediction = await response.json()

      setResult(data)
      saveToHistory(data)

    } catch {
      setError(
        'Could not connect to the AI server. Please check that your backend is running.'
      )
    } finally {
      setLoading(false)
    }
  }

  function clearText() {
    setText('')
    setResult(null)
    setError('')
  }

  const sentimentLabel = result
    ? result.sentiment === 'Positive'
      ? labels.positive
      : result.sentiment === 'Negative'
        ? labels.negative
        : labels.neutral
    : ''

  return (
    <div className="reference-app">

      {/* Header */}
      <header className="reference-header">

        <div className="reference-brand">
          <div className="reference-logo">ಅ</div>

          <div>
            <strong>ಭಾವನಾ - Kannada Sentiment AI</strong>
            <small>ಕನ್ನಡ ಪಠ್ಯ ಭಾವನೆ ವಿಶ್ಲೇಷಣೆ</small>
          </div>
        </div>

        <nav className="reference-nav">
          {navigation.map(item => (
            <button
              key={item.key}
              className={
                activePage === item.key ? 'selected' : ''
              }
              onClick={() => setActivePage(item.key)}
            >
              <span className="nav-kn">{item.kn}</span>
              <span className="nav-en">{item.en}</span>
            </button>
          ))}
        </nav>

       

      </header>

      {/* Main Content */}
      <main className="reference-main">

        {activePage === 'Live Analyzer' && (
          <>
            <div className="reference-title">
              <h1>{labels.heading}</h1>
              <p>{labels.subtitle}</p>
            </div>

            <section className="analyzer-card">

              <textarea
                value={text}
                onChange={event => {
                  setText(event.target.value)
                  setResult(null)
                  setError('')
                }}
                maxLength={1000}
                placeholder="ನಿಮ್ಮ ಕನ್ನಡ ಪಠ್ಯವನ್ನು ಇಲ್ಲಿ ಬರೆಯಿರಿ..."
              />

              <div className="reference-counter">
                {text.length} / 1000
              </div>

              <div className="reference-samples">
                <strong>
                  {labels.samples} / Sample Sentences:
                </strong>

                <div className="sample-list">
                  {examples.map((example, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        setText(example)
                        setResult(null)
                        setError('')
                      }}
                    >
                      {example.length > 38
                        ? example.slice(0, 38) + '...'
                        : example}
                    </button>
                  ))}
                </div>
              </div>

              <div className="reference-buttons">

                <button
                  className="reference-analyze"
                  onClick={analyze}
                  disabled={loading}
                >
                  {loading
                    ? '◌ Analyzing...'
                    : `⚡ ${labels.analyze} / Analyze`}
                </button>

                <button
                  className="reference-clear"
                  onClick={clearText}
                >
                  {labels.clear} / Clear
                </button>

              </div>

              <div className="reference-result">

                <h3>
                  {labels.result} / Analysis Result
                </h3>

                {result ? (
                  <>
                    <div
                      className={`reference-badge ${result.sentiment.toLowerCase()}`}
                    >
                      {result.sentiment === 'Positive'
                        ? '☺'
                        : result.sentiment === 'Negative'
                          ? '☹'
                          : '◉'}

                      {' '}

                      {sentimentLabel} / {result.sentiment}
                      {' '}({result.confidence.toFixed(2)}%)
                    </div>

                    <strong className="breakdown-title">
                      {labels.confidence}:
                    </strong>

                    <div className="confidence-row">
                      <span>{sentimentLabel}</span>

                      <div className="confidence-track">
                        <div
                          className={`confidence-fill ${result.sentiment.toLowerCase()}`}
                          style={{
                            width: `${Math.min(100, Math.max(0, result.confidence))}%`,
                          }}
                        />
                      </div>

                      <strong>
                        {result.confidence.toFixed(2)}%
                      </strong>
                    </div>

                    <p className="confidence-note">
                      IndicBERT model prediction confidence.
                    </p>

                    <div className="prediction-text">
                      <strong>
                        {labels.analyzedText} / Analyzed Text:
                      </strong>
                      <p>{result.text}</p>
                    </div>
                  </>
                ) : (
                  <div className="reference-empty">
                    <span>✧</span>
                    <p>{labels.waiting}</p>
                    <small>
                      Enter Kannada text and click Analyze Sentiment.
                    </small>
                  </div>
                )}

                {error && (
                  <p className="reference-error">{error}</p>
                )}

              </div>
            </section>
          </>
        )}

        {/* Batch Analysis */}
        {activePage === 'Batch Upload' && (
          <BatchAnalysis />
        )}

        {/* History */}
        {activePage === 'History' && (
          <>
            <div className="reference-title">
              <h1>ಇತಿಹಾಸ / Prediction History</h1>
              <p>View and manage your previous sentiment predictions.</p>
            </div>

            <History />
          </>
        )}

       

      </main>

      {/* Footer */}
      <footer className="reference-footer">
        <span>✧ KannadaSentinel AI</span>
        <span>
          Powered by IndicBERT · FastAPI · React
        </span>
      </footer>

    </div>
  )
}

export default App
