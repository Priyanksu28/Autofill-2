import React, { useState, useEffect } from 'react';
import '../index.css';

const DynamicForm = ({ initialData, onSave }) => {
  const [formData, setFormData] = useState({});

  // Initialize state when data arrives
  useEffect(() => {
    setFormData(initialData);
  }, [initialData]);

  // Handle simple input changes
  const handleChange = (path, value) => {
    const updatedData = { ...formData };
    
    // Logic to update nested properties dynamically
    const keys = path.split('.');
    let current = updatedData;
    for (let i = 0; i < keys.length - 1; i++) {
      current = current[keys[i]];
    }
    current[keys[keys.length - 1]] = value;
    
    setFormData(updatedData);
  };

  // Helper to format labels (e.g., studentName -> Student Name)
  const formatLabel = (key) => {
    return key
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, (str) => str.toUpperCase());
  };

  const renderFields = (data, path = "") => {
    return Object.entries(data).map(([key, value]) => {
      const currentPath = path ? `${path}.${key}` : key;

      // 1. Handle Arrays (e.g., subjects list)
      if (Array.isArray(value)) {
        return (
          <div key={currentPath} className="form-section array-section">
            <h3>{formatLabel(key)}</h3>
            <table>
              <thead>
                <tr>
                  {value.length > 0 && Object.keys(value[0]).map(k => <th key={k}>{formatLabel(k)}</th>)}
                </tr>
              </thead>
              <tbody>
                {value.map((item, index) => (
                  <tr key={index}>
                    {Object.entries(item).map(([subKey, subVal]) => (
                      <td key={subKey}>
                        <input
                          type="text"
                          value={subVal || ''}
                          onChange={(e) => handleChange(`${currentPath}.${index}.${subKey}`, e.target.value)}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }

      // 2. Handle Nested Objects
      if (typeof value === 'object' && value !== null) {
        return (
          <div key={currentPath} className="form-section nested-section">
            <h4>{formatLabel(key)}</h4>
            {renderFields(value, currentPath)}
          </div>
        );
      }

      // 3. Handle Simple Inputs
      return (
        <div key={currentPath} className="form-group">
          <label>{formatLabel(key)}</label>
          <input
            type="text"
            value={value || ''}
            onChange={(e) => handleChange(currentPath, e.target.value)}
          />
        </div>
      );
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form className="dynamic-form" onSubmit={handleSubmit}>
      <h2>Extracted Information</h2>
      <p className="subtitle">Verify and correct the extracted data below</p>
      
      {renderFields(formData)}

      <button type="submit" className="submit-btn">Verify & Save Data</button>
    </form>
  );
};

export default DynamicForm;