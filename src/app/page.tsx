import Link from "next/link";
import { Leaf, Activity, MessageSquare, ArrowRight } from "lucide-react";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.main}>
      {/* Hero Section */}
      <section className={styles.hero}>
        <div className="container">
          <div className={styles.heroContent}>
            <h1 className={styles.title}>
              The AI Agronomist <br />
              <span className={styles.highlight}>in Your Pocket</span>
            </h1>
            <p className={styles.subtitle}>
              Bridging the gap between complex data and practical farming.
              Detect pests, analyze crop health, and get instant advice with Google Gemini.
            </p>
            <div className={styles.ctaGroup}>
              <Link href="/diagnostic" className="btn btn-primary">
                Start Diagnosis <ArrowRight size={20} style={{ marginLeft: '8px' }} />
              </Link>
              <Link href="/chat" className="btn btn-secondary">
                Talk to AI
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className={styles.features}>
        <div className="container">
          <div className={styles.grid}>
            <Link href="/diagnostic" className={styles.card}>
              <div className={styles.iconWrapper}>
                <Leaf size={32} color="var(--primary)" />
              </div>
              <h3>The Specialist</h3>
              <p>Instant identification of pests and diseases from photos. Get organic and chemical treatment plans.</p>
            </Link>

            <Link href="/chat" className={styles.card}>
              <div className={styles.iconWrapper}>
                <MessageSquare size={32} color="var(--secondary)" />
              </div>
              <h3>The Partner</h3>
              <p>Conversational advice on planting, weather, and IPM strategies. Hands-free voice mode available.</p>
            </Link>

            <Link href="/dashboard" className={styles.card}>
              <div className={styles.iconWrapper}>
                <Activity size={32} color="#EAB308" />
              </div>
              <h3>The Eye</h3>
              <p>Multimodal analysis of drone/satellite imagery. Visualize stress markers and zones.</p>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
