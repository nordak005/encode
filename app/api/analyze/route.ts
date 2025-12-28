import { NextResponse } from "next/server";
import { model } from "@/lib/gemini";

export async function POST(req: Request) {
  const { ingredients } = await req.json();

  const prompt = `
You are a friendly AI food co-pilot.

Ingredients:
${ingredients}

Explain:
- What matters
- Why it's used
- Pros & cons
- Uncertainty
- Summary
`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();

  return NextResponse.json({ text });
}
