---
---

/*
This file provides Windows-style widgets (Run, Winver, and error dialogs).
Requires win95.js to be loaded first.
*/

$( document ).ready(function(){
    $('#win_start_tli_run').on('click', function() {
        run(true);
    });
});

function makeWidget(icon, title, html, taskbar, min, ques, center, wid, hei, cusClass) { /* IT WORKS!!! What's the catch? */
    window_set++;
    // Add titlebar height to window height
    var winHeight = hei + titbHeight;
    // split window HTML into sections to allow concatenation
    if(cusClass != false) { // custom class
        var sec1 = '<div class="win_drag win_widget nores ' + cusClass + '" id="window_';
    } else { // no custom class
        var sec1 = '<div class="win_window nores" id="window_';
    }
    var sec2 = '" style="width: ' + wid + 'px; height: ' + winHeight + 'px;"';
    var sec3 = '><div class="win_titlebar win_titb_active nores" id="win_titb_';
    if(icon == false) { // no icon (default)
        var sec4 = '">';
        var sec5 = '<div class="win_titb_text win_titb_text_noicon">';
    } else { // icon present
        var sec4 = '"><div class="win_titb_icon"><img src="';
        var sec5 = '" onerror="this.src = defaultImage"></div><div class="win_titb_text">';
    }
    var sec6 = '</div><div class="win_titb_controls" id="win_windc_'
    // determine Window control type
    if(min == true) {
        // minimize shown
        var sec7 = '"><img src="{{ '/assets/img/min.png' | relative_url }}" class="win_titb_min" alt="Minimize"><img src="{{ '/assets/img/max_disabled.png' | relative_url }}" class="win_titb_max_dis" alt="Maximize disabled"><img src="{{ '/assets/img/close.png' | relative_url }}" class="win_titb_close" alt="Close"></div></div>';
    } else {
        if(ques != true) { // No Question Mark
            var sec7 = '"><img src="{{ '/assets/img/close.png' | relative_url }}" class="win_titb_close" alt="Close"></div></div>';
        } else { // Question Mark Present
            var sec7 = '"><img src="{{ '/assets/img/help24.png' | relative_url }}" class="win_titb_question" alt="Help"><img src="{{ '/assets/img/close.png' | relative_url }}" class="win_titb_close" alt="Close"></div></div>';
        }
    }
    // merge strings into one variable for insertion into DOM
    var safeTitle = $('<div>').text(title || '').html();
    if(icon == false) { // prevents "false" boolean from being inserted into page
        var insertHTML = sec1 + window_set + sec2 + window_set + sec3 + window_set + sec4 + sec5 + safeTitle + sec6 + window_set + sec7;
    } else {
        var insertHTML = sec1 + window_set + sec2 + window_set + sec3 + window_set + sec4 + icon + sec5 + safeTitle + sec6 + window_set + sec7;
    }
    // SET UP HTML TARGET DIV
    var htmlTarget = '<div class="win_widget_htmltarget" style="height: ' + hei + 'px;">' + html + '</div></div>';
    var finalHTML = insertHTML + htmlTarget;
    $( '#win_placeholder' ).after( finalHTML );
    var window_id = '#window_' + window_set; // gets the ID of current window
    var titlebar_id = '#win_titb_' + window_set; // window id in titlebar format
    // window active/inactive classes
    $( '.win_window').removeClass( 'win_window_active' );
    $( '.win_window').addClass( 'win_window_inactive' );
    $( window_id ).removeClass('win_window_inactive');
    $( window_id ).addClass('win_window_active');
    // titlebar active/inactive classes
    $( '.win_titlebar').removeClass( 'win_titb_active' );
    $( '.win_titlebar').addClass( 'win_titb_inactive' );
    $( titlebar_id ).removeClass('win_titb_inactive');
    $( titlebar_id ).addClass('win_titb_active');
    if(taskbar != false) {
        addTaskbar(window_set, icon, title);
    }
    //return window_set;
    if(center == true) {
        windowCenter(window_set);
    }
}

var activeRunWindow = null;
var runReturnFocusTo = null;

function run(start) { // the run box
    if($('.win_wid_run_dialog').length) {
        var existing = $('.win_wid_run_dialog').last().attr('id');
        if(existing) {
            switchTo(existing.split('_')[1]);
            $('#win_wid_run_input').focus();
        }
        return;
    }
    runReturnFocusTo = start ? document.getElementById('win_start_button') : document.activeElement;
    // close Start menu if launched from there
    if(start == true) {
        $( "#win_start" ).hide();
        $( ".win_titlebar" ).removeClass( "win_titb_start" );
        $( ".win_tb_button" ).removeClass( "win_tb_button_start" );
        $( "#win_start_button" ).removeClass( "win_start_button_depressed" ).attr("aria-expanded", "false");
    }
    // load run.js once when needed
    var runJsSrc = "{{ '/assets/js/run.js' | relative_url }}";
    function openRunDialog() {
        var sec1 = '<div class="win_wid_run_tgt"></div><div id="win_wid_run_container"> <div id="win_wid_run_icondiv"> <img src="{{ '/assets/img/run_icon.png' | relative_url }}" alt=""> ';
        var sec2 = '</div> <p id="win_wid_run_text"> Type the name of a program, folder, or document, and<br> ';
        var sec3 = 'Windows will open it for you. </p> <label id="win_wid_run_opent" for="win_wid_run_input"> <span class="win_underline">O';
        var sec4 = '</span>pen: </label> <input type="text" id="win_wid_run_input" autofocus> <button type="button" id="win_wid_run_obutton" disabled>';
        var sec5 = 'OK</button> <button type="button" class="win_wid_run_cbutton" id="win_wid_run_cancel">Cancel</button> <button type="button" class="win_wid_run_bbutton" id="win_wid_run_browse">';
        var sec6 = 'Browse...</button> </div>';
        var widgetHTML = sec1 + sec2 + sec3 + sec4 + sec5 + sec6; // combine html code
        makeWidget(false, 'Run', widgetHTML, true, false, false, false, 340, 140, 'win_wid_run_dialog');
        activeRunWindow = window_set;
        $( '#win_wid_run_input' ).trigger('focus').trigger('select');
        $( '#win_wid_run_input' ).on('input', function() {
            var tbVal = $( '#win_wid_run_input' ).val();
            $( '#win_wid_run_obutton' ).prop('disabled', tbVal.length === 0);
        });
        $( '#win_wid_run_input' ).on('keydown', function(event) {
            if(event.key === 'Enter') {
                event.preventDefault();
                runOK();
            } else if(event.key === 'Escape') {
                event.preventDefault();
                runCancel();
            }
        });
        $( '#window_' + activeRunWindow ).on('mouseup', '.win_titb_close', function(event) {
            event.preventDefault();
            event.stopImmediatePropagation();
            runCancel();
        });
        $( '#win_wid_run_obutton' ).on('click', runOK);
        $( '#win_wid_run_cancel' ).on('click', runCancel);
        $( '#win_wid_run_browse' ).on('click', runBrowse);
    }
    if(typeof aliasRun === 'function') {
        openRunDialog();
    } else {
        var existing = document.querySelector("script[data-run-js='true']");
        if(!existing) {
            var runJsLink = document.createElement('script');
            runJsLink.src = runJsSrc;
            runJsLink.dataset.runJs = 'true';
            runJsLink.addEventListener('load', function() {
                runJsLink.dataset.loaded = 'true';
                openRunDialog();
            }, { once: true });
            runJsLink.onerror = function() {
                windowsError(1, "Error", "Could not load Run command handler.");
            };
            document.head.appendChild(runJsLink);
        } else if (existing.dataset.loaded === 'true') {
            openRunDialog();
        } else {
            existing.addEventListener('load', function() {
                existing.dataset.loaded = 'true';
                openRunDialog();
            }, { once: true });
            // Fallback if the script already finished loading before this listener was attached.
            setTimeout(function() {
                if(typeof aliasRun === 'function' && !$('.win_wid_run_dialog').length) {
                    existing.dataset.loaded = 'true';
                    openRunDialog();
                }
            }, 150);
        }
    }
}
function runOK() {
    var boxVal = $( "#win_wid_run_input" ).val();
    aliasRun(boxVal); // sends the input to the alias => JS function (run.js)
    runClose();
}
function runCancel() {
    runClose();
}
function runBrowse() {
    // Placeholder for a future file picker.
}
function runClose() {
    var winNum = activeRunWindow;
    if (winNum === null) {
        var win_id = $( ".win_wid_run_tgt" ).last().parent().parent().attr('id');
        if(win_id) winNum = parseInt(win_id.split("_")[1], 10);
    }
    if (winNum !== null && !isNaN(winNum)) {
        windowClose(winNum);
    }
    activeRunWindow = null;
    if(runReturnFocusTo && typeof runReturnFocusTo.focus === 'function') {
        runReturnFocusTo.focus();
    }
    runReturnFocusTo = null;
}
/* WINVER DIALOG FUNCTION */
function winverStart() {
    var html1 = '<div class="win_wid_winver_tgt"></div><div id="win_wid_winver_container">';
    var html2 = '<span id="win_wid_winver_name" class="win_wid_winver_text">Windows 95</span>';
    var html3 = '<img id="win_wid_winver_icon" src="{{ '/assets/img/winver_logo.png' | relative_url }}" alt="">';
    var html4 = '<span id="win_wid_winver_copy" class="win_wid_winver_text">Copyright &copy; 1981-1995, Microsoft Corp.</span>';
    var html5 = '<button id="win_wid_winver_ok" type="button">OK</button></div>';
    var winverHTML = html1 + html2 + html3 + html4 + html5;
    makeWidget(false, "Windows", winverHTML, true, false, false, true, 300, 130, "win_wid_winver_dialog");
    var winNum = window_set;
    $('#window_' + winNum).find('#win_wid_winver_ok').on('click', function() {
        windowClose(winNum);
    });
}

// ERROR MESSAGE FUNCTION
function windowsError(icon, title, msg) {
    var iconURL = "{{ '/assets/img/error.png' | relative_url }}";
    var sec1 = '<div class="win_wid_error_tgt"></div><div class="win_wid_error_container">';
    var sec2 = '<div class="win_wid_error_concont"><div class="win_wid_error_icondiv"><img src="';
    // icon img url
    var sec3 = '" class="win_wid_error_icon" alt="Error"></div><p class="win_wid_error_text">';
    // message text
    var sec4 = '</p></div><p class="win_wid_error_buttoncont">';
    var sec5 = '<button class="win_wid_error_close" type="button">OK</button></p></div>';
    var safeMsg = $('<div>').text(msg).html();
    var errorHTML = sec1 + sec2 + iconURL + sec3 + safeMsg + sec4 + sec5;
    makeWidget(false, title, errorHTML, false, false, false, true, 340, 140, "win_wid_error_dialog");
    var winNum = window_set;
    $('#window_' + winNum).find('.win_wid_error_close').on('click', function() {
        windowClose(winNum);
    });
}