import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { Play, Settings, BookOpen, Clock, Target, Loader2 } from 'lucide-react';

const InterviewSetup = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const resumeId = location.state?.resumeId;
  
  const [resumes, setResumes] = useState([]);
  const [selectedResume, setSelectedResume] = useState(resumeId || '');
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    const fetchResumes = async () => {
      try {
        const res = await api.get('/dashboard');
        setResumes(res.data.resumes);
        if (!selectedResume && res.data.resumes.length > 0) {
          setSelectedResume(res.data.resumes[0].id);
        }
      } catch (err) {
        console.error("Failed to fetch resumes", err);
      } finally {
        setInitialLoading(false);
      }
    };
    fetchResumes();
  }, [selectedResume]);

  const handleStart = async () => {
    if (!selectedResume) return;
    
    setLoading(true);
    try {
      const res = await api.post('/interview/generate', {
        resume_id: selectedResume,
        difficulty
      });
      navigate(`/interview/${res.data.interview_id}`);
    } catch (err) {
      console.error(err);
      alert("Failed to generate interview questions. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">Loading...</div>;
  }

  if (resumes.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
          <BookOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-900 mb-2">No Resumes Found</h2>
          <p className="text-slate-500 mb-6">You need to upload and analyze a resume before starting a mock interview.</p>
          <button 
            onClick={() => navigate('/upload')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-medium transition-colors"
          >
            Upload Resume Now
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-600 to-blue-600 px-8 py-10 text-white">
          <h1 className="text-3xl font-extrabold mb-2">Mock Interview Setup</h1>
          <p className="text-indigo-100">Configure your practice session parameters.</p>
        </div>
        
        <div className="p-8 space-y-8">
          {/* Resume Selection */}
          <div>
            <label className="text-sm font-bold text-slate-700 flex items-center gap-2 mb-3">
              <BookOpen className="w-4 h-4 text-slate-400" /> Based on Resume
            </label>
            <select
              value={selectedResume}
              onChange={(e) => setSelectedResume(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none font-medium text-slate-700"
            >
              {resumes.map(r => (
                <option key={r.id} value={r.id}>{r.filename} (Score: {r.ats_score})</option>
              ))}
            </select>
          </div>

          {/* Difficulty Selection */}
          <div>
            <label className="text-sm font-bold text-slate-700 flex items-center gap-2 mb-3">
              <Target className="w-4 h-4 text-slate-400" /> Difficulty Level
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {['Beginner', 'Intermediate', 'Advanced'].map(level => (
                <button
                  key={level}
                  onClick={() => setDifficulty(level)}
                  className={`px-4 py-4 rounded-xl border-2 font-medium text-sm transition-all ${
                    difficulty === level 
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700' 
                      : 'border-slate-200 hover:border-slate-300 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          {/* Interview Details info */}
          <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
            <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <Settings className="w-4 h-4 text-slate-500" /> Session Format
            </h3>
            <ul className="space-y-3">
              <li className="flex items-center gap-3 text-sm text-slate-600">
                <Clock className="w-4 h-4 text-slate-400" /> Untimed mode - take your time to formulate answers
              </li>
              <li className="flex items-center gap-3 text-sm text-slate-600">
                <BookOpen className="w-4 h-4 text-slate-400" /> ~9 questions (Technical, HR, Aptitude)
              </li>
              <li className="flex items-center gap-3 text-sm text-slate-600">
                <Target className="w-4 h-4 text-slate-400" /> Questions dynamically generated from resume skills
              </li>
            </ul>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              onClick={handleStart}
              disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white px-8 py-3.5 rounded-xl font-bold flex items-center gap-2 transition-colors shadow-lg shadow-indigo-200"
            >
              {loading ? (
                <><Loader2 className="w-5 h-5 animate-spin" /> Generating...</>
              ) : (
                <><Play className="w-5 h-5 fill-current" /> Start Interview</>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InterviewSetup;
