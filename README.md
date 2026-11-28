# 🎓 GapFinder AI
### Find What the Student Doesn't Know

GapFinder AI is an AI-powered learning platform designed to identify students' knowledge gaps and help them improve their academic performance through personalized learning.

The platform analyzes uploaded study materials, generates diagnostic quizzes, evaluates student responses, identifies weak topics, and creates personalized revision plans.

---

## 🚀 Key Features

### 1. Study Material Upload
- Upload PDF and TXT documents.
- Supports syllabus, textbooks, notes, and question papers.
- Extracts text from uploaded documents.
- Stores document information for further analysis.

### 2. AI-Powered Study Assistant
- Ask questions based on uploaded study materials.
- Get context-aware answers using Retrieval-Augmented Generation (RAG).
- Helps students understand difficult concepts.

### 3. Diagnostic Quiz Generation
- Automatically generates multiple-choice questions from study materials.
- Helps assess students' understanding of different topics.
- Provides an interactive quiz experience.

### 4. Knowledge Gap Detection
- Evaluates quiz responses.
- Identifies strong and weak learning areas.
- Calculates overall performance and topic-wise scores.

### 5. Topic Mapping
- Organizes topics based on quiz performance.
- Classifies learning levels:
  - **Strong:** 80% or above
  - **Medium:** 50%–79%
  - **Weak:** Below 50%

### 6. Personalized Revision Plan
- Identifies topics that require improvement.
- Prioritizes weak learning areas.
- Helps students follow a structured revision strategy.

### 7. Progress Tracking
- Displays quiz performance and learning progress.
- Helps students monitor their improvement over time.

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Styling | CSS, Tailwind CSS |
| Icons | Lucide React |
| Charts | Recharts |
| Backend | Python, FastAPI |
| AI Integration | Google Gemini API |
| NLP & Machine Learning | Sentence Transformers |
| Vector Database | ChromaDB |
| Database | SQLite, SQLAlchemy |
| Document Processing | PyMuPDF |
| API Communication | Axios |

---

## 🏗️ Project Architecture

The application follows a frontend-backend architecture.

1. Students upload their study materials.
2. The backend extracts and processes document text.
3. The RAG system stores and retrieves relevant information.
4. The AI system generates quizzes and answers questions.
5. Student responses are evaluated.
6. Knowledge gaps are identified.
7. Personalized topic maps and revision plans are generated.

---

## 📂 Project Structure

```text
GapFinderAI/
│
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── diagnostic.py
│   ├── ingestion.py
│   ├── models.py
│   ├── rag_engine.py
│   ├── requirements.txt
│   └── storage/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── pages/
│   │   │   ├── GapReport.jsx
│   │   │   ├── Progress.jsx
│   │   │   ├── Quiz.jsx
│   │   │   ├── RevisionPlan.jsx
│   │   │   ├── StudyAssistant.jsx
│   │   │   ├── Topics.jsx
│   │   │   └── Upload.jsx
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
├── README.md
├── package.json
└── package-lock.json
```

---

## ⚙️ Installation and Setup

### Prerequisites

Make sure the following are installed:

- Python 3.10 or later
- Node.js and npm
- Git
- Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/Snehashree1/GapFinderAI.git
```

Navigate to the project directory:

```bash
cd GapFinderAI
```

### 2. Backend Setup

Open a terminal and navigate to the backend:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```bash
venv\Scripts\activate
```

Install the required dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure Environment Variables

Create a `.env` file inside the `backend` folder.

Add your Gemini API key:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Replace `your_gemini_api_key` with your actual API key.

**Important:** Never upload your `.env` file or API key to GitHub.

### 4. Start the Backend Server

From the backend directory, run:

```bash
uvicorn main:app --reload
```

Backend API:

```text
http://127.0.0.1:8000
```

Interactive API documentation:

```text
http://127.0.0.1:8000/docs
```

### 5. Frontend Setup

Open another terminal and navigate to the frontend:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend application:

```text
http://localhost:5173
```

---

## 🔗 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API home |
| GET | `/api/health` | Backend health check |
| POST | `/api/upload` | Upload study material |
| GET | `/api/documents` | Retrieve uploaded documents |
| POST | `/api/ask` | Ask questions using study materials |
| POST | `/api/generate-quiz` | Generate diagnostic quizzes |
| POST | `/api/evaluate-quiz` | Evaluate quiz responses |
| POST | `/api/revision-plan` | Generate a personalized revision plan |

---

## 🎯 Project Objective

The main objective of GapFinder AI is to move beyond traditional learning systems that focus only on marks and scores.

Instead, the platform focuses on understanding what students know, what they do not know, and what they should learn next.

By combining Artificial Intelligence, Natural Language Processing, and Retrieval-Augmented Generation, GapFinder AI aims to make learning more personalized, adaptive, and effective.

---

## 🔮 Future Enhancements

- Support for additional document formats.
- Advanced topic-level knowledge mapping.
- Adaptive quiz difficulty.
- Personalized learning recommendations.
- Student performance analytics.
- Learning progress comparison over time.

---

## 👩‍💻 Developed By

**Snehashree Panda**

B.Tech – Computer Science and Engineering  
Data Science Specialization

GIET University

---

## 📌 GitHub Repository

[GapFinder AI – GitHub](https://github.com/Snehashree1/GapFinderAI)

---

*GapFinder AI – Identify your learning gaps. Improve your knowledge. Learn smarter.*