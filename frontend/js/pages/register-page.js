/*
 * Register page: POST /auth/register – the new user is logged in right away.
 */
const RegisterPage = {
    init: function () {
        $("#register-form").off("submit").on("submit", function (event) {
            event.preventDefault();
            const data = Utils.formData("#register-form");

            RestClient.post("auth/register", data, function (response) {
                Auth.saveToken(response.token);
                $("#register-form")[0].reset();
                toastr.success("Welcome to BorrowD, " + response.user.first_name + "!");
                window.location.hash = "#home";
            }, function (message) {
                toastr.error(message);                   // e.g. "An account with the e-mail ... already exists."
            });
        });
    }
};