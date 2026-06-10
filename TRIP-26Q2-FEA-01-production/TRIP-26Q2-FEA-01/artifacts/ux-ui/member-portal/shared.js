(function () {
      var path = window.location.pathname || "";
      var currentPage = path.split("/").pop() || "member-dashboard.html";
      var links = document.querySelectorAll(".nav-link");

      links.forEach(function (link) {
        var href = link.getAttribute("href") || "";
        var targetPage = href.replace("./", "");
        if (targetPage === currentPage) {
          link.classList.add("active");
          link.setAttribute("aria-current", "page");
        }
      });
    })();