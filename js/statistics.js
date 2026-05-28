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
    navLinks.insertBefore(adminLink, navLinks.children[navLinks.children.length - 2]);
}

const quotes = [
    { text: 'Книга - це сад, який можна носити в кишені', author: 'Арабське прислів\'я' },
    { text: 'Читання - це для розуму те саме, що фізичні вправи для тіла', author: 'Джозеф Аддісон' },
    { text: 'Книги - це дзеркала: якщо дурень заглядає в них, то геній не може виглянути', author: 'Георг Крістоф Ліхтенберг' },
    { text: 'Хороша книга - це подарунок, залишений автором людству', author: 'Джозеф Аддісон' },
    { text: 'Читання робить людину освіченою, бесіда - кмітливою, а звичка записувати - точною', author: 'Френсіс Бекон' },
    { text: 'Книги - це кораблі думки, що мандрують хвилями часу', author: 'Френсіс Бекон' },
    { text: 'Немає нічого приємнішого, ніж сидіти в бібліотеці і знати, що ти оточений друзями', author: 'Альберто Мангель' },
    { text: 'Читання - це розмова з найрозумнішими людьми минулих століть', author: 'Рене Декарт' },
    { text: 'Книга, яка не варта того, щоб її перечитати, не варта і того, щоб її читати', author: 'Карл Вебер' },
    { text: 'Любов до читання - це обмін годин нудьги на години насолоди', author: 'Шарль де Монтеск\'є' }
];

const totalBooksEl = document.getElementById('totalBooks');
const totalUsersEl = document.getElementById('totalUsers');
const activeIssuesEl = document.getElementById('activeIssues');
const lateIssuesEl = document.getElementById('lateIssues');
const quoteTextEl = document.getElementById('quoteText');
const quoteAuthorEl = document.getElementById('quoteAuthor');
const newQuoteBtn = document.getElementById('newQuoteBtn');
const popularBooksGrid = document.getElementById('popularBooksGrid');

function displayRandomQuote() {
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
    if (quoteTextEl) quoteTextEl.textContent = `"${randomQuote.text}"`;
    if (quoteAuthorEl) quoteAuthorEl.textContent = `— ${randomQuote.author}`;
}

function renderStatistics() {
    const books = Storage.getBooks();
    const users = Storage.getUsers();
    const issues = Storage.getIssues();

    const totalBooks = books.length;
    const totalUsers = users.length;
    const activeIssues = issues.filter(i => i.status === 'active').length;

    const today = new Date();
    const lateIssues = issues.filter(i => {
        if (i.status !== 'active') return false;
        const returnDate = new Date(i.returnDate);
        return returnDate < today;
    }).length;

    if (totalBooksEl) totalBooksEl.textContent = totalBooks;
    if (totalUsersEl) totalUsersEl.textContent = totalUsers;
    if (activeIssuesEl) activeIssuesEl.textContent = activeIssues;
    if (lateIssuesEl) lateIssuesEl.textContent = lateIssues;

    renderGenresChart(books);
    renderActivityChart(issues);
    renderPopularBooks(books, issues);
}

function renderGenresChart(books) {
    const ctx = document.getElementById('genresChart');
    if (!ctx) return;

    const genreCounts = {};
    books.forEach(book => {
        genreCounts[book.genre] = (genreCounts[book.genre] || 0) + 1;
    });

    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(genreCounts),
            datasets: [{
                data: Object.values(genreCounts),
                backgroundColor: [
                    '#0B0E66',
                    '#26C7EA',
                    '#10b981',
                    '#f59e0b',
                    '#ef4444',
                    '#8b5cf6',
                    '#ec4899'
                ]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

function renderActivityChart(issues) {
    const ctx = document.getElementById('activityChart');
    if (!ctx) return;

    const last7Days = [];
    const issueCounts = [];

    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toLocaleDateString('uk-UA', { day: '2-digit', month: '2-digit' });
        last7Days.push(dateStr);

        const count = issues.filter(issue => {
            const issueDate = new Date(issue.issueDate);
            return issueDate.toDateString() === date.toDateString();
        }).length;
        issueCounts.push(count);
    }

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: last7Days,
            datasets: [{
                label: 'Видачі книг',
                data: issueCounts,
                borderColor: '#0B0E66',
                backgroundColor: 'rgba(11, 14, 102, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    });
}

function renderPopularBooks(books, issues) {
    if (!popularBooksGrid) return;

    const bookIssues = {};
    issues.forEach(issue => {
        bookIssues[issue.bookId] = (bookIssues[issue.bookId] || 0) + 1;
    });

    const sortedBooks = books
        .map(book => ({
            ...book,
            issueCount: bookIssues[book.id] || 0
        }))
        .sort((a, b) => b.issueCount - a.issueCount)
        .slice(0, 5);

    popularBooksGrid.innerHTML = '';

    sortedBooks.forEach(book => {
        const card = document.createElement('div');
        card.className = 'popular-book-card';
        card.innerHTML = `
            <div class="popular-book-icon"><i class="bi bi-book"></i></div>
            <h3>${book.title}</h3>
            <p>${book.author}</p>
            <span class="popular-book-count">${book.issueCount} видач</span>
        `;
        popularBooksGrid.appendChild(card);
    });
}

if (newQuoteBtn) {
    newQuoteBtn.addEventListener('click', displayRandomQuote);
}

displayRandomQuote();
renderStatistics();
