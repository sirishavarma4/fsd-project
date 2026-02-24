// User database (simulated with localStorage)
class AuthSystem {
    constructor() {
        this.users = JSON.parse(localStorage.getItem('users')) || [];
        this.currentUser = JSON.parse(sessionStorage.getItem('currentUser')) || null;
    }

    register(name, email, password, role) {
        // Check if user already exists
        if (this.users.find(u => u.email === email)) {
            return { success: false, message: 'User already exists!' };
        }

        const newUser = {
            id: Date.now(),
            name,
            email,
            password, // In real app, hash this!
            role
        };

        this.users.push(newUser);
        localStorage.setItem('users', JSON.stringify(this.users));
        
        return { success: true, message: 'Registration successful!' };
    }

    login(email, password, role) {
        const user = this.users.find(u => u.email === email && u.password === password);
        
        if (!user) {
            return { success: false, message: 'Invalid email or password!' };
        }

        if (user.role !== role) {
            return { success: false, message: `You are registered as a ${user.role}!` };
        }

        this.currentUser = user;
        sessionStorage.setItem('currentUser', JSON.stringify(user));
        
        return { success: true, user };
    }

    logout() {
        this.currentUser = null;
        sessionStorage.removeItem('currentUser');
        window.location.href = '../index.html';
    }

    getCurrentUser() {
        return this.currentUser;
    }
}

const auth = new AuthSystem();

// Handle Registration
if (document.getElementById('registerForm')) {
    document.getElementById('registerForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const role = document.getElementById('role').value;

        if (!role) {
            alert('Please select a role');
            return;
        }

        const result = auth.register(name, email, password, role);
        
        if (result.success) {
            alert('Registration successful! Please login.');
            window.location.href = 'login.html';
        } else {
            alert(result.message);
        }
    });
}

// Handle Login
if (document.getElementById('loginForm')) {
    const roleBtns = document.querySelectorAll('.role-btn');
    let selectedRole = 'student';

    roleBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            roleBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            selectedRole = this.dataset.role;
        });
    });

    document.getElementById('loginForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const errorDiv = document.getElementById('errorMessage');

        const result = auth.login(email, password, selectedRole);
        
        if (result.success) {
            if (selectedRole === 'teacher') {
                window.location.href = 'teacher/dashboard.html';
            } else {
                window.location.href = 'student/dashboard.html';
            }
        } else {
            errorDiv.style.display = 'block';
            errorDiv.textContent = result.message;
        }
    });
}

// Check authentication on dashboard pages
if (window.location.pathname.includes('dashboard')) {
    const user = auth.getCurrentUser();
    if (!user) {
        window.location.href = '../login.html';
    }
}