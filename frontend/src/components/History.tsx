
import { useEffect, useMemo, useState } from 'react'
import './History.css'

type Sentiment = 'Positive' | 'Negative' | 'Neutral'

export type HistoryRecord = {
  id: string
  text: string
  sentiment: Sentiment
  confidence: number
  source: 'Live' | 'Batch'
  date: string
}

const STORAGE_KEY = 'kannadaSentinelHistory'

function History() {
  const [records, setRecords] = useState<HistoryRecord[]>([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')

  useEffect(() => {
    function loadHistory() {
      try {
        const saved = localStorage.getItem(STORAGE_KEY)
        setRecords(saved ? JSON.parse(saved) : [])
      } catch {
        setRecords([])
      }
    }

    loadHistory()

    window.addEventListener('storage', loadHistory)
    window.addEventListener('historyUpdated', loadHistory)

    return () => {
      window.removeEventListener('storage', loadHistory)
      window.removeEventListener('historyUpdated', loadHistory)
    }
  }, [])

  const positive = records.filter(
    item => item.sentiment === 'Positive'
  ).length

  const negative = records.filter(
    item => item.sentiment === 'Negative'
  ).length

  const neutral = records.filter(
    item => item.sentiment === 'Neutral'
  ).length

  const filteredRecords = useMemo(() => {
    return records.filter(item => {
      const matchesSearch = item.text
        .toLowerCase()
        .includes(search.toLowerCase())

      const matchesFilter =
        filter === 'All' || item.sentiment === filter

      return matchesSearch && matchesFilter
    })
  }, [records, search, filter])

  function deleteRecord(id: string) {
    const updated = records.filter(item => item.id !== id)

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
    setRecords(updated)
    window.dispatchEvent(new Event('historyUpdated'))
  }

  function clearHistory() {
    if (!window.confirm('Are you sure you want to clear all prediction history?')) {
      return
    }

    localStorage.removeItem(STORAGE_KEY)
    setRecords([])
    window.dispatchEvent(new Event('historyUpdated'))
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleString()
  }

  return (
    <div className="history-page">

      <div className="history-heading">
        <div>
          <h2>ಇತಿಹಾಸ</h2>
          <p>Prediction History · View your previous sentiment analyses</p>
        </div>

        <button
          className="history-clear"
          onClick={clearHistory}
          disabled={records.length === 0}
        >
          Clear History
        </button>
      </div>

      {/* Statistics */}
      <section className="history-stats">

        <div className="history-stat">
          <small>TOTAL PREDICTIONS</small>
          <strong>{records.length}</strong>
          <span>All predictions</span>
        </div>

        <div className="history-stat positive">
          <small>POSITIVE / ಧನಾತ್ಮಕ</small>
          <strong>{positive}</strong>
          <span>Positive predictions</span>
        </div>

        <div className="history-stat negative">
          <small>NEGATIVE / ಋಣಾತ್ಮಕ</small>
          <strong>{negative}</strong>
          <span>Negative predictions</span>
        </div>

        <div className="history-stat neutral">
          <small>NEUTRAL / ತಟಸ್ಥ</small>
          <strong>{neutral}</strong>
          <span>Neutral predictions</span>
        </div>

      </section>

      {/* Search and Filter */}
      <section className="history-card">

        <div className="history-toolbar">
          <input
            type="text"
            placeholder="Search Kannada text..."
            value={search}
            onChange={event => setSearch(event.target.value)}
          />

          <select
            value={filter}
            onChange={event => setFilter(event.target.value)}
          >
            <option value="All">All Sentiments</option>
            <option value="Positive">Positive</option>
            <option value="Negative">Negative</option>
            <option value="Neutral">Neutral</option>
          </select>
        </div>

        <div className="history-table-wrap">
          <table className="history-table">

            <thead>
              <tr>
                <th>#</th>
                <th>Kannada Text</th>
                <th>Sentiment</th>
                <th>Confidence</th>
                <th>Source</th>
                <th>Date & Time</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredRecords.map((item, index) => (
                <tr key={item.id}>
                  <td>{index + 1}</td>

                  <td className="history-kannada">
                    {item.text}
                  </td>

                  <td>
                    <span className={`history-badge ${item.sentiment.toLowerCase()}`}>
                      {item.sentiment}
                    </span>
                  </td>

                  <td>{item.confidence.toFixed(2)}%</td>

                  <td>{item.source}</td>

                  <td>{formatDate(item.date)}</td>

                  <td>
                    <button
                      className="history-delete"
                      onClick={() => deleteRecord(item.id)}
                      title="Delete record"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>

          </table>

          {filteredRecords.length === 0 && (
            <div className="history-empty">
              <span>✧</span>
              <h3>No prediction history found</h3>
              <p>
                Your previous predictions will appear here once saved.
              </p>
            </div>
          )}

        </div>

        <div className="history-footer">
          Showing {filteredRecords.length} of {records.length} records
        </div>

      </section>
    </div>
  )
}

export default History
