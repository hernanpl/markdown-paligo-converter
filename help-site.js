$(document).ready(function (){
    setWelcomeText();
    $(document).ajaxComplete(function () {
        setWelcomeText();
    });
    addMySonatypeLink();
});

$(document).ready(function () {
	var headings = document.querySelectorAll('h6,h7,h8,h9,h10,h11,h12');
	headings.forEach(function (heading) {
		var h4Element = document.createElement('h4');
		h4Element.innerHTML = heading.innerHTML;
		heading.parentNode.replaceChild(h4Element, heading);
	});
});

function setWelcomeText() {
    var welcomeTextDict = {
        "en": {
            title: "Welcome to the Sonatype Help Center",
            subtext: "Whether you're setting up, scaling up, or just need a quick answer, we've got you covered."
        }
    };

    for (var key in welcomeTextDict) {
        var header = $("header.portal-header[data-portal-language=" + key + "]");
        var h1 = header.find("h1");
        
        // Set the main welcome text
        h1.text(welcomeTextDict[key].title);

        // Check if subtext already exists to avoid duplicates
        if (header.find(".welcome-subtext").length === 0) {
            var subtext = $("<p class='welcome-subtext'></p>").text(welcomeTextDict[key].subtext);
            h1.after(subtext);
        }
    }
}


function addMySonatypeLink(){
    var mySonatypeLink = '<a class="my-sonatype-link" tabindex="0" href = "https://my.sonatype.com"><img src="https://help.sonatype.com/en/image/uuid-fa27c254-fe39-b491-1a9b-92871041e611.svg" alt="My Sonatype Platform Portal Link"/></a>';
    $('.navbar-header').append(mySonatypeLink);
}

$(document).ready(function (){
    var item = $('.nav-site-sidebar .active');
    if (item.length !== 0) {
        item[0].scrollIntoView();
    }
});

/*
$(document).ready(function () {
  var cloneIcon = "https://help.sonatype.com/en/image/uuid-7d392c3e-8849-4102-be20-2b22c2e645c0.png";
  var cloneLink = "https://open-docs.neuvector.com/";
  var cloneTitle = "Sonatype Container";
  var cloneSubtext = "Security for Kubernetes-native containerized workloads.";

  var $original = $('.portal-single-publication').last();
  var $clone = $original.clone();

  var $link = $clone.find('a');
  $link.empty(); // clear out old content

  var $wrapper = $('<div class="card-top-content"></div>');
  var $icon = $('<div class="publication-icon"><img style="height:40px;" src="' + cloneIcon + '" /></div>');
  var $title = $('<h3>' + cloneTitle + '</h3>');
  var $subtext = $('<p class="card-subtext">' + cloneSubtext + '</p>');

  $wrapper.append($icon).append($title);
  $link.attr('href', cloneLink).append($wrapper).append($subtext);

  $original.after($clone);
});
*/

function addSearch() {
    $("#aa-search-input, .aa-search-input").keyup(function () {
        var input = $(this);

        if (input.val() == "") {
            $('.overlay').hide();
        }
    });

    //For permalinks: data-topic-level will only be set if produce.permalink = 1 in XSLT
    var topiclevel = $('section[data-topic-level]').first().attr('data-topic-level');
    var up = '';

    if (topiclevel != '') {
        for (i = 1; i < parseInt(topiclevel);
        i++) {
            up += '../';
        }
    }

    //If this is the portal/index page:
    if ($('.portal-search-result').length) {
        up = portalLanguage + '/';
        publication_id = publication_langs_id[portalLanguage] ? publication_langs_id[portalLanguage] : publication_id;
    }

    var client = algoliasearch(algolia_application_id, algolia_search_only_api_key);
    var index = client.initIndex(publication_id);
    var products = $("meta[name='Products']").attr("content");

    $("[data-portal-language='" + portalLanguage + "'] #aa-search-input, " +
      "[data-portal-language='" + portalLanguage + "'] .aa-search-input, " +
      ".site-body #aa-search-input, .site-header #aa-search-input, " +
      ".site-body .aa-search-input, .site-header .aa-search-input").keydown(function (event) {
        if (event.keyCode == 13) {
            event.preventDefault();
            event.stopPropagation();
            const input = $(this).val();
            const suffix = "/" + portalLanguage + "/";
            const currentURL = window.location.href;
            let baseUrl;
            if (currentURL.includes(suffix)) {
                baseUrl = currentURL.substring(0, currentURL.indexOf(suffix));
            } else {
                baseUrl = currentURL.substring(0, currentURL.lastIndexOf('/'));
            }
            window.location.href = baseUrl + "/search.html?q=" + encodeURIComponent(input) + "&p=" + encodeURIComponent(products);
        }
    });

    $("[data-portal-language='" + portalLanguage + "'] #aa-search-input, " +
      "[data-portal-language='" + portalLanguage + "'] .aa-search-input, " +
      ".site-body #aa-search-input, .site-header #aa-search-input, " +
      ".site-body .aa-search-input, .site-header .aa-search-input").autocomplete({
        hint: false,
        autoselect: false,
        minLength: instantsearch_minlength
    },[ {
        source: $.fn.autocomplete.sources.hits(index, {

        }),
        displayKey: 'title',

        templates: {
            suggestion: function (suggestion) {
                var products = suggestion.products;
                var body = suggestion.body;
                var title = suggestion.title;
                var breadcrumbs = suggestion.breadcrumbs;

                if (products.length !== 0) {
                    products = products[0]
                } else {
                    products = 'Help Site'
                }

                var html = '<a href="' + up + suggestion.url +
                    '"><div class="aa-search-container" data-toggle="tooltip" title="' + breadcrumbs +
                    '"><div class="aa-search-title">' + title +
                    '</div><div class="aa-search-product">' + products +
                    '</div><div class="aa-search-body">' + body +
                    '</div><div class="aa-search-url">' + suggestion.url +
                    '</div></div></a>';
                return html;
            }
        }
    }]).on('autocomplete:shown', function (event, suggestion, dataset) {
        $('.overlay').show();
    }).on('autocomplete:closed', function (event, suggestion, dataset) {
        $('.overlay').hide();
    }).on('autocomplete:selected', function (dataset, suggestion) {
        location.href = up + suggestion.url;
    });
}

$(document).ready(function () {
    let scriptEle = document.createElement("script");
    scriptEle.setAttribute("async", "true");
    scriptEle.setAttribute("data-button-height", "6.3rem");
    scriptEle.setAttribute("data-button-image-height", "58");
    scriptEle.setAttribute("data-button-image-width", "55");
    scriptEle.setAttribute("data-button-position-bottom", "120px");
    scriptEle.setAttribute("data-button-text", "Ask Sona");
    scriptEle.setAttribute("data-button-text-font-size", "1rem");
    scriptEle.setAttribute("data-button-text-font-weight", "800");
    scriptEle.setAttribute("data-button-width", "5.5rem");
    scriptEle.setAttribute("data-modal-disclaimer",
        "Ask Sona AI learns from our help resources and is always improving. Please verify important details before use.");
    scriptEle.setAttribute("data-modal-disclaimer-text-color", "black");
    scriptEle.setAttribute("data-modal-header-bg-color", "#7034EE");
    scriptEle.setAttribute("data-modal-header-padding", "10px");
    scriptEle.setAttribute("data-modal-image-height", "38");
    scriptEle.setAttribute("data-modal-image-width", "35");
    scriptEle.setAttribute("data-modal-title", "Ask Sona");
    scriptEle.setAttribute("data-modal-title-color", "white");
    scriptEle.setAttribute("data-modal-title-font-size", "2rem");
    scriptEle.setAttribute("data-modal-title-font-weight", "600");
    scriptEle.setAttribute("data-modal-z-index", "1100");
    scriptEle.setAttribute("data-project-color", "#7034EE");
    scriptEle.setAttribute("data-project-logo", "https://help.sonatype.com/en/image/uuid-35fc9ed7-de56-4668-52d1-d116fb0e5197.png");
    scriptEle.setAttribute("data-project-name", "Sonatype");
    scriptEle.setAttribute("data-user-analytics-fingerprint-enabled", "true");
    scriptEle.setAttribute("data-website-id", "aabc7cd2-f596-4f9a-bf86-175581544004");
    scriptEle.setAttribute("src", "https://widget.kapa.ai/kapa-widget.bundle.js");
    scriptEle.setAttribute("type", "text/javascript");
    document.body.appendChild(scriptEle);
});


function addNexusList () {
    if (! $("ul.nexuslist").length) {
        var nexustypelist = '<ul class="nexuslist">' +
        '<li class="nexus">Nexus Repository 3: </li>' +
        '<li class="oss">OSS</li>' +
	'<li class="pro">PRO</li>' +
        '</ul>';
        $(nexustypelist).insertAfter('#topic-content > .section > .titlepage');
    }
}

$(document).ready(function () {
  $('.portal-single-publication').each(function () {
    const $card = $(this);
    const title = $card.find('h3').text().trim();
    let subtext = '';

    // Define subtext based on title
    switch (title) {
      case 'Sonatype Platform Overview':
        subtext = 'Important announcements, sunsetting information, and solution overview.';
        break;
      case 'Sonatype IQ Server':
        subtext = 'Downloads and system requirements for the server that powers Lifecycle, Developer, SBOM Manager, and Firewall.';
        break;
      case 'Sonatype Lifecycle':
        subtext = 'Policy enforcement throughout the software development lifecycle.';
        break;
      case 'Sonatype Repository Firewall':
        subtext = 'Block malicious components before they enter your software supply chain.';
        break;
      case 'Sonatype Nexus Repository':
        subtext = 'Store, organize, and share software components securely and efficiently.';
        break;
      case 'Sonatype SBOM Manager':
        subtext = 'Ensure adherence with automated software bill of materials generation and reporting.';
        break;
      case 'Sonatype Developer':
        subtext = 'Developer-centric tools for managing open-source component quality.';
        break;
      case 'Sonatype Integrations':
        subtext = 'CI/CD, SCM, and IDE plugins for Sonatype solutions.';
        break;
      case 'SAGE Landing Page':
        subtext = 'Sonatype disconnected solutions.';
        break;
      case 'Sonatype Guide':
        subtext = 'AI-powered intelligence built on Sonatype’s trusted data for confident component selection.';
        break;
    }

    if (subtext) {
      // Only add if it doesn’t already exist
      if ($card.find('.card-subtext').length === 0) {
        const title = $card.find('h3').detach(); // grab title
            const icon = $card.find('.publication-icon').detach(); // grab icon
            const $wrapper = $('<div class="card-top-content"></div>');
            $wrapper.append(icon).append(title);
            $card.find('a').empty().append($wrapper).append(`<p class="card-subtext">${subtext}</p>`);
          }
    }
  });
});

// Added temporary Paligo fix to handle spaces for TOC links in the Swagger embed JS
function normalizeSwaggerLinks() {
    try {
        const targetNode = document.getElementById('swagger-ui');
        if (!targetNode) return;

        const observer = new MutationObserver(function (mutationsList, observer) {
            const anchors = document.querySelectorAll('a.swagger-subnav');
            if (anchors.length) {
                anchors.forEach(anchor => {
                    const href = anchor.getAttribute('href');
                    if (href && href.includes(' ')) {
                        anchor.setAttribute('href', href.replace(/ /g, '_'));
                    }
                });
                observer.disconnect();
            }
        });

        observer.observe(targetNode, {
            childList: true,
            subtree: true
        });
    } catch (e) {
        console.error("normalizeSwaggerLinks error:", e);
    }
}

// --- Maintenance Alert Banner (inside sticky header, adjusts layout) ---
/*
$(document).ready(function () {
  const banner = document.createElement('div');
  banner.id = 'maintenance-banner';
  banner.innerHTML = `
    <p>⚠️ Scheduled maintenance is planned from Nov 7th, 8 pm EST to Nov 11th, 5 pm EST, 
	and may result in a degraded experience limited to Enterprise Reporting and your my.sonatype.com account.</p>
  `;
*/
  // Insert banner INSIDE the header so it becomes part of its layout
/*
  const header = document.querySelector('.site-header');
  if (header) {
    header.insertBefore(banner, header.firstChild);
    // Allow header height to expand to fit both banner + nav
    header.style.height = 'auto';
  } else {
    document.body.prepend(banner);
  }
});
*/

window.addEventListener('load', function () {
    normalizeSwaggerLinks();
});
