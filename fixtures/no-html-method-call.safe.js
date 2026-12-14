// Cases that must stay silent for noHtmlMethodCall.
// Other jQuery methods, literal arguments and receivers that do not come from $ stay silent.
const $el = $("#x");
$(el).text(payload);
$(el).html("<b>static</b>");
$el.html(`plain`);
$(el).html();
wrapper.html(payload);
jQuery(el).html(payload);
