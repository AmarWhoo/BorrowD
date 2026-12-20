<?php
require_once __DIR__ . '/../../utils/exceptions.php';
require_once __DIR__ . '/../../utils/Validator.php';
require_once __DIR__ . '/../../utils/Logger.php';
require_once __DIR__ . '/../dao/BookDao.php';

/**
 * External API: Open Library (https://openlibrary.org/dev/docs/api/books).
 */

class OpenLibraryService
{
    private const CONNECT_TIMEOUT = 3;
    private const MAX_SUBJECTS = 8;
    private $book_dao;

    public function __construct($book_dao = null)
    {
        $this->book_dao = $book_dao ?? new BookDao();
    }

    public function get_book_info($book_id)
    {
        Validator::integer($book_id, 'id', 1);
        $book = $this->book_dao->get_by_id($book_id);
        if (!$book) {
            throw new NotFoundException("Book not found.");
        }
        if (empty($book['isbn'])) {
            throw new NotFoundException("'{$book['title']}' has no ISBN, so it cannot be looked up on Open Library.");
        }

        $key = 'ISBN:' . $book['isbn'];
        $data = $this->request('/api/books?' . http_build_query(['bibkeys' => $key, 'format' => 'json', 'jscmd' => 'data']));

        if (!isset($data[$key])) {
            throw new NotFoundException("No information about '{$book['title']}' was found on Open Library.");
        }
        $info = $data[$key];

        return [
            'book_id'         => (int) $book['id'],
            'isbn'            => $book['isbn'],
            'title'           => $info['title'] ?? $book['title'],
            'cover_url'       => $info['cover']['large'] ?? $info['cover']['medium'] ?? null,
            'number_of_pages' => $info['number_of_pages'] ?? null,
            'publish_date'    => $info['publish_date'] ?? null,
            'publishers'      => array_column($info['publishers'] ?? [], 'name'),
            'subjects'        => array_slice(array_column($info['subjects'] ?? [], 'name'), 0, self::MAX_SUBJECTS),
            'openlibrary_url' => $info['url'] ?? null
        ];
    }

    private function request($path)
    {
        $url = rtrim(Config::OPEN_LIBRARY_URL(), '/') . $path;
        $start = microtime(true);

        $curl = curl_init($url);
        curl_setopt_array($curl, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT => self::CONNECT_TIMEOUT,
            CURLOPT_TIMEOUT        => (int) Config::OPEN_LIBRARY_TIMEOUT(),
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_USERAGENT      => 'BorrowD/1.0 (IT 2001 student project)'
        ]);
        $body = curl_exec($curl);
        $status = curl_getinfo($curl, CURLINFO_HTTP_CODE);
        $error = curl_error($curl);
        $ms = round((microtime(true) - $start) * 1000);

        if ($body === false) {                  // timeout, no internet, DNS error ...
            $this->fail($url, "cURL error: $error ({$ms}ms)");
        }
        if ($status !== 200) {                  // Open Library answered with an error (500, 503 ...)
            $this->fail($url, "HTTP status $status ({$ms}ms)");
        }
        $data = json_decode($body, true);
        if (!is_array($data)) {                 // not JSON (e.g. an HTML error page)
            $this->fail($url, "the answer is not valid JSON ({$ms}ms)");
        }

        Logger::info("EXTERNAL API Open Library 200 {$ms}ms $url");
        return $data;
    }

    private function fail($url, $reason)
    {
        Logger::error("EXTERNAL API Open Library failed: $reason $url");
        throw new ExternalServiceException("Open Library is not available at the moment. Please try again later.");
    }
}