import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { CheckCircle2, ChevronRight, MessageSquare, Target, Trophy, Clock, XCircle, FileText } from 'lucide-react';

const InterviewSession = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Flatten all questions into one array
  const [questionsList, setQuestionsList] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentAnswer, setCurrentAnswer] = useState('');
  
  const [history, setHistory] = useState([]);
  const [completed, setCompleted] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchInterview = async () => {
      try {
        const res = await api.get(`/interview/${id}`);
        setInterview(res.data);
        
        // If it's already completed, just show results
        if (res.data.score !== null) {
          setHistory(res.data.history || []);
          setCompleted(true);
          setLoading(false);
          return;
        }

        // Prepare question list
        const qList = [];
        const qData = res.data.questions;
        if (qData) {
          if (qData.technical) qData.technical.forEach(q => qList.push({ text: q, type: 'Technical' }));
          if (qData.hr) qData.hr.forEach(q => qList.push({ text: q, type: 'HR' }));
          if (qData.aptitude) qData.aptitude.forEach(q => qList.push({ text: q, type: 'Aptitude' }));
        }
        
        setQuestionsList(qList);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchInterview();
  }, [id]);

  const handleNext = () => {
    const newHistory = [
      ...history, 
      { question: questionsList[currentIndex].text, answer: currentAnswer, type: questionsList[currentIndex].type }
    ];
    setHistory(newHistory);
    setCurrentAnswer('');

    if (currentIndex < questionsList.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      finishInterview(newHistory);
    }
  };

  const finishInterview = async (finalHistory) => {
    setSaving(true);
    // Simple mock scoring based on answer length (for demo purposes)
    const score = Math.min(100, Math.round(finalHistory.reduce((acc, curr) => acc + curr.answer.length, 0) / finalHistory.length / 2));
    
    try {
      await api.post('/interview/save', {
        interview_id: id,
        history: finalHistory,
        score: score > 0 ? score : 45 // Random base score if they put garbage
      });
      setInterview({ ...interview, score: score > 0 ? score : 45 });
      setCompleted(true);
    } catch (err) {
      console.error(err);
      alert('Failed to save interview results.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">Loading session...</div>;
  }

  if (completed) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-indigo-600 px-8 py-10 text-white text-center">
            <Trophy className="w-16 h-16 mx-auto mb-4 text-yellow-300" />
            <h1 className="text-3xl font-bold mb-2">Interview Completed!</h1>
            <p className="text-indigo-100">You scored {interview?.score}% based on your responses.</p>
          </div>
          
          <div className="p-8">
            <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <FileText className="w-5 h-5 text-indigo-500" /> Response History
            </h2>
            <div className="space-y-6">
              {history.map((item, idx) => (
                <div key={idx} className="bg-slate-50 p-6 rounded-xl border border-slate-200">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-700 uppercase tracking-wider">
                      {item.type}
                    </span>
                  </div>
                  <p className="font-semibold text-slate-800 mb-4">{item.question}</p>
                  <div className="bg-white p-4 rounded-lg border border-slate-200 text-slate-600 text-sm whitespace-pre-wrap">
                    {item.answer || <span className="italic text-slate-400">No answer provided.</span>}
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-8 flex justify-center">
              <button 
                onClick={() => navigate('/')}
                className="bg-slate-900 hover:bg-slate-800 text-white px-8 py-3 rounded-lg font-medium transition-colors"
              >
                Return to Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (questionsList.length === 0) {
    return <div className="text-center py-20 text-slate-500">No questions available for this interview.</div>;
  }

  const currentQ = questionsList[currentIndex];
  const progress = ((currentIndex) / questionsList.length) * 100;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 h-[calc(100vh-5rem)] flex flex-col">
      {/* Header and Progress */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-indigo-600" /> Mock Interview
          </h1>
          <div className="text-sm font-medium text-slate-500 bg-white px-3 py-1.5 rounded-full shadow-sm border border-slate-200">
            Question {currentIndex + 1} of {questionsList.length}
          </div>
        </div>
        
        {/* Progress bar */}
        <div className="w-full bg-slate-200 rounded-full h-2.5 mb-2 overflow-hidden">
          <div className="bg-indigo-600 h-2.5 rounded-full transition-all duration-500 ease-out" style={{ width: `${progress}%` }}></div>
        </div>
      </div>

      {/* Main Question Area */}
      <div className="flex-1 bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
        {/* Question Header */}
        <div className="bg-slate-50 border-b border-slate-200 px-8 py-6">
          <div className="flex items-center gap-2 mb-3">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-700 uppercase tracking-wider">
              {currentQ.type} Section
            </span>
          </div>
          <h2 className="text-2xl font-semibold text-slate-800 leading-snug">{currentQ.text}</h2>
        </div>
        
        {/* Answer Input */}
        <div className="flex-1 p-8 flex flex-col relative">
          <label className="text-sm font-bold text-slate-500 mb-3 uppercase tracking-wider">Your Answer</label>
          <textarea
            className="flex-1 w-full bg-slate-50 border border-slate-200 rounded-xl p-5 text-slate-700 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition-colors resize-none"
            placeholder="Type your detailed answer here..."
            value={currentAnswer}
            onChange={(e) => setCurrentAnswer(e.target.value)}
          ></textarea>
          
          <div className="absolute bottom-12 right-12 text-xs text-slate-400 font-medium">
            {currentAnswer.length} chars
          </div>
        </div>
        
        {/* Footer Actions */}
        <div className="border-t border-slate-200 px-8 py-5 bg-slate-50 flex justify-between items-center">
          <button 
            onClick={() => {
              if(window.confirm('Are you sure you want to end this interview early? Progress will be lost.')){
                navigate('/');
              }
            }}
            className="text-slate-500 hover:text-red-600 font-medium text-sm transition-colors flex items-center gap-1"
          >
            <XCircle className="w-4 h-4" /> End Interview
          </button>
          
          <button
            onClick={handleNext}
            disabled={currentAnswer.trim().length < 10 || saving}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:text-slate-500 text-white px-8 py-3 rounded-lg font-bold flex items-center gap-2 transition-colors shadow-sm"
          >
            {saving ? (
              <><Loader2 className="w-5 h-5 animate-spin" /> Saving...</>
            ) : currentIndex === questionsList.length - 1 ? (
              <><CheckCircle2 className="w-5 h-5" /> Finish</>
            ) : (
              <>Next Question <ChevronRight className="w-5 h-5" /></>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default InterviewSession;
