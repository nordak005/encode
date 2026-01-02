import { NextResponse } from "next/server";
import * as fs from "fs";
import * as path from "path";
import * as os from "os";
import * as sdk from "microsoft-cognitiveservices-speech-sdk";

export async function POST(req: Request) {
  let tempFilePath: string | null = null;
  
  try {
    const { text } = await req.json();

    // Check if API key and region are configured
    const apiKey = process.env.AZURE_TTS_KEY;
    const region = process.env.AZURE_TTS_REGION;
    
    // Debug logging (remove in production)
    console.log("Environment check:", {
      hasApiKey: !!apiKey,
      apiKeyLength: apiKey?.length || 0,
      hasRegion: !!region,
      regionValue: region || "undefined",
      allEnvKeys: Object.keys(process.env).filter(key => key.includes("AZURE") || key.includes("TTS"))
    });
    
    if (!apiKey || apiKey.trim() === "" || !region || region.trim() === "") {
      const missing = [];
      if (!apiKey || apiKey.trim() === "") missing.push("AZURE_TTS_KEY");
      if (!region || region.trim() === "") missing.push("AZURE_TTS_REGION");
      
      console.error("Missing environment variables:", missing);
      return NextResponse.json(
        { 
          error: "Azure TTS API key or region is not configured. Please add AZURE_TTS_KEY and AZURE_TTS_REGION to your .env.local file and RESTART the server.",
          hint: "After adding the keys, you MUST restart the Next.js server with: npm run dev",
          missing: missing,
          troubleshooting: [
            "1. Make sure .env.local file exists in the project root (same folder as package.json)",
            "2. Check for typos: AZURE_TTS_KEY and AZURE_TTS_REGION (case-sensitive)",
            "3. Remove any quotes around the values if you added them",
            "4. Make sure there are no spaces: AZURE_TTS_KEY=your-key (not AZURE_TTS_KEY = your-key)",
            "5. Restart the Next.js dev server completely (stop and start again)"
          ]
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

    // Create temporary file path for audio output
    const tempDir = os.tmpdir();
    tempFilePath = path.join(tempDir, `tts-${Date.now()}-${Math.random().toString(36).substring(7)}.wav`);

    // Configure Azure Speech SDK
    const speechConfig = sdk.SpeechConfig.fromSubscription(apiKey, region);
    speechConfig.speechSynthesisVoiceName = "en-IN-NeerjaNeural";
    
    // Set output format to MP3 for better browser compatibility
    speechConfig.speechSynthesisOutputFormat = sdk.SpeechSynthesisOutputFormat.Audio16Khz32KBitRateMonoMp3;

    const audioConfig = sdk.AudioConfig.fromAudioFileOutput(tempFilePath);
    const synthesizer = new sdk.SpeechSynthesizer(speechConfig, audioConfig);

    // Generate speech asynchronously
    return new Promise((resolve) => {
      synthesizer.speakTextAsync(
        text.trim(),
        () => {
          try {
            // Read the generated audio file
            if (!fs.existsSync(tempFilePath!)) {
              resolve(NextResponse.json(
                { error: "Audio file was not created" },
                { status: 500 }
              ));
              return;
            }

            const audioBuffer = fs.readFileSync(tempFilePath!);
            
            // Validate that we got actual audio data
            if (!audioBuffer || audioBuffer.length === 0) {
              resolve(NextResponse.json(
                { error: "Empty audio response from Azure TTS" },
                { status: 500 }
              ));
              return;
            }

            console.log("Audio generated successfully:", audioBuffer.length, "bytes");
            
            // Clean up temporary file
            fs.unlinkSync(tempFilePath!);
            tempFilePath = null;
            
            // Return audio as response
            resolve(new NextResponse(audioBuffer, {
              headers: { 
                "Content-Type": "audio/mpeg",
                "Content-Length": audioBuffer.length.toString(),
              },
            }));
          } catch (error: any) {
            console.error("Error reading audio file:", error);
            resolve(NextResponse.json(
              { 
                error: "Failed to process audio file",
                details: error.message || "Unknown error occurred"
              },
              { status: 500 }
            ));
          } finally {
            synthesizer.close();
            // Clean up temporary file if it still exists
            if (tempFilePath && fs.existsSync(tempFilePath)) {
              try {
                fs.unlinkSync(tempFilePath);
              } catch (cleanupError) {
                console.error("Error cleaning up temp file:", cleanupError);
              }
            }
          }
        },
        (err: any) => {
          console.error("Azure TTS synthesis error:", err);
          synthesizer.close();
          
          // Clean up temporary file if it exists
          if (tempFilePath && fs.existsSync(tempFilePath)) {
            try {
              fs.unlinkSync(tempFilePath);
            } catch (cleanupError) {
              console.error("Error cleaning up temp file:", cleanupError);
            }
          }
          
          resolve(NextResponse.json(
            { 
              error: "Failed to generate speech",
              details: err.message || "Azure TTS API error"
            },
            { status: 500 }
          ));
        }
      );
    });
  } catch (error: any) {
    console.error("Speak API error:", error);
    
    // Clean up temporary file if it exists
    if (tempFilePath && fs.existsSync(tempFilePath)) {
      try {
        fs.unlinkSync(tempFilePath);
      } catch (cleanupError) {
        console.error("Error cleaning up temp file:", cleanupError);
      }
    }
    
    return NextResponse.json(
      { 
        error: "Internal server error",
        details: error.message || "Unknown error occurred"
      },
      { status: 500 }
    );
  }
}
