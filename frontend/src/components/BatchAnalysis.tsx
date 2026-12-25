
import { useRef, useState } from 'react'
import Papa from 'papaparse'
import * as XLSX from 'xlsx'
import './BatchAnalysis.css'

type Sentiment = 'Positive' | 'Negative' | 'Neutral'

type RowResult = {
  id: number
  text: string
  sentiment: Sentiment
  confidence: number
}

type ApiResult = {
  text: string
  sentiment: Sentiment
  confidence: number
}

function BatchAnalysis() {
  const fileInput = useRef<HTMLInputElement>(null)

  const [fileName, setFileName] = useState('')
  const [rows, setRows] = useState<RowResult[]>([])
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState('')
  const [dragging, setDragging] = useState(false)

  const positive = rows.filter(
    row => row.sentiment === 'Positive'
  ).length

  const negative = rows.filter(
    row => row.sentiment === 'Negative'
  ).length

  const neutral = rows.filter(
    row => row.sentiment === 'Neutral'
  ).length

  const total = rows.length

  const positivePercent = total ? (positive / total) * 100 : 0
  const negativePercent = total ? (negative / total) * 100 : 0
  const neutralPercent = total ? (neutral / total) * 100 : 0

  async function analyzeFile(file: File) {
    setError('')
    setRows([])
    setProgress(0)
    setFileName(file.name)

    const extension = file.name.split('.').pop()?.toLowerCase()

    if (!['csv', 'txt', 'xlsx', 'xls'].includes(extension || '')) {
      throw new Error('Please upload a CSV, TXT or Excel file.')
    }

    let sentences: string[] = []

    if (extension === 'txt') {
      const content = await file.text()

      sentences = content
        .split(/\r?\n/)
        .map(line => line.trim())
        .filter(Boolean)
    } else {
      let records: Record<string, unknown>[] = []

      if (extension === 'csv') {
        const content = await file.text()

        const parsed = Papa.parse<Record<string, unknown>>(content, {
          header: true,
          skipEmptyLines: true,
          transformHeader: header => header.trim().toLowerCase(),
        })

        if (parsed.errors.length > 0 && parsed.data.length === 0) {
          throw new Error('Could not read this CSV file.')
        }

        records = parsed.data
      } else {
        const buffer = await file.arrayBuffer()

        const workbook = XLSX.read(buffer, {
          type: 'array',
        })

        const firstSheetName = workbook.SheetNames[0]

        if (!firstSheetName) {
          throw new Error('The Excel file does not contain a worksheet.')
        }

        const firstSheet = workbook.Sheets[firstSheetName]

        records = XLSX.utils.sheet_to_json<Record<string, unknown>>(
          firstSheet,
          { defval: '' }
        )

        records = records.map(row => {
          const normalized: Record<string, unknown> = {}

          Object.entries(row).forEach(([key, value]) => {
            normalized[key.trim().toLowerCase()] = value
          })

          return normalized
        })
      }

      const preferredColumns = [
        'text',
        'sentence',
        'clean_text',
        'review',
        'comment',
        'content',
      ]

      const headers = Object.keys(records[0] || {})

      const textColumn = preferredColumns.find(
        column => headers.includes(column)
      )

      if (!textColumn) {
        throw new Error(
          `No text column found. Available columns: ${headers.join(', ')}`
        )
      }

      sentences = records
        .map(row => String(row[textColumn] || '').trim())
        .filter(Boolean)
    }

    if (sentences.length === 0) {
      throw new Error('No text sentences were found in this file.')
    }

    if (sentences.length > 500) {
      throw new Error(
        'Please upload at most 500 sentences at a time.'
      )
    }

    const results: RowResult[] = []

    for (let i = 0; i < sentences.length; i++) {
      const response = await fetch(
        'http://127.0.0.1:8000/predict',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            text: sentences[i],
          }),
        }
      )

      if (!response.ok) {
        throw new Error(
          `Prediction failed at row ${i + 1}.`
        )
      }

      const data: ApiResult = await response.json()

      results.push({
        id: i + 1,
        text: data.text,
        sentiment: data.sentiment,
        confidence: data.confidence,
      })

      setProgress(
        Math.round(((i + 1) / sentences.length) * 100)
      )

      // Update the results progressively.
      setRows([...results])
    }
  }

  async function handleFile(file?: File) {
    if (!file || loading) return

    setLoading(true)
    setError('')
    setRows([])
    setProgress(0)

    try {
      await analyzeFile(file)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Batch analysis failed.'
      )
    } finally {
      setLoading(false)
    }
  }

  function downloadCSV() {
    if (rows.length === 0) return

    const csv = Papa.unparse(
      rows.map(row => ({
        id: row.id,
        text: row.text,
        sentiment: row.sentiment,
        confidence: row.confidence,
      }))
    )

    const blob = new Blob(
      [csv],
      { type: 'text/csv;charset=utf-8;' }
    )

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'KannadaSentinel_Batch_Results.csv'
    link.click()

    URL.revokeObjectURL(url)
  }

  return (
    <div className="batch-page">

      {/* Page Heading */}
      <div className="batch-heading">
        <div>
          <h2>ಬ್ಯಾಚ್ ವಿಶ್ಲೇಷಣೆ</h2>
          <p>
            Batch Analysis · Analyze multiple Kannada sentences at once
          </p>
        </div>

        <span className="batch-model">
          ✦ IndicBERT Powered
        </span>
      </div>

      {/* Upload Section */}
      <section className="batch-upload-card">
        <h3>ಡೇಟಾಸೆಟ್ ಅಪ್‌ಲೋಡ್ / Upload Dataset</h3>

        <p className="batch-description">
          Upload a CSV, TXT or Excel file containing Kannada text.
        </p>

        <div
          className={`drop-zone ${dragging ? 'dragging' : ''}`}
          onDragOver={event => {
            event.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={event => {
            event.preventDefault()
            setDragging(false)
            void handleFile(event.dataTransfer.files[0])
          }}
        >
          <div className="upload-icon">⇧</div>

          <h4>ನಿಮ್ಮ ಫೈಲ್ ಅನ್ನು ಇಲ್ಲಿ ಬಿಡಿ</h4>

          <p>Drag and drop your dataset here</p>

          <button
            className="choose-file"
            onClick={() => fileInput.current?.click()}
            disabled={loading}
          >
            Choose File
          </button>

          <small>
            Supported formats: CSV, TXT, XLSX, XLS · Maximum 500 sentences
          </small>

          <input
            ref={fileInput}
            type="file"
            accept=".csv,.txt,.xlsx,.xls"
            hidden
            onChange={event => {
              void handleFile(event.target.files?.[0])
              event.target.value = ''
            }}
          />
        </div>

        {fileName && (
          <div className="selected-file">
            <span>▤</span>

            <div>
              <strong>{fileName}</strong>

              <small>
                {loading
                  ? `Analyzing dataset... ${progress}%`
                  : error
                    ? 'Upload unsuccessful'
                    : `${total} sentences analyzed`}
              </small>
            </div>

            {!loading && total > 0 && (
              <span className="file-check">✓</span>
            )}
          </div>
        )}

        {loading && (
          <div className="batch-progress">
            <div>
              <strong>Analyzing sentences...</strong>
              <span>{progress}%</span>
            </div>

            <div className="batch-progress-track">
              <div
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {error && (
          <p className="batch-error">{error}</p>
        )}
      </section>

      {/* Statistics and Results */}
      {total > 0 && (
        <>
          <section className="batch-stat-grid">

            <div className="batch-stat">
              <small>TOTAL ANALYZED</small>
              <strong>{total}</strong>
              <span>All sentences</span>
            </div>

            <div className="batch-stat positive-stat">
              <small>POSITIVE / ಧನಾತ್ಮಕ</small>
              <strong>{positive}</strong>
              <span>{positivePercent.toFixed(1)}% of total</span>
            </div>

            <div className="batch-stat negative-stat">
              <small>NEGATIVE / ಋಣಾತ್ಮಕ</small>
              <strong>{negative}</strong>
              <span>{negativePercent.toFixed(1)}% of total</span>
            </div>

            <div className="batch-stat neutral-stat">
              <small>NEUTRAL / ತಟಸ್ಥ</small>
              <strong>{neutral}</strong>
              <span>{neutralPercent.toFixed(1)}% of total</span>
            </div>

          </section>

          {/* Sentiment Distribution */}
          <section className="batch-chart-card">

            <div className="batch-section-heading">
              <div>
                <h3>
                  ಭಾವನೆ ವಿತರಣೆ / Sentiment Distribution
                </h3>

                <p>
                  Sentiment breakdown of your uploaded dataset
                </p>
              </div>

              <button
                className="download-results"
                onClick={downloadCSV}
              >
                ↓ Download CSV
              </button>
            </div>

            <div className="distribution-layout">

              <div
                className="sentiment-donut"
                style={{
                  background: `conic-gradient(
                    #35a77d 0% ${positivePercent}%,
                    #df6262 ${positivePercent}% ${positivePercent + negativePercent}%,
                    #e5aa46 ${positivePercent + negativePercent}% 100%
                  )`,
                }}
              >
                <div>
                  <strong>{total}</strong>
                  <small>Total</small>
                </div>
              </div>

              <div className="distribution-legend">

                <div>
                  <span className="legend-dot positive-dot" />
                  Positive
                  <strong>{positive}</strong>
                </div>

                <div>
                  <span className="legend-dot negative-dot" />
                  Negative
                  <strong>{negative}</strong>
                </div>

                <div>
                  <span className="legend-dot neutral-dot" />
                  Neutral
                  <strong>{neutral}</strong>
                </div>

              </div>
            </div>
          </section>

          {/* Results Table */}
          <section className="batch-table-card">

            <div className="batch-section-heading">
              <div>
                <h3>
                  ವಿಶ್ಲೇಷಣೆ ಫಲಿತಾಂಶಗಳು / Analysis Results
                </h3>

                <p>
                  Predictions generated by your IndicBERT model
                </p>
              </div>

              <span>{total} records</span>
            </div>

            <div className="batch-table-wrap">
              <table className="batch-table">

                <thead>
                  <tr>
                    <th>#</th>
                    <th>Kannada Text</th>
                    <th>Sentiment</th>
                    <th>Confidence</th>
                  </tr>
                </thead>

                <tbody>
                  {rows.map(row => (
                    <tr key={row.id}>
                      <td>{row.id}</td>

                      <td className="batch-kannada-text">
                        {row.text}
                      </td>

                      <td>
                        <span
                          className={`table-badge ${row.sentiment.toLowerCase()}`}
                        >
                          {row.sentiment}
                        </span>
                      </td>

                      <td>
                        {row.confidence.toFixed(2)}%
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          </section>
        </>
      )}
    </div>
  )
}

export default BatchAnalysis
