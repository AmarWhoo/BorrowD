/*
 * Small helpers used by many pages.
 */
const Utils = {
    /** Text from the database is put into HTML – escape it so nobody can inject <script> tags. */
    escape: function (value) {
        return $("<div>").text(value === null || value === undefined ? "" : String(value)).html();
    },

    /** Read all fields of a <form> into an object: { title: "...", isbn: "..." } (by the name attribute) */
    formData: function (formSelector) {
        return Object.fromEntries(new FormData($(formSelector)[0]).entries());
    },

    /** Put the values of an object into the fields of a form (by name). */
    fillForm: function (formSelector, data) {
        const form = $(formSelector);
        Object.keys(data).forEach(function (key) {
            form.find('[name="' + key + '"]').val(data[key] === null ? "" : data[key]);
        });
    },

    showModal: function (selector) {
        bootstrap.Modal.getOrCreateInstance(document.querySelector(selector)).show();
    },

    hideModal: function (selector) {
        bootstrap.Modal.getOrCreateInstance(document.querySelector(selector)).hide();
    },

    /** "2026-10-20" or "2026-10-20 18:30:00" -> "20 Oct 2026" */
    formatDate: function (value) {
        if (!value) return "–";
        const date = new Date(String(value).substring(0, 10) + "T00:00:00");
        return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    },

    /** Today as "YYYY-MM-DD" (to compare with due dates from MySQL). */
    today: function () {
        const d = new Date();
        return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    },

    isOverdue: function (loan) {
        return loan.returned_on === null && loan.due_date < Utils.today();
    },

    loanStatusBadge: function (loan) {
        if (loan.returned_on !== null) return '<span class="badge text-bg-secondary">Returned</span>';
        if (Utils.isOverdue(loan)) return '<span class="badge text-bg-danger">Overdue</span>';
        return '<span class="badge text-bg-success">Active</span>';
    },

    availabilityBadge: function (book) {
        return Number(book.is_available) === 1
            ? '<span class="badge text-bg-success">Available</span>'
            : '<span class="badge text-bg-secondary">Borrowed</span>';
    },

    /** One book as a card (home page and books page). */
    bookCard: function (book) {
        const available = Number(book.is_available) === 1;
        return `
          <div class="col-12 col-md-6 col-lg-4">
            <article class="card borrowd-book-card h-100 shadow-sm">
              <div class="card-img-top bg-light border-bottom d-flex align-items-center justify-content-center py-5">
                <span class="text-muted">No cover</span>
              </div>
              <div class="card-body d-flex flex-column">
                <h3 class="h5">${Utils.escape(book.title)}</h3>
                <p class="text-muted mb-2">${Utils.escape(book.author_name)}</p>
                <div class="mb-3">
                  <span class="badge text-bg-secondary">${Utils.escape(book.category_name)}</span>
                  ${Utils.availabilityBadge(book)}
                </div>
                <div class="mt-auto d-flex gap-2">
                  <button type="button" class="btn btn-outline-primary btn-sm btn-details" data-id="${book.id}">View details</button>
                  <button type="button" class="btn btn-primary btn-sm btn-borrow" data-id="${book.id}" ${available ? "" : "disabled"}>Borrow</button>
                </div>
              </div>
            </article>
          </div>`;
    },

    /** Open the details page of one book (the id is kept in localStorage, like in the lecture project). */
    openBook: function (id) {
        localStorage.setItem("selected_book_id", id);
        if (window.location.hash === "#book-details") {
            BookDetailsPage.init();                    // already on the page -> just load the other book
        } else {
            window.location.hash = "#book-details";
        }
    },

    /** Borrow a book for the logged-in user (the backend takes the user id from the token). */
    borrowBook: function (id, onDone) {
        RestClient.post("loans", { book_id: id }, function (loan) {
            toastr.success("Borrowed! Please return it by " + Utils.formatDate(loan.due_date) + ".");
            if (onDone) onDone();
        });
    }
};