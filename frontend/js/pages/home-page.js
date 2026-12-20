/*
 * Home page = the personalized dashboard of the logged-in user.
 */
const HomePage = {
    init: function () {
        const user = Auth.getUser();

        // my own loans (?user_id= makes an admin see only their own loans here, too)
        RestClient.get("loans?user_id=" + user.id, function (loans) {
            const active = loans.filter(l => l.returned_on === null);
            const overdue = active.filter(Utils.isOverdue);
            let text = "Welcome back, " + user.first_name + "! You have " + active.length
                + " active loan" + (active.length === 1 ? "" : "s");
            if (overdue.length > 0) text += ", " + overdue.length + " of them overdue";
            $("#home-welcome-text").text(text + ".");
        });

        // the 3 newest books (highest id)
        RestClient.get("books", function (books) {
            const recent = books.slice().sort((a, b) => b.id - a.id).slice(0, 3);
            $("#home-recent-books").html(recent.map(Utils.bookCard).join("")
                || '<p class="text-muted">There are no books yet.</p>');
        });

        RestClient.get("categories", function (categories) {
            $("#home-categories").html(categories.map(c =>
                `<a class="borrowd-category-pill" href="#books" data-id="${c.id}">${Utils.escape(c.name)}</a>`
            ).join(""));
        });

        $("#home-recent-books").off("click")
            .on("click", ".btn-details", function () { Utils.openBook($(this).data("id")); })
            .on("click", ".btn-borrow", function () { Utils.borrowBook($(this).data("id"), HomePage.init); });

        // a category pill opens the books page with that category already selected
        $("#home-categories").off("click").on("click", "a", function () {
            localStorage.setItem("books_category_id", $(this).data("id"));
        });
    }
};