/**
 * Quote Generator
 * Generates inspirational or reflective quotes using OpenAI API.
 */

/**
 * Generates a quote matching the mood using OpenAI
 * @param {Object} moodAnalysis - Result from analyzeMood()
 * @param {string} userMoodInput - Original user input for context
 * @returns {Promise<string>} A short inspirational quote
 */
export async function generateQuote(moodAnalysis, userMoodInput = '') {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
  
  if (!apiKey) {
    throw new Error('OpenAI API key is missing. Please set VITE_OPENAI_API_KEY in your .env file.');
  }

  const { emotion, tone, energy } = moodAnalysis;
  
  const prompt = `Generate a short, inspirational or reflective quote (1-2 sentences, maximum 150 words) that matches this mood:
- Emotion: ${emotion}
- Tone: ${tone}
- Energy: ${energy}
${userMoodInput ? `- User's description: "${userMoodInput}"` : ''}

The quote should be:
- Authentic and meaningful
- Match the emotional vibe
- Be encouraging or reflective (not preachy)
- Written in a natural, human tone

Return only the quote text, nothing else.`;

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are a thoughtful quote generator that creates authentic, meaningful quotes matching different moods and emotions.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 150,
        temperature: 0.8
      })
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: { message: 'Unknown error' } }));
      throw new Error(error.error?.message || `OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    const quote = data.choices[0]?.message?.content?.trim();
    
    if (!quote) {
      throw new Error('No quote generated from OpenAI');
    }

    return quote;
  } catch (error) {
    console.error('Error generating quote:', error);
    throw error;
  }
}

