"use client";

import Link from "next/link";
import { Leaf, MessageSquare, Activity, Menu } from "lucide-react";
import styles from "./Navbar.module.css";
import { useState } from "react";

export default function Navbar() {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <nav className={styles.nav}>
            <div className={`container ${styles.container}`}>
                <Link href="/" className={styles.logo}>
                    <Leaf className={styles.logoIcon} />
                    <span>GreenGuard<span className={styles.highlight}>AI</span></span>
                </Link>

                <button className={styles.menuBtn} onClick={() => setIsOpen(!isOpen)}>
                    <Menu />
                </button>

                <div className={`${styles.links} ${isOpen ? styles.active : ''}`}>
                    <Link href="/diagnostic" className={styles.link}>
                        <Leaf size={18} /> Diagnostic
                    </Link>
                    <Link href="/chat" className={styles.link}>
                        <MessageSquare size={18} /> Chat
                    </Link>
                    <Link href="/dashboard" className={styles.link}>
                        <Activity size={18} /> Dashboard
                    </Link>
                </div>
            </div>
        </nav>
    );
}
