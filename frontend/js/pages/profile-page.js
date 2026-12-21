/*
 * Profile: GET /auth/me and PUT /auth/me (name and password; the e-mail and the role cannot be changed).
 */
const ProfilePage = {
    init: function () {
        RestClient.get("auth/me", ProfilePage.show);

        $("#profile-form").off("submit").on("submit", function (event) {
            event.preventDefault();
            RestClient.put("auth/me", Utils.formData("#profile-form"), function (user) {
                ProfilePage.show(user);
                $("#navbar-user-name").text(user.first_name + " " + user.last_name);
                toastr.success("Profile saved.");
            });
        });

        $("#password-form").off("submit").on("submit", function (event) {
            event.preventDefault();
            RestClient.put("auth/me", Utils.formData("#password-form"), function () {
                $("#password-form")[0].reset();
                toastr.success("Password changed.");
            });
        });
    },

    show: function (user) {
        $("#profile-name").text(user.first_name + " " + user.last_name);
        $("#profile-email-text").text(user.email);
        $("#profile-role").text(user.role);
        $("#profile-member-since").text("Member since: " + Utils.formatDate(user.created_at));
        Utils.fillForm("#profile-form", { first_name: user.first_name, last_name: user.last_name, email: user.email });
    }
};