# MasterPath – Personalized AI Learning System

**Learn smarter. Track your progress. Master every concept.**

MasterPath is an AI-powered personalized learning platform designed to help students learn effectively through structured courses, adaptive quizzes, performance analytics, and an AI-powered tutor.

The platform combines student performance tracking with AI-driven learning assistance to provide a more personalized learning experience.

🌐 **Live Demo:** https://master-path.vercel.app

---
## 🎬 Project Demo

Get a quick look at MasterPath in action!

<p align="center">
  <img src="assets/masterpath-demo.gif" alt="MasterPath Demo" width="100%"/>
</p>

## ✨ Key Features

### 📚 Course Management
- Browse and enroll in structured learning courses.
- Explore subjects divided into topics and learning resources.
- Track enrolled courses and learning progress.

### 🧠 AI-Powered Quiz Generation
- Generate quizzes dynamically using Google's Gemini API.
- Choose the number of questions and difficulty level.
- Adaptive difficulty based on student performance.
- Evaluate answers and update topic-level mastery.

### 📊 Student Performance Analytics
- Track topic-wise knowledge and mastery levels.
- Monitor quiz attempts, accuracy, and performance.
- Classify topics into Beginner, Developing, and Advanced levels.
- Bayesian-based knowledge tracking to update mastery scores based on quiz performance.

### 🤖 AI Learning Tutor
- Context-aware AI tutor powered by Retrieval-Augmented Generation (RAG).
- Answers questions using relevant course learning materials.
- Uses conversation history to maintain contextual interactions.
- Provides source-grounded explanations to reduce unsupported answers.

### 🔐 Authentication
- Secure user authentication and session management.
- HTTP-only cookies for token storage.
- Personalized student profiles.

---

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | Supabase, PostgreSQL |
| Authentication | JWT, HTTP-only Cookies |
| AI Integration | Google Gemini API |
| AI Tutor | Python, FastAPI, RAG |
| Vector Search | PostgreSQL, pgvector |
| Embeddings | Gemini Embedding API |
| Deployment | Vercel, Render |

---

## 🏗️ System Architecture

MasterPath follows a modular architecture with separate services for the frontend, application backend, and AI tutoring system.

```text
             STUDENT
                |
                v
       React Frontend
          (Vercel)
                |
                v
       Express Backend
          (Render)
          /    |     \
         /     |      \
        v      v       v
    Supabase  Gemini  FastAPI
    Database   API    RAG Service
                       (Render)
                          |
                          v
                    Gemini Embeddings
                          |
                          v
                    pgvector Search
                          |
                          v
                    Context Retrieval
                          |
                          v
                    AI Tutor Response
```

---

## 🧩 Project Structure

The project is organized into three main components:

- **Frontend:** React application responsible for the user interface, course navigation, quizzes, analytics, and AI tutor interactions.
- **Backend:** Express.js REST API handling authentication, course management, quiz operations, database interactions, and AI integrations.
- **RAG Service:** Independent FastAPI service responsible for document retrieval, contextual search, and generating source-grounded tutor responses.

---

## 🚀 Getting Started

### Prerequisites

- Node.js and npm
- Python 3.10+
- Supabase project
- Google Gemini API key

### 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
cd MasterPath
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Configure the frontend API base URL to point to your backend.

### 3. Backend Setup

```bash
cd backend
npm install
npm run dev
```

Configure the required environment variables for Supabase, authentication, Gemini, and frontend CORS.

### 4. RAG Service Setup

```bash
cd rag-service
pip install -r requirements.txt
uvicorn main:app --reload
```

Configure the required environment variables for Supabase, Gemini embeddings, vector retrieval, and internal API authentication.

> Note: Environment variable names and setup commands should be aligned with the actual repository configuration before publishing.

---

## 🔮 Future Improvements

- Advanced knowledge tracing using Deep Knowledge Tracing models.
- More detailed student learning analytics.
- Personalized learning recommendations.
- Expanded course and learning resource library.
- Improved assessment and mastery prediction.

---

## 👨‍💻 Contributors

Developed as a collaborative academic project by a team of three.

**Project:** Personalized AI Learning System With Student Performance Analytics

---

## 📄 License

This project was developed for academic and educational purposes.
