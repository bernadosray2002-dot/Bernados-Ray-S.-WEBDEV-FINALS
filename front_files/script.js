const API_URL = 'http://127.0.0.1:8000/api';

let patients = [];

// Wait for DOM to load
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('patientForm');
  if (form) {
    form.addEventListener('submit', handleAddPatient);
  }
  loadPatients();
});

async function handleAddPatient(e) {
  e.preventDefault();
  
  // Match YOUR HTML IDs exactly
  const nameInput = document.getElementById('name');
  const ageInput = document.getElementById('age');
  const contactInput = document.getElementById('contact');  // Changed from email
  
  if (!nameInput || !ageInput || !contactInput) {
    alert('Form elements not found! Check HTML.');
    return;
  }
  
  const name = nameInput.value.trim();
  const age = ageInput.value.trim();
  const contact = contactInput.value.trim();
  
  if (!name || !age || !contact) {
    alert('fill in all fields!');
    return;
  }
  
  const ageNum = parseInt(age);
  if (isNaN(ageNum) || ageNum < 0 || ageNum > 150) {
    alert('enter valid age!');
    return;
  }
  
  try {
    const response = await fetch(`${API_URL}/patients/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, age: ageNum, contact })  // Changed to contact
    });
    
    if (!response.ok) throw new Error(`Server: ${response.status}`);
    
    const newPatient = await response.json();
    patients.push(newPatient);
    document.getElementById('patientForm').reset();
    displayPatients();
    alert('patient added!');
  } catch (error) {
    console.error('error:', error);
    alert(`couldnt add: ${error.message}`);
  }
}

async function loadPatients() {
  try {
    const response = await fetch(`${API_URL}/patients/`);
    if (response.ok) {
      patients = await response.json();
      displayPatients();
    }
  } catch (error) {
    console.error('load error:', error);
  }
}

function displayPatients() {
  // Match YOUR HTML: id="patients"
  const patientList = document.getElementById('patients');
  
  if (!patientList) {
    console.error('patients div not found!');
    return;
  }
  
  if (patients.length === 0) {
    patientList.innerHTML = '<p>no patients yet...</p>';
    return;
  }
  
  patientList.innerHTML = patients.map(patient => `
    <div class="patient-item">
      <div class="patient-info">
        <div class="patient-name">${escapeHtml(patient.name)}</div>
        <div class="patient-details">age: ${patient.age} | contact: ${escapeHtml(patient.contact)}</div>
      </div>
      <button class="delete-btn" onclick="deletePatient(${patient.id})">delete</button>
    </div>
  `).join('');
}

async function deletePatient(patientId) {
  if (!confirm('delete this patient?')) return;
  
  try {
    const response = await fetch(`${API_URL}/patients/${patientId}`, { method: 'DELETE' });
    if (!response.ok) throw new Error(`Delete failed: ${response.status}`);
    
    patients = patients.filter(p => p.id !== patientId);
    displayPatients();
    alert('deleted!');
  } catch (error) {
    console.error('delete error:', error);
    alert(`delete failed: ${error.message}`);
  }
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
