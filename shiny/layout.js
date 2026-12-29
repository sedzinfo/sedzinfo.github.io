// The phone layout of the Shiny apps whose tabs are charts under a navbar: golemeurostat and
// golemworldbank, both on Bootstrap 5 since 2026-12-14 (their copies on shinyapps.io are on
// Bootstrap 3 until they are deployed again, hence the Bootstrap 3 branches). It is kept here only
// (https://sedzinfo.github.io/shiny/layout.js), and each app loads it with layout.css (shared_layout()
// in its R code). The pkgdown site of golemworldbank loads it too, without layout.css (_pkgdown.yml),
// for the same charts in its articles and help pages. A change here reaches the apps without
// deploying them, and the site without building it: check it in both apps and in the articles, on a
// phone upright and sideways.

// Phones: close the menu of the navbar toggle once a tab is chosen in it, so that the
// tab is seen at once (Bootstrap leaves the menu open over the top of the page). Bootstrap 3 marks
// the open menu with the class in, and closes it through jQuery; Bootstrap 5 marks it with show,
// and closes it with its Collapse component (it has a global bootstrap object, Bootstrap 3 none).
// On a desktop the menu is never collapsed, so this does nothing there.
$(document).on('click', '.navbar-collapse.in a[data-toggle="tab"], .navbar-collapse.in a[data-bs-toggle="tab"], ' +
                        '.navbar-collapse.show a[data-toggle="tab"], .navbar-collapse.show a[data-bs-toggle="tab"]', function() {
  var menu = $(this).closest('.navbar-collapse');
  if (window.bootstrap && window.bootstrap.Collapse) window.bootstrap.Collapse.getOrCreateInstance(menu[0]).hide();
  else menu.collapse('hide');
});

// Phones: a layout of the charts that fits a phone. The charts are made for a desktop window
// (a 20px font, 100px margins, the legend over the plot, the Play, Pause and Stop buttons and
// the year slider over the labels of the x axis), which leaves a phone almost no room for the
// plot. On a phone the chart that the server sends, or that a page without a server holds, is
// changed just before plotly draws it:
// - the font is 12px, and the margins only as wide as the labels need;
// - long titles, axis titles and legend names are broken into lines that fit;
// - the Play, Pause and Stop buttons are in a row under the x axis, the year slider under them;
// - upright, the title is under the plotly toolbar and the legend under the title, above the
//   plot, with a note between them if the chart has one (golemeurostat: the correlation of the
//   Scatterplot, the years that the pyramid leaves out), the color bar of the map lies under the
//   map, and a chart grows when its plot would be too short (the page scrolls);
// - sideways, where the height is short, a short title is at the top left, beside the toolbar, a
//   note under them, and the legend at the right of the plot;
// - the bubbles of the Scatterplot and the year of the Barplot are smaller, the Barplot labels
//   fewer ranks, and the pyramid has fewer ticks, smaller labels on its bars and room for them.
// The phones are the screens of layout.css, and on a page without a server also every place narrower
// than 600px. A desktop window draws the chart as it is sent.
// When the width of a chart changes (a phone turned sideways), it is drawn again for the new
// width.
(function() {
  var phone = window.matchMedia('(max-width: 767px), (max-height: 500px) and (pointer: coarse)');
  var FONT = 12, TITLE = 14, LEGEND = 11;
  var LINE = 1.3;      // plotly puts the lines of a text 1.3 font sizes apart
  var TOOLBAR = 30;    // the height of the plotly toolbar, at the top right of the chart
  var BUTTONS = 360;   // and its width, with the gap to a text beside it
  var canvas = document.createElement('canvas').getContext('2d');

  // the width of a text in the font of plotly
  function textWidth(text, size) {
    canvas.font = size + 'px "Open Sans", verdana, arial, sans-serif';
    return canvas.measureText(text).width;
  }
  // the words of a text in lines no wider than max (a longer word has a line of its own), without the
  // breaks that a long text has for a desktop window
  function lines(text, size, max) {
    var out = [], line = '';
    String(text).replace(/<br>/g, ' ').split(' ').forEach(function(word) {
      var next = line ? line + ' ' + word : word;
      if (line && textWidth(next, size) > max) {
        out.push(line);
        line = word;
      } else {
        line = next;
      }
    });
    if (line) out.push(line);
    return out;
  }
  // a title of plotly is a text, or an object with the text in text
  function titleText(title) {
    if (title === null || title === undefined) return '';
    return typeof title === 'object' ? (title.text || '') : String(title);
  }
  // the traces of the chart and of every frame of its animation
  function allTraces(x) {
    var traces = x.data.slice();
    (x.frames || []).forEach(function(frame) { traces = traces.concat(frame.data || []); });
    return traces;
  }
  // the annotations of the chart and of every frame of its animation
  function allAnnotations(x) {
    var annotations = (x.layout.annotations || []).slice();
    (x.frames || []).forEach(function(frame) {
      annotations = annotations.concat((frame.layout && frame.layout.annotations) || []);
    });
    return annotations;
  }
  // bars with their labels outside (plotly R gives textposition for every bar)
  function labelsOutside(trace) {
    return trace.type === 'bar' && [].concat(trace.textposition).indexOf('outside') !== -1;
  }
  // the first step whose ticks are at least gap apart, when one unit is unit pixels
  function tickStep(unit, gap) {
    return [1, 2, 5, 10, 20, 25, 50].filter(function(s) { return s * unit >= gap; })[0] || 50;
  }

  // a copy of the chart sent by the server, laid out for its place on the page (el)
  function fit(value, el) {
    var v = JSON.parse(JSON.stringify(value)), x = v.x, L = x.layout, traces = allTraces(x);
    el.style.minHeight = '';   // the height that the page gives the chart (see below)
    var W = el.clientWidth || window.innerWidth, H = el.clientHeight || 400;
    var wide = W >= 600;   // sideways: room at the sides, little in height
    var xa = L.xaxis, ya = L.yaxis, slider = L.sliders && L.sliders[0];
    var animated = !!(L.updatemenus && slider && slider.steps && slider.steps.length);
    L.font = $.extend({}, L.font, {size: FONT});
    L.margin = {l: 8, r: 8, t: 8, b: 8, pad: 0};

    // a legend of one entry too, when the chart asks for it (one country chosen)
    var legend = L.showlegend === true || (L.showlegend !== false && x.data.length > 1);
    var yTitleLines = ya && titleText(ya.title) ? 2 : 0;
    // the left margin that the y axis takes: at the least (tick labels of 20px) and at the most
    var leftMin = 8 + 20 + yTitleLines * FONT * LINE, leftMax = leftMin + 30;

    // in an app the toolbar has a second row of 24px where its buttons do not fit in one (328px, fewer
    // on a map). On the sites it is above the chart (/pkgdown/sites.css)
    var toolbar = TOOLBAR + (W < 328 && !L.geo && !page ? 24 : 0);
    // the title: upright under the toolbar, sideways (when short) at the top left, beside it
    var top = toolbar, title = titleText(L.title);
    var titleLines = title ? lines(title, TITLE, W - 16) : [];
    if (wide && titleLines.length === 1 && textWidth(titleLines[0], TITLE) < W - BUTTONS) {
      L.title = {text: titleLines[0], font: {size: TITLE}, xref: 'container', x: 0, xanchor: 'left',
                 yref: 'container', y: 1, yanchor: 'top', pad: {l: 8, t: 8}};
      top = 8 + TITLE * LINE;
    } else if (title) {
      // plotly puts a title of more than one line 10px higher than a title of one line
      L.title = {text: titleLines.join('<br>'), font: {size: TITLE}, xref: 'container', x: 0.5,
                 xanchor: 'center', yref: 'container', y: 1, yanchor: 'top',
                 pad: {t: titleLines.length > 1 ? toolbar + 10 : toolbar}};
      top = toolbar + titleLines.length * TITLE * LINE;
    }

    // the legend. Sideways it is at the right of the plot. Upright it is above the plot, under the
    // title: centered in one row when the names fit in it, otherwise in columns as wide as the
    // chart (plotly gives that width only to a legend that starts left of the plot).
    var legendHeight = 0, legendWidth = 0;
    if (legend) {
      var names = x.data.map(function(trace) { return trace.name || ''; });
      var order = L.legend && L.legend.traceorder;   // the order that the chart gives its legend
      if (order === 'reversed') names.reverse();
      var widths = names.map(function(name) { return textWidth(name, LEGEND) + 45; });
      var max, columns;
      if (wide) {
        max = 150;
        L.legend = {orientation: 'v', x: 1, xanchor: 'left', y: 1, yanchor: 'top', font: {size: LEGEND}};
        legendWidth = max + 50;
        top = Math.max(top, toolbar);
      } else if (widths.reduce(function(a, b) { return a + b; }, 0) <= W - leftMax - 8) {
        max = W - 70;
        columns = names.length;
        L.legend = {orientation: 'h', x: 0.5, xanchor: 'center', y: 1, yanchor: 'bottom', font: {size: LEGEND}};
      } else {
        // an entry of the legend is its symbol (40px) and its name (entrywidth)
        columns = Math.max(2, Math.min(4, Math.floor((W - 16) / Math.max.apply(null, widths))));
        var nameWidth = Math.floor((W - 16) / columns) - 44;
        max = nameWidth - 5;
        L.legend = {orientation: 'h', x: -(leftMin - 4) / (W - leftMin - 8), xanchor: 'left', y: 1,
                    yanchor: 'bottom', font: {size: LEGEND}, entrywidth: nameWidth, entrywidthmode: 'pixels'};
      }
      if (order) L.legend.traceorder = order;
      traces.forEach(function(trace) {
        if (trace.name) trace.name = lines(trace.name, LEGEND, max).join('<br>');
      });
      // the height that plotly gives it: rows as high as their highest entry (1.3 font sizes a
      // line, at least 16px, and 3px), and 10px
      if (!wide) {
        legendHeight = 10;
        for (var i = 0; i < names.length; i += columns) {
          legendHeight += Math.max.apply(null, names.slice(i, i + columns).map(function(name) {
            return Math.max(lines(name, LEGEND, max).length * LEGEND * LINE, 16) + 3;
          }));
        }
        legendHeight = Math.ceil(legendHeight) + 4;
      }
    }
    // a text centered over or under the plot may be wider than the plot, not than the chart
    var middle = function(left) { return left + (W - left - 8 - legendWidth) / 2; };
    var half = Math.min(middle(leftMin) - 4, W - 4 - middle(leftMax));

    // a note is a text that the chart has right above its plot. Upright it goes above the legend;
    // sideways under the title and the toolbar, or beside the toolbar when it is short and the chart
    // has no title. Every year of an animation gets the room of the longest note, and the text of a
    // later year, which golemeurostat writes over that of the first, stays in the same place
    var noteHeight = 0, noteWidth = 0;
    allAnnotations(x).forEach(function(a) {
      if (a.yref !== 'paper' || a.y !== 1 || a.yanchor !== 'bottom') return;
      var note = lines(a.text || '', LEGEND, wide ? W - leftMax - 8 : 2 * half);
      a.text = note.join('<br>');
      a.font = $.extend({}, a.font, {size: LEGEND});
      if (!wide) $.extend(a, {x: 0.5, xanchor: 'center', yshift: legendHeight});
      a.align = a.xanchor;
      noteHeight = Math.max(noteHeight, note.length * LEGEND * LINE + 4);
      note.forEach(function(line) { noteWidth = Math.max(noteWidth, textWidth(line, LEGEND)); });
    });
    if (noteHeight && (!wide || title || leftMax + noteWidth > W - BUTTONS)) top = Math.max(top, toolbar) + noteHeight;
    // the plot starts under the title, the note and the legend (plotly puts the legend right above
    // the plot)
    L.margin.t = Math.ceil(top + (legendHeight || 6));

    // the x axis title in lines (in the font of the chart: plotly makes axis titles 1.2 times
    // bigger), then the room under the plot for its labels (or the color bar)
    if (xa && titleText(xa.title)) {
      xa.title = $.extend(typeof xa.title === 'object' ? xa.title : {},
                          {text: lines(titleText(xa.title), FONT, 2 * half).join('<br>'), font: {size: FONT}});
    }
    var below = 6, colorbar = false, barTitle = false;
    traces.forEach(function(trace) {
      if (!trace.colorbar) return;
      colorbar = true;
      var text = titleText(trace.colorbar.title);
      $.extend(trace.colorbar, wide ? {thickness: 10, len: 0.9, xpad: 4} :
               {orientation: 'h', x: 0.5, xanchor: 'center', y: 0, yanchor: 'top', len: 0.9,
                thickness: 10, xpad: 0, ypad: 4});
      // above the bar: beside a bar that lies, plotly draws the title over its left end
      if (text && !wide) {
        barTitle = true;
        trace.colorbar.title = {text: text, side: 'top', font: {size: FONT}};
      }
    });
    if (colorbar && !wide) below += 10 + 4 + FONT * LINE + 8 + (barTitle ? FONT * LINE + 4 : 0);
    if (xa && !L.geo && xa.showticklabels !== false) below += FONT * LINE + 4;
    if (xa && titleText(xa.title)) {
      // plotly puts a title of n lines n - 1 lines lower than a title of one line, and one without a
      // standoff 10px lower under an axis without labels (the Barplot of golemeurostat)
      var n = titleText(xa.title).split('<br>').length;
      var lower = xa.title.standoff === undefined && xa.showticklabels === false ? 10 : 0;
      below += (2 * n - 1) * FONT * LINE + (xa.title.standoff || 0) + lower + 6;
    }
    var controls = animated ? 92 : 0;   // the buttons and the slider under them
    var plotHeight = H - top - legendHeight - below - controls;
    var plotWidth = Math.max(100, W - 80 - legendWidth);
    // upright, where the page scrolls, a chart grows to keep its plot 220px high (the
    // Scatterplot, with its legend of 7 regions, on a small phone)
    if (!wide && plotHeight < 220) {
      H += 220 - plotHeight;
      el.style.minHeight = Math.ceil(H) + 'px';
      plotHeight = 220;
    }

    // the y axis title in lines along the plot
    if (ya && titleText(ya.title)) {
      ya.title = $.extend(typeof ya.title === 'object' ? ya.title : {},
                          {text: lines(titleText(ya.title), FONT, plotHeight * 0.9).join('<br>'), font: {size: FONT}});
    }

    // the pyramid: the labels outside the longest bars need 30px at the ends of the axis, of which
    // the chart may bring a part
    if (traces.some(labelsOutside) && xa && xa.range) {
      var unit = plotWidth / (xa.range[1] - xa.range[0]), longest = 0;
      traces.filter(labelsOutside).forEach(function(trace) {
        [].concat(trace.x || []).forEach(function(val) { longest = Math.max(longest, Math.abs(val)); });
      });
      var room = Math.max(0, 30 / unit - (xa.range[1] - longest));
      xa.range = [xa.range[0] - room, xa.range[1] + room];
    }
    // and the labels of its ticks need 36px each: every tick of the chart, or every 2nd, 5th, ...
    if (xa && xa.tickmode === 'array' && xa.tickvals && xa.tickvals.length > 1 && xa.range) {
      var every = xa.tickvals[1] - xa.tickvals[0];
      var step = every * tickStep(every * plotWidth / (xa.range[1] - xa.range[0]), 36);
      var keep = xa.tickvals.map(function(val) { return val % step === 0; });
      xa.tickvals = xa.tickvals.filter(function(val, i) { return keep[i]; });
      xa.ticktext = xa.ticktext.filter(function(val, i) { return keep[i]; });
    }
    // the Barplot: a label for every rank only when there is room for it
    if (ya && ya.dtick === 1 && ya.range) {
      ya.dtick = tickStep(plotHeight / Math.abs(ya.range[1] - ya.range[0]), FONT * 1.2);
      ya.tick0 = ya.dtick === 2 ? 1 : 0;
    }

    // smaller labels outside the bars (pyramid), bubbles (Scatterplot) and year (Barplot)
    var scale = Math.min(1, Math.min(W, H) / 900);
    traces.forEach(function(trace) {
      if (labelsOutside(trace)) trace.textfont = $.extend({}, trace.textfont, {size: 9});
      var m = trace.marker;
      // the bubbles with their names too (golemeurostat's), not the dots of the line charts
      if (trace.type === 'scatter' && /markers/.test(trace.mode || '') && !/lines/.test(trace.mode || '') &&
          m && m.size !== undefined) {
        m.size = Array.isArray(m.size) ? m.size.map(function(s) { return s * scale; }) : m.size * scale;
      }
    });
    allAnnotations(x).forEach(function(a) {
      if (a.font && a.font.size > 100) a.font.size = Math.min(a.font.size, Math.round(W / 3));
    });

    // Play, Pause and Stop in one menu under the x axis, in the row of the year of the slider;
    // the slider under them
    if (animated) {
      var buttons = [];
      L.updatemenus.forEach(function(menu) { buttons = buttons.concat(menu.buttons || []); });
      buttons.sort(function(a, b) { return (b.label === 'Play') - (a.label === 'Play'); });
      L.updatemenus = [{type: 'buttons', direction: 'right', showactive: false, buttons: buttons,
                        x: 0, xanchor: 'left', y: 0, yanchor: 'top', pad: {t: below, l: 0, r: 0, b: 0},
                        font: {size: FONT}}];
      $.extend(slider, {x: 0, len: 1, xanchor: 'left', y: 0, yanchor: 'top', font: {size: LEGEND},
                        pad: {t: below, l: 0, r: 0, b: 4}});
      // the rail starts 22px (instead of 10) under the year, where its handle is clear of the buttons
      slider.currentvalue = $.extend({}, slider.currentvalue, {
        offset: 22,
        font: $.extend({}, slider.currentvalue && slider.currentvalue.font, {size: FONT})
      });
    }
    return v;
  }

  // the chart as the server sends it is kept, and on a phone a fitted copy is drawn
  $(document).on('shiny:value', function(e) {
    var el = e.target;
    if (!$(el).hasClass('plotly') || !e.value || !e.value.x || !e.value.x.layout) return;
    el.sentChart = e.value;
    el.fittedWidth = phone.matches ? el.clientWidth : 0;
    if (phone.matches) e.value = fit(e.value, el);
  });

  // A page without a server, such as an article of a package: htmlwidgets draws its charts once the
  // page has loaded (this script runs before that), from the data in the page. A fitted copy is drawn
  // on a phone, and wherever the page is not as wide for a chart as a phone sideways: on a tablet
  // upright, the table of contents stands beside the charts.
  var page = !!window.HTMLWidgets && !window.HTMLWidgets.shinyMode;
  function pageWidth(el) {
    return phone.matches || el.clientWidth < 600 ? el.clientWidth : 0;
  }
  if (page) {
    window.HTMLWidgets.widgets.forEach(function(widget) {
      if (widget.name !== 'plotly') return;
      var draw = widget.renderValue;
      widget.renderValue = function(el, x, instance) {
        el.fittedWidth = pageWidth(el);
        draw.call(widget, el, el.fittedWidth ? fit({x: x}, el).x : x, instance);
      };
    });
  }

  // a chart whose width changed (or that went from a phone to a desktop, or back) is drawn again
  function refit() {
    if (page) {
      var changed = $('.plotly.html-widget-static-bound').filter(function() {
        return this.offsetParent && Math.abs(pageWidth(this) - this.fittedWidth) >= 20;
      });
      // htmlwidgets draws the charts without this class, and runs what they do once drawn
      changed.css('min-height', '').removeClass('html-widget-static-bound');
      if (changed.length) window.HTMLWidgets.staticRender();
      return;
    }
    $('.plotly.html-widget-output').each(function() {
      var el = this, width = phone.matches ? el.clientWidth : 0;
      var binding = $(el).data('shiny-output-binding');
      if (!el.sentChart || !binding || !el.offsetParent || Math.abs(width - el.fittedWidth) < 20) return;
      el.fittedWidth = width;
      if (!width) el.style.minHeight = '';
      binding.onValueChange(width ? fit(el.sentChart, el) : el.sentChart);
    });
  }
  var timer;
  $(window).on('resize', function() {
    clearTimeout(timer);
    timer = setTimeout(refit, 300);
  });
  $(document).on('shown.bs.tab', refit);
})();
