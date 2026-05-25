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
    adminLink.href = 'admin/dashboard.html';
    adminLink.textContent = 'Admin Panel';
    navLinks.insertBefore(adminLink, navLinks.children[navLinks.children.length - 1]);
}

const totalUsersEl = document.getElementById('totalUsers');
const activeReadersEl = document.getElementById('activeReaders');
const newUsersEl = document.getElementById('newUsers');
const usersTableBody = document.getElementById('usersTableBody');
const searchUsersInput = document.getElementById('searchUsers');

function renderVisitors() {
    const users = Storage.getUsers();
    const issues = Storage.getIssues();

    const totalUsers = users.length;
    const activeReaders = users.filter(u => {
        const userIssues = issues.filter(i => i.userId === u.id && i.status === 'active');
        return userIssues.length > 0;
    }).length;

    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
    const newUsers = users.filter(u => new Date(u.createdAt) > oneMonthAgo).length;

    if (totalUsersEl) totalUsersEl.textContent = totalUsers;
    if (activeReadersEl) activeReadersEl.textContent = activeReaders;
    if (newUsersEl) newUsersEl.textContent = newUsers;

    renderUsersTable(users);
}

function renderUsersTable(users) {
    if (!usersTableBody) return;

    const issues = Storage.getIssues();
    usersTableBody.innerHTML = '';

    users.forEach(user => {
        const userIssues = issues.filter(i => i.userId === user.id);
        const activeIssues = userIssues.filter(i => i.status === 'active');
        const totalBooks = userIssues.length;

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${user.username}</td>
            <td>${user.email}</td>
            <td><span class="role-badge ${user.role}">${user.role === 'admin' ? 'Адміністратор' : 'Користувач'}</span></td>
            <td>${totalBooks}</td>
            <td>${activeIssues.length}</td>
            <td>${new Date(user.createdAt).toLocaleDateString('uk-UA')}</td>
        `;
        usersTableBody.appendChild(row);
    });
}

if (searchUsersInput) {
    searchUsersInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const users = Storage.getUsers();
        const filtered = users.filter(u =>
            u.username.toLowerCase().includes(searchTerm) ||
            u.email.toLowerCase().includes(searchTerm)
        );
        renderUsersTable(filtered);
    });
}

renderVisitors();
