<?php
/**
 * Loans
 *  - admins: everything (all loans, borrow for anybody, change dates, delete)
 *  - users: see and return ONLY their own loans, borrow only for themselves
 *  The ownership checks are business rules -> they live in LoanService (check_owner).
 */

// Same URL, different data: an admin gets all loans (or ?user_id=2), a user only their own
Flight::route('GET /loans', function () {
    $user_id = Flight::request()->query['user_id'] ?? null;
    Flight::json(Flight::loan_service()->get_for_user(Flight::get('user'), $user_id));
});

Flight::route('GET /loans/@id:[0-9]+', function ($id) {
    Flight::json(Flight::loan_service()->get_by_id_for($id, Flight::get('user')));
});

/** Borrow a book. Body: { "book_id": 4 } – users borrow for themselves; an admin may also send "user_id". */
Flight::route('POST /loans', function () {
    $data = Flight::request()->data->getData();
    Flight::json(Flight::loan_service()->add($data, Flight::get('user')), 201);
});

/** Change the dates of a loan (e.g. extend it). Body: { "due_date": "2026-12-20" } */
Flight::route('PUT /loans/@id:[0-9]+', function ($id) {
    $data = Flight::request()->data->getData();
    Flight::json(Flight::loan_service()->update($data, $id));
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

// PUT /loans/5/return – the book is returned today
Flight::route('PUT /loans/@id:[0-9]+/return', function ($id) {
    Flight::json(Flight::loan_service()->return_loan($id, Flight::get('user')));
});

Flight::route('DELETE /loans/@id:[0-9]+', function ($id) {
    Flight::loan_service()->delete($id);
    Flight::json(['message' => 'Loan deleted.']);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));