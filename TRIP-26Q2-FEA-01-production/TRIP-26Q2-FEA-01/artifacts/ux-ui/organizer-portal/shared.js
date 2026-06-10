(function () {
      var path = window.location.pathname.split('/').pop() || 'organizer-dashboard.html';
      var links = document.querySelectorAll('a[href^="./"]');

      links.forEach(function (link) {
        var href = link.getAttribute('href').replace('./', '');
        if (href === path) {
          link.classList.add('is-active');
        }
      });
    })();