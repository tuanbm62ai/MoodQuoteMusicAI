import { useState } from 'react'
import { analyzeMood } from './modules/moodAnalyzer'
import { generateQuote } from './modules/quoteGenerator'
import { recommendMusic } from './modules/musicRecommender'
import APITest from './components/APITest'
import './App.css'

function App() {
  const [activeTab, setActiveTab] = useState('app') // 'app' or 'test'
  const [moodInput, setMoodInput] = useState('')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!moodInput.trim()) return

    setLoading(true)
    setError(null)
    setResults(null)
    
    try {
      // Step 1: Analyze mood
      const moodAnalysis = analyzeMood(moodInput)
      
      // Step 2 & 3: Generate quote and recommend music in parallel
      const [quote, songs] = await Promise.all([
        generateQuote(moodAnalysis, moodInput),
        recommendMusic(moodAnalysis, moodInput, 5)
      ])
      
      setResults({
        moodAnalysis,
        quote,
        songs
      })
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app">
      <div className="container">
        <div className="tabs">
          <button 
            className={`tab ${activeTab === 'app' ? 'active' : ''}`}
            onClick={() => setActiveTab('app')}
          >
            🎵 App
          </button>
          <button 
            className={`tab ${activeTab === 'test' ? 'active' : ''}`}
            onClick={() => setActiveTab('test')}
          >
            🔍 Test API
          </button>
        </div>

        {activeTab === 'app' ? (
          <>
            <h1 className="title">Mood → Quote → Music</h1>
            <p className="subtitle">Share your mood and get a quote + music recommendations</p>
        
        <form onSubmit={handleSubmit} className="form">
          <textarea
            className="mood-input"
            placeholder="How are you feeling? (e.g., 'I feel sad and lonely today' or 'I'm so happy and excited!')"
            value={moodInput}
            onChange={(e) => setMoodInput(e.target.value)}
            rows="3"
          />
          <button 
            type="submit" 
            className="submit-btn"
            disabled={loading || !moodInput.trim()}
          >
            {loading ? 'Processing...' : 'Get Quote & Music'}
          </button>
        </form>

        {error && (
          <div className="error-message">
            <p>⚠️ {error}</p>
            <p className="error-hint">Make sure you have set up your API keys in the .env file.</p>
          </div>
        )}

        {results && (
          <div className="results">
            <div className="mood-analysis">
              <h2>Mood Analysis</h2>
              <div className="analysis-details">
                <span className="badge emotion">Emotion: {results.moodAnalysis.emotion}</span>
                <span className="badge tone">Tone: {results.moodAnalysis.tone}</span>
                <span className="badge energy">Energy: {results.moodAnalysis.energy}</span>
              </div>
            </div>

            <div className="quote-section">
              <h2>Your Quote</h2>
              <p className="quote">{results.quote}</p>
            </div>

            <div className="music-section">
              <h2>Music Recommendations</h2>
              <ul className="song-list">
                {results.songs.map((song, index) => (
                  <li key={index} className="song-item">
                    {song.thumbnail && (
                      <img src={song.thumbnail} alt={song.title} className="song-thumbnail" />
                    )}
                    <div className="song-info">
                      <div className="song-title">{song.title}</div>
                      <div className="song-artist">by {song.artist}</div>
                      <div className="song-reason">{song.reason}</div>
                      {song.youtubeUrl && (
                        <a 
                          href={song.youtubeUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="youtube-link"
                        >
                          🎵 Listen on YouTube
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
          </>
        ) : (
          <APITest />
        )}
      </div>
    </div>
  )
}

export default App

