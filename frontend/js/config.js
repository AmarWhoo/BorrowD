/*
 * Frontend configuration.
 *
 * The backend folder lives next to the frontend folder:
 *   http://localhost/AmarCajdric/BorrowD/frontend/html/index.html -> http://localhost/AmarCajdric/BorrowD/backend/
 * so the API URL is calculated from the current page – no editing needed after deployment.
 */
const Constants = {
    API_BASE_URL: window.location.origin + window.location.pathname.replace(/frontend\/.*$/, "backend/"),
    ADMIN_ROLE: "admin",
    USER_ROLE: "user",
    TOKEN_KEY: "borrowd_token"
};