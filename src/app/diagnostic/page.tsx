"use client";

import { useState } from "react";
import ImageUpload from "@/components/ImageUpload";
import AnalysisResult from "@/components/AnalysisResult";
import { Loader2 } from "lucide-react";
import styles from "./page.module.css";

export default function DiagnosticPage() {
    const [file, setFile] = useState<File | null>(null);
    const [analysis, setAnalysis] = useState<any | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleAnalyze = async () => {
        if (!file) return;

        setLoading(true);
        setError(null);
        setAnalysis(null);

        const formData = new FormData();
        formData.append("image", file);

        try {
            const res = await fetch("/api/analyze", {
                method: "POST",
                body: formData,
            });

            if (!res.ok) throw new Error("Analysis failed");

            const data = await res.json();
            setAnalysis(data);
        } catch (err) {
            setError("Failed to analyze image. Please try again.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const reset = () => {
        setFile(null);
        setAnalysis(null);
        setError(null);
    };

    return (
        <div className="container">
            <div className={styles.wrapper}>
                <header className={styles.header}>
                    <h1 className={styles.title}>The Specialist</h1>
                    <p className={styles.subtitle}>
                        Upload a photo of your crop to identify pests, diseases, or nutrient deficiencies instantly.
                    </p>
                </header>

                <div className={styles.mainContent}>
                    {!analysis && (
                        <div className={styles.uploadSection}>
                            <ImageUpload onImageSelect={(f) => {
                                setFile(f);
                                setError(null);
                            }} />

                            {file && !loading && (
                                <button
                                    className={`btn btn-primary ${styles.analyzeBtn}`}
                                    onClick={handleAnalyze}
                                >
                                    Analyze Crop
                                </button>
                            )}

                            {loading && (
                                <div className={styles.loading}>
                                    <Loader2 className={styles.spinner} size={48} />
                                    <p>Gemini is analyzing your crop...</p>
                                </div>
                            )}

                            {error && (
                                <div className={styles.error}>
                                    {error}
                                </div>
                            )}
                        </div>
                    )}

                    {analysis && (
                        <div className={styles.resultSection}>
                            <button onClick={reset} className={styles.backBtn}>
                                ← Analyze Another
                            </button>
                            <AnalysisResult data={analysis} />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
