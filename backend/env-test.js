require('dotenv').config();
console.log('=== Environment Variables ===');
console.log('MONGO_URI:', process.env.MONGO_URI);
console.log('Full env keys:', Object.keys(process.env).filter(k => k.includes('MONGO')));
console.log('=== Testing Connection String ===');
const uri = process.env.MONGO_URI;
if (uri && (uri.startsWith('mongodb://') || uri.startsWith('mongodb+srv://'))) {
    console.log('✅ Connection string format looks correct');
} else {
    console.log('❌ Connection string format is wrong:', uri);
}
