(function () {
      var path = window.location.pathname || "";
      var currentPage = path.split("/").pop() || "home.html";
      var links = document.querySelectorAll(".nav-link");

      links.forEach(function (link) {
        var page = link.getAttribute("data-page");
        if (page === currentPage || (currentPage === "" && page === "home.html")) {
          link.classList.add("active");
          link.setAttribute("aria-current", "page");
        }
      });
    })();