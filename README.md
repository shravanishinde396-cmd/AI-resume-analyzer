# AI Resume Analyzer + Interview Prep System

A modern, full-stack web application designed to help job seekers optimize their resumes for ATS (Applicant Tracking Systems) and prepare for interviews using AI-driven insights.

## Features

- **User Authentication**: Secure signup and login using JWT and bcrypt.
- **Resume Analysis**: Upload PDF resumes and extract skills, education, and experience using `spaCy` and `PyPDF2`.
- **ATS Scoring**: Get an ATS compatibility score based on extracted text and keywords.
- **Job Role Prediction**: Automatically predict the best-fit job roles based on the user's skillset.
- **Mock Interviews**: Dynamically generate technical, HR, and aptitude interview questions tailored to the user's skills and chosen difficulty level.
- **Dashboard Analytics**: Track ATS score progression and view past mock interview performance.
- **Modern UI**: Built with React, Tailwind CSS, Lucide Icons, and Recharts for a clean, professional look.

## Tech Stack

- **Frontend**: React, Vite, Tailwind CSS, React Router, Recharts, Axios
- **Backend**: Python, Flask, Flask-SQLAlchemy, Flask-CORS, PyJWT, bcrypt
- **AI / NLP**: spaCy (`en_core_web_sm`), PyPDF2
- **Database**: SQLite (default, zero config)

## Project Structure

```
.
├── backend/
│   ├── app.py                 # Main Flask app
│   ├── config.py              # Configuration settings
│   ├── models.py              # SQLAlchemy database models
│   ├── routes.py              # API endpoints
│   ├── requirements.txt       # Python dependencies
│   └── utils/
│       ├── interview_generator.py # Question generation logic
│       └── resume_parser.py       # PDF parsing & NLP logic
└── frontend/
    ├── package.json           # Node dependencies
    ├── tailwind.config.js     # Tailwind CSS config
    └── src/
        ├── App.jsx            # Main React component
        ├── main.jsx           # Entry point
        ├── components/        # Reusable UI components
        ├── context/           # React context (Auth)
        ├── pages/             # Application pages
        └── utils/             # Axios API wrapper
```

## Setup Instructions

### 1. Backend Setup

1. Open a terminal and navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Download the spaCy English NLP model:
   ```bash
   python -m spacy download en_core_web_sm
   ```
5. Run the Flask server:
   ```bash
   python app.py
   ```
   *The backend will run on `http://localhost:5000`.*

### 2. Frontend Setup

1. Open a new terminal and navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   *The frontend will run on `http://localhost:5173` (or similar).*

## Usage

1. Open your browser and navigate to the frontend URL (e.g., `http://localhost:5173`).
2. Create a new account or log in.
3. Go to the "Upload" section to upload a PDF resume.
4. View the analysis report, including your ATS score, predicted roles, and extracted skills.
5. Navigate to the dashboard or the resume details page to start a mock interview based on your resume.

## Future Improvements (Bonus Features)
- Integrate OpenAI/Gemini APIs for true generative text and deep resume summarization.
- Add Speech-to-Text for the mock interview session.
- Add real-time collaborative editing features.
