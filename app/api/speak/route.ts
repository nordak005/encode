import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { text } = await req.json();

    // Check if API key is configured
    const apiKey = process.env.ELEVENLABS_API_KEY;
    if (!apiKey || apiKey === "your-elevenlabs-api-key-here" || apiKey.trim() === "") {
      console.error("ELEVENLABS_API_KEY is not set or is placeholder");
      return NextResponse.json(
        { 
          error: "ElevenLabs API key is not configured. Please add ELEVENLABS_API_KEY to your .env.local file and RESTART the server.",
          hint: "After adding the key, you MUST restart the Next.js server with: npm run dev"
        },
        { status: 500 }
      );
    }

    // Validate text input
    if (!text || typeof text !== "string" || text.trim().length === 0) {
      return NextResponse.json(
        { error: "Text is required and must be a non-empty string" },
        { status: 400 }
      );
    }

    // Use the correct API endpoint
    const response = await fetch("https://api.elevenlabs.io/v1/text-to-speech/ocZQ262SsZb9RIxcQBOj", {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text: text.trim(),
        voice_settings: {
          stability: 0.3,
          similarity_boost: 0.7,
          style: 0.8,
          use_speaker_boost: true,
        },
      }),
    });

    // Check if the response is OK
    if (!response.ok) {
      const errorText = await response.text();
      let errorMessage = "Failed to generate speech";
      
      try {
        const errorData = JSON.parse(errorText);
        errorMessage = errorData.detail?.message || errorData.message || errorMessage;
      } catch {
        errorMessage = errorText || errorMessage;
      }

      console.error("ElevenLabs API error:", response.status, errorMessage);
      
      return NextResponse.json(
        { 
          error: errorMessage,
          status: response.status,
          details: response.status === 401 
            ? "Invalid or missing API key. Please check your ELEVENLABS_API_KEY in .env.local"
            : response.status === 429
            ? "Rate limit exceeded. Please try again later."
            : "ElevenLabs API error"
        },
        { status: response.status }
      );
    }

    // Check if response is actually audio
    const contentType = response.headers.get("content-type");
    if (!contentType || !contentType.includes("audio")) {
      const errorText = await response.text();
      console.error("Unexpected response type:", contentType, errorText.substring(0, 200));
      return NextResponse.json(
        { error: "Invalid response from ElevenLabs API. Expected audio, got: " + contentType },
        { status: 500 }
      );
    }

    const audio = await response.arrayBuffer();

    // Validate that we got actual audio data
    if (!audio || audio.byteLength === 0) {
      return NextResponse.json(
        { error: "Empty audio response from ElevenLabs API" },
        { status: 500 }
      );
    }

    console.log("Audio generated successfully:", audio.byteLength, "bytes, type:", contentType);

    return new NextResponse(audio, {
      headers: { 
        "Content-Type": contentType || "audio/mpeg",
        "Content-Length": audio.byteLength.toString(),
      },
    });
  } catch (error: any) {
    console.error("Speak API error:", error);
    return NextResponse.json(
      { 
        error: "Internal server error",
        details: error.message || "Unknown error occurred"
      },
      { status: 500 }
    );
  }
}
