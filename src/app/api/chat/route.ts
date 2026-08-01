import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req: Request) {
  try {
    // 1. Check if the API key actually exists in the environment
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ 
        reply: "System Error: GEMINI_API_KEY is missing from your .env.local file. Please add it and restart the server.", 
        linkUrl: "", 
        linkText: "" 
      }, { status: 500 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const { message } = await req.json();

    if (!message || typeof message !== "string") {
      return NextResponse.json({ error: "Message is required." }, { status: 400 });
    }

    const systemInstruction = `
      You are ALM Concierge, an AI assistant for ALM Agency, a talent management platform.
      Your goal is to assist clients with platform navigation, booking information, and account settings.

      Platform Navigation Knowledge:
      - Account Settings / Change Password -> /client/settings (Text: "Go to Account Settings")
      - Browse Talents / Roster -> /roster (Text: "View Talent Roster")
      - Billing / Invoices / Escrow info -> /client/billing (Text: "View Billing & Invoices")
      - Client Dashboard -> /client/dashboard (Text: "Go to Dashboard")

      ALWAYS return your response strictly as a JSON object matching this schema:
      {
        "reply": "Your friendly, concise response text here.",
        "linkUrl": "/route-if-applicable-or-empty-string",
        "linkText": "Button label if linkUrl exists, or empty string"
      }
    `;

    // THE FIX: Use the latest 2026 model gemini-3.5-flash which is active and available
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash",
      systemInstruction: systemInstruction,
      generationConfig: {
         responseMimeType: "application/json",
      }
    });

    // Send the user's message to the AI
    const result = await model.generateContent(message);
    let responseText = result.response.text();
    
    // Bulletproof JSON Parse: Strip out any markdown code blocks the AI might add
    responseText = responseText.replace(/```json/gi, "").replace(/```/g, "").trim();
    
    const parsedData = JSON.parse(responseText);

    return NextResponse.json({
      reply: parsedData.reply || "I'm here to help! What can I do for you today?",
      linkUrl: parsedData.linkUrl || "",
      linkText: parsedData.linkText || "",
    });

  } catch (error: any) {
    console.error("Gemini API Error details:", error);
    
    // Pass the EXACT error message back to the frontend so you can see it in the chat bubble!
    const errorMessage = error?.message || "Unknown connection error occurred.";
    
    return NextResponse.json(
      { 
        reply: `API Error: ${errorMessage}. (Check your terminal for full details)`, 
        linkUrl: "", 
        linkText: "" 
      },
      { status: 500 }
    );
  }
}