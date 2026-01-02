// Quick script to check if environment variables are loaded
// Run with: node check-env.js

require('dotenv').config({ path: '.env.local' });

console.log('\n=== Environment Variables Check ===\n');

const azureKey = process.env.AZURE_TTS_KEY;
const azureRegion = process.env.AZURE_TTS_REGION;

console.log('AZURE_TTS_KEY:', azureKey ? `✓ Found (${azureKey.length} characters)` : '✗ NOT FOUND');
console.log('AZURE_TTS_REGION:', azureRegion ? `✓ Found (${azureRegion})` : '✗ NOT FOUND');

console.log('\n=== All Azure-related env vars ===');
Object.keys(process.env)
  .filter(key => key.includes('AZURE') || key.includes('TTS'))
  .forEach(key => {
    const value = process.env[key];
    console.log(`${key}: ${value ? '✓ Set' : '✗ Not set'}`);
  });

console.log('\n=== Troubleshooting ===');
if (!azureKey || !azureRegion) {
  console.log('❌ Missing environment variables!');
  console.log('\nPlease check:');
  console.log('1. Does .env.local exist in the project root?');
  console.log('2. Are the variable names exactly: AZURE_TTS_KEY and AZURE_TTS_REGION?');
  console.log('3. Is the format correct? (no spaces around =)');
  console.log('   Example: AZURE_TTS_KEY=your-key-here');
  console.log('   NOT: AZURE_TTS_KEY = your-key-here');
  console.log('4. Have you restarted the Next.js server after adding them?');
} else {
  console.log('✓ All environment variables are set!');
  console.log('If you still see errors, make sure to restart your Next.js dev server.');
}

console.log('\n');

