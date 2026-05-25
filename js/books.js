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

const booksGrid = document.getElementById('booksGrid');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const filterBtns = document.querySelectorAll('.filter-btn');
const bookModal = document.getElementById('bookModal');
const modalClose = document.getElementById('modalClose');
const modalRequestBtn = document.getElementById('modalRequestBtn');

let allBooks = Storage.getBooks();
let currentFilter = 'all';
let currentSearch = '';
let selectedBook = null;

function renderBooks(books) {
    if (!booksGrid) return;

    booksGrid.innerHTML = '';

    if (books.length === 0) {
        booksGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--text-light);">Книги не знайдено</p>';
        return;
    }

    books.forEach(book => {
        const bookCard = document.createElement('div');
        bookCard.className = 'book-card';
        bookCard.innerHTML = `
            <div class="book-image" style="background: ${book.image}"><i class="bi bi-book"></i></div>
            <div class="book-content">
                <h3 class="book-title">${book.title}</h3>
                <p class="book-author">Автор: ${book.author}</p>
                <span class="book-genre">${book.genre}</span>
                <div class="book-availability ${book.available ? 'available' : 'unavailable'}">
                    ${book.available ? '<i class="bi bi-check-circle-fill"></i> Доступна' : '<i class="bi bi-x-circle-fill"></i> Недоступна'}
                </div>
            </div>
        `;

        bookCard.addEventListener('click', () => openBookModal(book));
        booksGrid.appendChild(bookCard);
    });
}

function openBookModal(book) {
    const modalBookImage = document.getElementById('modalBookImage');
    const modalBookTitle = document.getElementById('modalBookTitle');
    const modalBookAuthor = document.getElementById('modalBookAuthor');
    const modalBookGenre = document.getElementById('modalBookGenre');
    const modalBookDescription = document.getElementById('modalBookDescription');
    const modalBookAvailability = document.getElementById('modalBookAvailability');

    selectedBook = book;

    modalBookImage.style.background = book.image;
    modalBookImage.innerHTML = '<i class="bi bi-book"></i>';
    modalBookTitle.textContent = book.title;
    modalBookAuthor.textContent = `Автор: ${book.author}`;
    modalBookGenre.textContent = book.genre;
    modalBookDescription.textContent = book.description;

    if (book.available) {
        modalBookAvailability.className = 'modal-availability available';
        modalBookAvailability.innerHTML = '<i class="bi bi-check-circle-fill"></i> Книга доступна для видачі';
        modalRequestBtn.style.display = 'block';
    } else {
        modalBookAvailability.className = 'modal-availability unavailable';
        modalBookAvailability.innerHTML = '<i class="bi bi-x-circle-fill"></i> Книга зараз недоступна';
        modalRequestBtn.style.display = 'none';
    }

    bookModal.classList.add('show');
}

function requestBook() {
    if (!selectedBook) return;

    const requests = Storage.getRequests();
    const existingRequest = requests.find(r => r.userId === currentUser.id && r.bookId === selectedBook.id && r.status === 'pending');

    if (existingRequest) {
        alert('Ви вже створили запит на цю книгу');
        return;
    }

    const newRequest = {
        id: Storage.generateId(),
        userId: currentUser.id,
        bookId: selectedBook.id,
        status: 'pending',
        createdAt: new Date().toISOString()
    };

    requests.push(newRequest);
    Storage.setRequests(requests);

    alert('Запит успішно створено! Очікуйте підтвердження адміністратора.');
    bookModal.classList.remove('show');
    selectedBook = null;
}

function filterBooks() {
    let filtered = allBooks;

    if (currentFilter !== 'all') {
        filtered = filtered.filter(book => book.genre === currentFilter);
    }

    if (currentSearch) {
        filtered = filtered.filter(book =>
            book.title.toLowerCase().includes(currentSearch.toLowerCase()) ||
            book.author.toLowerCase().includes(currentSearch.toLowerCase()) ||
            book.genre.toLowerCase().includes(currentSearch.toLowerCase())
        );
    }

    renderBooks(filtered);
}

if (filterBtns) {
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.genre;
            filterBooks();
        });
    });
}

if (searchBtn) {
    searchBtn.addEventListener('click', () => {
        currentSearch = searchInput.value.trim();
        filterBooks();
    });
}

if (searchInput) {
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            currentSearch = searchInput.value.trim();
            filterBooks();
        }
    });
}

if (modalClose) {
    modalClose.addEventListener('click', () => {
        bookModal.classList.remove('show');
        selectedBook = null;
    });
}

if (modalRequestBtn) {
    modalRequestBtn.addEventListener('click', (e) => {
        e.preventDefault();
        requestBook();
    });
}

if (bookModal) {
    bookModal.addEventListener('click', (e) => {
        if (e.target === bookModal) {
            bookModal.classList.remove('show');
            selectedBook = null;
        }
    });
}

renderBooks(allBooks);
