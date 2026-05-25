const currentUser = Storage.getCurrentUser();

if (!currentUser || currentUser.role !== 'admin') {
    window.location.href = '../../login.html';
}

const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        Storage.logout();
        window.location.href = '../../login.html';
    });
}

const totalBooksEl = document.getElementById('totalBooks');
const availableBooksEl = document.getElementById('availableBooks');
const totalUsersEl = document.getElementById('totalUsers');
const activeIssuesEl = document.getElementById('activeIssues');
const pendingRequestsEl = document.getElementById('pendingRequests');
const lateReturnsEl = document.getElementById('lateReturns');
const activityList = document.getElementById('activityList');

function renderDashboard() {
    const books = Storage.getBooks();
    const users = Storage.getUsers();
    const issues = Storage.getIssues();
    const requests = Storage.getRequests();

    const totalBooks = books.length;
    const availableBooks = books.filter(b => b.available).length;
    const totalUsers = users.length;
    const activeIssues = issues.filter(i => i.status === 'active').length;
    const pendingRequests = requests.filter(r => r.status === 'pending').length;

    const today = new Date();
    const lateReturns = issues.filter(i => {
        if (i.status !== 'active') return false;
        const returnDate = new Date(i.returnDate);
        return returnDate < today;
    }).length;

    if (totalBooksEl) totalBooksEl.textContent = totalBooks;
    if (availableBooksEl) availableBooksEl.textContent = availableBooks;
    if (totalUsersEl) totalUsersEl.textContent = totalUsers;
    if (activeIssuesEl) activeIssuesEl.textContent = activeIssues;
    if (pendingRequestsEl) pendingRequestsEl.textContent = pendingRequests;
    if (lateReturnsEl) lateReturnsEl.textContent = lateReturns;

    renderRecentActivity();
}

function renderRecentActivity() {
    if (!activityList) return;

    const issues = Storage.getIssues();
    const requests = Storage.getRequests();
    const books = Storage.getBooks();
    const users = Storage.getUsers();

    const activities = [];

    issues.slice(-5).reverse().forEach(issue => {
        const book = books.find(b => b.id === issue.bookId);
        const user = users.find(u => u.id === issue.userId);
        if (book && user) {
            activities.push({
                text: `${user.username} взяв книгу "${book.title}"`,
                date: issue.issueDate
            });
        }
    });

    requests.filter(r => r.status === 'pending').slice(-3).forEach(request => {
        const book = books.find(b => b.id === request.bookId);
        const user = users.find(u => u.id === request.userId);
        if (book && user) {
            activities.push({
                text: `${user.username} запросив книгу "${book.title}"`,
                date: request.createdAt
            });
        }
    });

    activities.sort((a, b) => new Date(b.date) - new Date(a.date));

    activityList.innerHTML = '';

    if (activities.length === 0) {
        activityList.innerHTML = '<p style="color: var(--text-light); text-align: center;">Немає останньої активності</p>';
        return;
    }

    activities.slice(0, 10).forEach(activity => {
        const item = document.createElement('div');
        item.className = 'activity-item';
        const date = new Date(activity.date);
        const timeAgo = getTimeAgo(date);
        item.innerHTML = `
            <p>${activity.text}</p>
            <span>${timeAgo}</span>
        `;
        activityList.appendChild(item);
    });
}

function getTimeAgo(date) {
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Щойно';
    if (minutes < 60) return `${minutes} хв тому`;
    if (hours < 24) return `${hours} год тому`;
    return `${days} дн тому`;
}

renderDashboard();
