<?php
require __DIR__ . '/vendor/autoload.php';

if (!file_exists(__DIR__ . '/config/config.php')) {
    http_response_code(500);
    exit('Missing backend/config/config.php – copy config.example.php to config.php and set your values.');
}

require_once __DIR__ . '/rest/services/AuthorService.php';
require_once __DIR__ . '/rest/services/CategoryService.php';
require_once __DIR__ . '/rest/services/BookService.php';
require_once __DIR__ . '/rest/services/UserService.php';
require_once __DIR__ . '/rest/services/LoanService.php';
require_once __DIR__ . '/rest/services/ReviewService.php';
require_once __DIR__ . '/rest/services/OpenLibraryService.php';
require_once __DIR__ . '/rest/services/AuthService.php';

require_once __DIR__ . '/middleware/AuthMiddleware.php';
require_once __DIR__ . '/middleware/RequestLogMiddleware.php';
require_once __DIR__ . '/middleware/ErrorMiddleware.php';
require_once __DIR__ . '/middleware/RoleMiddleware.php';
require_once __DIR__ . '/utils/Roles.php';

// Register every service once
Flight::register('author_service', 'AuthorService');
Flight::register('category_service', 'CategoryService');
Flight::register('book_service', 'BookService');
Flight::register('user_service', 'UserService');
Flight::register('loan_service', 'LoanService');
Flight::register('review_service', 'ReviewService');
Flight::register('openlibrary_service', 'OpenLibraryService');
Flight::register('auth_service', 'AuthService');

/* ---------- Global middleware ---------- */

// 1. Request logging: every request -> logs/info.log
$request_logger = new RequestLogMiddleware();
Flight::before('start', function () use ($request_logger) {
    $request_logger->before();
});

// 2. Error handling: every unhandled exception > JSON response
$error_handler = new ErrorMiddleware();
Flight::map('error', [$error_handler, 'handle']);
Flight::map('notFound', [$error_handler, 'not_found']);

/* ---------- Public routes ---------- */

Flight::route('GET /', function () {
    Flight::json(['app' => 'BorrowD API', 'message' => 'The backend is running.', 'docs' => 'public/v1/docs/']);
});
require_once __DIR__ . '/rest/routes/AuthRoutes.php';

/* ---------- Protected routes ---------- */
Flight::group('', function () {
    require_once __DIR__ . '/rest/routes/AuthorRoutes.php';
    require_once __DIR__ . '/rest/routes/CategoryRoutes.php';
    require_once __DIR__ . '/rest/routes/BookRoutes.php';
    require_once __DIR__ . '/rest/routes/UserRoutes.php';
    require_once __DIR__ . '/rest/routes/LoanRoutes.php';
    require_once __DIR__ . '/rest/routes/ReviewRoutes.php';
    require_once __DIR__ . '/rest/routes/OpenLibraryRoutes.php';
}, [new AuthMiddleware()]);

Flight::start();