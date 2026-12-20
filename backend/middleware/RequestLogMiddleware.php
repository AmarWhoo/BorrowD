<?php
require_once __DIR__ . '/../utils/Logger.php';

class RequestLogMiddleware
{
    public function before()
    {
        $start = microtime(true);

        register_shutdown_function(function () use ($start) {
            $request = Flight::request();
            $user = Flight::has('user') ? Flight::get('user') : null;

            Logger::info(sprintf(
                '%s %s %d user=%s role=%s %dms',
                $request->method,
                parse_url($request->url, PHP_URL_PATH),
                http_response_code(),
                $user['id'] ?? '-',
                $user['role'] ?? '-',
                round((microtime(true) - $start) * 1000)
            ));
        });
    }
}