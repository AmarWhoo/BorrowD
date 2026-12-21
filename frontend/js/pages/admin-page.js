/*
 * Admin panel: CRUD for every entity (only admins can open it – see app.js, and the backend answers 403 anyway).
 * The same few functions work for every entity; the tables below only differ in their columns.
 */
const AdminPage = {
    data: { books: [], authors: [], categories: [], loans: [], users: [], reviews: [] },
    pendingDelete: null,

    // entity (= API resource) -> its modal, form and the word used in titles
    forms: {
        books: { modal: "#bookModal", form: "#book-form", title: "#bookModalLabel", word: "book" },
        authors: { modal: "#authorModal", form: "#author-form", title: "#authorModalLabel", word: "author" },
        categories: { modal: "#categoryModal", form: "#category-form", title: "#categoryModalLabel", word: "category" },
        loans: { modal: "#loanModal", form: "#loan-form", title: "#loanModalLabel", word: "loan" },
        users: { modal: "#userModal", form: "#user-form", title: "#userModalLabel", word: "user" }
    },

    init: function () {
        AdminPage.loadAll();

        $("#add-book-button").off("click").on("click", function () { AdminPage.openForm("books", null); });
        $("#add-author-button").off("click").on("click", function () { AdminPage.openForm("authors", null); });
        $("#add-category-button").off("click").on("click", function () { AdminPage.openForm("categories", null); });
        $("#add-loan-button").off("click").on("click", function () { AdminPage.openForm("loans", null); });
        $("#add-user-button").off("click").on("click", function () { AdminPage.openForm("users", null); });

        Object.keys(AdminPage.forms).forEach(function (type) {
            $(AdminPage.forms[type].form).off("submit").on("submit", function (event) {
                event.preventDefault();
                AdminPage.save(type);
            });
        });

        // the buttons in the tables (one handler for all tabs)
        $("#adminTabsContent").off("click")
            .on("click", ".btn-edit", function () { AdminPage.openForm($(this).data("type"), $(this).data("id")); })
            .on("click", ".btn-delete", function () { AdminPage.openDelete($(this).data("type"), $(this).data("id")); })
            .on("click", ".btn-return", function () { AdminPage.returnLoan($(this).data("id")); });
        $("#confirm-delete-button").off("click").on("click", AdminPage.remove);
    },

    /* ---------- loading and the tables ---------- */

    loadAll: function () {
        // authors and categories first: the book form needs them (also when we come from "Edit book" on the details page)
        RestClient.get("authors", function (authors) {
            AdminPage.data.authors = authors;
            AdminPage.renderAuthors();
            RestClient.get("categories", function (categories) {
                AdminPage.data.categories = categories;
                AdminPage.renderCategories();
                RestClient.get("books", function (books) {
                    AdminPage.data.books = books;
                    AdminPage.renderBooks();
                    AdminPage.openPendingBookEdit();
                });
            });
        });
        RestClient.get("loans", function (loans) {                 // an admin gets ALL loans
            AdminPage.data.loans = loans;
            AdminPage.renderLoans();
        });
        RestClient.get("users", function (users) {
            AdminPage.data.users = users;
            AdminPage.renderUsers();
        });
        RestClient.get("reviews", function (reviews) {
            AdminPage.data.reviews = reviews;
            AdminPage.renderReviews();
        });
    },

    buttons: function (type, id, options) {
        options = options || {};
        let html = "";
        if (options.edit !== false) html += `<button type="button" class="btn btn-outline-primary btn-sm btn-edit" data-type="${type}" data-id="${id}">Edit</button> `;
        if (options.returnLoan) html += `<button type="button" class="btn btn-outline-success btn-sm btn-return" data-id="${id}">Return</button> `;
        if (options.remove !== false) html += `<button type="button" class="btn btn-outline-danger btn-sm btn-delete" data-type="${type}" data-id="${id}">Delete</button>`;
        return html;
    },

    emptyRow: function (columns, text) {
        return `<tr><td colspan="${columns}" class="text-muted">${text}</td></tr>`;
    },

    renderBooks: function () {
        const books = AdminPage.data.books;
        $("#admin-stat-books").text(books.length);
        $("#admin-books-body").html(books.map(b => `
            <tr>
              <td>${Utils.escape(b.title)}</td>
              <td>${Utils.escape(b.author_name)}</td>
              <td>${Utils.escape(b.category_name)}</td>
              <td>${Utils.escape(b.isbn || "–")}</td>
              <td>${Utils.escape(b.published_year || "–")}</td>
              <td>${Utils.availabilityBadge(b)}</td>
              <td class="text-nowrap">${AdminPage.buttons("books", b.id)}</td>
            </tr>`).join("") || AdminPage.emptyRow(7, "No books yet."));
    },

    renderAuthors: function () {
        $("#admin-authors-body").html(AdminPage.data.authors.map(a => `
            <tr>
              <td>${Utils.escape(a.name)}</td>
              <td>${Utils.escape(a.birth_year || "–")}</td>
              <td>${Utils.escape(a.nationality || "–")}</td>
              <td class="text-nowrap">${AdminPage.buttons("authors", a.id)}</td>
            </tr>`).join("") || AdminPage.emptyRow(4, "No authors yet."));
    },

    renderCategories: function () {
        $("#admin-categories-body").html(AdminPage.data.categories.map(c => `
            <tr>
              <td>${Utils.escape(c.name)}</td>
              <td>${Utils.escape(c.description || "–")}</td>
              <td class="text-nowrap">${AdminPage.buttons("categories", c.id)}</td>
            </tr>`).join("") || AdminPage.emptyRow(3, "No categories yet."));
    },

    renderLoans: function () {
        const loans = AdminPage.data.loans;
        const active = loans.filter(l => l.returned_on === null);
        $("#admin-stat-active").text(active.length);
        $("#admin-stat-overdue").text(active.filter(Utils.isOverdue).length);
        $("#admin-loans-body").html(loans.map(l => {
            const isActive = l.returned_on === null;
            // an active loan can be extended or returned; only a returned loan can be deleted (rule in LoanService)
            const actions = isActive
                ? AdminPage.buttons("loans", l.id, { returnLoan: true, remove: false })
                : AdminPage.buttons("loans", l.id, { edit: false });
            return `
            <tr>
              <td>${Utils.escape(l.user_name)}</td>
              <td>${Utils.escape(l.book_title)}</td>
              <td>${Utils.formatDate(l.borrowed_on)}</td>
              <td>${Utils.formatDate(l.due_date)}</td>
              <td>${Utils.formatDate(l.returned_on)}</td>
              <td>${Utils.loanStatusBadge(l)}</td>
              <td class="text-nowrap">${actions}</td>
            </tr>`;
        }).join("") || AdminPage.emptyRow(7, "No loans yet."));
    },

    renderUsers: function () {
        const me = Auth.getUser();
        const users = AdminPage.data.users;
        $("#admin-stat-users").text(users.length);
        $("#admin-users-body").html(users.map(u => `
            <tr>
              <td>${Utils.escape(u.first_name + " " + u.last_name)}</td>
              <td>${Utils.escape(u.email)}</td>
              <td><span class="badge ${u.role === Constants.ADMIN_ROLE ? "text-bg-primary" : "text-bg-secondary"} text-capitalize">${Utils.escape(u.role)}</span></td>
              <td>${Utils.formatDate(u.created_at)}</td>
              <td class="text-nowrap">${AdminPage.buttons("users", u.id, { remove: Number(u.id) !== Number(me.id) })}</td>
            </tr>`).join("") || AdminPage.emptyRow(5, "No users yet."));
    },

    renderReviews: function () {
        $("#admin-reviews-body").html(AdminPage.data.reviews.map(r => `
            <tr>
              <td>${Utils.escape(r.user_name)}</td>
              <td>${Utils.escape(r.book_title)}</td>
              <td>${r.rating} / 5</td>
              <td>${Utils.escape(r.comment || "–")}</td>
              <td>${Utils.formatDate(r.created_at)}</td>
              <td class="text-nowrap">${AdminPage.buttons("reviews", r.id, { edit: false })}</td>
            </tr>`).join("") || AdminPage.emptyRow(6, "No reviews yet."));
    },

    /* ---------- add / edit ---------- */

    /** id === null -> "Add ..." with an empty form, otherwise "Edit ..." with the values of that row. */
    openForm: function (type, id) {
        const f = AdminPage.forms[type];
        const item = id === null ? null : AdminPage.data[type].find(x => Number(x.id) === Number(id));

        $(f.form)[0].reset();
        $(f.form).find("[name=id]").val(item ? item.id : "");
        $(f.title).text((item ? "Edit " : "Add ") + f.word);

        if (type === "books") {
            $("#book-author").html(AdminPage.options(AdminPage.data.authors, a => a.name, "Choose an author"));
            $("#book-category").html(AdminPage.options(AdminPage.data.categories, c => c.name, "Choose a category"));
        }
        if (type === "loans") {
            $("#loan-user").html(AdminPage.options(AdminPage.data.users, u => u.first_name + " " + u.last_name + " (" + u.email + ")", "Choose a user"));
            $("#loan-book").html(AdminPage.options(AdminPage.data.books.filter(b => Number(b.is_available) === 1), b => b.title, "Choose a book"));
            $(".loan-new-fields").toggleClass("d-none", item !== null);
            $(".loan-edit-fields").toggleClass("d-none", item === null);
            if (item) $("#loan-edit-info").text(item.user_name + " – " + item.book_title);
        }
        if (type === "users") {
            $("#user-password").prop("required", item === null);
            $("#user-password-help").text(item ? "Leave empty to keep the current password." : "At least 8 characters with a letter and a digit.");
        }

        if (item) {
            Utils.fillForm(f.form, item);
        }
        Utils.showModal(f.modal);
    },

    options: function (items, label, placeholder) {
        return `<option value="" disabled selected>${placeholder}</option>`
            + items.map(x => `<option value="${x.id}">${Utils.escape(label(x))}</option>`).join("");
    },

    /** POST for a new row, PUT for an existing one – the backend validates and answers 400 with a message. */
    save: function (type) {
        const f = AdminPage.forms[type];
        const data = Utils.formData(f.form);
        const done = function () {
            Utils.hideModal(f.modal);
            toastr.success(f.word.charAt(0).toUpperCase() + f.word.slice(1) + " saved.");
            AdminPage.loadAll();
        };
        if (data.id) {
            RestClient.put(type + "/" + data.id, data, done);
        } else {
            RestClient.post(type, data, done);
        }
    },

    /** "Edit book" on the book details page -> open the form here. */
    openPendingBookEdit: function () {
        const id = localStorage.getItem("admin_edit_book_id");
        if (id) {
            localStorage.removeItem("admin_edit_book_id");
            AdminPage.openForm("books", id);
        }
    },

    returnLoan: function (id) {
        RestClient.put("loans/" + id + "/return", null, function () {
            toastr.success("Loan returned.");
            AdminPage.loadAll();
        });
    },

    /* ---------- delete ---------- */

    openDelete: function (type, id) {
        const item = AdminPage.data[type].find(x => Number(x.id) === Number(id));
        const names = {
            books: i => i.title, authors: i => i.name, categories: i => i.name,
            loans: i => "the loan of " + i.book_title, users: i => i.first_name + " " + i.last_name,
            reviews: i => "the review by " + i.user_name
        };
        AdminPage.pendingDelete = { type: type, id: id };
        $("#delete-item-name").text(names[type](item));
        Utils.showModal("#deleteModal");
    },

    remove: function () {
        const pending = AdminPage.pendingDelete;
        RestClient.delete(pending.type + "/" + pending.id, function () {
            Utils.hideModal("#deleteModal");
            toastr.success("Deleted.");
            AdminPage.loadAll();
        }, function (message) {
            Utils.hideModal("#deleteModal");
            toastr.error(message);         // e.g. "This author still has 2 book(s)..."
        });
    }
};