$(document).ready(function (){
    setWelcomeText();
    addProductsList();
    $(document).ajaxComplete(function () {
        setWelcomeText();
        addProductsList();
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

function setWelcomeText(){
    var welcomeTextDict = { "en" : "Welcome to Sonatype Help"};
    for (var key in welcomeTextDict) {
        var element = $("header.portal-header[data-portal-language=" + key +"] h1");
        element.text(welcomeTextDict[key])
    }
}

function addMySonatypeLink(){
    var mySonatypeLink = '<a class="my-sonatype-link" tabindex="0" href = "https://my.sonatype.com"><img src="https://help.sonatype.com/en/image/uuid-edcdb8d2-67c9-0d02-e329-d42f6c41e6f1.png" alt="My Sonatype Platform Portal Link"/></a>';
    $('.navbar-header').append(mySonatypeLink);
}

$(document).ready(function (){
    var item = $('.nav-site-sidebar .active');
    if (item.length !== 0) {
        item[0].scrollIntoView();
    }
});

$(document).ready(function (){
    var cloneIcon = "https://help.sonatype.com/en/image/uuid-7d392c3e-8849-4102-be20-2b22c2e645c0.png";
    var cloneLink = "https://open-docs.neuvector.com/";
    var cloneTitle = "Sonatype Container";
    var $original = $('.portal-single-publication').last();
    var $clone = $original.clone();

    $clone.children('a').first().attr('href', cloneLink);
    $clone.find('.cat-panel').first()
        .removeClass()
        .addClass('fa cat-panel')
        .closest('a')
        .prepend('<img style="margin-bottom:16px;height:64px;" src="' + cloneIcon + '"></img>')
        .find('.publication-icon')
        .remove();

    $clone.find('h3').text(cloneTitle);
    $original.after($clone);
});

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
    scriptEle.setAttribute("src", "https://widget.kapa.ai/kapa-widget.bundle.js");
    scriptEle.setAttribute("type", "text/javascript");
    scriptEle.setAttribute("async", true);
    scriptEle.setAttribute("data-website-id", "aabc7cd2-f596-4f9a-bf86-175581544004");
    scriptEle.setAttribute("data-user-analytics-fingerprint-enabled", "true");
    scriptEle.setAttribute("data-button-text", "Ask Sona");
    scriptEle.setAttribute("data-button-height", "7rem");
    scriptEle.setAttribute("data-button-width", "7rem");
    scriptEle.setAttribute("data-button-image-height", "64");
    scriptEle.setAttribute("data-button-image-width", "64");
    scriptEle.setAttribute("data-button-position-bottom", "120");
    scriptEle.setAttribute("data-project-name", "Sonatype");
    scriptEle.setAttribute("data-modal-title", "Sona - Sonatype Support AI");
    scriptEle.setAttribute("data-modal-disclaimer", "Sona is constantly learning. Mistakes can happen. Please test before you deploy.");
    scriptEle.setAttribute("data-project-color", "#5b0ae9");
    scriptEle.setAttribute("data-modal-disclaimer-text-color", "black");
    scriptEle.setAttribute("data-project-logo", "https://avatars.githubusercontent.com/u/44938?s=200&v=4");
    scriptEle.setAttribute("data-modal-example-questions", "How do I install the IQ server?,How do routing rules work?,How do I create a support ticket?,What are Sonatype vulnerability IDs?");
    document.body.appendChild(scriptEle);
});

function addProductsList () {
    if (! $("ul.productlist").length) {
        var producttypelist = '<ul class="productlist">' +
        '<li class="products">Sonatype platform: </li>' +
        '<li class="integrations">Integrations</li>' +
        '<li class="iq-server">IQ Server</li>' +
        '<li class="lifecycle">Lifecycle</li>' +
        '<li class="repository-firewall">Repository Firewall</li>' +
        '<li class="sbom-manager">SBOM Manager</li>' +
        '<li class="developer">Developer</li>' +
        '<li class="nexus-repository-3">Nexus Repository 3</li>' +
        '</ul>';
        $(producttypelist).insertAfter('#topic-content > .section > .titlepage');
    }
}

