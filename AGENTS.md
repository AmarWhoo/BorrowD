# AGENTS.md

## Project
- BorrowD: a book lending web application where users browse a library catalogue, borrow and return books, and review the books they have read, while administrators manage the catalogue and all loans.
- Roles: admin, user.
- Entities: users, books, authors, categories, loans, reviews.

## Technology stack
- Frontend: HTML, CSS, JavaScript, jQuery, Bootstrap 5, Toastr, single-page application (SPA), Fonts: Lora and Nunito (Google Fonts)
- Backend: PHP with FlightPHP (REST API), PDO, MySQL, firebase/php-jwt for JWT, swagger-php for the OpenAPI documentation
- External API: Open Library
- Local server: XAMPP

## Folder structure
- frontend/: html/ (index.html, the SPA entry point), views/ (one HTML file per view), css/ (styles.css from the template, theme.css with our theme), assets/ (template assets)
- frontend/js/: config.js (API URL), auth.js (token in localStorage), rest-client.js (all AJAX calls), utils.js (helpers), app.js (router), pages/ (one script per view with an init() function)
- backend/: index.php (registers services, middleware and routes), rest/routes/, rest/services/, rest/dao/, middleware/, utils/ (Logger, Roles, Validator, exceptions), config/, logs/, public/v1/docs/ (Swagger)
- docs/: AI_LOG.md, erd.png and other documentation

## Frontend rules
- Each view is in its own file in frontend/views/ and has its own script in frontend/js/pages/.
- Only RestClient (rest-client.js) calls $.ajax. Pages call RestClient.get/post/put/delete.
- No hard-coded data in the views: everything comes from the API.
- Text from the database is escaped with Utils.escape() before it is put into HTML.
- Elements for admins only get the class admin-only; logged-in-only and logged-out-only work the same way.
  Hiding is only for the user experience – the backend always checks permissions again.
- Use Bootstrap 5 classes; avoid inline styles.

## Backend rules
- Requests go: route -> service -> DAO -> database.
- Only services call DAO classes. Routes never call DAO classes directly.
- All SQL uses PDO prepared statements.
- Routes return JSON with correct HTTP status codes.
- Errors are thrown as exceptions (ValidationException 400, UnauthorizedException 401, ForbiddenException 403, NotFoundException 404). ErrorMiddleware turns them into JSON. Never use Flight::halt() for errors.

## Authentication and authorization
- Only POST /auth/register and POST /auth/login are public. Every other route is in the protected group in index.php (AuthMiddleware).
- Admin-only routes get ->addMiddleware(new RoleMiddleware([Roles::ADMIN])). Use the Roles constants, never role strings.
- "Own only" rules (loans, reviews) are checked in the service with check_owner(); the route passes Flight::get('user').
- user_id and role always come from the token, never from the request body.
- Every new route needs a decision: public, every logged-in user, admins only, or owner only.

## Logging
- Use Logger::info() and Logger::error() (backend/utils/Logger.php).
- Never write passwords, tokens or the JWT secret into a log.

## Conventions
- PHP classes: PascalCase (UserService, UserDao). Files are named after the class.
- PHP variables, functions and methods: snake_case, as in the lecture project (get_by_id, $current_user).
- JavaScript variables and functions: camelCase. JavaScript page objects: PascalCase (BooksPage).
- Database tables and columns: snake_case.

## Rules for AI assistants
- Follow the lab documents and the lecture project of the course wherever possible.
- Do not add new libraries or frameworks without asking me first.
- Do not change the database schema without asking me first.
- Never put passwords, keys or secrets in code; they belong in backend/config/config.php,
  which is not committed. Update config.example.php instead.
- Do not edit files in backend/logs/.
- Make small changes and explain what you changed and why.