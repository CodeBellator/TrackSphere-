document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    const showSignup = document.getElementById('showSignup');
    const showLogin = document.getElementById('showLogin');
    const authTitle = document.getElementById('authTitle');
    const authMessage = document.getElementById('authMessage');

    // --- Toggle between Login and Signup forms ---
    showSignup.addEventListener('click', (e) => {
        e.preventDefault();
        loginForm.classList.add('hidden');
        signupForm.classList.remove('hidden');
        authTitle.textContent = 'Sign Up';
        authMessage.textContent = '';
    });

    showLogin.addEventListener('click', (e) => {
        e.preventDefault();
        signupForm.classList.add('hidden');
        loginForm.classList.remove('hidden');
        authTitle.textContent = 'Login';
        authMessage.textContent = '';
    });

    // --- Signup Logic ---
    signupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('signupUsername').value;
        const email = document.getElementById('signupEmail').value;
        const password = document.getElementById('signupPassword').value;

        // Simulate database: Get users from localStorage or initialize empty array
        const users = JSON.parse(localStorage.getItem('project_users')) || [];

        // Check if user already exists
        if (users.find(user => user.email === email)) {
            authMessage.textContent = 'An account with this email already exists.';
            authMessage.className = 'error';
            return;
        }

        // Add new user
        const newUser = { username, email, password }; // Note: In a real app, hash the password!
        users.push(newUser);
        localStorage.setItem('project_users', JSON.stringify(users));

        authMessage.textContent = 'Account created successfully! Please log in.';
        authMessage.className = 'success';
        signupForm.reset();
        
        // Switch to login view
        setTimeout(() => {
             showLogin.click();
        }, 1500);
    });

    // --- Login Logic ---
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;

        const users = JSON.parse(localStorage.getItem('project_users')) || [];
        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
            // Simulate session by storing user info
            sessionStorage.setItem('loggedInUser', JSON.stringify(user));
            // Redirect to the main dashboard
            window.location.href = 'index.html'; 
        } else {
            authMessage.textContent = 'Invalid email or password.';
            authMessage.className = 'error';
        }
    });
});