"use client";

import { useState, useRef } from "react";
import { Activity, Droplet, Sun, Wind, Map as MapIcon, Layers, Upload, X } from "lucide-react";
import styles from "./page.module.css";

export default function DashboardPage() {
    const [selectedZone, setSelectedZone] = useState<any>(null);
    const [fieldImage, setFieldImage] = useState<string | null>(null);
    const [analyzing, setAnalyzing] = useState(false);
    const [fieldData, setFieldData] = useState<any>({
        overall_health_score: 85,
        summary: "Standard satellite view. Upload your own drone imagery for real-time analysis.",
        zones: [
            { id: 1, x: 20, y: 30, status: "Critical", issue: "Nitrogen Deficiency", action: "Apply Urea", color: "var(--danger)" },
            { id: 2, x: 60, y: 40, status: "Warning", issue: "Low Moisture", action: "Schedule Irrigation", color: "var(--warning)" },
            { id: 3, x: 40, y: 70, status: "Healthy", issue: "Optimal Growth", action: "Monitor", color: "var(--success)" },
        ]
    });

    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFieldImage(reader.result as string);
                analyzeField(file);
            };
            reader.readAsDataURL(file);
        }
    };

    const analyzeField = async (file: File) => {
        setAnalyzing(true);
        setFieldData((prev: any) => ({ ...prev, summary: "Analyzing field dynamics..." }));

        const formData = new FormData();
        formData.append("image", file);

        try {
            const res = await fetch("/api/analyze-ndvi", {
                method: "POST",
                body: formData,
            });

            if (!res.ok) throw new Error("Analysis failed");

            const data = await res.json();

            // Map Gemini response to our zone structure (add colors based on status)
            const enhancedZones = data.zones.map((z: any) => ({
                ...z,
                color: z.status.toLowerCase() === "healthy" ? "var(--success)" :
                    z.status.toLowerCase() === "critical" ? "var(--danger)" : "var(--warning)"
            }));

            setFieldData({
                overall_health_score: data.overall_health_score,
                summary: data.summary,
                zones: enhancedZones
            });
        } catch (err) {
            console.error(err);
            alert("Failed to analyze image. Please try again.");
        } finally {
            setAnalyzing(false);
        }
    };

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <div>
                    <h1>The Eye <span className={styles.badge}>Live Satellite Feed</span></h1>
                    <p>Multi-spectral field analysis for precision intervention.</p>
                </div>
                <div className={styles.weather}>
                    <div className={styles.weatherItem}><Sun size={18} /> 28°C</div>
                    <div className={styles.weatherItem}><Droplet size={18} /> 65% Hum</div>
                    <div className={styles.weatherItem}><Wind size={18} /> 12km/h NW</div>
                </div>
            </header>

            <div className={styles.dashboardGrid}>
                {/* Map View */}
                <div className={styles.mapContainer}>
                    <div className={styles.mapHeader}>
                        <h3><MapIcon size={20} /> Field Health Map (NDVI)</h3>
                        <div className={styles.controls}>
                            <button
                                className={styles.uploadBtn}
                                onClick={() => fileInputRef.current?.click()}
                                disabled={analyzing}
                            >
                                <Upload size={16} /> {analyzing ? "Scanning..." : "Upload Drone Map"}
                            </button>
                            <input
                                type="file"
                                ref={fileInputRef}
                                hidden
                                accept="image/*"
                                onChange={handleImageUpload}
                            />
                        </div>
                    </div>

                    <div className={styles.mapVisual}>
                        {fieldImage ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={fieldImage} className={styles.uploadedMap} alt="Field Map" />
                        ) : (
                            <>
                                <div className={styles.gridOverlay}></div>
                                <div className={styles.defaultMapMessage}>Default Satellite View</div>
                            </>
                        )}

                        {/* Zones */}
                        {fieldData.zones.map((zone: any) => (
                            <button
                                key={zone.id}
                                className={`${styles.zoneMarker} ${selectedZone?.id === zone.id ? styles.activeZone : ''}`}
                                style={{ left: `${zone.x}%`, top: `${zone.y}%`, borderColor: zone.color }}
                                onClick={() => setSelectedZone(zone)}
                            >
                                <div className={styles.pulse} style={{ background: zone.color }}></div>
                            </button>
                        ))}

                        {analyzing && (
                            <div className={styles.scanningOverlay}>
                                <div className={styles.scanLine}></div>
                            </div>
                        )}
                    </div>
                    <div className={styles.legend}>
                        <span className={styles.legendItem}><span style={{ background: 'var(--success)' }}></span> Healthy</span>
                        <span className={styles.legendItem}><span style={{ background: 'var(--warning)' }}></span> Stress</span>
                        <span className={styles.legendItem}><span style={{ background: 'var(--danger)' }}></span> Critical</span>
                    </div>
                </div>

                {/* Sidebar / Analysis Details */}
                <div className={styles.sidebar}>
                    <div className={styles.card}>
                        <h3><Activity size={20} /> Field Summary</h3>
                        <div className={styles.statRow}>
                            <span>Health Score</span>
                            <span className={styles.statValue}>{fieldData.overall_health_score}/100</span>
                        </div>
                        <div className={styles.summaryText}>
                            {fieldData.summary}
                        </div>
                    </div>

                    <div className={styles.card}>
                        <h3><Layers size={20} /> Zone Detail</h3>
                        {selectedZone ? (
                            <div className={styles.zoneDetail}>
                                <div className={styles.zoneHeader} style={{ borderColor: selectedZone.color }}>
                                    <h4>Zone {selectedZone.id}</h4>
                                    <span className={styles.zoneStatus} style={{ background: selectedZone.color }}>{selectedZone.status || 'Unknown'}</span>
                                </div>
                                <div className={styles.detailItem}>
                                    <p className={styles.label}>Detected Issue</p>
                                    <p className={styles.value}>{selectedZone.issue}</p>
                                </div>
                                <div className={styles.detailItem}>
                                    <p className={styles.label}>Recommendation</p>
                                    <p className={styles.value}>{selectedZone.action}</p>
                                </div>
                                <button className="btn btn-primary" style={{ width: '100%', marginTop: '1rem', fontSize: '0.9rem' }}>
                                    Deploy Drone
                                </button>
                            </div>
                        ) : (
                            <div className={styles.placeholder}>
                                <p>Select a zone on the map to view details.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
