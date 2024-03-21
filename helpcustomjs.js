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
