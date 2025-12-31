/**
 * Music Recommender
 * Suggests songs using YouTube Data API v3.
 * 
 * Alternative: Can be replaced with Spotify API if preferred.
 */

/**
 * Recommends songs matching the mood using YouTube API
 * @param {Object} moodAnalysis - Result from analyzeMood()
 * @param {string} userMoodInput - Original user input for better search context
 * @param {number} count - Number of songs to recommend (default: 5)
 * @returns {Promise<Array>} Array of song objects with title, artist, reason, and youtubeUrl
 */
export async function recommendMusic(moodAnalysis, userMoodInput = '', count = 5) {
  const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY;
  
  if (!apiKey) {
    throw new Error('YouTube API key is missing. Please set VITE_YOUTUBE_API_KEY in your .env file.');
  }

  const { emotion, tone, energy } = moodAnalysis;
  
  // Build search query based on mood
  const searchTerms = buildSearchQuery(emotion, tone, energy, userMoodInput);
  
  try {
    // Search YouTube for music matching the mood
    const searchResponse = await fetch(
      `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoCategoryId=10&q=${encodeURIComponent(searchTerms)}&maxResults=${count}&key=${apiKey}`
    );

    if (!searchResponse.ok) {
      const error = await searchResponse.json().catch(() => ({ error: { message: 'Unknown error' } }));
      throw new Error(error.error?.message || `YouTube API error: ${searchResponse.status}`);
    }

    const searchData = await searchResponse.json();
    
    if (!searchData.items || searchData.items.length === 0) {
      throw new Error('No songs found for this mood');
    }

    // Format results
    const songs = searchData.items.map((item) => {
      const title = item.snippet.title;
      const channelTitle = item.snippet.channelTitle;
      
      // Clean up title (remove common suffixes like "Official Audio", "Official Video", etc.)
      let cleanTitle = title
        .replace(/official audio/gi, '')
        .replace(/official video/gi, '')
        .replace(/official music video/gi, '')
        .replace(/official lyric video/gi, '')
        .replace(/\[.*?\]/g, '') // Remove brackets
        .replace(/\(.*?\)/g, '') // Remove parentheses
        .trim();
      
      // Extract artist from title (format is usually "Song Title - Artist Name" or "Artist Name - Song Title")
      const parts = cleanTitle.split(' - ');
      let songTitle, artist;
      
      if (parts.length > 1) {
        // Try both formats
        if (parts[0].length < 30) {
          // Likely "Song - Artist"
          songTitle = parts[0].trim();
          artist = parts.slice(1).join(' - ').trim();
        } else {
          // Likely "Artist - Song"
          artist = parts[0].trim();
          songTitle = parts.slice(1).join(' - ').trim();
        }
      } else {
        songTitle = cleanTitle;
        artist = channelTitle;
      }
      
      return {
        title: songTitle || title,
        artist: artist || channelTitle,
        reason: `Perfect for ${emotion} mood with ${tone} tone and ${energy} energy`,
        youtubeUrl: `https://www.youtube.com/watch?v=${item.id.videoId}`,
        thumbnail: item.snippet.thumbnails?.medium?.url || item.snippet.thumbnails?.default?.url
      };
    });

    return songs;
  } catch (error) {
    console.error('Error fetching music recommendations:', error);
    throw error;
  }
}

/**
 * Builds a search query based on mood analysis
 * @param {string} emotion - Detected emotion
 * @param {string} tone - Detected tone
 * @param {string} energy - Detected energy level
 * @param {string} userInput - Original user input
 * @returns {string} Search query string
 */
function buildSearchQuery(emotion, tone, energy, userInput) {
  const emotionKeywords = {
    sad: 'sad emotional songs',
    happy: 'happy upbeat songs',
    calm: 'calm peaceful songs',
    stressed: 'relaxing stress relief songs',
    romantic: 'romantic love songs',
    energetic: 'energetic motivational songs',
    nostalgic: 'nostalgic sentimental songs',
    angry: 'intense powerful songs',
    neutral: 'chill relaxing songs'
  };

  let query = emotionKeywords[emotion] || 'popular songs';
  
  // Add energy modifier for better results
  if (energy === 'high') {
    query = query.replace('songs', 'upbeat songs');
  } else if (energy === 'low') {
    query = query.replace('songs', 'slow songs');
  }

  // Add "official" or "audio" to get better quality results
  query += ' official audio';
  
  return query;
}

