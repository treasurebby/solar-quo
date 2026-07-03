import React from 'react';
import { ClipboardCheck, Edit, Check } from 'lucide-react';

export default function ReviewStep({ wizardData, onGenerate, onEditSection, onBack }) {
  // Calculations
  const tableData = wizardData.extractedData || [];
  const totalKwh = tableData.reduce((sum, row) => sum + row.kwh, 0);
  const totalCost = tableData.reduce((sum, row) => sum + row.cost, 0);
  const rowCount = tableData.length || 1;
  const avgKwh = Math.round(totalKwh / rowCount);
  const avgCost = Math.round(totalCost / rowCount);

  return (
    <div className="card" style={{ maxWidth: '680px', margin: '0 auto' }}>
      <h3 style={{ marginBottom: '8px', display: 'flex', alignPosition: 'center', gap: '8px' }}>
        <ClipboardCheck style={{ color: 'var(--color-earth-clay)' }} />
        REVIEW BEFORE GENERATING
      </h3>
      <p style={{ color: 'var(--color-earth-clay)', fontSize: '14px', marginBottom: '24px' }}>
        Everything look right? Review your inputs before building the audit-ready solar report.
      </p>

      {/* COMPANY INFO CARD */}
      <div className="card" style={{ padding: '16px', marginBottom: '20px', position: 'relative', backgroundColor: 'rgba(245, 230, 211, 0.2)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
          <h4 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--color-deep-oud)', textTransform: 'uppercase' }}>
            Company Information
          </h4>
          <button 
            type="button" 
            onClick={() => onEditSection('facility')} 
            style={{ 
              background: 'none', 
              border: 'none', 
              color: 'var(--color-earth-clay)', 
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '12px',
              fontWeight: '600'
            }}
          >
            <Edit size={14} /> Edit
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '14px' }}>
          <div><strong>Company:</strong> {wizardData.companyName}</div>
          <div><strong>LGA Location:</strong> {wizardData.lga}</div>
          <div style={{ gridColumn: 'span 2' }}><strong>Address:</strong> {wizardData.address}</div>
          <div><strong>Building Type:</strong> {wizardData.buildingType}</div>
          <div><strong>Roof Area:</strong> {wizardData.roofArea} m² ({wizardData.roofCondition} condition)</div>
          <div><strong>Current Generator:</strong> {wizardData.generatorCapacity} kW</div>
          {wizardData.latitude && (
            <div style={{ gridColumn: 'span 2' }}>
              <strong>GPS Coordinate:</strong> {wizardData.latitude}, {wizardData.longitude}
            </div>
          )}
        </div>
      </div>

      {/* CONSUMPTION SUMMARY CARD */}
      <div className="card" style={{ padding: '16px', marginBottom: '24px', position: 'relative', backgroundColor: 'rgba(245, 230, 211, 0.2)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
          <h4 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--color-deep-oud)', textTransform: 'uppercase' }}>
            Consumption Summary
          </h4>
          <button 
            type="button" 
            onClick={() => onEditSection('bills-preview')} 
            style={{ 
              background: 'none', 
              border: 'none', 
              color: 'var(--color-earth-clay)', 
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '12px',
              fontWeight: '600'
            }}
          >
            <Edit size={14} /> Edit
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '14px' }}>
          <div><strong>Bills Count:</strong> {wizardData.files?.length} files uploaded</div>
          <div><strong>Average Consumption:</strong> {avgKwh.toLocaleString()} kWh/mo</div>
          <div><strong>Average Cost:</strong> ₦{avgCost.toLocaleString()}/mo</div>
          <div><strong>Annual Projection:</strong> {(avgKwh * 12).toLocaleString()} kWh</div>
          <div style={{ gridColumn: 'span 2' }}>
            <strong>Annual Cost Projection:</strong> ₦{(avgCost * 12).toLocaleString()}
          </div>
        </div>
      </div>

      {/* REPORT CONTENT CHECKLIST */}
      <div style={{ marginBottom: '24px' }}>
        <h4 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--color-deep-oud)', marginBottom: '12px' }}>
          Your audit-ready report will include:
        </h4>
        <ul style={{ listStyle: 'none', paddingLeft: 0 }}>
          {[
            'Executive summary (cost savings, payback period)',
            'Consumption analysis (charts, trends)',
            'Solar system recommendation (panels, inverter, battery capacities)',
            'Financial projections (5yr / 10yr ROI comparison)',
            'Risk analysis (weather variability, panel degradation)',
            'Audit-ready PDF format (shareable and downloadable)'
          ].map((item, idx) => (
            <li key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', marginBottom: '8px' }}>
              <span style={{ 
                width: '18px', 
                height: '18px', 
                borderRadius: '50%', 
                backgroundColor: 'var(--color-success-green-bg)', 
                color: 'var(--color-success-green)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center' 
              }}>
                <Check size={12} />
              </span>
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div style={{ 
        backgroundColor: 'rgba(74, 59, 53, 0.05)', 
        padding: '12px', 
        borderRadius: 'var(--radius-sm)', 
        marginBottom: '24px', 
        fontSize: '13px',
        color: 'var(--color-earth-clay)' 
      }}>
        ⏳ Expected report generation time: ~5 minutes. 
        <br />
        This action will save the report directly to your workspace reports list.
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--color-border)', paddingTop: '20px' }}>
        <button type="button" className="btn btn-secondary" onClick={onBack}>
          Back
        </button>
        <button type="button" className="btn btn-primary" onClick={onGenerate}>
          Generate Report
        </button>
      </div>
    </div>
  );
}
