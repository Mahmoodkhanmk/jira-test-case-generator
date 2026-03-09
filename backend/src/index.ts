import express from 'express';
import cors from 'cors';
import { generateTestCases } from './llmController';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

app.post('/api/generate', async (req, res) => {
  const { requirements, config } = req.body;
  if (!requirements) {
    return res.status(400).json({ error: 'Requirements are required' });
  }

  try {
    const testCases = await generateTestCases(requirements, config);
    res.json({ testCases });
  } catch (error: any) {
    console.error('Error generating test cases:', error.message || error);
    res.status(500).json({ error: 'Failed to generate test cases', details: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
