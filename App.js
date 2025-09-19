import React, { useState } from 'react';

function SmartResearchAssistant() {
  const [question, setQuestion] = useState('');
  const [files, setFiles] = useState([]);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    setFiles([...e.target.files]);
  };

  const handleSubmit = async () => {
    setError(null);
    if (!question) {
      setError('Please enter a question.');
      return;
    }
    setLoading(true);
    const formData = new FormData();
    formData.append('question', question);
    files.forEach((file) => formData.append('files', file));
    try {
      const res = await fetch('http://localhost:5000/api/query', {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to get report');
      }
      const data = await res.json();
      setReport(data.report);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 700, margin: 'auto', padding: '2rem' }}>
      <h1>Smart Research Assistant</h1>
      <textarea
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        placeholder="Enter your question"
        rows={4}
        style={{ width: '100%', marginBottom: '1rem' }}
      />
      <input type="file" multiple onChange={handleFileChange} />
      <button onClick={handleSubmit} disabled={loading} style={{ marginTop: '1rem' }}>
        {loading ? 'Generating report...' : 'Ask Question'}
      </button>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {report && <div style={{ marginTop: '2rem', background: '#f0f0f0', padding: '1rem' }} dangerouslySetInnerHTML={{ __html: report }} />}
    </div>
  );
}

export default SmartResearchAssistant;
