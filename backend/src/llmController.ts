import axios from 'axios';

interface LLMConfig {
  activeProvider: string;
  ollamaModel: string;
  openAiKey: string;
  groqKey: string;
  numCases: number;
}

export const generateTestCases = async (requirements: string, config: LLMConfig): Promise<string> => {
  const { activeProvider, ollamaModel, openAiKey, groqKey, numCases } = config;

  const systemPrompt = `You are a strict QA Test Engineer. Generate ${numCases} test cases based on the user's requirements.
You MUST output strictly in valid JSON format. Do not use Markdown backticks or any other conversational text. 
Return ONLY a JSON array of objects.

JSON Array Structure Required:
[
  {
    "id": "TC-001",
    "description": "Short descriptive test case title",
    "type": "Positive" or "Negative",
    "priority": "High", "Medium", or "Low",
    "steps": ["Step 1", "Step 2", "Step 3"],
    "expectedResult": "Description of what should happen"
  }
]`;

  const inputPrompt = `${systemPrompt}\n\nUser Requirements:\n${requirements}`;

  try {
    if (activeProvider === 'ollama') {
      const url = 'http://localhost:11434';
      const response = await axios.post(`${url}/api/chat`, {
        model: ollamaModel || 'llama3', 
        messages: [
          { role: "system", content: systemPrompt + "\n Ensure your array is wrapped inside a root object property like {\"testCases\": [...]} so it's a valid JSON Object." },
          { role: "user", content: requirements }
        ],
        stream: false
      });
      const rawContent = response.data.message.content;
      try {
          let parsed = JSON.parse(rawContent);
          if (parsed.testCases) return JSON.stringify(parsed.testCases);
          if (Array.isArray(parsed)) return JSON.stringify(parsed);
          return rawContent;
      } catch(e) {
          // Fallback: If model hallucinates conversation before JSON, regex extract the array
          const arrMatch = rawContent.match(/\[[\s\S]*\]/);
          if (arrMatch) {
              try {
                  const extracted = JSON.parse(arrMatch[0]);
                  return JSON.stringify(extracted);
              } catch(err) {
                  return rawContent;
              }
          }
          return rawContent;
      }
    }
    
    if (activeProvider === 'groq') {
      const response = await axios.post('https://api.groq.com/openai/v1/chat/completions', {
        model: 'llama-3.1-8b-instant',
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt + "\n Ensure your array is wrapped inside a root object property like {\"testCases\": [...]} so it's a valid JSON Object." },
          { role: "user", content: requirements }
        ]
      }, {
        headers: {
          'Authorization': `Bearer ${groqKey}`,
          'Content-Type': 'application/json'
        }
      });
      
      const rawContent = response.data.choices[0].message.content;
      try{
          const parsed = JSON.parse(rawContent);
          if(parsed.testCases) return JSON.stringify(parsed.testCases);
          return rawContent;
      }catch(e){
          return rawContent;
      }
    }

    if (activeProvider === 'openai') {
      const response = await axios.post('https://api.openai.com/v1/chat/completions', {
        model: 'gpt-4o-mini',
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt + "\n Ensure your array is wrapped inside a root object property like {\"testCases\": [...]} so it's a valid JSON Object." },
          { role: "user", content: requirements }
        ]
      }, {
        headers: {
          'Authorization': `Bearer ${openAiKey}`,
          'Content-Type': 'application/json'
        }
      });
      
      const rawContent = response.data.choices[0].message.content;
      try{
          const parsed = JSON.parse(rawContent);
          if(parsed.testCases) return JSON.stringify(parsed.testCases);
          return rawContent;
      }catch(e){
          return rawContent;
      }
    }

    return `[]`; // default empty
  } catch (error: any) {
    console.error(`LLM Error (${activeProvider}):`, error.response?.data || error.message);
    throw new Error(error.response?.data?.error?.message || error.message || 'API request failed');
  }
};
