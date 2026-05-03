import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/api';
import { 
  CheckCircle2, XCircle, Briefcase, GraduationCap, Code, 
  Lightbulb, Activity, ArrowRight, Target
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const ResumeDetails = () => {
  const { id } = useParams();
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchResume = async () => {
      try {
        const res = await api.get(`/resume/${id}`);
        setResume(res.data);
      } catch (err) {
        setError('Failed to load resume details.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchResume();
  }, [id]);

  if (loading) {
    return <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">Loading analysis...</div>;
  }

  if (error || !resume) {
    return <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center text-red-500">{error || "Resume not found"}</div>;
  }

  const scoreData = [
    { name: 'Score', value: resume.ats_score },
    { name: 'Remaining', value: 100 - resume.ats_score }
  ];
  
  const getScoreColor = (score) => {
    if (score >= 80) return '#10b981'; // Emerald
    if (score >= 60) return '#f59e0b'; // Amber
    return '#ef4444'; // Red
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            Analysis Report: <span className="text-blue-600 font-medium">{resume.filename}</span>
          </h1>
          <p className="text-slate-500 mt-1">Generated on {new Date(resume.created_at).toLocaleDateString()}</p>
        </div>
        <Link 
          to="/interview/setup" 
          state={{ resumeId: resume.id }}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg font-medium flex items-center gap-2 transition-colors shadow-sm whitespace-nowrap"
        >
          <Target className="w-5 h-5" /> Practice Interview
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Score & Roles */}
        <div className="space-y-8">
          {/* ATS Score Card */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col items-center">
            <h2 className="text-lg font-bold text-slate-900 w-full text-left mb-4">ATS Suitability Score</h2>
            <div className="relative w-48 h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={scoreData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={90}
                    startAngle={90}
                    endAngle={-270}
                    dataKey="value"
                    stroke="none"
                  >
                    <Cell fill={getScoreColor(resume.ats_score)} />
                    <Cell fill="#f1f5f9" />
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-black text-slate-900">{resume.ats_score}</span>
                <span className="text-sm font-medium text-slate-500">/ 100</span>
              </div>
            </div>
            <p className="mt-4 text-center text-slate-600 font-medium">
              {resume.ats_score >= 80 ? 'Excellent! Highly compatible.' : 
               resume.ats_score >= 60 ? 'Good, but needs improvement.' : 
               'Poor compatibility. Major updates needed.'}
            </p>
          </div>

          {/* Predicted Roles */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-indigo-500" /> Best Fit Roles
            </h2>
            <div className="space-y-3">
              {resume.predicted_roles?.length > 0 ? (
                resume.predicted_roles.map((role, idx) => (
                  <div key={idx} className="flex items-center gap-3 bg-slate-50 p-3 rounded-lg border border-slate-100">
                    <div className="bg-indigo-100 text-indigo-700 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm">
                      {idx + 1}
                    </div>
                    <span className="font-medium text-slate-800">{role}</span>
                  </div>
                ))
              ) : (
                <p className="text-slate-500 text-sm">Could not confidently predict roles based on extracted skills.</p>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Details */}
        <div className="lg:col-span-2 space-y-8">
          {/* Skills Analysis */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-2 bg-slate-50/50">
              <Code className="w-5 h-5 text-blue-500" />
              <h2 className="text-lg font-bold text-slate-900">Skills Analysis</h2>
            </div>
            
            <div className="p-6">
              <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider mb-3">Detected Skills</h3>
              {resume.skills?.length > 0 ? (
                <div className="flex flex-wrap gap-2 mb-6">
                  {resume.skills.map((skill, idx) => (
                    <span key={idx} className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm font-medium border border-blue-100 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 text-sm mb-6 italic">No technical skills detected. Please ensure your skills section is clear.</p>
              )}

              {resume.missing_skills?.length > 0 && (
                <>
                  <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider mb-3 mt-6 border-t pt-6">Missing Key Skills for Top Role</h3>
                  <div className="flex flex-wrap gap-2">
                    {resume.missing_skills.map((skill, idx) => (
                      <span key={idx} className="px-3 py-1 bg-red-50 text-red-700 rounded-full text-sm font-medium border border-red-100 flex items-center gap-1">
                        <XCircle className="w-3.5 h-3.5" /> {skill}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Actionable Recommendations */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-2 bg-amber-50/30">
              <Lightbulb className="w-5 h-5 text-amber-500" />
              <h2 className="text-lg font-bold text-slate-900">Actionable Recommendations</h2>
            </div>
            <div className="p-6 space-y-4">
              {resume.recommendations?.length > 0 ? (
                resume.recommendations.map((rec, idx) => (
                  <div key={idx} className="flex gap-3 items-start">
                    <ArrowRight className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                    <p className="text-slate-700">{rec}</p>
                  </div>
                ))
              ) : (
                <p className="text-slate-500">Your resume looks great! No immediate recommendations.</p>
              )}
            </div>
          </div>

          {/* Extracted Sections */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h3 className="font-bold text-slate-900 flex items-center gap-2 mb-4">
                <Briefcase className="w-5 h-5 text-slate-400" /> Experience Extracted
              </h3>
              <ul className="list-disc pl-5 space-y-2 text-sm text-slate-600">
                {resume.experience?.length > 0 ? (
                  resume.experience.map((exp, idx) => <li key={idx} className="truncate">{exp}</li>)
                ) : (
                  <li className="text-slate-400 italic">No experience section detected</li>
                )}
              </ul>
            </div>
            
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h3 className="font-bold text-slate-900 flex items-center gap-2 mb-4">
                <GraduationCap className="w-5 h-5 text-slate-400" /> Education Extracted
              </h3>
              <ul className="list-disc pl-5 space-y-2 text-sm text-slate-600">
                {resume.education?.length > 0 ? (
                  resume.education.map((edu, idx) => <li key={idx} className="truncate">{edu}</li>)
                ) : (
                  <li className="text-slate-400 italic">No education section detected</li>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumeDetails;
