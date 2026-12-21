/*
 * Application bootstrap: our own small SPA router.
 *
 * Every view (views/*.html) is loaded once into its own <section>. The URL hash decides which one is shown.
 * Every time a view is shown, we check who may open it and call the init() of its page script,
 * which loads fresh data from the API with AJAX.
 */
(function ($) {
  "use strict";

  var viewFiles = {
    home: "home.html",
    books: "books.html",
    "book-details": "book-details.html",
    "my-loans": "my-loans.html",
    profile: "profile.html",
    admin: "admin.html",
    login: "login.html",
    register: "register.html"
  };

  // view -> page script with an init() function (js/pages/*.js)
  var pages = {
    home: HomePage,
    books: BooksPage,
    "book-details": BookDetailsPage,
    "my-loans": MyLoansPage,
    profile: ProfilePage,
    admin: AdminPage,
    login: LoginPage,
    register: RegisterPage
  };

  var PUBLIC_VIEWS = ["login", "register"];   // no login needed
  var ADMIN_VIEWS = ["admin"];                // admins only

  var loadedViews = {};
  var loadingViews = {};
  var viewSections = {};

  function getViewName() {
    var viewName = window.location.hash.substring(1);
    return viewFiles[viewName] ? viewName : "home";
  }

  function updateActiveLink(viewName) {
    $(".navbar .nav-link").removeClass("active").attr("aria-current", null);
    $('.navbar .nav-link[href="#' + viewName + '"]')
      .addClass("active")
      .attr("aria-current", "page");
  }

  /** The navbar and every .admin-only / .logged-in-only element depend on the logged-in user (see theme.css). */
  function updateLayout() {
    var user = Auth.getUser();
    $("body")
      .toggleClass("logged-in", user !== null)
      .toggleClass("role-admin", user !== null && user.role === Constants.ADMIN_ROLE);
    $("#navbar-user-name").text(user ? user.first_name + " " + user.last_name : "");
  }

  /** Is the current user allowed to see this view? If not, send them somewhere else. */
  function canOpen(viewName) {
    if (PUBLIC_VIEWS.includes(viewName)) {
      if (Auth.isLoggedIn()) {                 // already logged in -> no login page
        window.location.hash = "#home";
        return false;
      }
      return true;
    }
    if (!Auth.isLoggedIn()) {
      window.location.hash = "#login";
      return false;
    }
    if (ADMIN_VIEWS.includes(viewName) && !Auth.isAdmin()) {
      toastr.error("This page is only available to administrators.", "Access denied");
      window.location.hash = "#home";
      return false;
    }
    return true;
  }

  function showView(viewName) {
    updateLayout();
    if (!canOpen(viewName)) {
      return;                                  // the hash changed -> route() runs again
    }
    $(".borrowd-view").addClass("d-none");
    $("#" + viewName + "-view").removeClass("d-none");
    updateActiveLink(viewName);
    $("#mainNavbar").removeClass("show");      // close the mobile menu
    window.scrollTo({ top: 0, behavior: "auto" });
    pages[viewName].init();                    // load fresh data for this view
  }

  function allViewsFinished() {
    return Object.keys(viewFiles).every(function (viewName) {
      return loadedViews[viewName];
    });
  }

  function loadView(viewName) {
    if (loadedViews[viewName]) {
      if (allViewsFinished()) {
        showView(getViewName());
      }
      return;
    }

    if (loadingViews[viewName]) {
      return;
    }

    loadingViews[viewName] = true;
    viewSections[viewName] = $("<section>", {
      id: viewName + "-view",
      class: "borrowd-view d-none"
    }).appendTo("#app");

    $.get("../views/" + viewFiles[viewName])
      .done(function (viewContent) {
        viewSections[viewName].html(viewContent);
        loadedViews[viewName] = true;
        loadingViews[viewName] = false;
        if (allViewsFinished()) {
          showView(getViewName());
        }
      })
      .fail(function () {
        viewSections[viewName].html(
          '<div class="alert alert-danger" role="alert">This page could not be loaded. Please refresh the page.</div>'
        );
        console.error("Unable to load view:", viewFiles[viewName]);
        loadedViews[viewName] = true;
        loadingViews[viewName] = false;
        if (allViewsFinished() && getViewName() === viewName) {
          showView(viewName);
        }
      });
  }

  function route() {
    var viewName = getViewName();

    if (!window.location.hash) {
      window.location.hash = "home";
      return;
    }

    loadView(viewName);
  }

  toastr.options = { positionClass: "toast-bottom-right", timeOut: 3500 };

  $(window).on("hashchange", route);
  $(function () {
    $("#logout-link").on("click", function (event) {
      event.preventDefault();
      Auth.logout();
    });
    route();
    $.each(viewFiles, function (viewName) {
      loadView(viewName);
    });
  });
})(jQuery);