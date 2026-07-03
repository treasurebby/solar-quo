import React, { useState } from 'react';
import { Upload, FileText, Trash2, AlertCircle } from 'lucide-react';

export default function BillUploadStep({ wizardData, setWizardData, onNext, onCancel }) {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState('');

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const processFiles = (filesList) => {
    setError('');
    const newFiles = [...(wizardData.files || [])];
    let invalidFound = false;

    for (let i = 0; i < filesList.length; i++) {
      const file = filesList[i];
      // Basic PDF type check
      if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
        invalidFound = true;
        continue;
      }
      
      // Prevent duplicates
      if (newFiles.some(f => f.name === file.name && f.size === file.size)) {
        continue;
      }

      newFiles.push({
        name: file.name,
        size: file.size,
        formattedSize: (file.size / 1024).toFixed(1) + ' KB',
        fileObject: file // keep reference
      });
    }

    if (invalidFound) {
      setError('Only PDF files are supported.');
    }

    setWizardData(prev => ({ ...prev, files: newFiles }));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFiles(e.dataTransfer.files);
    }
  };

  const handleBrowse = (e) => {
    if (e.target.files && e.target.files[0]) {
      processFiles(e.target.files);
    }
  };

  const removeFile = (index) => {
    const updated = [...(wizardData.files || [])];
    updated.splice(index, 1);
    setWizardData(prev => ({ ...prev, files: updated }));
  };

  const files = wizardData.files || [];

  return (
    <div className="card" style={{ maxWidth: '680px', margin: '0 auto' }}>
      <h3 style={{ marginBottom: '8px', display: 'flex', alignPosition: 'center', gap: '8px' }}>
        <FileText style={{ color: 'var(--color-earth-clay)' }} />
        UPLOAD ELECTRICITY BILLS
      </h3>
      <p style={{ color: 'var(--color-earth-clay)', fontSize: '14px', marginBottom: '24px' }}>
        Drag 6-12 PDF bills here or click to browse. We will analyze your consumption patterns.
      </p>

      <div 
        className={`upload-dropzone ${dragActive ? 'dragover' : ''}`}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={() => document.getElementById('file-input').click()}
      >
        <Upload size={48} style={{ color: 'var(--color-earth-clay)', marginBottom: '8px' }} />
        <p style={{ fontWeight: '600', marginBottom: '4px' }}>Click to upload or drag files here</p>
        <p className="text-xs" style={{ color: 'var(--color-earth-clay)' }}>
          Supported: PDF only | Max total size: 50MB
        </p>
        <p className="text-xs" style={{ color: 'var(--color-earth-clay)', fontStyle: 'italic' }}>
          Recommended: 6-12 months of bills for accurate ROI projections
        </p>
        <input 
          id="file-input"
          type="file"
          multiple
          accept=".pdf,application/pdf"
          onChange={handleBrowse}
          style={{ display: 'none' }} 
        />
      </div>

      {error && (
        <div style={{ 
          marginTop: '16px', 
          backgroundColor: 'var(--color-error-red-bg)', 
          color: 'var(--color-error-red)', 
          padding: '12px', 
          borderRadius: 'var(--radius-sm)', 
          display: 'flex', 
          alignItems: 'center', 
          gap: '8px',
          fontSize: '14px' 
        }}>
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {files.length > 0 && (
        <div style={{ marginTop: '24px' }}>
          <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px', borderBottom: '1px solid var(--color-border)', paddingBottom: '6px' }}>
            UPLOADED FILES ({files.length})
          </h4>
          <div className="file-list">
            {files.map((file, idx) => (
              <div key={idx} className="file-item">
                <div className="file-info">
                  <FileText size={18} style={{ color: 'var(--color-success-green)' }} />
                  <span style={{ fontSize: '14px', fontWeight: '500' }}>{file.name}</span>
                  <span className="text-xs">({file.formattedSize})</span>
                </div>
                <button type="button" className="file-remove" onClick={(e) => { e.stopPropagation(); removeFile(idx); }}>
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '32px', borderTop: '1px solid var(--color-border)', paddingTop: '20px' }}>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button 
          type="button" 
          className="btn btn-primary" 
          disabled={files.length === 0} 
          onClick={onNext}
        >
          Next: Extract Data
        </button>
      </div>
    </div>
  );
}
