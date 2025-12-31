/**
 * Mood Analyzer
 * Interprets user's mood from natural language input.
 * 
 * TODO: Replace with real AI API (OpenAI, Claude, etc.) when ready.
 */

const MOOD_KEYWORDS = {
  sad: ['sad', 'depressed', 'down', 'melancholy', 'blue', 'lonely', 'heartbroken', 'grief'],
  happy: ['happy', 'joyful', 'cheerful', 'excited', 'ecstatic', 'elated', 'upbeat', 'blissful'],
  calm: ['calm', 'peaceful', 'relaxed', 'serene', 'tranquil', 'zen', 'chill', 'mellow'],
  stressed: ['stressed', 'anxious', 'worried', 'overwhelmed', 'tense', 'nervous', 'panicked'],
  romantic: ['romantic', 'loving', 'passionate', 'intimate', 'affectionate', 'tender'],
  energetic: ['energetic', 'pumped', 'motivated', 'driven', 'active', 'vibrant', 'dynamic'],
  nostalgic: ['nostalgic', 'wistful', 'reminiscent', 'sentimental', 'homesick'],
  angry: ['angry', 'furious', 'rage', 'irritated', 'frustrated', 'annoyed']
};

const ENERGY_LEVELS = {
  low: ['sad', 'calm', 'nostalgic'],
  medium: ['romantic', 'stressed'],
  high: ['happy', 'energetic', 'angry']
};

/**
 * Analyzes mood from natural language input
 * @param {string} input - User's mood description
 * @returns {Object} { emotion, tone, energy }
 */
export function analyzeMood(input) {
  if (!input || input.trim().length === 0) {
    return {
      emotion: 'neutral',
      tone: 'neutral',
      energy: 'medium'
    };
  }

  const lowerInput = input.toLowerCase();
  let detectedMood = 'neutral';
  let maxMatches = 0;

  // Find the mood category with most keyword matches
  for (const [mood, keywords] of Object.entries(MOOD_KEYWORDS)) {
    const matches = keywords.filter(keyword => lowerInput.includes(keyword)).length;
    if (matches > maxMatches) {
      maxMatches = matches;
      detectedMood = mood;
    }
  }

  // Determine energy level
  let energy = 'medium';
  for (const [level, moods] of Object.entries(ENERGY_LEVELS)) {
    if (moods.includes(detectedMood)) {
      energy = level;
      break;
    }
  }

  // Determine tone (simplified: positive, negative, neutral)
  const tone = ['happy', 'calm', 'romantic', 'energetic'].includes(detectedMood) 
    ? 'positive' 
    : ['sad', 'stressed', 'angry'].includes(detectedMood) 
    ? 'negative' 
    : 'neutral';

  return {
    emotion: detectedMood,
    tone: tone,
    energy: energy
  };
}

