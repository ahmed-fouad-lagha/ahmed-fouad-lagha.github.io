---
---

/*
Notes:
- The window dragging class is 'win_drag' (not 'win_window').
*/

// GLOBAL VARIABLES
var window_set = 0; // must be set to zero for proper function of the window generator
var titbHeight = 18; // titlebar height in pixels
var defaultImage = "{{ '/assets/img/file.ico' | relative_url }}"; // default taskbar and titlebar icon (16 x 16)

// AUTORUN FUNCTION (Classes and Start Menu)
$( document ).ready(function(){
    /* Environment Setup Functions */
    if(returnBrowserEngine() == "webkit") { // add webkit/blink only functions here
        $('head').append('<link rel="stylesheet" type="text/css" href="{{ '/assets/css/webkit.css' | relative_url }}">');
    }
    /* Start Menu Function */
    function getStartMenuItems() {
        return $('#win_start_tli_cont').find('a.win_start_toplevel_item, button.win_start_toplevel_item');
    }
    function focusStartMenuItem(index) {
        var items = getStartMenuItems();
        if(!items.length) return;
        var count = items.length;
        var i = ((index % count) + count) % count;
        items.eq(i).trigger('focus');
    }
    function closeStartSubmenus() {
        $('.win_start_submenu_wrap').removeClass('is-open');
        $('.win_start_has_submenu').attr('aria-expanded', 'false');
    }
    function closeStartMenu() {
        if(!$( "#win_start" ).is(":visible")) return;
        closeStartSubmenus();
        $( "#win_start" ).hide();
        $( ".win_titlebar" ).removeClass( "win_titb_start" );
        $( ".win_tb_button" ).removeClass( "win_tb_button_start" );
        $( "#win_start_button" ).removeClass( "win_start_button_depressed" ).attr("aria-expanded", "false");
    }
    window.closeStartMenu = closeStartMenu;
    function openStartMenu() {
        closeStartSubmenus();
        $( "#win_start" ).show();
        $( ".win_titlebar" ).addClass( "win_titb_start" );
        $( ".win_tb_button" ).addClass( "win_tb_button_start" );
        $( "#win_start_button" ).addClass( "win_start_button_depressed" ).attr("aria-expanded", "true");
        focusStartMenuItem(0);
    }
    $( "#win_start_button" ).click(function(event){
        event.stopPropagation();
        if($( "#win_start" ).is(":visible")) {
            closeStartMenu();
        } else {
            openStartMenu();
        }
    });
    $( "#win_start" ).on('click', function(event){
        event.stopPropagation();
    });
    $(document).on('click', function() {
        closeStartMenu();
    });
    $(document).on('keydown', function(event) {
        if($('#win_start').is(':visible')) {
            var activeEl = $(document.activeElement);
            var activeSubmenu = activeEl.closest('.win_start_submenu');
            if(activeSubmenu.length) {
                var subItems = activeSubmenu.find('.win_start_submenu_item');
                var subIndex = subItems.index(document.activeElement);
                if(event.key === 'ArrowDown') {
                    event.preventDefault();
                    subItems.eq((subIndex + 1) % subItems.length).trigger('focus');
                } else if(event.key === 'ArrowUp') {
                    event.preventDefault();
                    subItems.eq((subIndex - 1 + subItems.length) % subItems.length).trigger('focus');
                } else if(event.key === 'ArrowLeft' || event.key === 'Escape') {
                    event.preventDefault();
                    var parentTrigger = activeSubmenu.closest('.win_start_submenu_wrap').find('.win_start_has_submenu');
                    closeStartSubmenus();
                    parentTrigger.trigger('focus');
                }
                return;
            }
            var items = getStartMenuItems();
            var current = items.index(document.activeElement);
            if(event.key === 'ArrowRight' && activeEl.hasClass('win_start_has_submenu')) {
                event.preventDefault();
                var wrap = activeEl.closest('.win_start_submenu_wrap');
                wrap.addClass('is-open');
                activeEl.attr('aria-expanded', 'true');
                wrap.find('.win_start_submenu_item').first().trigger('focus');
                return;
            }
            if(event.key === 'ArrowDown') {
                event.preventDefault();
                closeStartSubmenus();
                focusStartMenuItem(current < 0 ? 0 : current + 1);
            } else if(event.key === 'ArrowUp') {
                event.preventDefault();
                closeStartSubmenus();
                focusStartMenuItem(current < 0 ? items.length - 1 : current - 1);
            } else if(event.key === 'Home') {
                event.preventDefault();
                closeStartSubmenus();
                focusStartMenuItem(0);
            } else if(event.key === 'End') {
                event.preventDefault();
                closeStartSubmenus();
                focusStartMenuItem(items.length - 1);
            } else if(event.key === 'Escape') {
                event.preventDefault();
                closeStartMenu();
                $('#win_start_button').focus();
            }
            return;
        }
        if(event.key === 'Escape') {
            var activeWindow = $('.win_window.win_window_active').last();
            if(activeWindow.length) {
                if(activeWindow.hasClass('win_wid_run_dialog') && typeof runClose === 'function') {
                    runClose();
                } else {
                    windowClose(activeWindow.attr('id').split('_')[1]);
                }
            }
        }
    });
    /* minimize, maximize, close buttons */
    // MINIMIZE BUTTON
    $( "#win_container" ).on('mousedown','.win_titb_min', function() {
        $( this ).attr("src", "{{ '/assets/img/min_dep.png' | relative_url }}");
    });
    $( "#win_container" ).on('mouseup mouseleave','.win_titb_min', function() {
        $( this ).attr("src", "{{ '/assets/img/min.png' | relative_url }}");
    });
    $( "#win_container" ).on('click','.win_titb_min', function(event) {
        event.stopPropagation();
        var win_id = $( this ).parent().attr("id").split("_")[2];
        windowMin(win_id);
    });
    // MAXIMIZE BUTTON
    $( "#win_container" ).on('mousedown','.win_titb_max', function() {
        $( this ).attr("src", "{{ '/assets/img/max_dep.png' | relative_url }}");
    });
    $( "#win_container" ).on('mouseup mouseleave','.win_titb_max', function() {
        $( this ).attr("src", "{{ '/assets/img/max.png' | relative_url }}");
    });
    $( "#win_container" ).on('click','.win_titb_max', function(event) {
        event.stopPropagation();
        var win_id = $( this ).parent().attr("id").split("_")[2];
        windowMax(win_id);
    });
    // CLOSE BUTTON
    $( "#win_container" ).on('mousedown','.win_titb_close', function() {
        $( this ).attr("src", "{{ '/assets/img/close_dep.png' | relative_url }}");
    });
    $( "#win_container" ).on('mouseup mouseleave','.win_titb_close', function() {
        $( this ).attr("src", "{{ '/assets/img/close.png' | relative_url }}");
    });
    $( "#win_container" ).on('click','.win_titb_close', function(event) {
        event.stopPropagation();
        var win_id = $( this ).parent().attr("id").split("_")[2];
        windowClose(win_id);
    });
    // WINDOW MAXIMIZE BY DOUBLE CLICKING TITLEBAR
    $( "#win_container" ).on('dblclick','.win_titlebar', function(event) {
        if($(event.target).closest('.win_titb_controls').length > 0) { return }
        if($( this ).hasClass("nores") == false) { // makes sure the window is re-sizable
            var titlebar_id = $( this ).attr( "id" );
            var tbid_split = titlebar_id.split("_"); // splits the titlebar id by _
            var window_number = tbid_split[2]; // put window number into variable
            windowMax(window_number);
        }
    })
    // WINDOW SWITCH BY CLICKING WINDOW
    $( "#win_container" ).on('click','.win_titlebar', function(event) {
        if($(event.target).closest('.win_titb_controls').length > 0) { return }
        var titlebar_id = $( this ).parent().attr( "id" );
        var tbid_split = titlebar_id.split("_"); // splits the titlebar id by _
        var window_number = tbid_split[1]; // put window number into variable
        switchTo(window_number);
    })
    // WINDOW CLOSE BY DOUBLE CLICKING TITLEBAR ICON
    $( "#win_container" ).on('dblclick','.win_titb_icon', function() {
        var titlebar_id = $( this ).parent().attr( "id" );
        var tbid_split = titlebar_id.split("_"); // splits the titlebar id by _
        var window_number = tbid_split[2]; // put window number into variable
        switchTo(window_number);
        windowClose(window_number);
    })
    // PAGE WINDOW MAXIMIZE TOGGLE
    function togglePageMaximize() {
        var pageWin = $('main.content');
        if(!pageWin.length) return;
        var maximized = !pageWin.hasClass('is-maximized');
        pageWin.toggleClass('is-maximized', maximized);
        $('[data-page-maximize]')
            .attr('aria-pressed', maximized ? 'true' : 'false')
            .attr('aria-label', maximized ? 'Restore window' : 'Maximize window');
    }
    $(document).on('click', '[data-page-maximize]', function() {
        togglePageMaximize();
    });
    $(document).on('dblclick', '.post_title', function(event) {
        if($(event.target).closest('.window_controls').length > 0) return;
        togglePageMaximize();
    });
    // WINDOW SWITCH BY CLICKING TASKBAR BUTTON
    $( "#win_taskbar" ).on('click','.win_tb_button', function() {
        var button_id = $( this ).attr( "id" );
        if(!button_id) return;
        var btnid_split = button_id.split("_"); // splits the titlebar id by _
        var window_number = btnid_split[3]; // put window number into variable
        switchTo(window_number);
    })
    // WINDOW SWITCH BY CLICKING WINDOW CONTENTS
    $( "#win_container" ).on('click','.win_window', function(event) {
        if($(event.target).closest('.win_titb_min').length > 0) { return } /* disables onClick for min */
        var button_id = $( this ).attr( "id" );
        var btnid_split = button_id.split("_"); // splits the titlebar id by _
        var win_num = btnid_split[1]; // put window number into variable
        switchTo(win_num);
    })
    // WINDOW DRAGGING FUNCTION
    $( "#win_container" ).on('mouseover', function() {
        $( ".win_drag:not(.ui-draggable)" ).draggable({ 
            handle: ".win_titlebar", 
            scroll: false,
            start: function() { // switches to window being dragged
                var win_num = $( this ).attr("id").split("_")[1];
                switchTo(win_num);
            }
        });
    });
    // WINDOW RESIZE FUNCTION
    $( "#win_container" ).on('mouseover', function() {
        $( ".win_window:not(.nores):not(.ui-resizable)" ).resizable({
            handles: "all",
            minHeight: 150,
            minWidth: 150,
            cancel: ".nores",
            start: function() { // switches to window being dragged
                var win_num = $( this ).attr("id").split("_")[1];
                switchTo(win_num);
            }
        });
    });
});


// WINDOW CREATION FUNCTION
function makeWindow(icon, title, frameurl, taskbar, res, wid, hei) { /* IT WORKS!!! What's the catch? */
    window_set++;
    var safeTitle = $('<div>').text(title || '').html();
    var sec1, sec2, sec3;
    // split window HTML into sections to allow concatenation
    if(res != false) { // window is resizable
        sec1 = '<div class="win_window win_drag" id="window_';
        sec2 = '" style="width: ' + wid + 'px; height: ' + hei + 'px;"';
        sec3 = '><div class="win_titlebar win_titb_active" id="win_titb_';
    } else { // window is not resizable
        sec1 = '<div class="win_window nores" id="window_';
        sec2 = '" style="width: ' + wid + 'px; height: ' + hei + 'px;"';
        sec3 = '><div class="win_titlebar win_titb_active nores" id="win_titb_';
    }
    var sec4 = '"><div class="win_titb_icon"><img src="';
    var sec5 = '" onerror="this.src = defaultImage"></div><div class="win_titb_text">';
    var sec6 = '</div><div class="win_titb_controls" id="win_windc_'
    // determine Window control type
    var sec7;
    if(res != false && taskbar != false) { // all buttons
        sec7 = '"><img src="{{ '/assets/img/min.png' | relative_url }}" class="win_titb_min" alt="Minimize"><img src="{{ '/assets/img/max.png' | relative_url }}" class="win_titb_max" alt="Maximize"><img src="{{ '/assets/img/close.png' | relative_url }}" class="win_titb_close" alt="Close"></div></div></div>';
    } else if(res == false && taskbar == false) { // only close
        sec7 = '"><img src="{{ '/assets/img/close.png' | relative_url }}" class="win_titb_close" alt="Close"></div></div></div>';
    } else if (res == false) { // max. shaded out
        sec7 = '"><img src="{{ '/assets/img/min.png' | relative_url }}" class="win_titb_min" alt="Minimize"><img src="{{ '/assets/img/max_disabled.png' | relative_url }}" class="win_titb_max_dis" alt="Maximize disabled"><img src="{{ '/assets/img/close.png' | relative_url }}" class="win_titb_close" alt="Close"></div></div></div>';
    } else if (taskbar == false) { // no minimize button
        sec7 = '"><img src="{{ '/assets/img/max.png' | relative_url }}" class="win_titb_max" alt="Maximize"><img src="{{ '/assets/img/close.png' | relative_url }}" class="win_titb_close" alt="Close"></div></div></div>';
    }
    var insertHTML = sec1 + window_set + sec2 + window_set + sec3 + window_set + sec4 + icon + sec5 + safeTitle + sec6 + window_set + sec7;
    $( '#win_placeholder' ).after( insertHTML );
    var window_id = '#window_' + window_set; // gets the ID of current window
    var titlebar_id = '#win_titb_' + window_set; // window id in titlebar format
    // insert iframe into window
    $(document.createElement('iframe')).attr({
        id: "win_window_" + window_set + "_iframe",
        class: "win_window_iframe",
        src: frameurl
    }).appendTo( window_id );
    // window active/inactive classes
    $( '.win_window').removeClass( 'win_window_active' ).addClass( 'win_window_inactive' );
    $( window_id ).removeClass('win_window_inactive').addClass('win_window_active');
    // titlebar active/inactive classes
    $( '.win_titlebar').removeClass( 'win_titb_active' ).addClass( 'win_titb_inactive' );
    $( titlebar_id ).removeClass('win_titb_inactive').addClass('win_titb_active');
    if(taskbar != false) {
        addTaskbar(window_set, icon, title);
    }
    windowCenter(window_set);
}
// BROWSER DETECTION FUNCTION
function returnBrowserEngine() {
    var isOpera = !!window.opera || navigator.userAgent.indexOf(' OPR/') >= 0;
    var isFirefox = typeof InstallTrigger !== 'undefined';
    var isSafari = Object.prototype.toString.call(window.HTMLElement).indexOf('Constructor') > 0;
    var isChrome = !!window.chrome && !isOpera;
    var isIE = /*@cc_on!@*/false || !!document.documentMode;
    if(isFirefox == true) {
        return "gecko";
    }
    else if(isChrome == true || isOpera == true || isSafari == true) {
        return "webkit";
    }
    else if(isIE == true) {
        return "trident";
    }
    else {
        return "unknown";
    }
}

// TASKBAR ADDITION FUNCTION
function addTaskbar(win_id, icon, title) {
    var safeTitle = $('<div>').text(title || '').html();
    var insertHTML;
    // icon detection
    if(icon != false) {
        insertHTML = '<button type="button" class="win_tb_button" id="win_tb_win_' + win_id + '">' +
            '<div class="win_tb_icon"><img src="' + icon + '" onerror="this.src = defaultImage"></div>' +
            '<div class="win_tb_text">' + safeTitle + '</div></button>';
    } else {
        var placeholder = "{{ '/assets/img/placeholder.png' | relative_url }}";
        insertHTML = '<button type="button" class="win_tb_button" id="win_tb_win_' + win_id + '">' +
            '<div class="win_tb_icon_noicon"><img src="' + placeholder + '"></div>' +
            '<div class="win_tb_text_noicon">' + safeTitle + '</div></button>';
    }
    $( '#win_tb_placeholder' ).append( insertHTML );
    var taskbarid = '#win_tb_win_' + win_id;
    $( '.win_tb_button' ).removeClass( 'win_tb_button_active' ).addClass( 'win_tb_button_inactive' );
    $( taskbarid ).removeClass( 'win_tb_button_inactive' ).addClass( 'win_tb_button_active' );
}
// TITLEBAR SWITCH HANDLER

// WINDOW SWITCH FUNCTION
function switchTo(num) {
    var window_id = '#window_' + num; // gets the ID of current window
    var taskbarid = '#win_tb_win_' + num;
    var titlebar_id = '#win_titb_' + num;
    // window active/inactive classes
    $( '.win_window').removeClass( 'win_window_active' );
    $( '.win_window').addClass( 'win_window_inactive' );
    $( window_id ).removeClass('win_window_inactive');
    $( window_id ).removeClass('win_window_minimized'); // de-minimize window
    $( window_id ).addClass('win_window_active');
    // titlebar active/inactive classes
    $( '.win_titlebar').removeClass( 'win_titb_active' );
    $( '.win_titlebar').addClass( 'win_titb_inactive' );
    $( titlebar_id ).removeClass('win_titb_inactive');
    $( titlebar_id ).addClass('win_titb_active');
    //addTaskbar(window_set, 'icons/start.png', title);
    $( '.win_tb_button' ).removeClass( 'win_tb_button_active' );
    $( '.win_tb_button' ).addClass( 'win_tb_button_inactive' );
    $( '.win_tb_page_button' ).removeClass( 'win_tb_button_inactive' ).addClass( 'win_tb_button_active' );
    $( taskbarid ).removeClass( 'win_tb_button_inactive' );
    $( taskbarid ).addClass( 'win_tb_button_active' );
}
// WINDOW CLOSE FUNCTION
function windowClose(num) {
    var closeID = "#window_" + num;
    var taskbarID = "#win_tb_win_" + num;
    $( closeID ).detach();
    $( taskbarID ).detach();
    // Switch focus to the next surviving window, or clear focus when none remain.
    var remainingWindows = $( '.win_window' );
    if(remainingWindows.length === 0) {
        deactivateAll();
        return;
    }
    var closedWindowNumber = parseInt(num, 10);
    var newWin = remainingWindows.filter(function() {
        return parseInt(this.id.split('_')[1], 10) > closedWindowNumber;
    }).first();
    if(newWin.length === 0) {
        newWin = remainingWindows.last();
    }
    switchTo(newWin.attr('id').split('_')[1]);
}
// WINDOW MAXIMIZE FUNCTION
function windowMax(num) {
    var winID = "#window_" + num;
    $( winID ).toggleClass( "win_window_maximized" );
}

// WINDOW MINIMIZE FUNCTION
function windowMin(num) {
    var winMinID = "#window_" + num;
    $( winMinID ).toggleClass( "win_window_minimized" );
    if($( winMinID ).hasClass("win_window_minimized")) {
        var nextWindow = $( '.win_window' ).not(winMinID).not('.win_window_minimized').last();
        if(nextWindow.length > 0) {
            switchTo(nextWindow.attr('id').split('_')[1]);
        } else {
            deactivateAll();
        }
    } else {
        switchTo(num);
    }
}

// deactivate all windows (for Start button and taskbar-less dialogs)
function deactivateAll() {
    $( '.win_window').removeClass( 'win_window_active' );
    $( '.win_window').addClass( 'win_window_inactive' );
    $( '.win_titlebar').removeClass( 'win_titb_active' );
    $( '.win_titlebar').addClass( 'win_titb_inactive' );
    $( '.win_tb_button' ).removeClass( 'win_tb_button_active' );
    $( '.win_tb_button' ).addClass( 'win_tb_button_inactive' );
    $( '.win_tb_page_button' ).removeClass( 'win_tb_button_inactive' ).addClass( 'win_tb_button_active' );
}

// WINDOW CENTERING FUNCTION
function windowCenter(num) {
    var winID = "#window_" + num;
    var winHeight = $( winID ).height();
    var winWidth = $( winID ).width();
    //var viewHeight = $( "#win_container" ).height();
    var viewHeight = document.body.clientHeight;
    //var viewWidth = $( "#win_container" ).width();
    var viewWidth = document.body.clientWidth;
    var heightDiff = viewHeight - winHeight;
    var widthDiff = viewWidth - winWidth;
    var topHeight = heightDiff / 2;
    var leftWidth = widthDiff / 2;
    var winStyle = "top: " + topHeight + "px;left: " + leftWidth + "px;";
    //$( winID ).attr("style", winStyle);
    $( winID ).each(function() {
        $(this).attr("style", $(this).attr("style") + winStyle);
    });
}