const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');

if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const errorMessage = document.getElementById('errorMessage');

        const users = Storage.getUsers();
        const user = users.find(u => u.email === email && u.password === password);

        if (!user) {
            errorMessage.textContent = 'Невірний email або пароль';
            errorMessage.classList.add('show');
            return;
        }

        if (user.blocked) {
            errorMessage.textContent = 'Ваш акаунт заблоковано';
            errorMessage.classList.add('show');
            return;
        }

        Storage.setCurrentUser(user.id);

        if (user.role === 'admin') {
            window.location.href = 'pages/admin/dashboard.html';
        } else {
            window.location.href = 'pages/books.html';
        }
    });
}

if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const username = document.getElementById('username').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const errorMessage = document.getElementById('errorMessage');

        if (password !== confirmPassword) {
            errorMessage.textContent = 'Паролі не співпадають';
            errorMessage.classList.add('show');
            return;
        }

        const users = Storage.getUsers();

        if (users.find(u => u.email === email)) {
            errorMessage.textContent = 'Користувач з таким email вже існує';
            errorMessage.classList.add('show');
            return;
        }

        const newUser = {
            id: Storage.generateId(),
            username,
            email,
            password,
            role: 'user',
            books: [],
            createdAt: new Date().toISOString(),
            blocked: false
        };

        users.push(newUser);
        Storage.setUsers(users);
        Storage.setCurrentUser(newUser.id);

        window.location.href = 'pages/books.html';
    });
}
