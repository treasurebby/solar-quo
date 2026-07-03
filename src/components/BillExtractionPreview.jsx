import React, { useState, useEffect } from 'react';
import { AlertTriangle, CheckCircle, HelpCircle } from 'lucide-react';

export default function BillExtractionPreview({ wizardData, setWizardData, onNext, onBack }) {
  // If the user hasn't initialized extracted data yet, let's initialize it.
  const [tableData, setTableData] = useState(() => {
    if (wizardData.extractedData && wizardData.extractedData.length > 0) {
      return wizardData.extractedData;
    }
    
    // Generate rows corresponding to the files uploaded (max 12, default to months)
    const files = wizardData.files || [];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentYear = new Date().getFullYear();
    
    return files.map((file, index) => {
      const monthIndex = (6 + index) % 12; // Start around June/July
      const monthName = months[monthIndex] + ' ' + currentYear;
      
      // Some standard values for Lagos mid-market commercial (e.g., 10k - 15k kWh, ₦1.2M - ₦1.8M)
      const kwh = Math.round(11000 + Math.random() * 5000);
      const rate = 125; // standard commercial tariff in Naira
      const cost = kwh * rate;
      
      // Random confidence score
      const conf = Math.round(82 + Math.random() * 16);
      
      return {
        month: monthName,
        kwh,
        cost,
        confidence: conf,
        fileName: file.name
      };
    });
  });

  const handleCellChange = (index, field, value) => {
    const numericValue = parseFloat(value.replace(/[^0-9.]/g, '')) || 0;
    const updated = [...tableData];
    updated[index] = {
      ...updated[index],
      [field]: numericValue
    };
    
    // If kwh changes, automatically adjust cost using current rate (~₦125/kWh)
    if (field === 'kwh') {
      updated[index].cost = Math.round(numericValue * 125);
    }
    
    setTableData(updated);
  };

  // Sync back to wizard data on save/next
  useEffect(() => {
    setWizardData(prev => ({ ...prev, extractedData: tableData }));
  }, [tableData, setWizardData]);

  // Calculations
  const totalKwh = tableData.reduce((sum, row) => sum + row.kwh, 0);
  const totalCost = tableData.reduce((sum, row) => sum + row.cost, 0);
  const rowCount = tableData.length || 1;
  
  const avgKwh = Math.round(totalKwh / rowCount);
  const avgCost = Math.round(totalCost / rowCount);
  
  // Projections
  const annualKwh = avgKwh * 12;
  const annualCost = avgCost * 12;

  // Anomaly alert: check if any month is 15% higher than average
  const anomalies = tableData.filter(row => row.kwh > avgKwh * 1.15);

  const getConfidenceBadge = (score) => {
    if (score >= 90) {
      return (
        <span className="badge badge-success" style={{ gap: '4px' }}>
          <CheckCircle size={14} /> {score}%
        </span>
      );
    } else if (score >= 80) {
      return (
        <span className="badge badge-warning" style={{ gap: '4px' }}>
          <AlertTriangle size={14} /> {score}%
        </span>
      );
    } else {
      return (
        <span className="badge badge-error" style={{ gap: '4px' }}>
          <AlertTriangle size={14} /> {score}%
        </span>
      );
    }
  };

  return (
    <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
        <CheckCircle style={{ color: 'var(--color-success-green)' }} />
        <h3>BILLS PROCESSED SUCCESSFULLY</h3>
      </div>
      <p style={{ color: 'var(--color-earth-clay)', fontSize: '14px', marginBottom: '24px' }}>
        Please review the extracted electricity data below. Edit any values with low confidence.
      </p>

      <div className="table-responsive" style={{ marginBottom: '24px' }}>
        <table className="custom-table">
          <thead>
            <tr>
              <th>Month</th>
              <th>kWh Consumption</th>
              <th>Cost (₦)</th>
              <th>Confidence</th>
            </tr>
          </thead>
          <tbody>
            {tableData.map((row, idx) => (
              <tr key={idx}>
                <td style={{ fontWeight: '600' }}>{row.month}</td>
                <td>
                  <input 
                    type="text" 
                    className="editable-cell-input"
                    value={row.kwh.toLocaleString()} 
                    onChange={(e) => handleCellChange(idx, 'kwh', e.target.value)}
                  />
                </td>
                <td>
                  <input 
                    type="text" 
                    className="editable-cell-input"
                    value={row.cost.toLocaleString()} 
                    onChange={(e) => handleCellChange(idx, 'cost', e.target.value)}
                  />
                </td>
                <td>{getConfidenceBadge(row.confidence)}</td>
              </tr>
            ))}
            
            {/* Summary Row */}
            <tr style={{ backgroundColor: 'rgba(212, 175, 55, 0.1)', fontWeight: 'bold' }}>
              <td>Monthly Average</td>
              <td style={{ fontFamily: 'var(--font-mono)' }}>{avgKwh.toLocaleString()} kWh</td>
              <td style={{ fontFamily: 'var(--font-mono)' }}>₦{avgCost.toLocaleString()}</td>
              <td>—</td>
            </tr>
            <tr style={{ backgroundColor: 'rgba(212, 175, 55, 0.15)', fontWeight: 'bold' }}>
              <td>Annual Projection</td>
              <td style={{ fontFamily: 'var(--font-mono)' }}>{annualKwh.toLocaleString()} kWh</td>
              <td style={{ fontFamily: 'var(--font-mono)' }}>₦{annualCost.toLocaleString()}</td>
              <td>—</td>
            </tr>
          </tbody>
        </table>
      </div>

      {anomalies.length > 0 && (
        <div style={{ 
          backgroundColor: 'var(--color-warning-orange-bg)', 
          borderLeft: '4px solid var(--color-warning-orange)',
          padding: '12px 16px',
          borderRadius: 'var(--radius-sm)',
          marginBottom: '24px',
          fontSize: '14px',
          color: 'var(--color-off-black)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', color: 'var(--color-warning-orange)', marginBottom: '4px' }}>
            <AlertTriangle size={18} />
            Anomaly Detected
          </div>
          <p style={{ margin: 0, fontSize: '13px' }}>
            {anomalies.map(a => a.month).join(', ')} consumption is 15% higher than average. 
            This is typical for dry season peak usage periods in Lagos.
          </p>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--color-border)', paddingTop: '20px' }}>
        <button type="button" className="btn btn-secondary" onClick={onBack}>
          Back
        </button>
        <button type="button" className="btn btn-primary" onClick={onNext}>
          Continue to Facility Details
        </button>
      </div>
    </div>
  );
}
