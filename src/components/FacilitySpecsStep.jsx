import React, { useState } from 'react';
import { Building, MapPin, CheckCircle, Info } from 'lucide-react';

const LAGOS_LGAS = [
  'Ikeja',
  'Ikoyi / Obalende',
  'Victoria Island',
  'Lekki',
  'Surulere',
  'Apapa',
  'Lagos Island',
  'Yaba / Mainland',
  'Alimosho',
  'Oshodi-Isolo',
  'Mushin',
  'Kosofe',
  'Ikorodu',
  'Epe',
  'Badagry'
];

const BUILDING_TYPES = [
  { value: 'Factory', label: 'Factory' },
  { value: 'Office', label: 'Office' },
  { value: 'Manufacturing', label: 'Manufacturing' },
  { value: 'Hospital', label: 'Hospital' },
  { value: 'Retail', label: 'Retail' },
  { value: 'Other', label: 'Other' }
];

export default function FacilitySpecsStep({ wizardData, setWizardData, onNext, onBack }) {
  const [formData, setFormData] = useState({
    companyName: wizardData.companyName || '',
    address: wizardData.address || '',
    lga: wizardData.lga || '',
    buildingType: wizardData.buildingType || '',
    roofArea: wizardData.roofArea || '',
    roofCondition: wizardData.roofCondition || 'Fair',
    generatorCapacity: wizardData.generatorCapacity || '',
    latitude: wizardData.latitude || '',
    longitude: wizardData.longitude || ''
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSelectBuilding = (type) => {
    setFormData(prev => ({ ...prev, buildingType: type }));
    if (errors.buildingType) {
      setErrors(prev => ({ ...prev, buildingType: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.companyName.trim()) newErrors.companyName = 'Company name is required';
    if (!formData.address.trim()) newErrors.address = 'Facility address is required';
    if (!formData.lga) newErrors.lga = 'Lagos LGA location is required';
    if (!formData.buildingType) newErrors.buildingType = 'Building type is required';
    
    const roofVal = parseFloat(formData.roofArea);
    if (!formData.roofArea || isNaN(roofVal) || roofVal <= 0) {
      newErrors.roofArea = 'Please enter a valid roof area greater than 0';
    }

    const genVal = parseFloat(formData.generatorCapacity);
    if (!formData.generatorCapacity || isNaN(genVal) || genVal < 0) {
      newErrors.generatorCapacity = 'Please enter a valid generator capacity (kW)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      setWizardData(prev => ({
        ...prev,
        ...formData,
        roofArea: parseFloat(formData.roofArea),
        generatorCapacity: parseFloat(formData.generatorCapacity),
        latitude: formData.latitude ? parseFloat(formData.latitude) : '',
        longitude: formData.longitude ? parseFloat(formData.longitude) : ''
      }));
      onNext();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card" style={{ maxWidth: '680px', margin: '0 auto' }}>
      <h3 style={{ marginBottom: '8px', display: 'flex', alignPosition: 'center', gap: '8px' }}>
        <Building style={{ color: 'var(--color-earth-clay)' }} />
        FACILITY SPECIFICATIONS
      </h3>
      <p style={{ color: 'var(--color-earth-clay)', fontSize: '14px', marginBottom: '24px' }}>
        Please supply the technical details of the installation location.
      </p>

      {/* Company Name */}
      <div className="form-group">
        <label className="form-label">
          Company Name <span className="required">*</span>
        </label>
        <input 
          type="text" 
          name="companyName"
          className={`form-control ${errors.companyName ? 'error' : ''}`}
          placeholder="e.g. ABC Manufacturing Ltd"
          value={formData.companyName}
          onChange={handleChange}
        />
        {errors.companyName && <span className="form-feedback error">{errors.companyName}</span>}
      </div>

      {/* Address */}
      <div className="form-group">
        <label className="form-label">
          Facility Address <span className="required">*</span>
        </label>
        <input 
          type="text" 
          name="address"
          className={`form-control ${errors.address ? 'error' : ''}`}
          placeholder="e.g. 123 Ikoyi Road, Lagos"
          value={formData.address}
          onChange={handleChange}
        />
        {errors.address && <span className="form-feedback error">{errors.address}</span>}
      </div>

      {/* Lagos LGA */}
      <div className="form-group">
        <label className="form-label">
          Lagos LGA (Location) <span className="required">*</span>
        </label>
        <select 
          name="lga"
          className={`form-control ${errors.lga ? 'error' : ''}`}
          value={formData.lga}
          onChange={handleChange}
        >
          <option value="">Select LGA</option>
          {LAGOS_LGAS.map((lga, i) => (
            <option key={i} value={lga}>{lga}</option>
          ))}
        </select>
        {errors.lga && <span className="form-feedback error">{errors.lga}</span>}
      </div>

      {/* Building Type */}
      <div className="form-group">
        <label className="form-label">
          Building Type <span className="required">*</span>
        </label>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '8px' }}>
          {BUILDING_TYPES.map((type) => (
            <button
              key={type.value}
              type="button"
              className={`btn btn-secondary ${formData.buildingType === type.value ? 'btn-primary' : ''}`}
              style={{ height: '40px', textTransform: 'capitalize', padding: '0 12px' }}
              onClick={() => handleSelectBuilding(type.value)}
            >
              {type.label}
            </button>
          ))}
        </div>
        {errors.buildingType && <span className="form-feedback error">{errors.buildingType}</span>}
      </div>

      <div className="grid-2" style={{ marginTop: '16px' }}>
        {/* Roof Area */}
        <div className="form-group">
          <label className="form-label">
            Available Roof Area (m²) <span className="required">*</span>
          </label>
          <input 
            type="number" 
            name="roofArea"
            className={`form-control ${errors.roofArea ? 'error' : ''}`}
            placeholder="e.g. 2500"
            value={formData.roofArea}
            onChange={handleChange}
          />
          <span className="text-xs" style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
            <Info size={12} />
            Tip: Check Google Earth or site survey
          </span>
          {errors.roofArea && <span className="form-feedback error">{errors.roofArea}</span>}
        </div>

        {/* Generator Capacity */}
        <div className="form-group">
          <label className="form-label">
            Current Generator Capacity (kW) <span className="required">*</span>
          </label>
          <input 
            type="number" 
            name="generatorCapacity"
            className={`form-control ${errors.generatorCapacity ? 'error' : ''}`}
            placeholder="e.g. 500"
            value={formData.generatorCapacity}
            onChange={handleChange}
          />
          {errors.generatorCapacity && <span className="form-feedback error">{errors.generatorCapacity}</span>}
        </div>
      </div>

      {/* Roof Condition */}
      <div className="form-group" style={{ marginTop: '12px' }}>
        <label className="form-label">Roof Condition</label>
        <div style={{ display: 'flex', gap: '24px' }}>
          {['Good', 'Fair', 'Poor'].map((cond) => (
            <label key={cond} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px' }}>
              <input 
                type="radio" 
                name="roofCondition" 
                value={cond} 
                checked={formData.roofCondition === cond}
                onChange={handleChange}
                style={{ accentColor: 'var(--color-deep-oud)' }}
              />
              {cond} {cond === 'Good' && '(new/excellent)'}
            </label>
          ))}
        </div>
      </div>

      {/* Geolocation */}
      <div className="grid-2" style={{ marginTop: '12px' }}>
        <div className="form-group">
          <label className="form-label">Latitude (optional)</label>
          <input 
            type="number" 
            step="0.0001"
            name="latitude"
            className="form-control"
            placeholder="e.g. 6.4311"
            value={formData.latitude}
            onChange={handleChange}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Longitude (optional)</label>
          <input 
            type="number" 
            step="0.0001"
            name="longitude"
            className="form-control"
            placeholder="e.g. 3.4243"
            value={formData.longitude}
            onChange={handleChange}
          />
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '32px', borderTop: '1px solid var(--color-border)', paddingTop: '20px' }}>
        <button type="button" className="btn btn-secondary" onClick={onBack}>
          Back
        </button>
        <button type="submit" className="btn btn-primary">
          Next: Review Report
        </button>
      </div>
    </form>
  );
}
