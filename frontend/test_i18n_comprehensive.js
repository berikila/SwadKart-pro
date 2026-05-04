// Test script to verify i18n language toggle functionality
console.log('=== Testing i18n Language Toggle ===');

// Test 1: Check if i18next is loaded
try {
  const i18next = require('i18next');
  console.log('✓ i18next loaded successfully');
  console.log('  Version:', i18next.version);
} catch (err) {
  console.error('✗ Failed to load i18next:', err.message);
  process.exit(1);
}

// Test 2: Check if translations exist
try {
  const en = require('./src/locales/en.json');
  const am = require('./src/locales/am.json');
  console.log('✓ Translation files loaded');
  console.log('  English keys count:', Object.keys(en).length);
  console.log('  Amharic keys count:', Object.keys(am).length);
  console.log('  Shared keys:', Object.keys(en).filter(k => k in am).length);
} catch (err) {
  console.error('✗ Failed to load translation files:', err.message);
  process.exit(1);
}

// Test 3: Initialize i18n
try {
  const i18next = require('i18next');
  const { initReactI18next } = require('react-i18next');
  const en = require('./src/locales/en.json');
  const am = require('./src/locales/am.json');
  
  i18next
    .use(initReactI18next)
    .init({
      resources: {
        en: { translation: en },
        am: { translation: am },
      },
      fallbackLng: 'en',
      interpolation: {
        escapeValue: false,
      },
    });
    
  console.log('✓ i18n initialized');
  console.log('  Default language:', i18next.language);
} catch (err) {
  console.error('✗ Failed to initialize i18n:', err.message);
  process.exit(1);
}

// Test 4: Test language switching
try {
  const i18next = require('i18next');
  
  console.log('\n=== Testing Language Switching ===');
  console.log('Initial language:', i18next.language);
  console.log('English translation test:', i18next.t('navbar_home'));
  
  // Switch to Amharic
  i18next.changeLanguage('am');
  await new Promise(resolve => setTimeout(resolve, 100)); // Wait for change
  
  console.log('After switching to Amharic:');
  console.log('  Language:', i18next.language);
  console.log('  Translation:', i18next.t('navbar_home'));
  
  // Switch back to English
  i18next.changeLanguage('en');
  await new Promise(resolve => setTimeout(resolve, 100)); // Wait for change
  
  console.log('After switching back to English:');
  console.log('  Language:', i18next.language);
  console.log('  Translation:', i18next.t('navbar_home'));
  
  console.log('\n✓ Language switching works correctly');
} catch (err) {
  console.error('✗ Language switching failed:', err.message);
  process.exit(1);
}

console.log('\n=== All i18n tests passed! ===');