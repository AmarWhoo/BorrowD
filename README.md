# BorrowD

BorrowD is a book lending web application. Users browse the library catalogue, borrow and return books and review the books they have read. Admins manage the catalogue, loans, users and reviews.

## Technology stack
- Frontend: HTML, CSS, JavaScript, jQuery, Bootstrap 5, Toastr (single-page application)
- Backend: PHP, FlightPHP (REST API), PDO, MySQL
- Authentication: JWT (firebase/php-jwt)
- API documentation: OpenAPI (swagger-php) with Swagger UI

## Entities and relationships
- **Users**: have many loans and many reviews
- **Authors**: have many books
- **Categories**: have many books
- **Books**: belong to one author and one category; have many loans and reviews
- **Loans**: connect a user and a book (borrowed on, due date, returned on)
- **Reviews**: a user's rating and comment for a book

## Roles and permissions

| Resource | user | admin |
| --- | --- | --- |
| Books, authors, categories | read | create, read, update, delete |
| Loans | own loans only: see, borrow, return | all loans: create for any user, change due date, return, delete |
| Reviews | read all; write, edit and delete own | read all, delete any |
| Users | own account only (profile page) | create, read, update, delete (not their own account) |

The backend checks every rule: a request without a valid token gets 401, a request with the wrong role or for someone else's loan or review gets 403. The frontend only hides the buttons a user cannot use.

## Test accounts

| Role | Email | Password |
| --- | --- | --- |
| admin | admin@library.ba | admin123 |
| user | amar@library.ba | user123 |
| user | lejla@library.ba | user123 |

## External API
BorrowD uses the [Open Library API](https://openlibrary.org/developers/api) (no API key needed).

On the book details page, the backend looks up the book's ISBN on Open Library and the page shows the cover, publish date, publishers, number of pages and subjects. Endpoint: `GET /books/{id}/openlibrary`.

If Open Library does not answer within the timeout, the backend writes the error to the error log and returns 503 with a short message. The page shows that message and the rest of the application keeps working.

## API documentation
Swagger UI: `http://localhost/BorrowD/backend/public/v1/docs/`

To try protected endpoints, send `POST /auth/login`, copy the `token` from the answer, click **Authorize** and paste the token.

## Logs
- `backend/logs/info.log`: every request (time, method, route, status, user, role, duration), successful logins and registrations, Open Library calls
- `backend/logs/error.log`: unhandled exceptions and database errors, failed logins, every 401 and 403, Open Library failures

Log files are not committed to Git.