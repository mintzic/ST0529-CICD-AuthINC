import React, { useState } from 'react';

const DetailedFormComponent = () => {
  const [formData, setFormData] = useState({
    typeText: '',
    typeCombo: 'Custom',
    categoryText: '',
    categoryCombo: 'Custom',
    priority: 'High', 
    content: '' 
  });

  const handleTextChange = (e) => {
    const { name, value } = e.target;
    const comboBoxName = name.replace('Text', 'Combo');
    console.log(name, value);
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
      [comboBoxName]: value ? 'Custom' : prevData[comboBoxName], // Set combo box to 'Custom' if text is entered
    }));
  };

  const handleComboChange = (e) => {
    const { name, value } = e.target;
    console.log(name, value);
    const textBoxName = name.replace('Combo', 'Text');
    
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
      [textBoxName]: value === 'Custom' ? '' : value, // Update text box only if not 'Custom'
    }));
  };

  const handleRadioChange = (e) => {
    setFormData((prevData) => ({
      ...prevData,
      priority: e.target.value, // Update the priority based on the selected radio button
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Handle form submission logic here
    console.log('Form Submitted:', formData);
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Create Notification</h2>
      <form onSubmit={handleSubmit} style={styles.form}>
        <div style={styles.formGroup}>
          <label style={styles.label} htmlFor="typeText">Type:</label>
          <input
            type="text"
            id="typeText"
            name="typeText"
            value={formData.typeText}
            onChange={handleTextChange}
            style={styles.input}
          />
          <select
            name="typeCombo"
            value={formData.typeCombo}
            onChange={handleComboChange}
            style={styles.select}
          >
            <option value="Custom">Custom</option>
            <option value="Type1">Type1</option>
            <option value="Type2">Type2</option>
          </select>
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label} htmlFor="categoryText">Category:</label>
          <input
            type="text"
            id="categoryText"
            name="categoryText"
            value={formData.categoryText}
            onChange={handleTextChange}
            style={styles.input}
          />
          <select
            name="categoryCombo"
            value={formData.categoryCombo}
            onChange={handleComboChange}
            style={styles.select}
          >
            <option value="Custom">Custom</option>
            <option value="Category1">Category1</option>
            <option value="Category2">Category2</option>
          </select>
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Priority:</label>
          <div style={styles.radioGroup}>
            <label>
              <input
                type="radio"
                name="priority"
                value="High"
                checked={formData.priority === 'High'}
                onChange={handleRadioChange}
                style={styles.radio}
              />
              High
            </label>
            <label>
              <input
                type="radio"
                name="priority"
                value="Medium"
                checked={formData.priority === 'Medium'}
                onChange={handleRadioChange}
                style={styles.radio}
              />
              Medium
            </label>
            <label>
              <input
                type="radio"
                name="priority"
                value="Low"
                checked={formData.priority === 'Low'}
                onChange={handleRadioChange}
                style={styles.radio}
              />
              Low
            </label>
          </div>
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label} htmlFor="content">Content:</label>
          <textarea
            id="content"
            name="content"
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            style={styles.textarea}
          />
        </div>

        <button type="submit" style={styles.submitButton}>Submit</button>
      </form>
    </div>
  );
};

const styles = {
  container: {
    backgroundColor: '#1f1f1f',
    padding: '20px',
    borderRadius: '8px',
    width: '600px',
    margin: '0 auto',
    color: '#ffffff',
  },
  title: {
    textAlign: 'center',
    marginBottom: '20px',
    fontSize: '24px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
  },
  formGroup: {
    marginBottom: '20px',
  },
  label: {
    marginBottom: '5px',
    display: 'block',
    color: '#ffffff',
  },
  input: {
    padding: '10px',
    borderRadius: '4px',
    border: '1px solid #333',
    backgroundColor: '#2d2d2d',
    color: '#ffffff',
    width: '100%',
    marginBottom: '10px',
  },
  select: {
    padding: '10px',
    borderRadius: '4px',
    border: '1px solid #333',
    backgroundColor: '#2d2d2d',
    color: '#ffffff',
    width: '100%',
  },
  radioGroup: {
    display: 'flex',
    gap: '10px',
  },
  radio: {
    marginRight: '5px',
  },
  textarea: {
    padding: '10px',
    borderRadius: '4px',
    border: '1px solid #333',
    backgroundColor: '#2d2d2d',
    color: '#ffffff',
    width: '100%',
    height: '100px',
  },
  submitButton: {
    padding: '10px',
    borderRadius: '4px',
    border: 'none',
    backgroundColor: '#555555',
    color: '#ffffff',
    cursor: 'pointer',
    textAlign: 'center',
  },
};

export default DetailedFormComponent;
