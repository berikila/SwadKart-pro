import i18n from './i18n';
import en from './locales/en.json';
import am from './locales/am.json';

console.log('Testing i18n...');
console.log('Initial language:', i18n.language);
console.log('Initial translation:', i18n.t('navbar_home'));

// Wait a bit then change language
setTimeout(() => {
    console.log('Changing to Amharic...');
    i18n.changeLanguage('am');
    console.log('After change, language:', i18n.language);
    console.log('Translation after change:', i18n.t('navbar_home'));
    
    // Change back
    setTimeout(() => {
        console.log('Changing back to English...');
        i18n.changeLanguage('en');
        console.log('After second change, language:', i18n.language);
        console.log('Translation after second change:', i18n.t('navbar_home'));
    }, 1000);
}, 1000);