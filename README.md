# GreenGuard AI - Project Report

## 1. Technical Summary
GreenGuard AI is a precision farming application designed to bridge the gap between complex agronomic data and practical farm management. It utilizes a **hybrid hybrid architecture**:
-   **Frontend**: Next.js 14 (React) for a responsive, high-performance UI.
-   **Backend**: Python Flask microservice for numerical analysis.
-   **AI Engine**: Google Gemini 1.5 Pro/Flash for multimodal reasoning.

The system processes two types of inputs:
1.  **Macro-Level (The Eye)**: Drone/Aerial imagery analyzed via **OpenCV** (VARI Index) to detecting vegetation stress zones mathematically, followed by Gemini Vision for qualitative diagnosis.
2.  **Micro-Level (The Specialist)**: Smartphone photos of leaves analyzed by Gemini Vision for pest/disease identification and stage-of-life determination.

## 2. Deployment & Execution
**Recommended Mode: Local Prototype**
Due to the hybrid nature (Node.js + Python), running locally is the most robust method for the prototype submission.

### How to Run
1.  **Start Backend (The Eye Logic)**
    ```bash
    python backend/app.py
    # Runs on http://localhost:5000
    ```
2.  **Start Frontend (UI)**
    ```bash
    npm run dev
    # Runs on http://localhost:3000
    ```

## 3. Model Card
-   **Visual Model**: Google Gemini 1.5 Flash (chosen for low latency).
-   **NDVI Algorithm**: VARI (Visible Atmospherically Resistant Index) formula: `(Green - Red) / (Green + Red - Blue)`.
-   **Accuracy**: The VARI algorithm provides a reliable proxy for vegetation health using standard RGB sensors, removing the barrier of expensive NIR cameras for smallholders.

## 4. Field Pilot Plan
1.  **Phase 1 (Data Collection)**: Deploy to 5 lead farmers in the cooperative to calibrate VARI thresholds against soil samples.
2.  **Phase 2 (Offline Access)**: Develop a "Lite" version using Gemini Nano for on-device inference in low-connectivity zones.
3.  **Phase 3 (Integration)**: API integration with local drone operators for automated map uploads.
