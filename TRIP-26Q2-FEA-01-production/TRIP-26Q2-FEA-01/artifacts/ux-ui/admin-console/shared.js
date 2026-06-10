(function () {
      var currentPath = window.location.pathname.split('/').pop() || 'admin-dashboard.html';
      var links = document.querySelectorAll('.nav-link');

      links.forEach(function (link) {
        var page = link.getAttribute('data-page');
        if (page === currentPath) {
          link.classList.add('active');
          link.setAttribute('aria-current', 'page');
        } else {
          link.classList.remove('active');
          link.removeAttribute('aria-current');
        }
      });
    })();