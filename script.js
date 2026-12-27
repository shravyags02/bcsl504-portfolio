(function () {
  var activeFilter = "all";
  var eventsBound = false;

  function setItemOpen(item, open) {
    if (!item) return;
    item.classList.toggle("open", open);

    var btn = item.querySelector(".acc-btn");
    var panel = item.querySelector(".acc-panel");
    var sign = item.querySelector(".acc-sign");

    if (btn) btn.setAttribute("aria-expanded", String(open));
    if (panel) panel.style.display = open ? "block" : "none";
    if (sign) sign.textContent = open ? "−" : "+";
  }

  function applyCertFilters() {
    var list = document.getElementById("certList");
    if (!list) return;

    var searchInput = document.getElementById("certSearch");
    var countEl = document.getElementById("certCount");
    var emptyEl = document.getElementById("certEmpty");

    var query = (searchInput && searchInput.value ? searchInput.value : "")
      .trim()
      .toLowerCase();
    var items = Array.prototype.slice.call(list.querySelectorAll(".acc-item"));
    var visible = 0;

    items.forEach(function (item) {
      var category = (item.getAttribute("data-category") || "").toLowerCase();
      var text = (item.textContent || "").toLowerCase();
      var matchesCategory = activeFilter === "all" || category === activeFilter;
      var matchesQuery = !query || text.indexOf(query) !== -1;
      var show = matchesCategory && matchesQuery;

      item.classList.toggle("is-hidden", !show);
      if (show) visible += 1;
    });

    if (countEl) {
      countEl.textContent =
        "Showing " + visible + (visible === 1 ? " credential" : " credentials");
    }
    if (emptyEl) {
      emptyEl.classList.toggle("show", visible === 0);
    }
  }

  function syncCertPanels() {
    var items = document.querySelectorAll("#certList .acc-item");
    for (var i = 0; i < items.length; i += 1) {
      var item = items[i];
      setItemOpen(item, item.classList.contains("open"));
    }
  }

  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
    } catch (_) {}
    document.body.removeChild(ta);
  }

  function copyCredentialText(text, onDone) {
    if (navigator.clipboard && window.isSecureContext && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onDone).catch(function () {
        fallbackCopy(text);
        onDone();
      });
    } else {
      fallbackCopy(text);
      onDone();
    }
  }

  function generateResumePdf() {
    var jsPDFRef = window.jspdf && window.jspdf.jsPDF;
    if (!jsPDFRef) {
      alert("PDF library is still loading. Please check your internet connection and try again.");
      return;
    }

    var doc = new jsPDFRef({ unit: "mm", format: "a4" });
    var left = 18;
    var width = 174;
    var y = 20;

    function section(title) {
      y += 5;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.text(title.toUpperCase(), left, y);
      y += 1.5;
      doc.setDrawColor(8, 8, 8);
      doc.setLineWidth(0.35);
      doc.line(left, y, left + width, y);
      y += 5.5;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.8);
    }

    function addLine(text) {
      var wrapped = doc.splitTextToSize(text, width);
      doc.text(wrapped, left, y);
      y += wrapped.length * 5;
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(19);
    doc.text("SHRAVYA G S", left, y);
    y += 6.5;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("Computer Science Engineering Student | Aspiring Software Engineer", left, y);
    y += 5;
    doc.setFontSize(9);
    doc.text(
      "Shivamogga, Karnataka, India  |  linkedin.com/in/shravya-g-s-60b26232a  |  [Add Email]",
      left,
      y
    );
    y += 4;

    section("Education");
    addLine(
      "PES Institute of Technology & Management, Shivamogga — B.E. in Computer Science & Engineering (Sep 2024 – Present)"
    );
    addLine("Jnanadeepa Senior Secondary School — Secondary & Senior Secondary Education (Jun 2011 – Mar 2022)");

    section("Technical Skills");
    addLine("Languages: C, Java, Python");
    addLine("Web & Frontend: HTML5, CSS3, JavaScript, jQuery, PHP");
    addLine("Core Concepts: Data Structures, DBMS, Problem Solving, Creative Problem Solving");

    section("Publication");
    addLine("Scholarly Research Journal for Interdisciplinary Studies (Vol-13/90, Jan–Feb 2026)");
    addLine("Published: 2026-01-17  |  ISSN: 2278-8808  |  DOI: 10.5281/zenodo.18278881");
    addLine("Official URL: https://www.srjis.com/issues_data/280");
    addLine("Title: Exploring the Role of Artificial Intelligence in Enhancing Classroom Education");

    section("Certifications");
    addLine("Programming in Java — NPTEL (IIT Kharagpur), Apr 2026 | ID: NPTEL26CS36S865500214");
    addLine("Soft Skills Development — NPTEL (IIT Kharagpur), Apr 2026 | ID: NPTEL26HS54S668200275");
    addLine("Database Management Systems (DBMS) — NPTEL (IIT Kharagpur), Jul 2026 | ID: NPTEL26CS117S468300217");

    section("Bio-data");
    addLine("Nationality: Indian  |  Languages: English, Kannada, Hindi  |  Location: Shivamogga, Karnataka");

    doc.save("Shravya_GS_Resume.pdf");
  }

  function bindEvents() {
    if (eventsBound) return;
    eventsBound = true;

    document.addEventListener("click", function (e) {
      var target = e.target;
      if (!target || !target.closest) return;

      var menuBtn = target.closest(".menu-btn");
      if (menuBtn) {
        var nav = document.querySelector(".nav-links");
        if (nav) {
          var navOpen = nav.classList.toggle("open");
          menuBtn.setAttribute("aria-expanded", String(navOpen));
          menuBtn.textContent = navOpen ? "CLOSE" : "MENU";
        }
        return;
      }

      var filterBtn = target.closest(".filter-btn");
      if (filterBtn) {
        activeFilter = (filterBtn.getAttribute("data-filter") || "all").toLowerCase();
        var filterBtns = document.querySelectorAll(".filter-btn");
        for (var i = 0; i < filterBtns.length; i += 1) {
          filterBtns[i].classList.toggle("active", filterBtns[i] === filterBtn);
        }
        applyCertFilters();
        return;
      }

      var copyBtn = target.closest(".copy-id-btn");
      if (copyBtn) {
        e.stopPropagation();
        var row = copyBtn.closest(".acc-item");
        var idEl = row ? row.querySelector(".cred-id") : null;
        var value = idEl ? idEl.textContent.trim() : "";
        var prev = copyBtn.textContent;
        copyCredentialText(value, function () {
          copyBtn.textContent = "Copied";
          setTimeout(function () {
            copyBtn.textContent = prev;
          }, 1200);
        });
        return;
      }

      var accBtn = target.closest(".acc-btn");
      if (accBtn) {
        var item = accBtn.closest(".acc-item");
        if (item) {
          setItemOpen(item, !item.classList.contains("open"));
        }
        return;
      }

      if (target.closest("#expandAllCerts")) {
        var visibleItems = document.querySelectorAll("#certList .acc-item:not(.is-hidden)");
        for (var j = 0; j < visibleItems.length; j += 1) {
          setItemOpen(visibleItems[j], true);
        }
        return;
      }

      if (target.closest("#collapseAllCerts")) {
        var allItems = document.querySelectorAll("#certList .acc-item");
        for (var k = 0; k < allItems.length; k += 1) {
          setItemOpen(allItems[k], false);
        }
        return;
      }

      if (target.closest("#downloadPdfBtn")) {
        generateResumePdf();
        return;
      }

      if (target.closest("#backToTop")) {
        e.preventDefault();
        if (window.jQuery) {
          window.jQuery("html, body").animate({ scrollTop: 0 }, 350);
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }
    });

    document.addEventListener("input", function (e) {
      if (e.target && e.target.id === "certSearch") {
        applyCertFilters();
      }
    });
  }

  function init() {
    bindEvents();
    syncCertPanels();
    applyCertFilters();
  }

  if (window.jQuery) {
    window.jQuery(init);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.addEventListener("pageshow", function () {
    syncCertPanels();
    applyCertFilters();
  });
})();