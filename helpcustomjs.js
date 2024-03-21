$(document).ready(function () {
    setWelcomeText();
    $(document).ajaxComplete(function () {
    setWelcomeText();
    });
});

function setWelcomeText(){
    for (var key in welcomeTextDict) {
        var element = $("header.portal-header[data-portal-language=" + key +"] h1");
        element.text(welcomeTextDict[key])
    }
}
var welcomeTextDict = { "en" : "Welcome to Sonatype Help"};

$(document).ready( () => {
    scrollSidebar();
});

function scrollSidebar() {
    var item = $('.nav-site-sidebar .active');
    item[0].scrollIntoView();
}

$(document).ready(function(){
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

        //If the customer has specified a custom index there will be no language mappings. If so use the existing publication_id.
        publication_id = publication_langs_id[portalLanguage] ? publication_langs_id[portalLanguage] : publication_id;
    }

    var client = algoliasearch(algolia_application_id, algolia_search_only_api_key);
    var index = client.initIndex(publication_id);

    $("[data-portal-language='" + portalLanguage + "'] #aa-search-input, .site-body #aa-search-input, .site-header #aa-search-input, [data-portal-language='" + portalLanguage + "'] .aa-search-input, .site-body .aa-search-input, .site-header .aa-search-input").autocomplete({
        hint: false,
        autoselect: true,
        minLength: instantsearch_minlength
    },[ {
        source: $.fn.autocomplete.sources.hits(index, {

        }),
        //value to be displayed in input control after user's suggestion selection
        displayKey: 'title',

        templates: {
            suggestion: function (suggestion) {
                var body = suggestion._highlightResult.body.value;
                body = body.replace(/\<em\>/g, '[PALIGO-EM-REPLACEMENT-FIX-1]');
                body = body.replace(/\<\/em\>/g, '[PALIGO-EM-REPLACEMENT-FIX-2]');
                body = body.replace(/\</g, '&lt;');
                body = body.replace(/\>/g, '&gt;');
                body = body.replace(/\[PALIGO-EM-REPLACEMENT-FIX-1\]/g, '<em>');
                body = body.replace(/\[PALIGO-EM-REPLACEMENT-FIX-2\]/g, '</em>');

                var html = '<a href="' + up + suggestion.url + 
                    '"><div class="aa-search-title" data-toggle="tooltip" title="' + 
                    suggestion.breadcrumbs + '">' + suggestion._highlightResult.title.value + 
                    '</div><div class="aa-search-body">' + body + '</div></a>';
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
