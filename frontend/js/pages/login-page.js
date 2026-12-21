/*
 * Login page: POST /auth/login, then keep the token in localStorage.
 */
const LoginPage = {
    init: function () {
        $("#login-form").off("submit").on("submit", function (event) {
            event.preventDefault();                       // no page reload!
            const credentials = Utils.formData("#login-form");

            RestClient.post("auth/login", credentials, function (response) {
                Auth.saveToken(response.token);
                $("#login-form")[0].reset();
                toastr.success("Welcome back, " + response.user.first_name + "!");
                window.location.hash = response.user.role === Constants.ADMIN_ROLE ? "#admin" : "#home";
            }, function (message) {
                toastr.error(message);                   // "Invalid email or password."
            });
        });
    }
};