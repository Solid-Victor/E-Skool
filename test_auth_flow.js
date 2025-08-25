// Test the authentication flow
const API_BASE_URL = 'http://localhost:8000/api';

async function testAuthFlow() {
    console.log('Testing authentication flow...');
    
    // Step 1: Login
    console.log('1. Attempting login...');
    const loginResponse = await fetch(`${API_BASE_URL}/accounts/platform/login/`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            email: 'admin@schoolms.com',
            password: 'admin123'
        }),
    });
    
    const loginData = await loginResponse.json();
    console.log('Login response:', loginData);
    
    if (loginResponse.ok) {
        // Step 2: Store tokens (simulate localStorage)
        const { tokens, user } = loginData;
        console.log('2. Tokens received:', {
            access: tokens.access.substring(0, 50) + '...',
            refresh: tokens.refresh.substring(0, 50) + '...'
        });
        
        // Step 3: Test profile endpoint
        console.log('3. Testing profile endpoint...');
        const profileResponse = await fetch(`${API_BASE_URL}/accounts/platform/profile/`, {
            headers: {
                'Authorization': `Bearer ${tokens.access}`,
                'Content-Type': 'application/json',
            },
        });
        
        const profileData = await profileResponse.json();
        console.log('Profile response:', profileData);
        
        if (profileResponse.ok) {
            console.log('✅ Authentication flow successful!');
            console.log('User authenticated:', profileData.username);
        } else {
            console.log('❌ Profile endpoint failed:', profileData);
        }
    } else {
        console.log('❌ Login failed:', loginData);
    }
}

// Run the test
testAuthFlow().catch(console.error); 