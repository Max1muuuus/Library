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

const addBookBtn = document.getElementById('addBookBtn');
const booksTableBody = document.getElementById('booksTableBody');
const bookModal = document.getElementById('bookModal');
const modalClose = document.getElementById('modalClose');
const bookForm = document.getElementById('bookForm');
const cancelBtn = document.getElementById('cancelBtn');
const modalTitle = document.getElementById('modalTitle');
const deleteModal = document.getElementById('deleteModal');
const deleteModalClose = document.getElementById('deleteModalClose');
const deleteCancel = document.getElementById('deleteCancel');
const deleteConfirm = document.getElementById('deleteConfirm');
const searchBooks = document.getElementById('searchBooks');
const filterGenre = document.getElementById('filterGenre');
const filterAvailability = document.getElementById('filterAvailability');

let editingBookId = null;
let deletingBookId = null;
let allBooks = Storage.getBooks();

function openEditBookModal(bookId) {
    editingBookId = bookId;
    const book = allBooks.find(b => b.id === bookId);
    if (!book) return;

    modalTitle.textContent = 'Редагувати книгу';
    document.getElementById('bookId').value = book.id;
    document.getElementById('bookTitle').value = book.title;
    document.getElementById('bookAuthor').value = book.author;
    document.getElementById('bookGenre').value = book.genre;
    document.getElementById('bookDescription').value = book.description;
    document.getElementById('bookImage').value = book.image;
    document.getElementById('bookAvailable').checked = book.available;

    bookModal.classList.add('show');
}

function openDeleteBookModal(bookId) {
    deletingBookId = bookId;
    deleteModal.classList.add('show');
}

function renderBooks(books = allBooks) {
    if (!booksTableBody) return;

    booksTableBody.innerHTML = '';

    if (books.length === 0) {
        booksTableBody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: var(--text-light);">Книги не знайдено</td></tr>';
        return;
    }

    books.forEach(book => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <div class="book-cover-preview" style="background: ${book.image}"><i class="bi bi-book"></i></div>
            </td>
            <td>${book.title}</td>
            <td>${book.author}</td>
            <td>${book.genre}</td>
            <td><span class="status-badge ${book.available ? 'active' : 'unavailable'}">${book.available ? 'Доступна' : 'Недоступна'}</span></td>
            <td>${new Date(book.createdAt).toLocaleDateString('uk-UA')}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-primary btn-sm edit-book-btn" data-book-id="${book.id}">Редагувати</button>
                    <button class="btn btn-danger btn-sm delete-book-btn" data-book-id="${book.id}">Видалити</button>
                </div>
            </td>
        `;
        booksTableBody.appendChild(row);
    });

    attachBookButtonListeners();
}

function attachBookButtonListeners() {
    const editButtons = booksTableBody.querySelectorAll('.edit-book-btn');
    const deleteButtons = booksTableBody.querySelectorAll('.delete-book-btn');

    editButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const bookId = btn.dataset.bookId;
            openEditBookModal(bookId);
        });
    });

    deleteButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const bookId = btn.dataset.bookId;
            openDeleteBookModal(bookId);
        });
    });
}

function filterBooks() {
    let filtered = allBooks;

    const searchTerm = searchBooks.value.toLowerCase();
    if (searchTerm) {
        filtered = filtered.filter(book =>
            book.title.toLowerCase().includes(searchTerm) ||
            book.author.toLowerCase().includes(searchTerm)
        );
    }

    const genre = filterGenre.value;
    if (genre !== 'all') {
        filtered = filtered.filter(book => book.genre === genre);
    }

    const availability = filterAvailability.value;
    if (availability === 'available') {
        filtered = filtered.filter(book => book.available);
    } else if (availability === 'unavailable') {
        filtered = filtered.filter(book => !book.available);
    }

    renderBooks(filtered);
}

addBookBtn.addEventListener('click', () => {
    editingBookId = null;
    modalTitle.textContent = 'Додати книгу';
    bookForm.reset();
    document.getElementById('bookImage').value = '#0B0E66';
    document.getElementById('bookAvailable').checked = true;
    bookModal.classList.add('show');
});

bookForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const title = document.getElementById('bookTitle').value;
    const author = document.getElementById('bookAuthor').value;
    const genre = document.getElementById('bookGenre').value;
    const description = document.getElementById('bookDescription').value;
    const image = document.getElementById('bookImage').value;
    const available = document.getElementById('bookAvailable').checked;

    const books = Storage.getBooks();

    if (editingBookId) {
        const book = books.find(b => b.id === editingBookId);
        if (book) {
            book.title = title;
            book.author = author;
            book.genre = genre;
            book.description = description;
            book.image = image;
            book.available = available;
        }
    } else {
        const newBook = {
            id: Storage.generateId(),
            title,
            author,
            genre,
            description,
            image,
            available,
            createdAt: new Date().toISOString(),
            issueCount: 0
        };
        books.push(newBook);
    }

    Storage.setBooks(books);
    allBooks = books;
    renderBooks();
    bookModal.classList.remove('show');
    bookForm.reset();
});

deleteConfirm.addEventListener('click', () => {
    if (!deletingBookId) return;

    let books = Storage.getBooks();
    books = books.filter(b => b.id !== deletingBookId);
    Storage.setBooks(books);
    allBooks = books;
    renderBooks();
    deleteModal.classList.remove('show');
    deletingBookId = null;
});

deleteCancel.addEventListener('click', () => {
    deleteModal.classList.remove('show');
    deletingBookId = null;
});

deleteModalClose.addEventListener('click', () => {
    deleteModal.classList.remove('show');
    deletingBookId = null;
});

cancelBtn.addEventListener('click', () => {
    bookModal.classList.remove('show');
});

modalClose.addEventListener('click', () => {
    bookModal.classList.remove('show');
});

bookModal.addEventListener('click', (e) => {
    if (e.target === bookModal) {
        bookModal.classList.remove('show');
    }
});

deleteModal.addEventListener('click', (e) => {
    if (e.target === deleteModal) {
        deleteModal.classList.remove('show');
        deletingBookId = null;
    }
});

searchBooks.addEventListener('input', filterBooks);
filterGenre.addEventListener('change', filterBooks);
filterAvailability.addEventListener('change', filterBooks);

renderBooks();
