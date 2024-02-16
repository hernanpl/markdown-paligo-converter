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
    var sidebar = $('.nav-site-sidebar');
    var item = $('.nav-site-sidebar .active');
    if (isOutsideView(sidebar, item, 300)) {
        item[0].scrollIntoView();
    }
}

function isOutsideView(parent, child, tolerance) {
    return (Math.abs(child.offset().top - parent.offset().top) + tolerance) > parent.height()
}
