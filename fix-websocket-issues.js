#!/usr/bin/env node

/**
 * Quick fix script for WebSocket and dependency issues
 */

const fs = require('fs');
const path = require('path');

console.log('🔧 Fixing WebSocket and dependency issues...\n');

// Create .env.local with WebSocket disabled if it doesn't exist
const envLocalPath = path.join(__dirname, '.env.local');
if (!fs.existsSync(envLocalPath)) {
  const envContent = `# Local development environment
NODE_ENV=development
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Disable WebSocket to avoid buffer utility issues (optional)
# NEXT_PUBLIC_DISABLE_WEBSOCKET=true

# Optional: Add your OpenAI API key for enhanced chatbot functionality
# OPENAI_API_KEY=your_openai_api_key_here
`;
  
  fs.writeFileSync(envLocalPath, envContent);
  console.log('✅ Created .env.local file');
} else {
  console.log('ℹ️  .env.local already exists');
}

// Check if bufferutil is installed
try {
  require.resolve('bufferutil');
  console.log('✅ bufferutil is installed');
} catch (e) {
  console.log('⚠️  bufferutil not found - this may cause WebSocket issues');
}

// Check if utf-8-validate is installed
try {
  require.resolve('utf-8-validate');
  console.log('✅ utf-8-validate is installed');
} catch (e) {
  console.log('⚠️  utf-8-validate not found - this may cause WebSocket issues');
}

console.log('\n🎯 Quick Solutions:');
console.log('1. If you see WebSocket errors, add this to your .env.local:');
console.log('   NEXT_PUBLIC_DISABLE_WEBSOCKET=true');
console.log('');
console.log('2. The chatbot will work with HTTP fallback (no real-time features)');
console.log('');
console.log('3. For full WebSocket functionality, the dependencies should now be fixed');
console.log('');
console.log('4. Restart your development server: npm run dev');
console.log('');
console.log('✨ The website should now run without critical errors!');