"use client";

import { useState, useRef } from "react";
import { Upload, X, Image as ImageIcon } from "lucide-react";
import styles from "./ImageUpload.module.css";

interface ImageUploadProps {
    onImageSelect: (file: File | null) => void;
}

export default function ImageUpload({ onImageSelect }: ImageUploadProps) {
    const [preview, setPreview] = useState<string | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            processFile(file);
        }
    };

    const processFile = (file: File) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            setPreview(reader.result as string);
            onImageSelect(file);
        };
        reader.readAsDataURL(file);
    };

    const clearImage = () => {
        setPreview(null);
        onImageSelect(null);
        if (inputRef.current) {
            inputRef.current.value = "";
        }
    };

    return (
        <div className={styles.container}>
            {preview ? (
                <div className={styles.previewContainer}>
                    <img src={preview} alt="Selected" className={styles.previewImage} />
                    <button onClick={clearImage} className={styles.removeBtn}>
                        <X size={20} />
                    </button>
                </div>
            ) : (
                <div
                    className={styles.uploadBox}
                    onClick={() => inputRef.current?.click()}
                >
                    <input
                        type="file"
                        ref={inputRef}
                        className={styles.hiddenInput}
                        accept="image/*"
                        onChange={handleFileChange}
                    />
                    <div className={styles.uploadContent}>
                        <div className={styles.iconCircle}>
                            <Upload size={32} />
                        </div>
                        <h3>Upload Plant Photo</h3>
                        <p>Click to select or drag and drop</p>
                    </div>
                </div>
            )}
        </div>
    );
}
