const currentUser = Storage.getCurrentUser();

if (!currentUser) {
    window.location.href = '../login.html';
}

const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        Storage.logout();
        window.location.href = '../login.html';
    });
}
const navLinks = document.getElementById('navLinks');
if (navLinks && currentUser && currentUser.role === 'admin') {
    const adminLink = document.createElement('a');
    adminLink.href = 'pages/admin/dashboard.html';
    adminLink.textContent = 'Admin Panel';
    navLinks.insertBefore(adminLink, navLinks.children[navLinks.children.length - 2]);
}

const profileUsername = document.getElementById('profileUsername');
const profileEmail = document.getElementById('profileEmail');
const profileRole = document.getElementById('profileRole');
const avatarCircle = document.getElementById('avatarCircle');
const takenBooksCount = document.getElementById('takenBooksCount');
const activeBooksCount = document.getElementById('activeBooksCount');
const returnedBooksCount = document.getElementById('returnedBooksCount');
const memberSince = document.getElementById('memberSince');
const activeBooksBody = document.getElementById('activeBooksBody');
const historyBody = document.getElementById('historyBody');

function renderProfile() {
    if (profileUsername) profileUsername.textContent = currentUser.username;
    if (profileEmail) profileEmail.textContent = currentUser.email;

    if (profileRole) {
        profileRole.textContent = currentUser.role === 'admin' ? 'Адміністратор' : 'Користувач';
        profileRole.className = `role-badge ${currentUser.role}`;
    }

    if (avatarCircle) {
        avatarCircle.textContent = currentUser.username.charAt(0).toUpperCase();
    }

    const issues = Storage.getIssues();
    const userIssues = issues.filter(i => i.userId === currentUser.id);
    const activeIssues = userIssues.filter(i => i.status === 'active');
    const returnedIssues = userIssues.filter(i => i.status === 'returned');

    if (takenBooksCount) takenBooksCount.textContent = userIssues.length;
    if (activeBooksCount) activeBooksCount.textContent = activeIssues.length;
    if (returnedBooksCount) returnedBooksCount.textContent = returnedIssues.length;

    if (memberSince) {
        const date = new Date(currentUser.createdAt);
        memberSince.textContent = date.toLocaleDateString('uk-UA', { month: 'short', year: 'numeric' });
    }

    renderActiveBooks(activeIssues);
    renderHistory(returnedIssues);
}

function renderActiveBooks(activeIssues) {
    if (!activeBooksBody) return;

    const books = Storage.getBooks();
    activeBooksBody.innerHTML = '';

    if (activeIssues.length === 0) {
        activeBooksBody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--text-light);">Немає активних книг</td></tr>';
        return;
    }

    activeIssues.forEach(issue => {
        const book = books.find(b => b.id === issue.bookId);
        if (!book) return;

        const issueDate = new Date(issue.issueDate).toLocaleDateString('uk-UA');
        const returnDate = new Date(issue.returnDate).toLocaleDateString('uk-UA');
        const today = new Date();
        const returnDateObj = new Date(issue.returnDate);
        const isLate = returnDateObj < today;

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${book.title}</td>
            <td>${book.author}</td>
            <td>${issueDate}</td>
            <td>${returnDate}</td>
            <td><span class="status-badge ${isLate ? 'late' : 'active'}">${isLate ? 'Прострочено' : 'Активна'}</span></td>
        `;
        activeBooksBody.appendChild(row);
    });
}

function renderHistory(returnedIssues) {
    if (!historyBody) return;

    const books = Storage.getBooks();
    historyBody.innerHTML = '';

    if (returnedIssues.length === 0) {
        historyBody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--text-light);">Історія порожня</td></tr>';
        return;
    }

    returnedIssues.slice(-10).reverse().forEach(issue => {
        const book = books.find(b => b.id === issue.bookId);
        if (!book) return;

        const issueDate = new Date(issue.issueDate).toLocaleDateString('uk-UA');
        const returnDate = new Date(issue.returnDate).toLocaleDateString('uk-UA');
        const actualReturnDate = issue.actualReturnDate ? new Date(issue.actualReturnDate).toLocaleDateString('uk-UA') : '-';

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${book.title}</td>
            <td>${book.author}</td>
            <td>${issueDate}</td>
            <td>${returnDate}</td>
            <td><span class="status-badge returned">Повернуто</span></td>
        `;
        historyBody.appendChild(row);
    });
}

renderProfile();
