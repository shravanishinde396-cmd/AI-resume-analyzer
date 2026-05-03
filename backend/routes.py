import os
import json
import jwt
import bcrypt
from datetime import datetime, timedelta
from functools import wraps
from flask import Blueprint, request, jsonify, current_app
from werkzeug.utils import secure_filename
from models import db, User, Resume, Interview
from utils.resume_parser import analyze_resume, extract_text_from_pdf
from utils.interview_generator import generate_interview_questions

routes = Blueprint('routes', __name__)

# --- Authentication Middleware ---
def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        if not token:
            return jsonify({'message': 'Token is missing!'}), 401
        
        try:
            token = token.split(" ")[1] # Bearer <token>
            data = jwt.decode(token, current_app.config['SECRET_KEY'], algorithms=["HS256"])
            current_user = User.query.get(data['user_id'])
        except Exception as e:
            return jsonify({'message': 'Token is invalid!'}), 401
            
        return f(current_user, *args, **kwargs)
    return decorated

# --- Auth Routes ---
@routes.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    if not data or not data.get('name') or not data.get('email') or not data.get('password'):
        return jsonify({'message': 'Missing fields'}), 400
        
    if User.query.filter_by(email=data['email']).first():
        return jsonify({'message': 'User already exists'}), 400
        
    hashed_password = bcrypt.hashpw(data['password'].encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    new_user = User(name=data['name'], email=data['email'], password_hash=hashed_password)
    
    db.session.add(new_user)
    db.session.commit()
    
    return jsonify({'message': 'User created successfully'}), 201

@routes.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    if not data or not data.get('email') or not data.get('password'):
        return jsonify({'message': 'Missing credentials'}), 400
        
    user = User.query.filter_by(email=data['email']).first()
    
    if not user or not bcrypt.checkpw(data['password'].encode('utf-8'), user.password_hash.encode('utf-8')):
        return jsonify({'message': 'Invalid credentials'}), 401
        
    token = jwt.encode({
        'user_id': user.id,
        'exp': datetime.utcnow() + timedelta(hours=24)
    }, current_app.config['SECRET_KEY'], algorithm="HS256")
    
    return jsonify({
        'token': token,
        'user': {'id': user.id, 'name': user.name, 'email': user.email}
    }), 200

# --- Dashboard Route ---
@routes.route('/api/dashboard', methods=['GET'])
@token_required
def dashboard(current_user):
    resumes = Resume.query.filter_by(user_id=current_user.id).order_by(Resume.created_at.desc()).all()
    interviews = Interview.query.filter_by(user_id=current_user.id).order_by(Interview.created_at.desc()).all()
    
    resume_data = []
    for r in resumes:
        resume_data.append({
            'id': r.id,
            'filename': r.filename,
            'ats_score': r.ats_score,
            'created_at': r.created_at.isoformat(),
            'predicted_roles': json.loads(r.predicted_roles) if r.predicted_roles else []
        })
        
    interview_data = []
    for i in interviews:
        interview_data.append({
            'id': i.id,
            'difficulty': i.difficulty,
            'score': i.score,
            'created_at': i.created_at.isoformat()
        })
        
    return jsonify({
        'resumes': resume_data,
        'interviews': interview_data,
        'user': {'name': current_user.name, 'email': current_user.email}
    }), 200

# --- Resume Routes ---
def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in current_app.config['ALLOWED_EXTENSIONS']

@routes.route('/api/upload', methods=['POST'])
@token_required
def upload_resume(current_user):
    if 'file' not in request.files:
        return jsonify({'message': 'No file part'}), 400
        
    file = request.files['file']
    if file.filename == '':
        return jsonify({'message': 'No selected file'}), 400
        
    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        
        # Ensure upload directory exists
        if not os.path.exists(current_app.config['UPLOAD_FOLDER']):
            os.makedirs(current_app.config['UPLOAD_FOLDER'])
            
        filepath = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        # Extract and analyze
        text = extract_text_from_pdf(filepath)
        analysis = analyze_resume(text)
        
        # Save to DB
        new_resume = Resume(
            user_id=current_user.id,
            filename=filename,
            extracted_text=text,
            skills=json.dumps(analysis['skills']),
            education=json.dumps(analysis['education']),
            experience=json.dumps(analysis['experience']),
            ats_score=analysis['ats_score'],
            missing_skills=json.dumps(analysis['missing_skills']),
            recommendations=json.dumps(analysis['recommendations']),
            predicted_roles=json.dumps(analysis['predicted_roles'])
        )
        
        db.session.add(new_resume)
        db.session.commit()
        
        return jsonify({
            'message': 'Resume uploaded and analyzed successfully',
            'resume_id': new_resume.id,
            'analysis': analysis
        }), 201
        
    return jsonify({'message': 'Invalid file type'}), 400

@routes.route('/api/resume/<int:resume_id>', methods=['GET'])
@token_required
def get_resume(current_user, resume_id):
    resume = Resume.query.filter_by(id=resume_id, user_id=current_user.id).first()
    if not resume:
        return jsonify({'message': 'Resume not found'}), 404
        
    return jsonify({
        'id': resume.id,
        'filename': resume.filename,
        'skills': json.loads(resume.skills) if resume.skills else [],
        'education': json.loads(resume.education) if resume.education else [],
        'experience': json.loads(resume.experience) if resume.experience else [],
        'ats_score': resume.ats_score,
        'missing_skills': json.loads(resume.missing_skills) if resume.missing_skills else [],
        'recommendations': json.loads(resume.recommendations) if resume.recommendations else [],
        'predicted_roles': json.loads(resume.predicted_roles) if resume.predicted_roles else [],
        'created_at': resume.created_at.isoformat()
    }), 200

# --- Interview Routes ---
@routes.route('/api/interview/generate', methods=['POST'])
@token_required
def generate_interview(current_user):
    data = request.get_json()
    resume_id = data.get('resume_id')
    difficulty = data.get('difficulty', 'Intermediate')
    
    if not resume_id:
        return jsonify({'message': 'Resume ID is required'}), 400
        
    resume = Resume.query.filter_by(id=resume_id, user_id=current_user.id).first()
    if not resume:
        return jsonify({'message': 'Resume not found'}), 404
        
    skills = json.loads(resume.skills) if resume.skills else []
    
    questions = generate_interview_questions(skills, difficulty)
    
    new_interview = Interview(
        user_id=current_user.id,
        resume_id=resume_id,
        difficulty=difficulty,
        questions=json.dumps(questions)
    )
    
    db.session.add(new_interview)
    db.session.commit()
    
    return jsonify({
        'interview_id': new_interview.id,
        'questions': questions
    }), 201

@routes.route('/api/interview/<int:interview_id>', methods=['GET'])
@token_required
def get_interview(current_user, interview_id):
    interview = Interview.query.filter_by(id=interview_id, user_id=current_user.id).first()
    if not interview:
        return jsonify({'message': 'Interview not found'}), 404
        
    return jsonify({
        'id': interview.id,
        'difficulty': interview.difficulty,
        'questions': json.loads(interview.questions) if interview.questions else {},
        'history': json.loads(interview.history) if interview.history else [],
        'score': interview.score
    }), 200

@routes.route('/api/interview/save', methods=['POST'])
@token_required
def save_interview(current_user):
    data = request.get_json()
    interview_id = data.get('interview_id')
    history = data.get('history') # List of dicts with question and user answer
    score = data.get('score')
    
    if not interview_id:
         return jsonify({'message': 'Interview ID is required'}), 400
         
    interview = Interview.query.filter_by(id=interview_id, user_id=current_user.id).first()
    if not interview:
        return jsonify({'message': 'Interview not found'}), 404
        
    interview.history = json.dumps(history)
    interview.score = score
    db.session.commit()
    
    return jsonify({'message': 'Interview saved successfully'}), 200

# --- Admin Routes ---
@routes.route('/api/admin/users', methods=['GET'])
def admin_users():
    # In a real app, verify admin token
    users = User.query.all()
    result = []
    for u in users:
        resume_count = Resume.query.filter_by(user_id=u.id).count()
        result.append({
            'id': u.id,
            'name': u.name,
            'email': u.email,
            'resume_count': resume_count,
            'created_at': u.created_at.isoformat()
        })
    return jsonify(result), 200
