// Comprehensive test for CRM and Email integrations
const { createCRMIntegration } = require('./src/lib/crm.ts');
const { createEmailService } = require('./src/lib/email.ts');

const testIntegrations = async () => {
  console.log('🧪 Testing CRM and Email Integrations...\n');

  // Test data
  const testContactData = {
    name: "Jane Smith",
    email: "jane.smith@testcompany.com",
    company: "Test Company Ltd",
    message: "We are interested in implementing AI solutions for fraud detection and customer churn prediction. Please contact us to discuss our requirements.",
    consent: true,
    source: "integration-test"
  };

  try {
    // Test CRM Integration
    console.log('📊 Testing CRM Integration...');
    const crmService = createCRMIntegration();
    const crmResult = await crmService.createLead(testContactData);
    
    console.log('CRM Result:', {
      id: crmResult.id,
      status: crmResult.status,
      message: crmResult.message
    });
    
    if (crmResult.status === 'created') {
      console.log('✅ CRM integration test passed');
    } else {
      console.log('⚠️ CRM integration test failed:', crmResult.message);
    }

    // Test Email Service
    console.log('\n📧 Testing Email Service...');
    const emailService = createEmailService();
    
    // Test confirmation email
    console.log('Testing confirmation email...');
    const confirmationResult = await emailService.sendConfirmationEmail(testContactData);
    console.log('Confirmation Email Result:', confirmationResult);
    
    // Test notification email
    console.log('Testing notification email...');
    const notificationResult = await emailService.sendNotificationEmail(testContactData);
    console.log('Notification Email Result:', notificationResult);
    
    if (confirmationResult.success && notificationResult.success) {
      console.log('✅ Email service tests passed');
    } else {
      console.log('⚠️ Email service tests had issues');
    }

    console.log('\n🎉 Integration tests completed!');
    
  } catch (error) {
    console.error('❌ Integration test error:', error.message);
  }
};

// Run the test if this script is executed directly
if (typeof window === 'undefined') {
  testIntegrations();
}

module.exports = { testIntegrations };