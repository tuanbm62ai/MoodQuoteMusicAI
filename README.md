# Mood → Quote → Music

A simple web app that interprets your mood and provides an inspirational quote plus music recommendations.

## Quick Start

1. Install dependencies:
```bash
npm install
```

2. Set up API keys:
   - Copy `.env.example` to `.env`
   - Get your OpenAI API key from: https://platform.openai.com/api-keys
   - Get your YouTube API key from: https://console.cloud.google.com/apis/credentials
     - Enable "YouTube Data API v3" in Google Cloud Console
   - Add both keys to your `.env` file

3. Start the dev server:
```bash
npm run dev
```

4. Open your browser to the URL shown (usually `http://localhost:5173`)

## How It Works

1. **Mood Analysis** (`src/modules/moodAnalyzer.js`)
   - Analyzes natural language input to detect emotion, tone, and energy level
   - Uses keyword matching

2. **Quote Generation** (`src/modules/quoteGenerator.js`)
   - Generates a matching inspirational quote using **OpenAI GPT-3.5-turbo**
   - Creates unique, contextual quotes based on the detected mood

3. **Music Recommendation** (`src/modules/musicRecommender.js`)
   - Suggests 5 songs using **YouTube Data API v3**
   - Returns real songs with YouTube links

## Project Structure

```
src/
├── App.jsx              # Main component orchestrating the pipeline
├── App.css              # Styling
├── main.jsx             # React entry point
├── index.css            # Global styles
└── modules/
    ├── moodAnalyzer.js  # Mood interpretation logic
    ├── quoteGenerator.js # Quote generation logic
    └── musicRecommender.js # Music recommendation logic
```

## Environment Variables

Create a `.env` file in the root directory with:

```
VITE_OPENAI_API_KEY=your_openai_api_key_here
VITE_YOUTUBE_API_KEY=your_youtube_api_key_here
```

## API Setup

### OpenAI API
1. Go to https://platform.openai.com/api-keys
2. Create a new API key
3. Add it to `.env` as `VITE_OPENAI_API_KEY`

### YouTube Data API v3
1. Go to https://console.cloud.google.com/
2. Create a new project (or use existing)
3. Enable "YouTube Data API v3"
4. Create credentials (API Key)
5. Add it to `.env` as `VITE_YOUTUBE_API_KEY`

## Next Steps

- **Add Spotify Integration**: Option to use Spotify API instead of YouTube
- **Add History**: Save previous mood sessions
- **Add Sharing**: Share quotes and playlists
- **Improve Mood Analysis**: Use AI for more accurate mood detection

## Tech Stack

- React 18
- Vite
- OpenAI API (GPT-3.5-turbo)
- YouTube Data API v3
- Vanilla CSS (no frameworks)

