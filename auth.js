document.addEventListener('DOMContentLoaded', () => {
    // --- View and Form Elements ---
    const loginView = document.getElementById('login-view');
    const registerView = document.getElementById('register-view');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    
    // --- Links to switch between views ---
    const showRegisterLink = document.getElementById('show-register-link');
    const showLoginLink = document.getElementById('show-login-link');

    // --- Error message placeholders ---
    const loginError = document.getElementById('login-error');
    const registerError = document.getElementById('register-error');

    // --- Event Listeners to switch between Login and Register views ---
    showRegisterLink.addEventListener('click', (e) => {
        e.preventDefault();
        loginView.classList.add('hidden');
        registerView.classList.remove('hidden');
    });

    showLoginLink.addEventListener('click', (e) => {
        e.preventDefault();
        registerView.classList.add('hidden');
        loginView.classList.remove('hidden');
    });

    // --- Login Form Submission ---
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        loginError.textContent = ''; // Clear previous errors

        const email = loginForm.email.value;
        const password = loginForm.password.value;

        try {
            const res = await fetch('http://localhost:3001/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || 'Login failed.');
            }
            
            // On successful login, save the token and redirect to the store
            localStorage.setItem('authToken', data.token);
            window.location.href = 'index.html'; // Redirect to main store page

        } catch (err) {
            loginError.textContent = err.message;
        }
    });

    // --- Register Form Submission ---
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        registerError.textContent = ''; // Clear previous errors

        const email = registerForm.email.value;
        const password = registerForm.password.value;

        try {
            const res = await fetch('http://localhost:3001/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || 'Registration failed.');
            }

            // On successful registration, switch to login view with a success message
            registerView.classList.add('hidden');
            loginView.classList.remove('hidden');
            loginError.textContent = 'Registration successful! Please sign in.'; // Use login error field for success message

        } catch (err) {
            registerError.textContent = err.message;
        }
    });
});
