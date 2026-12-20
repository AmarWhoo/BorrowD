/*
 * My loans: the loans of the logged-in user (GET /loans returns only your own loans).
 */
const MyLoansPage = {
    init: function () {
        MyLoansPage.load();

        $("#active-loans-body").off("click")
            .on("click", ".btn-return", function () { MyLoansPage.returnLoan($(this).data("id")); })
            .on("click", ".book-link", function (event) { event.preventDefault(); Utils.openBook($(this).data("id")); });
        $("#loan-history-body").off("click").on("click", ".book-link", function (event) {
            event.preventDefault();
            Utils.openBook($(this).data("id"));
        });
    },

    load: function () {
        // ?user_id= : a user gets their own loans anyway; an admin would otherwise get ALL loans here
        RestClient.get("loans?user_id=" + Auth.getUser().id, function (loans) {
            const active = loans.filter(l => l.returned_on === null);
            const history = loans.filter(l => l.returned_on !== null);
            const inAWeek = new Date();
            inAWeek.setDate(inAWeek.getDate() + 7);
            const weekLimit = inAWeek.toISOString().substring(0, 10);

            $("#loans-stat-active").text(active.length);
            $("#loans-stat-due").text(active.filter(l => l.due_date >= Utils.today() && l.due_date <= weekLimit).length);
            $("#loans-stat-total").text(loans.length);

            const bookLink = l => `<a href="#" class="book-link" data-id="${l.book_id}">${Utils.escape(l.book_title)}</a>`;

            $("#active-loans-body").html(active.map(l => `
                <tr>
                  <td>${bookLink(l)}</td>
                  <td>${Utils.formatDate(l.borrowed_on)}</td>
                  <td>${Utils.formatDate(l.due_date)}</td>
                  <td>${Utils.loanStatusBadge(l)}</td>
                  <td><button type="button" class="btn btn-outline-primary btn-sm btn-return" data-id="${l.id}">Return</button></td>
                </tr>`).join(""));
            $("#active-loans-empty").toggleClass("d-none", active.length > 0);

            $("#loan-history-body").html(history.map(l => `
                <tr>
                  <td>${bookLink(l)}</td>
                  <td>${Utils.formatDate(l.borrowed_on)}</td>
                  <td>${Utils.formatDate(l.due_date)}</td>
                  <td>${Utils.formatDate(l.returned_on)}</td>
                  <td>${Utils.loanStatusBadge(l)}</td>
                </tr>`).join(""));
            $("#loan-history-empty").toggleClass("d-none", history.length > 0);
        });
    },

    returnLoan: function (id) {
        RestClient.put("loans/" + id + "/return", null, function () {
            toastr.success("Book returned. Thank you! You can now review it.");
            MyLoansPage.load();
        });
    }
};