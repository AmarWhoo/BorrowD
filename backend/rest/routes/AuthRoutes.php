<?php

/** Body: { "first_name": "Emina", "last_name": "Begić", "email": "emina@library.ba", "password": "secret123", "password_confirm": "secret123" } */
Flight::route('POST /auth/register', function () {
    $data = Flight::request()->data->getData();
    Flight::json(Flight::auth_service()->register($data), 201);
});

/** Body: { "email": "amar@library.ba", "password": "user123" } */
Flight::route('POST /auth/login', function () {
    $data = Flight::request()->data->getData();
    Flight::json(Flight::auth_service()->login($data));
});

Flight::route('GET /auth/me', function () {
    Flight::json(Flight::auth_service()->get_profile(Flight::get('user')['id']));
})->addMiddleware(new AuthMiddleware());

/** Body: { "first_name": "Amar", "last_name": "Hodžić", "password": "newpass123", "password_confirm": "newpass123" } */
Flight::route('PUT /auth/me', function () {
    $data = Flight::request()->data->getData();
    Flight::json(Flight::auth_service()->update_profile(Flight::get('user')['id'], $data));
})->addMiddleware(new AuthMiddleware());