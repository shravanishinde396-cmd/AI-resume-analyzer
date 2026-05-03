import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { FileText, Play, Plus, Activity, Star, Calendar, BrainCircuit } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [data, setData] = useState({ resumes: [], interviews: [] });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/dashboard');
        setData(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">Loading dashboard...</div>;
  }

  // Prepare chart data (using ATS scores over time)
  const chartData = [...data.resumes].reverse().map((r, index) => ({
    name: `Resume ${index + 1}`,
    score: r.ats_score,
  }));

  const avgAtsScore = data.resumes.length 
    ? Math.round(data.resumes.reduce((acc, curr) => acc + curr.ats_score, 0) / data.resumes.length) 
    : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Welcome back, {user?.name}!</h1>
          <p className="text-slate-500 mt-1">Here is the overview of your career preparation.</p>
        </div>
        <Link to="/upload" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 shadow-sm">
          <Plus className="w-5 h-5" /> Analyze New Resume
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
          <div className="bg-blue-100 p-4 rounded-lg">
            <FileText className="w-8 h-8 text-blue-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Analyzed Resumes</p>
            <p className="text-2xl font-bold text-slate-900">{data.resumes.length}</p>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
          <div className="bg-indigo-100 p-4 rounded-lg">
            <Activity className="w-8 h-8 text-indigo-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Average ATS Score</p>
            <p className="text-2xl font-bold text-slate-900">{avgAtsScore}%</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
          <div className="bg-emerald-100 p-4 rounded-lg">
            <Star className="w-8 h-8 text-emerald-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Mock Interviews</p>
            <p className="text-2xl font-bold text-slate-900">{data.interviews.length}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Resumes */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h2 className="text-lg font-bold text-slate-900 mb-4">ATS Score Progression</h2>
            {chartData.length > 1 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} domain={[0, 100]} />
                    <Tooltip 
                      contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                    />
                    <Line type="monotone" dataKey="score" stroke="#2563eb" strokeWidth={3} dot={{r: 4, fill: '#2563eb', strokeWidth: 2, stroke: '#fff'}} activeDot={{r: 6}} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center bg-slate-50 rounded-lg border border-dashed border-slate-300">
                <p className="text-slate-500 text-sm">Upload more resumes to see your progression chart</p>
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200">
              <h2 className="text-lg font-bold text-slate-900">Recent Resumes</h2>
            </div>
            <div className="divide-y divide-slate-200">
              {data.resumes.length === 0 ? (
                <div className="p-6 text-center text-slate-500">No resumes uploaded yet.</div>
              ) : (
                data.resumes.slice(0, 5).map(resume => (
                  <div key={resume.id} className="p-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="bg-blue-50 p-3 rounded-lg">
                        <FileText className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900">{resume.filename}</h3>
                        <div className="flex items-center gap-3 text-sm text-slate-500 mt-1">
                          <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(resume.created_at).toLocaleDateString()}</span>
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            resume.ats_score >= 80 ? 'bg-emerald-100 text-emerald-700' :
                            resume.ats_score >= 60 ? 'bg-yellow-100 text-yellow-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            ATS: {resume.ats_score}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={() => navigate(`/resume/${resume.id}`)}
                        className="text-sm font-medium text-blue-600 hover:text-blue-700"
                      >
                        View Report
                      </button>
                      <button 
                        onClick={() => navigate('/interview/setup', { state: { resumeId: resume.id } })}
                        className="bg-indigo-50 hover:bg-indigo-100 text-indigo-600 px-3 py-1.5 rounded-md text-sm font-medium transition-colors"
                      >
                        Practice Interview
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Interviews */}
        <div className="space-y-8">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-900">Recent Interviews</h2>
            </div>
            <div className="divide-y divide-slate-200">
              {data.interviews.length === 0 ? (
                <div className="p-6 text-center text-slate-500 text-sm">No mock interviews completed yet.</div>
              ) : (
                data.interviews.slice(0, 5).map(interview => (
                  <div key={interview.id} className="p-4 hover:bg-slate-50 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                        {interview.difficulty}
                      </span>
                      <span className="text-xs text-slate-500">{new Date(interview.created_at).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-slate-900">Mock Interview Session</p>
                      {interview.score !== null ? (
                        <span className="text-sm font-bold text-indigo-600">{interview.score}%</span>
                      ) : (
                        <span className="text-xs text-slate-400">Incomplete</span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-sm p-6 text-white relative overflow-hidden">
            <div className="relative z-10">
              <h3 className="text-xl font-bold mb-2">Ready for a challenge?</h3>
              <p className="text-indigo-100 mb-6 text-sm">Test your skills with our AI-powered mock interview based on your latest resume.</p>
              <Link 
                to={data.resumes.length > 0 ? "/interview/setup" : "/upload"} 
                state={data.resumes.length > 0 ? { resumeId: data.resumes[0].id } : null}
                className="bg-white text-indigo-600 px-4 py-2 rounded-lg font-medium inline-flex items-center gap-2 hover:bg-slate-50 transition-colors"
              >
                <Play className="w-4 h-4 fill-current" /> Start Practice
              </Link>
            </div>
            <div className="absolute -bottom-6 -right-6 opacity-20">
              <BrainCircuit className="w-32 h-32" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
