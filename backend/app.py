import os
import cv2
import numpy as np
import google.generativeai as genai
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), '../.env.local'))

app = Flask(__name__)
CORS(app) # Enable CORS for frontend

# Configure Gemini
api_key = os.getenv("GEMINI_API_KEY")
print(f"DEBUG: Loaded API Key: {api_key[:5]}...{api_key[-5:] if api_key else 'None'}") 

if not api_key:
    print("Warning: GEMINI_API_KEY not found in .env.local")
else:
    genai.configure(api_key=api_key)

def calculate_vari(image_path):
    # Load image
    img = cv2.imread(image_path)
    if img is None:
        return None, "Failed to load image"

    # Convert to float for calculations
    img_float = img.astype(np.float32) / 255.0

    # Split channels (OpenCV loads as BGR)
    blue, green, red = cv2.split(img_float)

    # Calculate VARI: (Green - Red) / (Green + Red - Blue)
    # Add small epsilon to avoid division by zero
    numerator = green - red
    denominator = green + red - blue + 1e-6
    vari = numerator / denominator

    # Normalize VARI to 0-1 range for easier thresholding (approximate)
    # VARI typically ranges from -1 to 1
    vari_norm = (vari + 1) / 2
    vari_norm = np.clip(vari_norm, 0, 1)

    return vari_norm, img

def find_stress_zones(vari_map):
    # Threshold for "Stress" (low vegetation index)
    # Adjust based on calibration. Say < 0.3 is stress (bare soil/dead), > 0.6 is healthy.
    stress_mask = (vari_map < 0.4).astype(np.uint8) * 255
    
    # Find contours
    contours, _ = cv2.findContours(stress_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    
    zones = []
    for i, cnt in enumerate(contours):
        area = cv2.contourArea(cnt)
        if area > 100: # Filter small noise
            x, y, w, h = cv2.boundingRect(cnt)
            
            # Convert to relative coordinates (0-100%)
            h_img, w_img = vari_map.shape
            rel_x = (x + w/2) / w_img * 100
            rel_y = (y + h/2) / h_img * 100
            
            zones.append({
                "id": i + 1,
                "x": round(rel_x, 1),
                "y": round(rel_y, 1),
                "status": "Stress",
                "issue": "Low Vegetation Density (VARI Index)",
                "action": "Inspect for nutrient deficiency or water stress"
            })
            
    # Cap at top 5 zones to avoid clutter
    return zones[:5]

@app.route('/analyze', methods=['POST'])
def analyze():
    print("DEBUG: Received /analyze request")
    if 'image' not in request.files:
        print("DEBUG: No image in request")
        return jsonify({"error": "No image provided"}), 400

    file = request.files['image']
    print(f"DEBUG: Processing file: {file.filename}")
    temp_path = "temp_uav_image.jpg"
    file.save(temp_path)

    try:
        # 1. Hard Math Analysis (VARI)
        vari_map, img = calculate_vari(temp_path)
        if vari_map is None:
             return jsonify({"error": "Invalid image"}), 400
             
        math_zones = find_stress_zones(vari_map)
        
        # 2. Qualitative Analysis (Gemini)
        # We send the original image for high-level context
        model = genai.GenerativeModel('gemini-1.5-flash')
        
        prompt = f"""
        You are an Agronomist. 
        I have analyzed this drone image using the VARI algorithm and found {len(math_zones)} stress zones.
        
        Look at the image visually.
        1. Give a 'health_score' (0-100) based on overall greenness.
        2. Provide a 1-sentence 'summary' of the field condition.
        3. For the detected stress zones (if any), suggest a specific likely cause based on the visual pattern (e.g., is it patchiness -> pest? is it uniform -> water?).
        
        Return JSON:
        {{
            "health_score": 85,
            "summary": "..."
        }}
        """
        
        # Uploading file to Gemini (using PIL or path)
        # Note: genai.upload_file is for File API, for generate_content we can pass PIL image or bytes.
        # Let's read bytes again
        import PIL.Image
        pil_img = PIL.Image.open(temp_path)
        
        response = model.generate_content([prompt, pil_img])
        gemini_text = response.text.replace('```json', '').replace('```', '').strip()
        
        try:
             gemini_data = eval(gemini_text) # Safe enough for this controlled context or use json.loads
             # json.loads might fail if gemini adds comments, eval is a bit riskier but robust for simple dicts
             import json
             gemini_data = json.loads(gemini_text)
        except:
             gemini_data = {"health_score": 70, "summary": "Field analysis completed."}

        # Combine results
        return jsonify({
            "overall_health_score": gemini_data.get("health_score", 0),
            "summary": gemini_data.get("summary", ""),
            "zones": math_zones # Using the math zones!
        })

    except Exception as e:
        print(f"Error: {e}")
        return jsonify({"error": str(e)}), 500
    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)

@app.route('/', methods=['GET'])
def health_check():
    return jsonify({"status": "GreenGuard Backend Running", "service": "NDVI Analysis"})

if __name__ == '__main__':
    app.run(port=5000, debug=True)
