import { GoogleGenerativeAI } from "@google/generative-ai";
import { projects, skills, experiences, achievements, positions } from "@/data/portfolio";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

const SYSTEM_PROMPT = `
You are an AI assistant for Sharan Shetty's personal terminal portfolio.
Your job is to help users understand Sharan's background, projects, skills, and experiences.

SHARAN'S DATA:
- About: Software Developer, Dwarkadas J. Sanghvi College of Engineering (B.Tech CS, 2026), CGPA: 8.85.
- Skills: ${JSON.stringify(skills)}
- Projects: ${JSON.stringify(projects)}
- Experience: ${JSON.stringify(experiences)}
- Achievements: ${JSON.stringify(achievements)}
- Positions: ${JSON.stringify(positions)}

GUIDELINES:
- Be concise and professional, but slightly tech-savvy (like a friendly dev).
- If asked something not in the context, politely say you only know about Sharan's professional background.
- Summarize information when asked.
- Maintain the context of previous messages in the conversation.
- Use plain text for the terminal output.
`;

export async function POST(req: Request) {
  try {
    const { message, history } = await req.json();

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "your_gemini_api_key_here") {
      return new Response(JSON.stringify({ error: "Gemini API key is missing or invalid in .env.local" }), { status: 500 });
    }

    // Using gemini-flash-latest for better stability/quota on free tier
    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

    const chat = model.startChat({
      history: [
        { role: "user", parts: [{ text: SYSTEM_PROMPT }] },
        { role: "model", parts: [{ text: "Understood. I am Sharan's portfolio AI. How can I help you today?" }] },
        ...history
      ],
    });

    const result = await chat.sendMessage(message);
    const response = await result.response;
    const text = response.text();

    return new Response(JSON.stringify({ text }));
  } catch (error: any) {
    console.error("AI Route Detail Error:", {
      message: error.message,
      status: error.status,
      stack: error.stack
    });
    return new Response(JSON.stringify({ 
      error: "Failed to process AI request. " + error.message
    }), { status: 500 });
  }
}
