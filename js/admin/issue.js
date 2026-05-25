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

const pendingRequestsBody = document.getElementById('pendingRequestsBody');
const activeIssuesBody = document.getElementById('activeIssuesBody');
const historyBody = document.getElementById('historyBody');
const pendingCount = document.getElementById('pendingCount');
const activeCount = document.getElementById('activeCount');
const confirmModal = document.getElementById('confirmModal');
const modalClose = document.getElementById('modalClose');
const modalTitle = document.getElementById('modalTitle');
const modalMessage = document.getElementById('modalMessage');
const modalCancel = document.getElementById('modalCancel');
const modalConfirm = document.getElementById('modalConfirm');

let currentAction = null;

function performApproveRequest() {
    if (!currentAction || currentAction.type !== 'approve') return;

    const requests = Storage.getRequests();
    const request = requests.find(r => r.id === currentAction.id);
    if (request) {
        request.status = 'approved';
        Storage.setRequests(requests);

        const newIssue = {
            id: Storage.generateId(),
            userId: request.userId,
            bookId: request.bookId,
            issueDate: new Date().toISOString(),
            returnDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
            status: 'active'
        };

        const issues = Storage.getIssues();
        issues.push(newIssue);
        Storage.setIssues(issues);

        const books = Storage.getBooks();
        const book = books.find(b => b.id === request.bookId);
        if (book) {
            book.available = false;
            Storage.setBooks(books);
        }
    }
}

function performRejectRequest() {
    if (!currentAction || currentAction.type !== 'reject') return;

    const requests = Storage.getRequests();
    const request = requests.find(r => r.id === currentAction.id);
    if (request) {
        request.status = 'rejected';
        Storage.setRequests(requests);
    }
}

function performReturnBook() {
    if (!currentAction || currentAction.type !== 'return') return;

    const issues = Storage.getIssues();
    const issue = issues.find(i => i.id === currentAction.id);
    if (issue) {
        issue.status = 'returned';
        issue.actualReturnDate = new Date().toISOString();
        Storage.setIssues(issues);

        const books = Storage.getBooks();
        const book = books.find(b => b.id === issue.bookId);
        if (book) {
            book.available = true;
            Storage.setBooks(books);
        }
    }
}

function renderIssues() {
    renderPendingRequests();
    renderActiveIssues();
    renderHistory();
}

function renderPendingRequests() {
    if (!pendingRequestsBody) return;

    const requests = Storage.getRequests();
    const books = Storage.getBooks();
    const users = Storage.getUsers();

    const pending = requests.filter(r => r.status === 'pending');

    if (pendingCount) pendingCount.textContent = pending.length;

    pendingRequestsBody.innerHTML = '';

    if (pending.length === 0) {
        pendingRequestsBody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: var(--text-light);">Немає запитів на розгляді</td></tr>';
        return;
    }

    pending.forEach(request => {
        const book = books.find(b => b.id === request.bookId);
        const user = users.find(u => u.id === request.userId);
        if (!book || !user) return;

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${user.username}</td>
            <td>${user.email}</td>
            <td>${book.title}</td>
            <td>${book.author}</td>
            <td>${new Date(request.createdAt).toLocaleDateString('uk-UA')}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-success btn-sm approve-request-btn" data-request-id="${request.id}">Підтвердити</button>
                    <button class="btn btn-danger btn-sm reject-request-btn" data-request-id="${request.id}">Відхилити</button>
                </div>
            </td>
        `;
        pendingRequestsBody.appendChild(row);
    });

    attachPendingRequestListeners();
}

function renderActiveIssues() {
    if (!activeIssuesBody) return;

    const issues = Storage.getIssues();
    const books = Storage.getBooks();
    const users = Storage.getUsers();

    const active = issues.filter(i => i.status === 'active');

    if (activeCount) activeCount.textContent = active.length;

    activeIssuesBody.innerHTML = '';

    if (active.length === 0) {
        activeIssuesBody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: var(--text-light);">Немає активних видач</td></tr>';
        return;
    }

    const today = new Date();

    active.forEach(issue => {
        const book = books.find(b => b.id === issue.bookId);
        const user = users.find(u => u.id === issue.userId);
        if (!book || !user) return;

        const returnDate = new Date(issue.returnDate);
        const daysLeft = Math.ceil((returnDate - today) / (1000 * 60 * 60 * 24));
        const isLate = daysLeft < 0;

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${user.username}</td>
            <td>${book.title}</td>
            <td>${new Date(issue.issueDate).toLocaleDateString('uk-UA')}</td>
            <td>${returnDate.toLocaleDateString('uk-UA')}</td>
            <td><span class="status-badge ${isLate ? 'late' : 'active'}">${isLate ? 'Прострочено' : 'Активна'}</span></td>
            <td>${isLate ? `${Math.abs(daysLeft)} дн прострочено` : `${daysLeft} дн`}</td>
            <td>
                <button class="btn btn-primary btn-sm return-book-btn" data-issue-id="${issue.id}">Повернути</button>
            </td>
        `;
        activeIssuesBody.appendChild(row);
    });

    attachActiveIssueListeners();
}

function renderHistory() {
    if (!historyBody) return;

    const issues = Storage.getIssues();
    const books = Storage.getBooks();
    const users = Storage.getUsers();

    const history = issues.filter(i => i.status === 'returned' || i.status === 'rejected');

    historyBody.innerHTML = '';

    if (history.length === 0) {
        historyBody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: var(--text-light);">Історія порожня</td></tr>';
        return;
    }

    history.slice(-20).reverse().forEach(issue => {
        const book = books.find(b => b.id === issue.bookId);
        const user = users.find(u => u.id === issue.userId);
        if (!book || !user) return;

        const actualReturn = issue.actualReturnDate ? new Date(issue.actualReturnDate).toLocaleDateString('uk-UA') : '-';

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${user.username}</td>
            <td>${book.title}</td>
            <td>${new Date(issue.issueDate).toLocaleDateString('uk-UA')}</td>
            <td>${new Date(issue.returnDate).toLocaleDateString('uk-UA')}</td>
            <td>${actualReturn}</td>
            <td><span class="status-badge ${issue.status}">${issue.status === 'returned' ? 'Повернуто' : 'Відхилено'}</span></td>
        `;
        historyBody.appendChild(row);
    });
}

function attachPendingRequestListeners() {
    const approveButtons = pendingRequestsBody.querySelectorAll('.approve-request-btn');
    const rejectButtons = pendingRequestsBody.querySelectorAll('.reject-request-btn');

    approveButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const requestId = btn.dataset.requestId;
            currentAction = { type: 'approve', id: requestId };
            modalTitle.textContent = 'Підтвердити видачу?';
            modalMessage.textContent = 'Ви впевнені, що хочете підтвердити цю видачу книги?';
            confirmModal.classList.add('show');
        });
    });

    rejectButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const requestId = btn.dataset.requestId;
            currentAction = { type: 'reject', id: requestId };
            modalTitle.textContent = 'Відхилити запит?';
            modalMessage.textContent = 'Ви впевнені, що хочете відхилити цей запит?';
            confirmModal.classList.add('show');
        });
    });
}

function attachActiveIssueListeners() {
    const returnButtons = activeIssuesBody.querySelectorAll('.return-book-btn');

    returnButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const issueId = btn.dataset.issueId;
            currentAction = { type: 'return', id: issueId };
            modalTitle.textContent = 'Повернути книгу?';
            modalMessage.textContent = 'Підтвердіть повернення книги.';
            confirmModal.classList.add('show');
        });
    });
}


modalConfirm.addEventListener('click', () => {
    if (!currentAction) return;

    if (currentAction.type === 'approve') {
        performApproveRequest();
    } else if (currentAction.type === 'reject') {
        performRejectRequest();
    } else if (currentAction.type === 'return') {
        performReturnBook();
    }

    confirmModal.classList.remove('show');
    currentAction = null;
    renderIssues();
});

modalCancel.addEventListener('click', () => {
    confirmModal.classList.remove('show');
    currentAction = null;
});

modalClose.addEventListener('click', () => {
    confirmModal.classList.remove('show');
    currentAction = null;
});

confirmModal.addEventListener('click', (e) => {
    if (e.target === confirmModal) {
        confirmModal.classList.remove('show');
        currentAction = null;
    }
});

renderIssues();
