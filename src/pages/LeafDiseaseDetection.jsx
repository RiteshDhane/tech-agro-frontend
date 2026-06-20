import React, { useState } from "react";
import { detectLeafDisease } from "../services/api";

const LeafDiseaseDetection = () => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFile = (e) => {
    const img = e.target.files[0];

    if (!img) return;

    if (!img.type.startsWith("image/")) {
      setError("Please upload a valid image file");
      setFile(null);
      setPreview(null);
      setResult(null);
      return;
    }

    setFile(img);
    setPreview(URL.createObjectURL(img));
    setResult(null);
    setError("");
  };

  const handleDetectDisease = async () => {
    if (!file) {
      setError("Please upload a leaf image first");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setResult(null);

      const data = await detectLeafDisease(file);
      setResult(data);
    } catch (err) {
      setError(err.message || "Detection failed");
    } finally {
      setLoading(false);
    }
  };

  const renderMedicines = () => {
    if (!result || !result.medicines) {
      return <p>No medicine data available.</p>;
    }

    if (result.medicines.length === 0) {
      return <p>No medicine required.</p>;
    }

    return (
      <ul style={styles.list}>
        {result.medicines.map((m, i) => (
          <li key={i} style={styles.listItem}>
            <div>
              <b>{m.Medicine || "Medicine not available"}</b>
            </div>
            <div>Dosage: {m.Dosage || "-"}</div>
            {m.note && <div style={styles.note}>{m.note}</div>}
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.title}>🌿 Leaf Disease Detection</h1>

        <input
          type="file"
          accept="image/*"
          onChange={handleFile}
          style={styles.fileInput}
        />

        {preview && (
          <img
            src={preview}
            alt="Leaf Preview"
            style={styles.image}
          />
        )}

        <button
          onClick={handleDetectDisease}
          style={styles.button}
          disabled={loading}
        >
          {loading ? "Detecting..." : "Detect Disease"}
        </button>

        {error && <p style={styles.error}>{error}</p>}

        {result && (
          <div style={styles.resultBox}>
            <h2>Diagnosis Result</h2>

            <p>
              <b>Crop:</b> {result.crop || "Unknown"}
            </p>
            <p>
              <b>Disease:</b> {result.disease || "Unknown"}
            </p>
            <p>
              <b>Confidence:</b> {result.confidence || "N/A"}
            </p>

            <hr style={styles.hr} />

            <h3>Recommended Medicines 💊</h3>
            {renderMedicines()}
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  page: {
    background: "linear-gradient(120deg, #e6ffe6, #ffffff)",
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "20px",
  },
  card: {
    backgroundColor: "#ffffff",
    padding: "30px",
    borderRadius: "16px",
    boxShadow: "0 8px 25px rgba(0,0,0,0.12)",
    maxWidth: "550px",
    width: "100%",
    textAlign: "center",
  },
  title: {
    color: "#1b7f3b",
    marginBottom: "20px",
  },
  fileInput: {
    marginBottom: "15px",
  },
  image: {
    width: "100%",
    maxHeight: "280px",
    objectFit: "cover",
    borderRadius: "12px",
    marginBottom: "18px",
    border: "1px solid #dcdcdc",
  },
  button: {
    backgroundColor: "#1b7f3b",
    color: "#fff",
    border: "none",
    padding: "12px 20px",
    borderRadius: "10px",
    cursor: "pointer",
    fontSize: "16px",
    fontWeight: "bold",
    marginBottom: "15px",
  },
  error: {
    color: "red",
    marginTop: "10px",
    fontWeight: "500",
  },
  resultBox: {
    marginTop: "20px",
    textAlign: "left",
    backgroundColor: "#f7fff8",
    border: "1px solid #d8f0dc",
    borderRadius: "12px",
    padding: "18px",
  },
  hr: {
    margin: "16px 0",
  },
  list: {
    paddingLeft: "18px",
  },
  listItem: {
    marginBottom: "12px",
    lineHeight: "1.6",
  },
  note: {
    color: "#8a6d3b",
    fontStyle: "italic",
    marginTop: "4px",
  },
};

export default LeafDiseaseDetection;