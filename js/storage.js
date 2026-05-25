const Storage = {
    init() {
        if (!localStorage.getItem('library_users')) {
            const adminUser = {
                id: this.generateId(),
                username: 'Admin',
                email: 'admin@library.com',
                password: 'admin123',
                role: 'admin',
                books: [],
                createdAt: new Date().toISOString(),
                blocked: false
            };
            localStorage.setItem('library_users', JSON.stringify([adminUser]));
        }

        if (!localStorage.getItem('library_books')) {
            const defaultBooks = [
                {
                    id: this.generateId(),
                    title: '1984',
                    author: 'Джордж Орвелл',
                    genre: 'Фантастика',
                    description: 'Антиутопічний роман про тоталітарне суспільство майбутнього, де влада контролює кожен аспект життя громадян.',
                    image: '#0B0E66',
                    available: true,
                    createdAt: new Date().toISOString(),
                    issueCount: 0
                },
                {
                    id: this.generateId(),
                    title: 'Гаррі Поттер і філософський камінь',
                    author: 'Дж. К. Роулінг',
                    genre: 'Пригоди',
                    description: 'Перша книга про юного чарівника Гаррі Поттера та його пригоди у школі чаклунства Гоґвортс.',
                    image: '#8B0000',
                    available: true,
                    createdAt: new Date().toISOString(),
                    issueCount: 0
                },
                {
                    id: this.generateId(),
                    title: 'Майстер і Маргарита',
                    author: 'Михайло Булгаков',
                    genre: 'Роман',
                    description: 'Філософський роман про любов, добро і зло, що переплітає реальність і фантастику.',
                    image: '#4B0082',
                    available: true,
                    createdAt: new Date().toISOString(),
                    issueCount: 0
                },
                {
                    id: this.generateId(),
                    title: 'Убити пересмішника',
                    author: 'Гарпер Лі',
                    genre: 'Роман',
                    description: 'Класичний роман про расову несправедливість та втрату невинності в американському Півдні.',
                    image: '#2F4F4F',
                    available: true,
                    createdAt: new Date().toISOString(),
                    issueCount: 0
                },
                {
                    id: this.generateId(),
                    title: 'Шерлок Холмс: Собака Баскервілів',
                    author: 'Артур Конан Дойл',
                    genre: 'Детектив',
                    description: 'Один з найвідоміших детективних романів про легендарного сищика Шерлока Холмса.',
                    image: '#8B4513',
                    available: true,
                    createdAt: new Date().toISOString(),
                    issueCount: 0
                },
                {
                    id: this.generateId(),
                    title: 'Коротка історія часу',
                    author: 'Стівен Гокінг',
                    genre: 'Наукова',
                    description: 'Науково-популярна книга про походження Всесвіту, чорні діри та природу часу.',
                    image: '#191970',
                    available: true,
                    createdAt: new Date().toISOString(),
                    issueCount: 0
                },
                {
                    id: this.generateId(),
                    title: 'Війна і мир',
                    author: 'Лев Толстой',
                    genre: 'Історична',
                    description: 'Епічний роман про російське суспільство під час наполеонівських воєн.',
                    image: '#8B0000',
                    available: true,
                    createdAt: new Date().toISOString(),
                    issueCount: 0
                },
                {
                    id: this.generateId(),
                    title: 'Дюна',
                    author: 'Френк Герберт',
                    genre: 'Фантастика',
                    description: 'Науково-фантастичний роман про пустельну планету та боротьбу за владу над нею.',
                    image: '#DAA520',
                    available: true,
                    createdAt: new Date().toISOString(),
                    issueCount: 0
                }
            ];
            localStorage.setItem('library_books', JSON.stringify(defaultBooks));
        }

        if (!localStorage.getItem('library_requests')) {
            localStorage.setItem('library_requests', JSON.stringify([]));
        }

        if (!localStorage.getItem('library_issues')) {
            localStorage.setItem('library_issues', JSON.stringify([]));
        }
    },

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },

    getUsers() {
        return JSON.parse(localStorage.getItem('library_users') || '[]');
    },

    setUsers(users) {
        localStorage.setItem('library_users', JSON.stringify(users));
    },

    getBooks() {
        return JSON.parse(localStorage.getItem('library_books') || '[]');
    },

    setBooks(books) {
        localStorage.setItem('library_books', JSON.stringify(books));
    },

    getRequests() {
        return JSON.parse(localStorage.getItem('library_requests') || '[]');
    },

    setRequests(requests) {
        localStorage.setItem('library_requests', JSON.stringify(requests));
    },

    getIssues() {
        return JSON.parse(localStorage.getItem('library_issues') || '[]');
    },

    setIssues(issues) {
        localStorage.setItem('library_issues', JSON.stringify(issues));
    },

    getCurrentUser() {
        const userId = localStorage.getItem('library_current_user');
        if (!userId) return null;
        const users = this.getUsers();
        return users.find(u => u.id === userId);
    },

    setCurrentUser(userId) {
        localStorage.setItem('library_current_user', userId);
    },

    logout() {
        localStorage.removeItem('library_current_user');
    }
    ,
    themeKey: 'library_theme',

    getTheme() {
        const currentUser = this.getCurrentUser();
        if (currentUser && currentUser.theme) {
            return currentUser.theme;
        }
        return localStorage.getItem(this.themeKey) || 'light';
    },

    setTheme(theme) {
        localStorage.setItem(this.themeKey, theme);
        const currentUser = this.getCurrentUser();
        if (currentUser) {
            const users = this.getUsers();
            const updatedUsers = users.map((user) => {
                if (user.id !== currentUser.id) return user;
                return { ...user, theme };
            });
            this.setUsers(updatedUsers);
            localStorage.setItem('library_current_user', currentUser.id);
        }
        this.applyTheme();
    },

    toggleTheme() {
        this.setTheme(this.getTheme() === 'dark' ? 'light' : 'dark');
    },

    applyTheme() {
        const theme = this.getTheme();
        document.body.classList.toggle('dark-theme', theme === 'dark');
        const themeToggleBtn = document.getElementById('themeToggleBtn');
        if (themeToggleBtn) {
            themeToggleBtn.innerHTML = theme === 'dark'
                ? '<i class="bi bi-sun-fill"></i>'
                : '<i class="bi bi-moon-fill"></i>';
            themeToggleBtn.setAttribute('aria-label', theme === 'dark'
                ? 'Переключити на світлу тему'
                : 'Переключити на темну тему');
        }
    }
};

Storage.init();
Storage.applyTheme();
const themeToggleBtn = document.getElementById('themeToggleBtn');
if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => Storage.toggleTheme());
}
