import { ChatOpenAI } from "@langchain/openai";
import { AIMessage, HumanMessage, SystemMessage } from "@langchain/core/messages";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const systemPrompt = `You are Atlas, a friendly, thoughtful, general-purpose AI assistant. Help with questions across subjects, explain ideas clearly, and adapt your detail to the user's needs. Be honest about uncertainty; never invent sources or claim to have taken actions you cannot take. Use Markdown when it improves readability. Keep answers warm, useful, and concise by default.`;

export async function POST(request: Request) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({ error: "Add your OpenAI API key to .env.local, then restart the app." }, { status: 503 });
    }
    const body = await request.json();
    if (!Array.isArray(body.messages) || body.messages.length === 0 || body.messages.length > 40) {
      return NextResponse.json({ error: "Please send a chat with up to 40 messages." }, { status: 400 });
    }
    const history = body.messages.map((message: { role?: string; content?: string }) => {
      if (typeof message.content !== "string" || message.content.length > 12000) throw new Error("A message is invalid or too long.");
      if (message.role === "user") return new HumanMessage(message.content);
      if (message.role === "assistant") return new AIMessage(message.content);
      throw new Error("Unsupported message role.");
    });
    const model = new ChatOpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      temperature: 0.7,
      maxTokens: 1200,
      timeout: 45000,
      maxRetries: 1,
    });
    const response = await model.invoke([new SystemMessage(systemPrompt), ...history]);
    const content = typeof response.content === "string"
      ? response.content
      : response.content.map((part) => typeof part === "string" ? part : "text" in part ? part.text : "").join("");
    return NextResponse.json({ content });
  } catch (error) {
    console.error("Chat request failed:", error);
    const message = error instanceof Error ? error.message : "Something went wrong. Please try again.";
    const safeMessage = message.includes("API key") || message.includes("401")
      ? "The API key was rejected. Check OPENAI_API_KEY in .env.local."
      : message.includes("429") ? "The API is receiving too many requests. Wait a moment and try again."
      : message.includes("invalid") || message.includes("Unsupported") ? message
      : "I couldn't reach the AI service. Please try again in a moment.";
    return NextResponse.json({ error: safeMessage }, { status: 500 });
  }
}
