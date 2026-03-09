# Jira Test Case Generator 🧪🚀

A powerful, full-stack web application designed to automatically generate high-quality functional and non-functional software test cases directly from requirements using AI. 

Built with **React**, **TypeScript**, and **Express.js**, this tool parses your plain text or Jira tickets and generates well-formatted, standard JSON datasets utilizing your choice of local Local Language Models (via **Ollama**) or remote APIs (**OpenAI** & **Groq**). From there, the UI natively renders these cases into a dynamic, color-coded table where you can view test limits and export your generated cases directly into a CSV!

![Jira Test Case Generator](./frontend/src/assets/preview.png) *(Preview placeholder)*

## ✨ Key Features
* 🧠 **Multi-Model Inference:** Generate cases completely offline and free using **Ollama** (`llama-3.1`, `phi3`, etc.), or invoke incredibly fast remote endpoints utilizing **Groq** (`llama-3.1-8b-instant`) or **OpenAI** (`gpt-4o-mini`).
* 💻 **Dynamic UI:** Features an interactive split-view interface with an active generation history bar, simple provider toggle buttons, dynamic prompt sliders, and direct CSV exporting.
* 📊 **Smart Tables:** Test cases are enforced internally into strict JSON and cleanly projected into high-readability React tables displaying Test ID, Priority (High/Medium/Low colored chips), Result Expectations, Types, and discrete Steps.
* 🔒 **Local & Private:** By leveraging the `app_workspace` environment and Ollama natively, you can analyze proprietary enterprise tickets entirely locally without data leaks.

## 🛠️ Technology Stack
* **Frontend:** React + Vite (TypeScript, Hot-Reloaded CSS Modules)
* **Backend:** Express.js + Node.js (TypeScript, Axios API Controller)
* **LLM Engine Compatibility:** `http://localhost:11434` (Ollama Native Wrapper) & `api.openai.com` / `api.groq.com/openai`

---

## 🚀 Installation & Setup

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/en) installed on your system.
If you are running the models locally, ensure you have [Ollama](https://ollama.com/) installed and at least one model downloaded (e.g., `ollama run llama3.1`).

### 1. Clone the Repository
```bash
git clone https://github.com/Mahmoodkhanmk/jira-test-case-generator.git
cd jira-test-case-generator
```

### 2. Backend Setup
Open a terminal and install the Node server dependencies:
```bash
cd backend
npm install
npm run dev
```
*The backend API should now be running in the background on `http://localhost:3001`.*

### 3. Frontend Setup
Open a **new, separate terminal tab** and boot up the Vite React interface:
```bash
cd frontend
npm install
npm run dev
```
*The UI will instantly compile and load at `http://localhost:3000`.*

---

## 📌 Usage Guide
1. Go to `http://localhost:3000` in your web browser.
2. Under the **Requirements** text area, paste your explicit rules or User Story. 
3. **Select Provider:**
   * **Ollama (Local):** Verify the Model name (e.g. `gpt-oss:20b`). No API key is required. Ensure Ollama is running on your machine.
   * **Groq (API) / OpenAI (API):** Enter your respective secret key (`gsk_...` or `sk-...`).
4. **Slide the count tracker** to dynamically tell the prompt how many exact test iterations you want.
5. Click **Generate** and monitor the history sidebar while the LLM drafts your table!
6. Click **Download CSV** to directly inject the JSON table into an Excel friendly tracking sheet.

---

## 📜 Repository Architecture

```
app_workspace/
│
├── frontend/                 # React UI Workspace
│   ├── src/                  
│   │   ├── App.tsx           # Main logic, state handling, JSON parsing
│   │   ├── App.css           # UI layout and styling
│   │   └── index.css         # Foundational CSS variables 
│   ├── vite.config.ts        # Vite proxy configurations
│   └── package.json          # UI Dependencies
│
├── backend/                  # Express.js Server Workspace
│   ├── src/
│   │   ├── index.ts          # Core Express initialization & route relay
│   │   └── llmController.ts  # Master JSON-strict prompt injection & activeProvider abstraction mapping
│   ├── tsconfig.json         # Server TS build settings
│   └── package.json          # API Dependencies
│
└── docs/                     # Internal creation phase planning documents
```

## ⚖️ License
This project operates under the **MIT License**. See `LICENSE` for details.
