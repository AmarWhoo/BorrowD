/*
 * Books page: the catalogue from GET /books, filtered in the browser.
 */
const BooksPage = {
    books: [],

    init: function () {
        RestClient.get("categories", function (categories) {
            const selected = localStorage.getItem("books_category_id") || "";
            localStorage.removeItem("books_category_id");
            $("#books-category-filter").html('<option value="">All categories</option>' + categories.map(c =>
                `<option value="${c.id}">${Utils.escape(c.name)}</option>`).join("")).val(selected);
            BooksPage.load();
        });

        $("#book-search").off("input").on("input", BooksPage.render);
        $("#books-category-filter, #book-availability").off("change").on("change", BooksPage.render);
        $("#books-filter-form").off("submit").on("submit", function (event) { event.preventDefault(); });

        $("#books-list").off("click")
            .on("click", ".btn-details", function () { Utils.openBook($(this).data("id")); })
            .on("click", ".btn-borrow", function () { Utils.borrowBook($(this).data("id"), BooksPage.load); });
    },

    load: function () {
        RestClient.get("books", function (books) {
            BooksPage.books = books;
            BooksPage.render();
        });
    },

    render: function () {
        const search = $("#book-search").val().trim().toLowerCase();
        const categoryId = $("#books-category-filter").val();
        const availability = $("#book-availability").val();

        const books = BooksPage.books.filter(b =>
            (search === "" || b.title.toLowerCase().includes(search) || b.author_name.toLowerCase().includes(search))
            && (categoryId === "" || String(b.category_id) === categoryId)
            && (availability === "" || String(Number(b.is_available)) === availability));

        $("#books-list").html(books.map(Utils.bookCard).join(""));
        $("#books-empty").toggleClass("d-none", books.length > 0);
    }
};