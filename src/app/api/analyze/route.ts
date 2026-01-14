
import { NextRequest, NextResponse } from "next/server";
import { model } from "@/lib/gemini";

export async function POST(req: NextRequest) {
    try {
        const formData = await req.formData();
        const file = formData.get("image") as File;

        if (!file) {
            return NextResponse.json({ error: "No image provided" }, { status: 400 });
        }

        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        const base64Image = buffer.toString("base64");

        const prompt = `
      You are an expert AI Agronomist. Analyze this plant image carefully.
      Identify if there is any pest, disease, or deficiency.
      
      Return a JSON response with the following structure:
      {
        "diagnosis": "Name of pest/disease or 'Healthy'",
        "status": "Healthy" or "Infected" or "Warning",
        "confidence": "High/Medium/Low",
        "description": "Brief explanation of the visual symptoms observed.",
        "lifecycle_stage": "e.g., Larval, Early Blight, etc. (or N/A)",
        "treatment": {
          "organic": ["Step 1", "Step 2"],
          "chemical": ["Step 1", "Step 2 (Safety note)"]
        },
        "prevention": ["Strategy 1", "Strategy 2"]
      }
      
      Ensure the response is valid JSON and nothing else. Do not use markdown formatting.
    `;

        const result = await model.generateContent([
            prompt,
            {
                inlineData: {
                    data: base64Image,
                    mimeType: file.type,
                },
            },
        ]);

        const responseText = result.response.text();

        // Clean up markdown code blocks if present
        const cleanJson = responseText.replace(/```json/g, "").replace(/```/g, "").trim();

        const analysis = JSON.parse(cleanJson);

        return NextResponse.json(analysis);
    } catch (error) {
        console.error("Error analyzing image:", error);
        return NextResponse.json(
            { error: "Failed to analyze image" },
            { status: 500 }
        );
    }
}
