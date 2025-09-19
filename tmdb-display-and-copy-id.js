// ==UserScript==
// @name         TMDB - Display and Copy ID
// @namespace    http://tampermonkey.net/
// @version      1.3
// @description  Displays the TMDB ID next to the title and copies it to the clipboard on click, with extensive debug logs.
// @author       ChatGPT
// @match        https://www.themoviedb.org/*
// @grant        GM_setClipboard
// ==/UserScript==

(function() {
    'use strict';

    function displayTmdbId() {
        console.log('TMDB Debug: displayTmdbId() function called.');

        const pathSegments = window.location.pathname.split('/');
        console.log('TMDB Debug: Path segments ->', pathSegments);

        // Check if on a valid movie or TV show page.
        if (pathSegments.length < 3 || (pathSegments[1] !== 'movie' && pathSegments[1] !== 'tv')) {
            console.log('TMDB Debug: Not a movie or TV show page. Exiting.');
            return;
        }

        // Find the main title element on the page.
        const titleElement = document.querySelector("div.title > h2");
        if (!titleElement) {
            console.warn('TMDB Debug: Title element (h2.title) not found. Exiting.');
            return;
        }

        let idPart = pathSegments[2];
        console.log('TMDB Debug: URL ID part ->', idPart);

        // Extract the numeric ID from the URL part (e.g., '123-example-title').
        if (idPart.includes('-')) {
            const splitId = idPart.split('-');
            idPart = splitId[0];
            console.log('TMDB Debug: Extracted numeric ID part ->', idPart);
        }

        const id = parseInt(idPart, 10);
        if (isNaN(id)) {
            console.error('TMDB Debug: Failed to parse ID. Exiting.');
            return;
        }
        console.log('TMDB Debug: Final parsed TMDB ID ->', id);

        const idFormat = `[tmdbid=${id}]`;

        // Check for an existing ID span to avoid duplicates.
        const existingSpan = titleElement.querySelector('.tmdb-id-span');
        if (existingSpan) {
            console.log('TMDB Debug: Existing ID span found.');
            if (existingSpan.textContent === idFormat) {
                console.log('TMDB Debug: ID is already displayed and correct. Exiting.');
                return;
            }
            console.log('TMDB Debug: Existing ID is outdated. Removing old span.');
            existingSpan.remove();
        }

        // Create the new span element.
        const idSpan = document.createElement('span');
        idSpan.className = 'tmdb-id-span';
        idSpan.textContent = idFormat;
        idSpan.style.fontSize = '1.5rem';
        idSpan.style.color = 'var(--text-muted)';
        idSpan.style.marginLeft = '10px';
        idSpan.style.cursor = 'pointer';
        idSpan.title = 'Click to copy ID';
        console.log('TMDB Debug: New ID span created.');

        // Add click-to-copy functionality.
        idSpan.addEventListener('click', () => {
            // Get all visible text within the titleElement, including the new span.
            const fullTitleText = titleElement.innerText;

            GM_setClipboard(fullTitleText, 'text');
            console.log('TMDB Debug: copied to clipboard ->', fullTitleText);

            // Visual feedback.
            idSpan.textContent = ' [tmdbid copied!]';
            setTimeout(() => {
                idSpan.textContent = idFormat;
                console.log('TMDB Debug: Restored ID span text.');
            }, 1500);
        });

        // Append the span to the title element.
        titleElement.appendChild(idSpan);
        console.log('TMDB Debug: ID span appended to title element.');
    }

    // Use a MutationObserver to watch for changes in the DOM.
    const observer = new MutationObserver((mutations) => {
        mutations.forEach(mutation => {
            if (mutation.type === 'childList') {
                console.log('TMDB Debug: DOM mutation detected. Calling displayTmdbId() again.');
                displayTmdbId();
            }
        });
    });

    const mainContent = document.querySelector('.main_content');
    if (mainContent) {
        observer.observe(mainContent, { childList: true, subtree: true });
        console.log('TMDB Debug: MutationObserver started on main content.');
    } else {
        console.warn('TMDB Debug: Could not find .main_content to observe.');
    }

    // Run the script once on initial page load.
    displayTmdbId();
})();
