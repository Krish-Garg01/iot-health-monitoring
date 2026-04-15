// Generate random patient data
export const generateRandomPatient = () => {
  const firstNames = ['Arjun', 'Priya', 'Rajesh', 'Sneha', 'Vikram', 'Neha', 'Sanjay', 'Anjali', 'Rohan', 'Pooja', 'Amit', 'Divya'];
  const lastNames = ['Kumar', 'Singh', 'Verma', 'Patel', 'Sharma', 'Gupta', 'Reddy', 'Nair', 'Desai', 'Rao'];
  
  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
  const patientId = `PT-${Math.floor(Math.random() * 9000) + 1000}`;
  const age = Math.floor(Math.random() * 50) + 18;
  const gender = Math.random() > 0.5 ? 'Male' : 'Female';
  
  return {
    name: `${firstName} ${lastName}`,
    id: patientId,
    age,
    gender,
    bloodType: ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'][Math.floor(Math.random() * 8)],
    enrollment_date: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  };
};
