import { AlertTriangle, CheckCircle, Bug, Droplet, Shield } from "lucide-react";
import styles from "./AnalysisResult.module.css";

interface AnalysisResultProps {
    data: {
        diagnosis: string;
        status: string;
        confidence: string;
        description: string;
        lifecycle_stage: string;
        treatment: {
            organic: string[];
            chemical: string[];
        };
        prevention: string[];
    };
}

export default function AnalysisResult({ data }: AnalysisResultProps) {
    const isHealthy = data.status.toLowerCase() === "healthy";

    return (
        <div className={styles.container}>
            <div className={`${styles.header} ${isHealthy ? styles.healthy : styles.infected}`}>
                <div className={styles.statusIcon}>
                    {isHealthy ? <CheckCircle size={32} /> : <AlertTriangle size={32} />}
                </div>
                <div>
                    <h2 className={styles.diagnosis}>{data.diagnosis}</h2>
                    <div className={styles.badges}>
                        <span className={styles.badge}>{data.status}</span>
                        <span className={styles.badge}>Confidence: {data.confidence}</span>
                        {!isHealthy && <span className={styles.badge}>Stage: {data.lifecycle_stage}</span>}
                    </div>
                </div>
            </div>

            <div className={styles.content}>
                <section className={styles.section}>
                    <h3>Observation</h3>
                    <p>{data.description}</p>
                </section>

                {!isHealthy && (
                    <div className={styles.grid}>
                        <section className={`${styles.card} ${styles.organic}`}>
                            <h3><LeafIcon /> Organic Treatment</h3>
                            <ul>
                                {data.treatment.organic.map((step, i) => (
                                    <li key={i}>{step}</li>
                                ))}
                            </ul>
                        </section>

                        <section className={`${styles.card} ${styles.chemical}`}>
                            <h3><Droplet /> Chemical Control</h3>
                            <ul>
                                {data.treatment.chemical.map((step, i) => (
                                    <li key={i}>{step}</li>
                                ))}
                            </ul>
                        </section>
                    </div>
                )}

                <section className={styles.section}>
                    <h3><Shield size={20} /> IPM Strategy (Prevention)</h3>
                    <ul className={styles.preventionList}>
                        {data.prevention.map((step, i) => (
                            <li key={i}>{step}</li>
                        ))}
                    </ul>
                </section>
            </div>
        </div>
    );
}

function LeafIcon() {
    return (
        <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
            <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
        </svg>
    );
}
