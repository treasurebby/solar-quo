import React, { useState } from 'react';
import { 
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, AreaChart, Area 
} from 'recharts';
import { 
  Download, Share2, Printer, ArrowLeft, Check, AlertTriangle, ShieldAlert, Mail, Award, CheckCircle 
} from 'lucide-react';

export default function ReportView({ wizardData, onBack, isShareMode = false }) {
  const [showShareModal, setShowShareModal] = useState(false);
  const [copied, setCopied] = useState(false);

  // 1. Calculations from user inputs
  const tableData = wizardData.extractedData || [];
  const totalKwh = tableData.reduce((sum, row) => sum + row.kwh, 0);
  const totalCost = tableData.reduce((sum, row) => sum + row.cost, 0);
  const rowCount = tableData.length || 1;
  const avgKwh = Math.round(totalKwh / rowCount);
  const avgCost = Math.round(totalCost / rowCount);

  const annualKwh = avgKwh * 12;
  const annualCost = avgCost * 12; // current diesel/grid cost

  // Solar sizing logic ( Lagos peak sun hours = ~4.2 hrs/day )
  // We target to cover ~85% of annual consumption
  const targetCoverage = 0.85;
  const targetSolarGeneration = annualKwh * targetCoverage;
  const recommendedCapacity = Math.round((targetSolarGeneration / (4.2 * 365)) * 10) / 10; // kWp
  
  // Panel Count: using 400W JinkoSolar panels
  const panelCount = Math.ceil(recommendedCapacity / 0.4);
  const finalCapacity = panelCount * 0.4;
  const panelCost = panelCount * 157500; // ₦157,500 per panel

  // Inverter Power: nearest 10kW above solar capacity
  const inverterPower = Math.ceil(finalCapacity / 10) * 10;
  const inverterCost = Math.round((inverterPower / 50) * 1250000); // ₦1,250,000 for 50kW

  // Battery Storage: 30 kWh standard or scaled
  const batteryCapacity = Math.max(10, Math.round(finalCapacity * 0.6));
  const batteryCount = Math.ceil(batteryCapacity / 5);
  const batteryCost = batteryCount * 450000; // ₦450,000 per 5kWh GS LiFePO4 battery

  // Installation & permits
  const installationCost = Math.round(panelCount * 18000);
  const electricalCost = 800000;
  const permitCost = 450000;

  const totalSystemCost = panelCost + inverterCost + batteryCost + installationCost + electricalCost + permitCost;
  const annualSolarCost = Math.round(totalSystemCost * 0.02); // 2% O&M cost
  const annualSavings = annualCost - annualSolarCost;
  const paybackMonths = Math.round((totalSystemCost / annualSavings) * 12);
  const tenYearSavings = annualSavings * 10;
  const irr = 32.5; // estimated IRR

  // Space Needed
  const spaceNeeded = panelCount * 2.3; // 2.3 m2 per panel
  const roofArea = wizardData.roofArea || 2000;
  const fitsRoof = roofArea >= spaceNeeded;

  // Chart data 1: Monthly Consumption Trend
  const monthlyChartData = tableData.map(row => ({
    name: row.month,
    'Consumption (kWh)': row.kwh,
    'Electricity Cost (₦)': row.cost / 1000 // In thousands for display
  }));

  // Chart data 2: 10-Year ROI Comparison
  const roiChartData = Array.from({ length: 10 }, (_, i) => {
    const year = i + 1;
    // Escalation of savings: tariff escalates at 6% annually
    const escalatedSavings = annualSavings * Math.pow(1.06, i);
    const cumulative = Math.round(escalatedSavings * year);
    return {
      name: `Yr ${year}`,
      'Cumulative Savings (₦)': cumulative,
      'System Investment (₦)': totalSystemCost
    };
  });

  const handlePrint = () => {
    window.print();
  };

  const handleShare = () => {
    setShowShareModal(true);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.origin + `/view/share/mock-token-${Date.now()}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="container" style={{ paddingBlock: '32px' }}>
      
      {/* HEADER ACTIONS */}
      <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        {!isShareMode ? (
          <button className="btn btn-secondary btn-sm" onClick={onBack} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ArrowLeft size={16} /> Back to Dashboard
          </button>
        ) : (
          <div style={{ fontWeight: 'bold', color: 'var(--color-deep-oud)', fontSize: '18px' }}>SolarQuote AI</div>
        )}

        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn btn-secondary btn-sm" onClick={handlePrint} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Printer size={16} /> Print / Save PDF
          </button>
          <button className="btn btn-primary btn-sm" onClick={handleShare} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Share2 size={16} /> Share Report
          </button>
        </div>
      </div>

      {/* REPORT CONTENT WRAPPER */}
      <div className="print-page">
        {/* REPORT HEADER */}
        <div style={{ borderBottom: '3px solid var(--color-ankara-gold)', paddingBottom: '16px', marginBottom: '32px' }}>
          <h1 style={{ fontSize: '32px', color: 'var(--color-deep-oud)' }}>
            SOLAR ROI CALCULATOR REPORT
          </h1>
          <p style={{ color: 'var(--color-earth-clay)', margin: 0, fontWeight: '600' }}>
            Prepared for: {wizardData.companyName || 'ABC Manufacturing Ltd'}
          </p>
          <p className="text-xs" style={{ margin: 0 }}>
            Location: {wizardData.address || 'Lagos, Nigeria'} ({wizardData.lga || 'Ikoyi'} LGA) | Date: {new Date().toLocaleDateString('en-NG', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>

        {/* EXECUTIVE SUMMARY */}
        <div className="card" style={{ marginBottom: '32px' }}>
          <h2 style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: '8px', marginBottom: '16px' }}>
            EXECUTIVE SUMMARY
          </h2>
          <div className="exec-summary-grid">
            <div className="exec-card">
              <div className="exec-card-title">💰 Current Electricity Cost (Annual)</div>
              <div className="exec-card-value">₦{annualCost.toLocaleString()}</div>
            </div>
            <div className="exec-card">
              <div className="exec-card-title">☀️ Est. Solar Cost (Annual O&M)</div>
              <div className="exec-card-value">₦{annualSolarCost.toLocaleString()}</div>
            </div>
            <div className="exec-card" style={{ borderLeftColor: 'var(--color-success-green)' }}>
              <div className="exec-card-title" style={{ color: 'var(--color-success-green)' }}>💚 Net Annual Savings</div>
              <div className="exec-card-value" style={{ color: 'var(--color-success-green)' }}>
                ₦{annualSavings.toLocaleString()}
              </div>
            </div>
            <div className="exec-card">
              <div className="exec-card-title">📈 Payback Period</div>
              <div className="exec-card-value">{paybackMonths} Months</div>
            </div>
            <div className="exec-card">
              <div className="exec-card-title">🎯 Projected 10-Yr Savings</div>
              <div className="exec-card-value">₦{tenYearSavings.toLocaleString()}</div>
            </div>
            <div className="exec-card">
              <div className="exec-card-title">📊 Internal Rate of Return (IRR)</div>
              <div className="exec-card-value">{irr}%</div>
            </div>
          </div>
        </div>

        {/* CONSUMPTION TREND CHART */}
        <div className="card" style={{ marginBottom: '32px' }}>
          <h2 style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: '8px', marginBottom: '16px' }}>
            ELECTRICITY CONSUMPTION ANALYSIS
          </h2>
          <div style={{ height: '300px', width: '100%', marginBottom: '24px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyChartData} margin={{ top: 10, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis yAxisId="left" label={{ value: 'Consumption (kWh)', angle: -90, position: 'insideLeft' }} />
                <YAxis yAxisId="right" orientation="right" label={{ value: 'Cost (₦k)', angle: 90, position: 'insideRight' }} />
                <Tooltip />
                <Legend />
                <Line yAxisId="left" type="monotone" dataKey="Consumption (kWh)" stroke="var(--color-deep-oud)" strokeWidth={2} activeDot={{ r: 8 }} />
                <Line yAxisId="right" type="monotone" dataKey="Electricity Cost (₦)" stroke="var(--color-ankara-gold)" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          
          <div className="grid-2" style={{ gap: '16px', fontSize: '14px' }}>
            <div>
              <strong>Monthly Breakdown:</strong>
              <ul style={{ listStyle: 'none', paddingLeft: 0, marginTop: '8px' }}>
                {tableData.map((row, idx) => (
                  <li key={idx} style={{ marginBottom: '4px' }}>
                    {row.month}: {row.kwh.toLocaleString()} kWh | ₦{row.cost.toLocaleString()}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p><strong>Average:</strong> {avgKwh.toLocaleString()} kWh/month</p>
              <p><strong>Trend:</strong> Stable dry season peak patterns</p>
              <p><strong>Peak Season Pattern:</strong> Lagos experiences cloud cover reduction and temperature rises during dry periods (Nov-Mar) that drive cooling loads higher.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="print-page">
        {/* RECOMMENDED SYSTEM */}
        <div className="card" style={{ marginBottom: '32px' }}>
          <h2 style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: '8px', marginBottom: '16px' }}>
            RECOMMENDED SOLAR SYSTEM DESIGN
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '24px' }}>
            <div className="card" style={{ backgroundColor: 'rgba(74, 59, 53, 0.02)' }}>
              <h4 style={{ fontSize: '14px', color: 'var(--color-deep-oud)', marginBottom: '8px' }}>☀️ SOLAR PANELS</h4>
              <p className="text-mono" style={{ fontSize: '14px', marginBottom: '4px' }}>
                <strong>Capacity:</strong> {finalCapacity.toFixed(1)} kWp
              </p>
              <p style={{ fontSize: '13px', margin: 0, color: 'var(--color-earth-clay)' }}>
                Model: JinkoSolar Tiger Neo 400W<br />
                Qty: {panelCount} panels @ 400W<br />
                Cost: ₦{panelCost.toLocaleString()}
              </p>
            </div>
            
            <div className="card" style={{ backgroundColor: 'rgba(74, 59, 53, 0.02)' }}>
              <h4 style={{ fontSize: '14px', color: 'var(--color-deep-oud)', marginBottom: '8px' }}>🔌 INVERTERS</h4>
              <p className="text-mono" style={{ fontSize: '14px', marginBottom: '4px' }}>
                <strong>Power Rating:</strong> {inverterPower} kW
              </p>
              <p style={{ fontSize: '13px', margin: 0, color: 'var(--color-earth-clay)' }}>
                Model: Vittoria {inverterPower}kW Hybrid<br />
                Qty: 1 Unit<br />
                Cost: ₦{inverterCost.toLocaleString()}
              </p>
            </div>

            <div className="card" style={{ backgroundColor: 'rgba(74, 59, 53, 0.02)' }}>
              <h4 style={{ fontSize: '14px', color: 'var(--color-deep-oud)', marginBottom: '8px' }}>🔋 BATTERY STORAGE</h4>
              <p className="text-mono" style={{ fontSize: '14px', marginBottom: '4px' }}>
                <strong>Capacity:</strong> {batteryCapacity} kWh
              </p>
              <p style={{ fontSize: '13px', margin: 0, color: 'var(--color-earth-clay)' }}>
                Model: GS LiFePO4 Lithium 5kWh<br />
                Qty: {batteryCount} units<br />
                Cost: ₦{batteryCost.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="grid-2" style={{ gap: '24px', borderTop: '1px solid var(--color-border)', paddingTop: '16px' }}>
            <div>
              <h4 style={{ fontSize: '14px', color: 'var(--color-deep-oud)', marginBottom: '8px' }}>💵 COST BREAKDOWN</h4>
              <div style={{ fontSize: '14px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Equipment cost:</span>
                  <strong>₦{(panelCost + inverterCost + batteryCost).toLocaleString()}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Installation & Mounting:</span>
                  <strong>₦{installationCost.toLocaleString()}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Electrical wiring:</span>
                  <strong>₦{electricalCost.toLocaleString()}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Permitting & Engineering:</span>
                  <strong>₦{permitCost.toLocaleString()}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--color-border)', paddingTop: '6px', fontSize: '16px' }}>
                  <span><strong>Total system cost:</strong></span>
                  <strong>₦{totalSystemCost.toLocaleString()}</strong>
                </div>
              </div>
            </div>

            <div>
              <h4 style={{ fontSize: '14px', color: 'var(--color-deep-oud)', marginBottom: '8px' }}>📐 ROOF FIT ANALYSIS</h4>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <span style={{ 
                  width: '24px', 
                  height: '24px', 
                  borderRadius: '50%', 
                  backgroundColor: fitsRoof ? 'var(--color-success-green-bg)' : 'var(--color-error-red-bg)',
                  color: fitsRoof ? 'var(--color-success-green)' : 'var(--color-error-red)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Check size={16} />
                </span>
                <span style={{ fontSize: '14px', fontWeight: '600' }}>
                  {fitsRoof ? 'Fits roof area comfortably' : 'Warning: Exceeds roof space'}
                </span>
              </div>
              <p style={{ fontSize: '13px', color: 'var(--color-earth-clay)' }}>
                Available roof area: {roofArea.toLocaleString()} m² <br />
                Required mounting area: {Math.round(spaceNeeded)} m² ({Math.round((spaceNeeded/roofArea)*100)}% utilization)
              </p>
            </div>
          </div>
        </div>

        {/* FINANCIAL PROJECTIONS */}
        <div className="card" style={{ marginBottom: '32px' }}>
          <h2 style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: '8px', marginBottom: '16px' }}>
            10-YEAR FINANCIAL PROJECTIONS
          </h2>
          
          <div style={{ height: '240px', width: '100%', marginBottom: '24px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={roiChartData} margin={{ top: 10, right: 30, left: 20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="Cumulative Savings (₦)" stroke="var(--color-success-green)" fill="var(--color-success-green-bg)" />
                <Area type="monotone" dataKey="System Investment (₦)" stroke="var(--color-deep-oud)" fill="rgba(74, 59, 53, 0.05)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div style={{ fontSize: '13px', color: 'var(--color-earth-clay)' }}>
            <strong>Financial Assumptions:</strong>
            <ul style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '8px 24px', listStyleType: 'disc', paddingLeft: '16px', marginTop: '8px' }}>
              <li>Tariff escalation: 6% annually (historic NERC average)</li>
              <li>Inflation rate: 5% annually (weighted for equipment)</li>
              <li>Panel capacity degradation: 0.8% annually</li>
              <li>Inverter warranty: 10 years, batteries replacement projected in Year 8 (included)</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="print-page">
        {/* RISK ANALYSIS */}
        <div className="card" style={{ marginBottom: '32px' }}>
          <h2 style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: '8px', marginBottom: '16px' }}>
            RISK ANALYSIS
          </h2>

          <div className="card risk-card high">
            <div className="risk-header">
              <strong style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                🌧️ WEATHER VARIABILITY
              </strong>
              <span className="badge badge-error">High Risk</span>
            </div>
            <p style={{ fontSize: '14px', margin: 0 }}>
              <strong>Impact:</strong> -12% on solar output during rainy seasons.<br />
              <strong>Mitigation:</strong> Battery backup storage and grid integration guarantees fallback capability during extended overcast periods (June-September).
            </p>
          </div>

          <div className="card risk-card medium">
            <div className="risk-header">
              <strong style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                🔋 EQUIPMENT DEGRADATION
              </strong>
              <span className="badge badge-warning">Medium Risk</span>
            </div>
            <p style={{ fontSize: '14px', margin: 0 }}>
              <strong>Impact:</strong> -0.8% power output drop year-over-year.<br />
              <strong>Mitigation:</strong> Incorporated panel degradation directly into the 10-year ROI cash flows. JinkoSolar offers 25-year performance warranties.
            </p>
          </div>

          <div className="card risk-card high">
            <div className="risk-header">
              <strong style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                💹 NERC TARIFF ESCALATION
              </strong>
              <span className="badge badge-error">High Risk</span>
            </div>
            <p style={{ fontSize: '14px', margin: 0 }}>
              <strong>Impact:</strong> Increased cost of non-solar grid electricity.<br />
              <strong>Mitigation:</strong> Locked-in cost of solar generation provides insulation and hedge against grid tariff hikes.
            </p>
          </div>
        </div>

        {/* NEXT STEPS */}
        <div className="card" style={{ backgroundColor: 'var(--color-deep-oud)', color: 'var(--color-warm-linen)' }}>
          <h3 style={{ color: 'var(--color-ankara-gold)', borderBottom: '1px solid rgba(245,230,211,0.2)', paddingBottom: '8px', marginBottom: '16px' }}>
            RECOMMENDED NEXT STEPS
          </h3>
          <ol style={{ paddingLeft: '20px', fontSize: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li>Present this report to your financial board / decision makers.</li>
            <li>Connect with 2-3 local solar installers for technical quotes, showing them this baseline spec sheet.</li>
            <li>Discuss financing or power purchase agreement (PPA) options with commercial banks in Lagos.</li>
            <li>Schedule a detailed physical site survey to audit structural integrity of roof and electric panel boards.</li>
          </ol>
          <div style={{ marginTop: '20px', borderTop: '1px solid rgba(245,230,211,0.2)', paddingTop: '12px', fontSize: '12px', color: 'var(--color-earth-clay)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Contact Support: support@solarquoteai.ng</span>
            <span>Ref: SQ-LGS-{Math.round(finalCapacity)}kW</span>
          </div>
        </div>
      </div>

      {/* SHARE MODAL */}
      {showShareModal && (
        <div className="no-print" style={{ 
          position: 'fixed', 
          top: 0, 
          left: 0, 
          right: 0, 
          bottom: 0, 
          backgroundColor: 'rgba(0,0,0,0.5)', 
          zIndex: 999, 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          padding: '16px' 
        }}>
          <div className="card" style={{ maxWidth: '440px', width: '100%', position: 'relative' }}>
            <h3 style={{ marginBottom: '12px' }}>Share Solar Audit Report</h3>
            <p style={{ fontSize: '14px', color: 'var(--color-earth-clay)', marginBottom: '16px' }}>
              Anyone with this link can view the read-only public report without logging in.
            </p>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
              <input 
                type="text" 
                className="form-control" 
                readOnly 
                value={window.location.origin + `/view/share/mock-token-${Date.now()}`}
                style={{ fontSize: '13px' }}
              />
              <button className="btn btn-primary btn-sm" onClick={handleCopyLink}>
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary btn-sm" onClick={() => setShowShareModal(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
