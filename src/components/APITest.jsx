import { useState } from 'react'
import { analyzeMood } from '../modules/moodAnalyzer'
import { generateQuote } from '../modules/quoteGenerator'
import { recommendMusic } from '../modules/musicRecommender'
import './APITest.css'

export default function APITest() {
  const [openaiKey, setOpenaiKey] = useState('')
  const [youtubeKey, setYoutubeKey] = useState('')
  const [testResults, setTestResults] = useState(null)
  const [loading, setLoading] = useState(false)

  const checkKeys = () => {
    const envOpenai = import.meta.env.VITE_OPENAI_API_KEY
    const envYoutube = import.meta.env.VITE_YOUTUBE_API_KEY
    
    return {
      openai: openaiKey || envOpenai || '',
      youtube: youtubeKey || envYoutube || '',
      hasOpenai: !!(openaiKey || envOpenai),
      hasYoutube: !!(youtubeKey || envYoutube)
    }
  }

  const testOpenAI = async () => {
    setLoading(true)
    setTestResults(null)
    
    const keys = checkKeys()
    if (!keys.hasOpenai) {
      setTestResults({ type: 'error', message: 'OpenAI API key chưa được cung cấp!' })
      setLoading(false)
      return
    }

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${keys.openai}`
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [{
            role: 'user',
            content: 'Say "OpenAI API is working!" in one sentence.'
          }],
          max_tokens: 50
        })
      })

      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: { message: 'Unknown error' } }))
        throw new Error(error.error?.message || `HTTP ${response.status}`)
      }

      const data = await response.json()
      const message = data.choices[0]?.message?.content
      
      setTestResults({
        type: 'success',
        title: 'OpenAI API Test',
        message: `✅ OpenAI API hoạt động tốt!`,
        details: `Response: ${message}\nModel: ${data.model}\nTokens: ${data.usage?.total_tokens || 'N/A'}`
      })
    } catch (error) {
      setTestResults({
        type: 'error',
        title: 'OpenAI API Test',
        message: `❌ Lỗi: ${error.message}`
      })
    } finally {
      setLoading(false)
    }
  }

  const testYouTube = async () => {
    setLoading(true)
    setTestResults(null)
    
    const keys = checkKeys()
    if (!keys.hasYoutube) {
      setTestResults({ type: 'error', message: 'YouTube API key chưa được cung cấp!' })
      setLoading(false)
      return
    }

    try {
      const searchQuery = 'happy upbeat songs official audio'
      const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoCategoryId=10&q=${encodeURIComponent(searchQuery)}&maxResults=3&key=${keys.youtube}`
      
      const response = await fetch(url)

      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: { message: 'Unknown error' } }))
        throw new Error(error.error?.message || `HTTP ${response.status}`)
      }

      const data = await response.json()
      
      if (!data.items || data.items.length === 0) {
        throw new Error('Không tìm thấy kết quả')
      }

      const songs = data.items.map(item => `${item.snippet.title} (${item.snippet.channelTitle})`).join('\n')
      
      setTestResults({
        type: 'success',
        title: 'YouTube API Test',
        message: `✅ YouTube API hoạt động tốt!`,
        details: `Tìm thấy ${data.items.length} video:\n\n${songs}`
      })
    } catch (error) {
      setTestResults({
        type: 'error',
        title: 'YouTube API Test',
        message: `❌ Lỗi: ${error.message}`
      })
    } finally {
      setLoading(false)
    }
  }

  const testFullPipeline = async () => {
    setLoading(true)
    setTestResults(null)
    
    const keys = checkKeys()
    if (!keys.hasOpenai || !keys.hasYoutube) {
      setTestResults({ 
        type: 'error', 
        message: 'Vui lòng cung cấp cả 2 API keys!' 
      })
      setLoading(false)
      return
    }

    try {
      const testMood = 'I feel happy and excited'
      const moodAnalysis = analyzeMood(testMood)
      
      setTestResults({ type: 'info', message: 'Đang test OpenAI...' })
      const quote = await generateQuote(moodAnalysis, testMood)
      
      setTestResults({ type: 'info', message: 'Đang test YouTube...' })
      const songs = await recommendMusic(moodAnalysis, testMood, 3)
      
      setTestResults({
        type: 'success',
        title: 'Full Pipeline Test',
        message: `✅ Full Pipeline hoạt động tốt!`,
        details: `Quote: "${quote}"\n\nMusic:\n${songs.map((s, i) => `${i + 1}. ${s.title} - ${s.artist}`).join('\n')}`
      })
    } catch (error) {
      setTestResults({
        type: 'error',
        title: 'Full Pipeline Test',
        message: `❌ Lỗi: ${error.message}`
      })
    } finally {
      setLoading(false)
    }
  }

  const keys = checkKeys()

  return (
    <div className="api-test">
      <h2>🔍 API Test Tool</h2>
      
      <div className="test-section">
        <h3>1. Kiểm tra API Keys</h3>
        <div className="key-status">
          <div className={keys.hasOpenai ? 'status-ok' : 'status-error'}>
            OpenAI Key: {keys.hasOpenai ? `✅ Đã có (${keys.openai.substring(0, 10)}...)` : '❌ Chưa có'}
          </div>
          <div className={keys.hasYoutube ? 'status-ok' : 'status-error'}>
            YouTube Key: {keys.hasYoutube ? `✅ Đã có (${keys.youtube.substring(0, 10)}...)` : '❌ Chưa có'}
          </div>
        </div>
        <p className="hint">
          💡 Nếu chưa có keys, nhập vào ô bên dưới hoặc tạo file .env với VITE_OPENAI_API_KEY và VITE_YOUTUBE_API_KEY
        </p>
      </div>

      <div className="test-section">
        <h3>2. Nhập API Keys (nếu chưa có trong .env)</h3>
        <input
          type="password"
          placeholder="OpenAI API Key"
          value={openaiKey}
          onChange={(e) => setOpenaiKey(e.target.value)}
        />
        <input
          type="password"
          placeholder="YouTube API Key"
          value={youtubeKey}
          onChange={(e) => setYoutubeKey(e.target.value)}
        />
      </div>

      <div className="test-section">
        <h3>3. Test APIs</h3>
        <div className="test-buttons">
          <button onClick={testOpenAI} disabled={loading || !keys.hasOpenai && !openaiKey}>
            Test OpenAI
          </button>
          <button onClick={testYouTube} disabled={loading || !keys.hasYoutube && !youtubeKey}>
            Test YouTube
          </button>
          <button onClick={testFullPipeline} disabled={loading || (!keys.hasOpenai && !openaiKey) || (!keys.hasYoutube && !youtubeKey)}>
            Test Full Pipeline
          </button>
        </div>
      </div>

      {testResults && (
        <div className={`test-result ${testResults.type}`}>
          {testResults.title && <h4>{testResults.title}</h4>}
          <p>{testResults.message}</p>
          {testResults.details && (
            <pre className="test-details">{testResults.details}</pre>
          )}
        </div>
      )}

      {loading && (
        <div className="loading">⏳ Đang xử lý...</div>
      )}
    </div>
  )
}

