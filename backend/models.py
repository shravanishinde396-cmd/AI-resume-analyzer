from datetime import datetime
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(256), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    resumes = db.relationship('Resume', backref='user', lazy=True)
    interviews = db.relationship('Interview', backref='user', lazy=True)

class Resume(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    filename = db.Column(db.String(255), nullable=False)
    
    # Analysis results
    extracted_text = db.Column(db.Text, nullable=True)
    skills = db.Column(db.Text, nullable=True) # JSON string
    missing_skills = db.Column(db.Text, nullable=True) # JSON string
    education = db.Column(db.Text, nullable=True) # JSON string
    experience = db.Column(db.Text, nullable=True) # JSON string
    projects = db.Column(db.Text, nullable=True) # JSON string
    
    ats_score = db.Column(db.Integer, default=0)
    recommendations = db.Column(db.Text, nullable=True) # JSON string
    predicted_roles = db.Column(db.Text, nullable=True) # JSON string
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Interview(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    resume_id = db.Column(db.Integer, db.ForeignKey('resume.id'), nullable=True)
    difficulty = db.Column(db.String(50), default="Intermediate")
    questions = db.Column(db.Text, nullable=True) # JSON string of generated questions
    history = db.Column(db.Text, nullable=True) # JSON string of Q&A
    score = db.Column(db.Integer, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
