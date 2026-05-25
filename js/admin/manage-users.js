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

const totalUsersEl = document.getElementById('totalUsers');
const activeReadersEl = document.getElementById('activeReaders');
const blockedUsersEl = document.getElementById('blockedUsers');
const usersTableBody = document.getElementById('usersTableBody');
const searchUsers = document.getElementById('searchUsers');
const filterRole = document.getElementById('filterRole');
const editModal = document.getElementById('editModal');
const modalClose = document.getElementById('modalClose');
const editUserForm = document.getElementById('editUserForm');
const cancelBtn = document.getElementById('cancelBtn');
const deleteModal = document.getElementById('deleteModal');
const deleteModalClose = document.getElementById('deleteModalClose');
const deleteCancel = document.getElementById('deleteCancel');
const deleteConfirm = document.getElementById('deleteConfirm');

let editingUserId = null;
let deletingUserId = null;
let allUsers = Storage.getUsers();

function openEditModal(userId) {
    editingUserId = userId;
    const user = allUsers.find(u => u.id === userId);
    if (!user) return;

    document.getElementById('userId').value = user.id;
    document.getElementById('userName').value = user.username;
    document.getElementById('userEmail').value = user.email;
    document.getElementById('userRole').value = user.role;

    editModal.classList.add('show');
}

function toggleUserBlock(userId) {
    const users = Storage.getUsers();
    const user = users.find(u => u.id === userId);
    if (!user) return;

    if (user.id === currentUser.id) {
        alert('Ви не можете заблокувати себе');
        return;
    }

    user.blocked = !user.blocked;
    Storage.setUsers(users);
    allUsers = users;
    renderUsers();
}

function openDeleteUserModal(userId) {
    if (userId === currentUser.id) {
        alert('Ви не можете видалити себе');
        return;
    }
    deletingUserId = userId;
    deleteModal.classList.add('show');
}

function renderUsers(users = allUsers) {
    if (!usersTableBody) return;

    const issues = Storage.getIssues();

    const totalUsers = allUsers.length;
    const activeReaders = allUsers.filter(u => {
        const userIssues = issues.filter(i => i.userId === u.id && i.status === 'active');
        return userIssues.length > 0;
    }).length;
    const blockedUsers = allUsers.filter(u => u.blocked).length;

    if (totalUsersEl) totalUsersEl.textContent = totalUsers;
    if (activeReadersEl) activeReadersEl.textContent = activeReaders;
    if (blockedUsersEl) blockedUsersEl.textContent = blockedUsers;

    usersTableBody.innerHTML = '';

    if (users.length === 0) {
        usersTableBody.innerHTML = '<tr><td colspan="8" style="text-align: center; color: var(--text-light);">Користувачі не знайдені</td></tr>';
        return;
    }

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
            <td><span class="status-badge ${user.blocked ? 'blocked' : 'active'}">${user.blocked ? 'Заблокований' : 'Активний'}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-primary btn-sm edit-user-btn" data-user-id="${user.id}">Редагувати</button>
                    <button class="btn btn-warning btn-sm toggle-block-btn" data-user-id="${user.id}">${user.blocked ? 'Розблокувати' : 'Блокувати'}</button>
                    <button class="btn btn-danger btn-sm delete-user-btn" data-user-id="${user.id}">Видалити</button>
                </div>
            </td>
        `;
        usersTableBody.appendChild(row);
    });

    attachUserButtonListeners();
}

function attachUserButtonListeners() {
    const editButtons = usersTableBody.querySelectorAll('.edit-user-btn');
    const blockButtons = usersTableBody.querySelectorAll('.toggle-block-btn');
    const deleteButtons = usersTableBody.querySelectorAll('.delete-user-btn');

    editButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const userId = btn.dataset.userId;
            openEditModal(userId);
        });
    });

    blockButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const userId = btn.dataset.userId;
            toggleUserBlock(userId);
        });
    });

    deleteButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const userId = btn.dataset.userId;
            openDeleteUserModal(userId);
        });
    });
}

function filterUsers() {
    let filtered = allUsers;

    const searchTerm = searchUsers.value.toLowerCase();
    if (searchTerm) {
        filtered = filtered.filter(user =>
            user.username.toLowerCase().includes(searchTerm) ||
            user.email.toLowerCase().includes(searchTerm)
        );
    }

    const role = filterRole.value;
    if (role !== 'all') {
        filtered = filtered.filter(user => user.role === role);
    }

    renderUsers(filtered);
}

editUserForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const username = document.getElementById('userName').value;
    const email = document.getElementById('userEmail').value;
    const role = document.getElementById('userRole').value;

    const users = Storage.getUsers();
    const user = users.find(u => u.id === editingUserId);

    if (!user) return;

    const emailExists = users.find(u => u.email === email && u.id !== editingUserId);
    if (emailExists) {
        alert('Користувач з таким email вже існує');
        return;
    }

    user.username = username;
    user.email = email;
    user.role = role;

    Storage.setUsers(users);
    allUsers = users;
    renderUsers();
    editModal.classList.remove('show');
});

deleteConfirm.addEventListener('click', () => {
    if (!deletingUserId) return;

    let users = Storage.getUsers();
    users = users.filter(u => u.id !== deletingUserId);
    Storage.setUsers(users);
    allUsers = users;
    renderUsers();
    deleteModal.classList.remove('show');
    deletingUserId = null;
});

deleteCancel.addEventListener('click', () => {
    deleteModal.classList.remove('show');
    deletingUserId = null;
});

deleteModalClose.addEventListener('click', () => {
    deleteModal.classList.remove('show');
    deletingUserId = null;
});

cancelBtn.addEventListener('click', () => {
    editModal.classList.remove('show');
});

modalClose.addEventListener('click', () => {
    editModal.classList.remove('show');
});

editModal.addEventListener('click', (e) => {
    if (e.target === editModal) {
        editModal.classList.remove('show');
    }
});

deleteModal.addEventListener('click', (e) => {
    if (e.target === deleteModal) {
        deleteModal.classList.remove('show');
        deletingUserId = null;
    }
});

searchUsers.addEventListener('input', filterUsers);
filterRole.addEventListener('change', filterUsers);

// Initialize page with users data
renderUsers();

