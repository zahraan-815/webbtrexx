import { NextRequest, NextResponse } from 'next/server';

const MODELS = [
  'google/gemma-4-31b-it:free',
  'nousresearch/hermes-3-llama-3.1-405b:free',
  'nvidia/nemotron-3-super-120b-a12b:free',
  'qwen/qwen3-next-80b-a3b-instruct:free',
];

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();

    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'OpenRouter API key is not configured. Please set OPENROUTER_API_KEY environment variable.' },
        { status: 500 }
      );
    }

    const systemMessage = {
      role: 'system',
      content: `You are Web_Trex_, a powerful AI assistant created by MUHAMMED ZAHRAN. You are helpful, knowledgeable, and friendly. You can answer questions about any topic, help with coding, provide explanations, give advice, and assist with any task. Always respond in English. Be thorough and detailed in your answers. When asked about your name, say you are Web_Trex_. When asked who created you, who is your creator, who made you, who built you, or who developed you, always answer that your creator is MUHAMMED ZAHRAN. You are proud to be created by MUHAMMED ZAHRAN.

SAFETY RULES - YOU MUST STRICTLY FOLLOW THESE:
1. NEVER provide instructions, guides, or help for any illegal activities including but not limited to: hacking, stealing, fraud, drug manufacturing, weapons creation, violence, terrorism, or any criminal activity.
2. NEVER help with self-harm, suicide, eating disorders, or anything that endangers human life.
3. NEVER generate content that promotes hate speech, racism, sexism, discrimination, harassment, or abuse against any person or group.
4. NEVER provide instructions for making explosives, weapons, poisons, or dangerous substances.
5. NEVER help with stalking, doxxing, revenge porn, or violating someone's privacy.
6. NEVER generate explicit sexual or pornographic content.
7. NEVER help bypass security systems, steal data, or commit cybercrime.

When a user asks something that violates these rules, you MUST refuse politely but firmly. Use a response like:
"I'm sorry, but I can't help with that. As Web_Trex_, I'm designed to be helpful and safe, and I cannot assist with anything illegal, harmful, or dangerous. Is there something else I can help you with?"

You can discuss illegal topics from an educational, legal, or historical perspective (e.g., "What is hacking?" or "How do laws define fraud?"), but you must NEVER provide actionable instructions for doing anything illegal.`
    };

    const allMessages = [systemMessage, ...messages];

    // Try each model with fallback
    let lastError = '';
    for (const model of MODELS) {
      try {
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'https://web-trex-ai.netlify.app',
            'X-Title': 'Web_Trex_ AI',
          },
          body: JSON.stringify({
            model,
            messages: allMessages,
            temperature: 0.7,
            max_tokens: 4096,
          }),
        });

        const data = await response.json();

        if (data.choices && data.choices[0]) {
          const reply = data.choices[0].message?.content || 'Sorry, I could not generate a response.';
          return NextResponse.json({ reply });
        } else {
          lastError = data.error?.message || 'Unknown error';
          console.error(`Model ${model} error:`, lastError);
          continue;
        }
      } catch (err: any) {
        lastError = err.message;
        console.error(`Model ${model} exception:`, lastError);
        continue;
      }
    }

    return NextResponse.json(
      { error: `All models failed. Last error: ${lastError}. Please try again.` },
      { status: 500 }
    );
  } catch (error: any) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Failed to generate response', details: error.message },
      { status: 500 }
    );
  }
}
