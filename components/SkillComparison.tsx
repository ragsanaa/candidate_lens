import React from 'react';
import VennDiagram from './VennDiagram';

interface SkillComparisonProps {
  matchedSkills: string[];
  missingSkills: string[];
  cvSkills: string[];
}

const SkillComparison: React.FC<SkillComparisonProps> = ({ matchedSkills, missingSkills, cvSkills }) => {
  const otherCvSkills = cvSkills.filter(skill => !matchedSkills.includes(skill));
  
  const SkillList: React.FC<{ title: string; skills: string[]; color: string }> = ({ title, skills, color }) => (
    <div>
      <h4 className={`text-md font-semibold mb-2 ${color}`}>{title}</h4>
      {skills.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {skills.map((skill, index) => (
            <span key={index} className={`px-2 py-1 text-xs rounded-full bg-slate-700 text-slate-300`}>
              {skill}
            </span>
          ))}
        </div>
      ) : (
        <p className="text-slate-500 text-sm italic">None found.</p>
      )}
    </div>
  );

  return (
    <div className="bg-slate-800/50 p-6 rounded-lg backdrop-blur-sm border border-slate-700 h-full flex flex-col">
      <h3 className="text-xl font-semibold mb-4 text-slate-200">📊 Skills Analysis</h3>
      <div className="flex items-center justify-center mb-4">
        <VennDiagram 
          matchCount={matchedSkills.length}
          jdOnlyCount={missingSkills.length}
          cvOnlyCount={otherCvSkills.length}
        />
      </div>
      <div className="space-y-4 flex-grow overflow-y-auto pr-2">
        <SkillList title="✅ Matched Skills" skills={matchedSkills} color="text-green-400" />
        <SkillList title="❌ Missing Skills (from Job Description)" skills={missingSkills} color="text-red-400" />
        <SkillList title="💡 Additional Skills (from Your CV)" skills={otherCvSkills} color="text-cyan-400" />
      </div>
    </div>
  );
};

export default SkillComparison;
