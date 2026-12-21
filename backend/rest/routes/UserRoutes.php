<?php
/**
 * Users: admins only. A regular user manages their own account with GET/PUT /auth/me.
 */
Flight::route('GET /users', function () {
    Flight::json(Flight::user_service()->get_all());
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('GET /users/@id:[0-9]+', function ($id) {
    Flight::json(Flight::user_service()->get_by_id($id));
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

/** Body: { "first_name": "Emina", "last_name": "Begić", "email": "emina@library.ba", "password": "secret123", "role": "user" } */
Flight::route('POST /users', function () {
    $data = Flight::request()->data->getData();
    Flight::json(Flight::user_service()->add($data), 201);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('PUT /users/@id:[0-9]+', function ($id) {
    $data = Flight::request()->data->getData();
    Flight::json(Flight::user_service()->update($data, $id));
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('DELETE /users/@id:[0-9]+', function ($id) {
    Flight::user_service()->delete($id, Flight::get('user'));
    Flight::json(['message' => 'User deleted.']);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

// the loans of one user (admins; a user sees their own loans with GET /loans)
Flight::route('GET /users/@id:[0-9]+/loans', function ($id) {
    Flight::json(Flight::loan_service()->get_by_user($id));
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));