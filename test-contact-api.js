// Simple test script for the contact API endpoint
const testContactAPI = async () => {
  const testData = {
    name: "John Doe",
    email: "john.doe@example.com",
    company: "Test Company Inc",
    message: "This is a test message to verify the contact form API is working correctly.",
    consent: true,
    source: "api-test"
  };

  try {
    console.log('Testing contact API endpoint...');
    console.log('Test data:', testData);
    
    const response = await fetch('http://localhost:3000/api/contact', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testData),
    });

    console.log('Response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers.entries()));
    
    const result = await response.json();
    console.log('Response body:', result);
    
    if (response.ok) {
      console.log('✅ API test successful!');
    } else {
      console.log('❌ API test failed:', result.error);
    }
  } catch (error) {
    console.error('❌ API test error:', error.message);
  }
};

// Run the test if this script is executed directly
if (typeof window === 'undefined') {
  testContactAPI();
}

module.exports = { testContactAPI };