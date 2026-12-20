/*
 * Book details: the book, information from Open Library (external API) and the reviews.
 * The id of the book comes from the books page (localStorage).
 */
const BookDetailsPage = {
    bookId: null,
    myReview: null,

    init: function () {
        BookDetailsPage.bookId = localStorage.getItem("selected_book_id");
        if (!BookDetailsPage.bookId) {
            window.location.hash = "#books";
            return;
        }
        const id = BookDetailsPage.bookId;

        BookDetailsPage.loadBook();
        BookDetailsPage.loadOpenLibrary();
        BookDetailsPage.loadReviews();

        $("#details-borrow").off("click").on("click", function () {
            Utils.borrowBook(id, BookDetailsPage.loadBook);
        });
        $("#review-form").off("submit").on("submit", function (event) {
            event.preventDefault();
            BookDetailsPage.saveReview(Utils.formData("#review-form"));
        });
        $("#review-delete").off("click").on("click", function () {
            BookDetailsPage.deleteReview(BookDetailsPage.myReview.id);
        });
        $("#reviews-list").off("click").on("click", ".btn-delete-review", function () {
            BookDetailsPage.deleteReview($(this).data("id"));
        });

        // admin only
        $("#details-edit").off("click").on("click", function () {
            localStorage.setItem("admin_edit_book_id", id);       // the admin panel opens the edit form
            window.location.hash = "#admin";
        });
        $("#details-delete").off("click").on("click", function () {
            if (!confirm("Delete this book? This cannot be undone.")) return;
            RestClient.delete("books/" + id, function () {
                toastr.success("Book deleted.");
                window.location.hash = "#books";
            });
        });
    },

    loadBook: function () {
        RestClient.get("books/" + BookDetailsPage.bookId, function (book) {
            $("#details-title").text(book.title);
            $("#details-author").text(book.author_name);
            $("#details-badges").html('<span class="badge text-bg-secondary">' + Utils.escape(book.category_name) + "</span> "
                + Utils.availabilityBadge(book));
            $("#details-description").text(book.description || "No description.");
            $("#details-meta").text([book.published_year ? "Published " + book.published_year : "", book.isbn ? "ISBN " + book.isbn : ""]
                .filter(Boolean).join(" · "));
            $("#details-borrow").prop("disabled", Number(book.is_available) !== 1)
                .text(Number(book.is_available) === 1 ? "Borrow this book" : "Currently borrowed");
        }, function (message) {
            toastr.error(message);                                 // "Book not found."
            window.location.hash = "#books";
        });
    },

    /** External API: our backend asks Open Library and returns only what the page needs. */
    loadOpenLibrary: function () {
        $("#openlibrary-loading").removeClass("d-none");
        $("#openlibrary-info, #openlibrary-error").addClass("d-none");
        $("#details-cover").html('<span class="text-muted">No cover</span>');

        RestClient.get("books/" + BookDetailsPage.bookId + "/openlibrary", function (info) {
            $("#openlibrary-loading").addClass("d-none");
            $("#openlibrary-info").removeClass("d-none");
            $("#openlibrary-publish-date").text(info.publish_date || "–");
            $("#openlibrary-publishers").text(info.publishers.length ? info.publishers.join(", ") : "–");
            $("#openlibrary-pages").text(info.number_of_pages || "–");
            $("#openlibrary-subjects").html(info.subjects.length
                ? info.subjects.map(s => '<span class="badge text-bg-light border text-dark me-1 mb-1">' + Utils.escape(s) + "</span>").join("")
                : '<span class="text-muted">–</span>');
            $("#openlibrary-link").attr("href", info.openlibrary_url || "https://openlibrary.org")
                .toggleClass("d-none", !info.openlibrary_url);
            if (info.cover_url) {
                $("#details-cover").removeClass("py-5").html('<img src="' + Utils.escape(info.cover_url)
                    + '" alt="Cover of ' + Utils.escape(info.title) + '" class="img-fluid rounded">');
            }
        }, function (message) {
            // 503 (Open Library is down) or 404 (unknown ISBN): the rest of the page keeps working
            $("#openlibrary-loading").addClass("d-none");
            $("#openlibrary-error").removeClass("d-none").text(message);
        });
    },

    loadReviews: function () {
        const user = Auth.getUser();
        RestClient.get("books/" + BookDetailsPage.bookId + "/reviews", function (reviews) {
            BookDetailsPage.myReview = reviews.find(r => Number(r.user_id) === Number(user.id)) || null;

            if (reviews.length) {
                const average = reviews.reduce((sum, r) => sum + Number(r.rating), 0) / reviews.length;
                $("#reviews-summary").text(average.toFixed(1) + " / 5 (" + reviews.length + " review" + (reviews.length === 1 ? "" : "s") + ")");
            } else {
                $("#reviews-summary").text("No reviews yet");
            }

            $("#reviews-list").html(reviews.map(function (r) {
                const canDelete = Auth.isAdmin() || Number(r.user_id) === Number(user.id);   // own review or moderation
                return `
                  <div class="col-12 col-lg-6">
                    <article class="card h-100 shadow-sm">
                      <div class="card-body">
                        <div class="d-flex justify-content-between gap-3 mb-2">
                          <h3 class="h6 mb-0">${Utils.escape(r.first_name + " " + r.last_name)}</h3>
                          <span class="text-muted small">${Utils.formatDate(r.created_at)}</span>
                        </div>
                        <p class="text-warning mb-2" aria-label="${r.rating} out of 5 stars">${r.rating} / 5</p>
                        <p class="mb-2">${Utils.escape(r.comment || "")}</p>
                        ${canDelete ? `<button type="button" class="btn btn-sm btn-outline-danger btn-delete-review" data-id="${r.id}">Delete</button>` : ""}
                      </div>
                    </article>
                  </div>`;
            }).join(""));

            // one review per user and book: if I already wrote one, the form edits it
            if (BookDetailsPage.myReview) {
                $("#review-form-title").text("Edit your review");
                $("#review-submit").text("Save changes");
                $("#review-delete").removeClass("d-none");
                Utils.fillForm("#review-form", { rating: BookDetailsPage.myReview.rating, comment: BookDetailsPage.myReview.comment });
            } else {
                $("#review-form-title").text("Write a review");
                $("#review-submit").text("Submit review");
                $("#review-delete").addClass("d-none");
                $("#review-form")[0].reset();
            }
        });
    },

    saveReview: function (review) {
        const done = function () {
            toastr.success("Review saved.");
            BookDetailsPage.loadReviews();
        };
        if (BookDetailsPage.myReview) {
            RestClient.put("reviews/" + BookDetailsPage.myReview.id, review, done);
        } else {
            review.book_id = BookDetailsPage.bookId;               // the user id comes from the token
            RestClient.post("reviews", review, done);              // 400: "Only books you have borrowed can be reviewed..."
        }
    },

    deleteReview: function (id) {
        if (!confirm("Delete this review?")) return;
        RestClient.delete("reviews/" + id, function () {
            toastr.success("Review deleted.");
            BookDetailsPage.loadReviews();
        });
    }
};