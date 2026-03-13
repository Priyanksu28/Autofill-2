import React, { useState } from 'react';
import axios from 'axios';
import DynamicForm from './components/DynamicForm';
import './App.css'; // See CSS below for layout

function App() {
  const [loading, setLoading] = useState(false);
  const [extractedData, setExtractedData] = useState(null);
  const [pdfUrl, setPdfUrl] = useState(null); // To store the blob URL
  const [showPreview, setShowPreview] = useState(true); // Toggle state

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Create a local URL for the PDF preview
    const localUrl = URL.createObjectURL(file);
    setPdfUrl(localUrl);

    const formData = new FormData();
    formData.append('pdf', file);

    setLoading(true);
    try {
      // Replace with your actual backend URL
      const response = await axios.post('http://localhost:5000/api/ocr/autofill', formData);
      setExtractedData(response.data.data);
    } catch (err) {
      alert("Error extracting PDF");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = (finalData) => {
    console.log("Final Verified Data:", finalData);
    alert("Data verified and saved!");
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>OCR Verification Tool</h1>
        <div className="controls">
          <input type="file" onChange={handleFileUpload} accept="application/pdf" id="file-upload" />
          <label htmlFor="file-upload" className="upload-btn">Choose PDF</label>
          
          {pdfUrl && (
            <button 
              className="preview-toggle-btn" 
              onClick={() => setShowPreview(!showPreview)}
            >
              {showPreview ? "Hide PDF Preview" : "Show PDF Preview"}
            </button>
          )}
        </div>
      </header>

      {loading && <div className="loader">Processing Document... Please wait.</div>}

      <main className={`main-content ${showPreview ? 'split-view' : 'full-view'}`}>
        {/* LEFT SIDE: PDF PREVIEW */}
        {showPreview && pdfUrl && (
          <div className="pdf-container">
            <iframe src={pdfUrl} title="PDF Preview" width="100%" height="100%" />
          </div>
        )}

        {/* RIGHT SIDE: DATA FORM */}
        <div className="form-container">
          {extractedData ? (
            <DynamicForm initialData={extractedData} onSave={handleSave} />
          ) : (
            !loading && <div className="placeholder-text">Upload a document to see extracted data.</div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;