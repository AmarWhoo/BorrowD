<?php
/**
 * Reviews
 *  - every logged-in user may read all reviews
 *  - the author of a new review is always the logged-in user
 *  - users edit and delete only their own reviews; admins may delete any review (moderation)
 */
Flight::route('GET /reviews', function () {
    Flight::json(Flight::review_service()->get_all());
});

Flight::route('GET /reviews/@id:[0-9]+', function ($id) {
    Flight::json(Flight::review_service()->get_by_id($id));
});

/** Body: { "book_id": 3, "rating": 4, "comment": "A frightening classic." } – the user comes from the token. */
Flight::route('POST /reviews', function () {
    $data = Flight::request()->data->getData();
    Flight::json(Flight::review_service()->add($data, Flight::get('user')), 201);
});

/** Only the rating and the comment can be changed. Body: { "rating": 5, "comment": "..." } */
Flight::route('PUT /reviews/@id:[0-9]+', function ($id) {
    $data = Flight::request()->data->getData();
    Flight::json(Flight::review_service()->update($data, $id, Flight::get('user')));
});

Flight::route('DELETE /reviews/@id:[0-9]+', function ($id) {
    Flight::review_service()->delete($id, Flight::get('user'));
    Flight::json(['message' => 'Review deleted.']);
});