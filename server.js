const express = require('express');
const multer = require('multer');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const upload = multer({ dest: 'uploads/' });

app.use(cors());
app.use(express.json());

// In-memory usage tracking for demo purposes
let usageLog = [];

// Mock function to extract text from uploaded files
function extractTextFromFile(filepath) {
  try {
    const data = fs.readFileSync(filepath, 'utf-8');
    return data;
  } catch (err) {
    return '';
  }
}

// Mock function to simulate fetching live data from Pathway
function fetchLiveDataFromPathway(question) {
  return Promise.resolve(`Live data fetched online related to question: "${question}".`);
}

// Mock function to generate summary with citations
function generateSummaryWithCitations(text, question) {
  // For demo: summarize by taking first 300 chars and append fake citation
  const summary = text.substring(0, 300);
  return `<p>${summary}... <br/><strong>Source:</strong> Pathway & Uploaded Files</p>`;
}

// Usage tracking function
function trackUsageForBilling(question) {
  const timestamp = new Date().toISOString();
  usageLog.push({ question, timestamp });
  console.log(`Usage logged for question: "${question}" at ${timestamp}`);
}

app.post('/api/query', upload.array('files'), async (req, res) => {
  try {
    const question = req.body.question;
    if (!question) return res.status(400).json({ error: 'Question is required.' });
    const files = req.files || [];

    let fileTexts = files.map(file => extractTextFromFile(file.path));
    const combinedFileText = fileTexts.join('\n');

    const liveData = await fetchLiveDataFromPathway(question);

    const combinedContent = combinedFileText + '\n' + liveData;

    const report = generateSummaryWithCitations(combinedContent, question);

    trackUsageForBilling(question);

    res.json({ report });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Endpoint to check usage logs (for demo)
app.get('/api/usage', (req, res) => {
  res.json({ usage: usageLog });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));