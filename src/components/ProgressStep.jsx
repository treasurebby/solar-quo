import React, { useState, useEffect } from 'react';
import { Loader2, Check, Circle } from 'lucide-react';

const STAGES = [
  { id: 'extract', label: 'Extracting electricity data from bills' },
  { id: 'analyze', label: 'Analyzing consumption patterns' },
  { id: 'solar', label: 'Calculating solar recommendations' },
  { id: 'financial', label: 'Computing financial projections' },
  { id: 'pdf', label: 'Generating PDF report' }
];

export default function ProgressStep({ onComplete, onCancel }) {
  const [progress, setProgress] = useState(0);
  const [activeStageIdx, setActiveStageIdx] = useState(0);

  useEffect(() => {
    const totalDuration = 5000; // 5 seconds simulation for premium responsiveness without stalling
    const intervalTime = 100;
    const increment = (100 / (totalDuration / intervalTime));

    const timer = setInterval(() => {
      setProgress((prev) => {
        const next = Math.min(prev + increment, 100);
        
        // Map progress to active stage index
        const newStageIdx = Math.min(
          Math.floor((next / 100) * STAGES.length),
          STAGES.length - 1
        );
        setActiveStageIdx(newStageIdx);

        if (next >= 100) {
          clearInterval(timer);
          setTimeout(() => {
            onComplete();
          }, 400);
        }
        return next;
      });
    }, intervalTime);

    return () => clearInterval(timer);
  }, [onComplete]);

  return (
    <div className="card" style={{ maxWidth: '580px', margin: '40px auto', textAlign: 'center', padding: '32px' }}>
      <h3 style={{ marginBottom: '8px' }}>🚀 GENERATING YOUR REPORT...</h3>
      <p style={{ color: 'var(--color-earth-clay)', fontSize: '14px', marginBottom: '24px' }}>
        Please wait while we crunch the numbers. This will take just a few seconds.
      </p>

      {/* Progress Bar */}
      <div className="progress-bar-container" style={{ height: '12px', borderRadius: '6px' }}>
        <div className="progress-bar-fill" style={{ width: `${progress}%` }}></div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--color-earth-clay)', fontWeight: '600', marginBottom: '32px' }}>
        <span>Progress: {Math.round(progress)}%</span>
        <span>Estimated remaining: {Math.max(0, Math.ceil((100 - progress) / 20))} seconds</span>
      </div>

      {/* Stages list */}
      <div style={{ textAlign: 'left', maxWidth: '400px', margin: '0 auto 32px auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {STAGES.map((stage, idx) => {
          let icon = <Circle size={18} style={{ color: 'var(--color-neutral-gray)' }} />;
          let textColor = 'var(--color-neutral-gray)';
          let fontWeight = '400';

          if (idx < activeStageIdx) {
            icon = <Check size={18} style={{ color: 'var(--color-success-green)' }} />;
            textColor = 'var(--color-off-black)';
          } else if (idx === activeStageIdx) {
            icon = <Loader2 size={18} className="spinner-animate" style={{ color: 'var(--color-warning-orange)' }} />;
            textColor = 'var(--color-deep-oud)';
            fontWeight = '600';
          }

          return (
            <div key={stage.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', color: textColor, fontWeight }}>
              {icon}
              <span style={{ fontSize: '14px' }}>{stage.label}</span>
            </div>
          );
        })}
      </div>

      <button type="button" className="btn btn-secondary btn-sm" onClick={onCancel}>
        Cancel Generation
      </button>

      {/* Embedded CSS animation for spinner */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .spinner-animate {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </div>
  );
}
