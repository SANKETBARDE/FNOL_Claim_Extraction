import { useEffect, useState } from "react";
import axios from "axios";
import {
  Upload,
  FileText,
  ShieldAlert,
  CheckCircle,
  AlertTriangle,
  Activity,
  History,
  BarChart3,
} from "lucide-react";
import "./App.css";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

const formatProcessedAt = (processedAt) => {
  if (!processedAt) return "N/A";

  const date = new Date(processedAt);
  return Number.isNaN(date.getTime()) ? processedAt : date.toLocaleString();
};

const getRouteClass = (route) => {
  if (!route) return "";
  if (route.includes("Fast")) return "fast";
  if (route.includes("Manual")) return "manual";
  if (route.includes("Investigation")) return "investigation";
  if (route.includes("Specialist")) return "specialist";
  return "standard";
};

function App() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [activePage, setActivePage] = useState("upload");

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/claims`);
        setHistory(response.data);
      } catch (error) {
        console.error("Unable to load claim history.", error);
      }
    };

    loadHistory();
  }, []);

  const handleUpload = async () => {
    if (!file) {
      alert("Please select a FNOL PDF/TXT file");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);

      const response = await axios.post(
        `${API_BASE_URL}/process-fnol`,
        formData
      );

      if (response.data.error) {
        alert(response.data.error);
        return;
      }

      setResult(response.data);

      setHistory((currentHistory) => [
        response.data,
        ...currentHistory.filter((claim) => claim.id !== response.data.id),
      ]);
      setActivePage("upload");
    } catch (error) {
      alert("Error processing file. Make sure backend is running.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = async () => {
    try {
      await axios.delete(`${API_BASE_URL}/claims`);
      setHistory([]);
    } catch (error) {
      alert("Unable to clear claim history. Make sure backend is running.");
      console.error(error);
    }
  };

  const fastClaims = history.filter(
    (claim) => claim.recommendedRoute === "Fast-track"
  );

  const investigationClaims = history.filter(
    (claim) => claim.recommendedRoute === "Investigation Flag"
  );

  const manualClaims = history.filter(
    (claim) => claim.recommendedRoute === "Manual Review"
  );

  const specialistClaims = history.filter(
    (claim) => claim.recommendedRoute === "Specialist Queue"
  );

  const renderClaimsTable = (claims) => {
    if (claims.length === 0) {
      return <p className="empty-text">No claims found.</p>;
    }

    return (
      <div className="history-table">
        <table>
          <thead>
            <tr>
              <th>File</th>
              <th>Policy Number</th>
              <th>Claimant</th>
              <th>Damage</th>
              <th>Route</th>
              <th>Processed At</th>
            </tr>
          </thead>

          <tbody>
            {claims.map((claim) => (
              <tr key={claim.id}>
                <td>{claim.fileName}</td>
                <td>{claim.extractedFields?.policyNumber || "N/A"}</td>
                <td>{claim.extractedFields?.claimant || "N/A"}</td>
                <td>₹{claim.extractedFields?.estimatedDamage || "N/A"}</td>
                <td>
                  <span
                    className={`route-badge ${getRouteClass(
                      claim.recommendedRoute
                    )}`}
                  >
                    {claim.recommendedRoute}
                  </span>
                </td>
                <td>{formatProcessedAt(claim.processedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>FNOL AI</h2>
        <p>Claim Intelligence Agent</p>

        <nav>
          <span
            className={activePage === "upload" ? "active" : ""}
            onClick={() => setActivePage("upload")}
          >
            Upload Claim
          </span>

          <span
            className={activePage === "processed" ? "active" : ""}
            onClick={() => setActivePage("processed")}
          >
            Processed Claims
          </span>

          <span
            className={activePage === "fast" ? "active" : ""}
            onClick={() => setActivePage("fast")}
          >
            Fast Track
          </span>

          <span
            className={activePage === "investigation" ? "active" : ""}
            onClick={() => setActivePage("investigation")}
          >
            Investigation
          </span>

          <span
            className={activePage === "analytics" ? "active" : ""}
            onClick={() => setActivePage("analytics")}
          >
            Analytics
          </span>
          
        </nav>
      </aside>

      <main className="main">
        <header className="header">
          <div>
            <h1>AI-Based FNOL Claim Routing</h1>
            <p>Extract, validate, classify and route insurance claims.</p>
          </div>
        </header>

        {activePage === "upload" && (
          <>
            <section className="cards">
              <div className="stat-card">
                <FileText />
                <div>
                  <h3>Documents</h3>
                  <p>PDF / TXT</p>
                </div>
              </div>

              <div className="stat-card">
                <Activity />
                <div>
                  <h3>Rule Engine</h3>
                  <p>Auto Routing</p>
                </div>
              </div>

              <div className="stat-card">
                <ShieldAlert />
                <div>
                  <h3>Fraud Check</h3>
                  <p>Keyword Detection</p>
                </div>
              </div>
            </section>

            <section className="upload-box">
              <Upload size={45} />
              <h2>Upload FNOL Document</h2>
              <p>Select a PDF or TXT claim document for processing.</p>

              <input
                type="file"
                accept=".pdf,.txt"
                onChange={(e) => setFile(e.target.files[0])}
              />

              {file && <p className="file-name">{file.name}</p>}

              <button onClick={handleUpload} disabled={loading}>
                {loading ? "Processing..." : "Process Claim"}
              </button>
            </section>

            {result && (
              <section className="result-section">
                <div className="route-card">
                  <h2>Recommended Route</h2>

                  <span
                    className={`route-badge ${getRouteClass(
                      result.recommendedRoute
                    )}`}
                  >
                    {result.recommendedRoute}
                  </span>

                  <p>{result.reasoning}</p>
                </div>

                <div className="grid">
                  <div className="panel">
                    <h2>
                      <CheckCircle /> Extracted Fields
                    </h2>

                    <div className="field-list">
                      {Object.entries(result.extractedFields).map(
                        ([key, value]) => (
                          <div className="field" key={key}>
                            <span>{key}</span>
                            <strong>{value || "Not Found"}</strong>
                          </div>
                        )
                      )}
                    </div>
                  </div>

                  <div className="panel">
                    <h2>
                      <AlertTriangle /> Missing Fields
                    </h2>

                    {result.missingFields.length === 0 ? (
                      <p className="success">No missing fields found.</p>
                    ) : (
                      <ul className="missing-list">
                        {result.missingFields.map((field) => (
                          <li key={field}>{field}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </section>
            )}
          </>
        )}

        {activePage === "processed" && (
          <section className="history-section">
            <div className="history-header">
              <h2>
                <History /> Processed Claims History
              </h2>

              <button className="clear-btn" onClick={clearHistory}>
                Clear History
              </button>
            </div>

            {renderClaimsTable(history)}
          </section>
        )}

        {activePage === "fast" && (
          <section className="history-section">
            <div className="history-header">
              <h2>
                <CheckCircle /> Fast Track Claims
              </h2>
            </div>

            {renderClaimsTable(fastClaims)}
          </section>
        )}

        {activePage === "investigation" && (
          <section className="history-section">
            <div className="history-header">
              <h2>
                <ShieldAlert /> Investigation Claims
              </h2>
            </div>

            {renderClaimsTable(investigationClaims)}
          </section>
        )}

        {activePage === "analytics" && (
          <>
            <section className="cards analytics-cards">
              <div className="stat-card">
                <FileText />
                <div>
                  <h3>Total Claims</h3>
                  <p>{history.length}</p>
                </div>
              </div>

              <div className="stat-card">
                <CheckCircle />
                <div>
                  <h3>Fast Track</h3>
                  <p>{fastClaims.length}</p>
                </div>
              </div>

              <div className="stat-card">
                <ShieldAlert />
                <div>
                  <h3>Investigation</h3>
                  <p>{investigationClaims.length}</p>
                </div>
              </div>

              <div className="stat-card">
                <AlertTriangle />
                <div>
                  <h3>Manual Review</h3>
                  <p>{manualClaims.length}</p>
                </div>
              </div>

              <div className="stat-card">
                <BarChart3 />
                <div>
                  <h3>Specialist Queue</h3>
                  <p>{specialistClaims.length}</p>
                </div>
              </div>
            </section>

            <section className="history-section">
              <div className="history-header">
                <h2>Claim Route Summary</h2>
              </div>

              <div className="summary-grid">
                <div className="summary-card fast-border">
                  <h3>Fast-track</h3>
                  <p>{fastClaims.length}</p>
                </div>

                <div className="summary-card manual-border">
                  <h3>Manual Review</h3>
                  <p>{manualClaims.length}</p>
                </div>

                <div className="summary-card investigation-border">
                  <h3>Investigation Flag</h3>
                  <p>{investigationClaims.length}</p>
                </div>

                <div className="summary-card specialist-border">
                  <h3>Specialist Queue</h3>
                  <p>{specialistClaims.length}</p>
                </div>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default App;
