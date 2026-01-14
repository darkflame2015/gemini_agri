
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
        const formData = await req.formData();
        const file = formData.get("image") as File;

        if (!file) {
            return NextResponse.json({ error: "No image provided" }, { status: 400 });
        }

        // Forward to Python Backend
        console.log("DEBUG: Forwarding to Python Backend...");
        const pythonFormData = new FormData();
        pythonFormData.append("image", file);

        const pythonRes = await fetch("http://127.0.0.1:5000/analyze", {
            method: "POST",
            body: pythonFormData,
        });

        console.log(`DEBUG: Python Response Status: ${pythonRes.status}`);

        if (!pythonRes.ok) {
            const errText = await pythonRes.text();
            throw new Error(`Python Backend Error: ${errText}`);
        }

        const analysis = await pythonRes.json();
        return NextResponse.json(analysis);

    } catch (error) {
        console.error("NDVI Proxy Error:", error);
        return NextResponse.json(
            { error: "Failed to process field image via Python backend" },
            { status: 500 }
        );
    }
}
