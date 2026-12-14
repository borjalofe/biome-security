// Positive cases for noHtmlMethodCall.
// Every jQuery markup sink with a non-literal argument on a $() chain reports once.
const $el = $("#x");
$(el).html(payload);
$el.append(payload);
$(el).prepend(`<b>${payload}</b>`);
$(el).html(get(x));
$(el).html(payload).text();
$el.html(payload).text();
$(el).find(".a").html(payload);
$("#a").prepend(payload);
$(el).html("<b>" + "</b>");
$(el).append(payload, other);
$(el).append(`x${y}`).addClass("z");
const t = $(el).html(payload);
