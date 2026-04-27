// ==UserScript==
// @name         TMDB - Display and Copy Folder Name
// @namespace    http://tampermonkey.net/
// @version      1.4
// @description  Displays the full Emby folder name next to the title and copies it to the clipboard on click.
// @author       Gemini/ChatGPT
// @match        https://www.themoviedb.org/*
// @grant        GM_setClipboard
// ==/UserScript==

(function() {
    'use strict';

    function displayTmdbId() {
        const pathSegments = window.location.pathname.split('/');

        // Only run on movie or tv pages
        if (pathSegments.length < 3 || (pathSegments[1] !== 'movie' && pathSegments[1] !== 'tv')) return;

        const titleElement = document.querySelector("div.title > h2");
        if (!titleElement) return;

        // 1. Get numeric ID
        let idPart = pathSegments[2].split('-')[0];
        const id = parseInt(idPart, 10);
        if (isNaN(id)) return;

        // 2. Get Title and Year safely
        const movieTitle = titleElement.querySelector('a')?.innerText.trim() || "Unknown";
        const yearMatch = titleElement.querySelector('span.release_date')?.innerText.match(/\d{4}/);
        const year = yearMatch ? yearMatch[0] : "0000";

        // 3. Get Language (Scrape the sidebar)
        let langCode = "XX";
        const facts = document.querySelectorAll('.facts p');
        facts.forEach(p => {
            if (p.innerText.includes('Original Language')) {
                // Gets the language name, then slices to first 2 letters and uppercases (e.g., French -> FR)
                let fullLang = p.innerText.replace('Original Language', '').trim();
                // Simple logic: Use first two letters as a guess, or keep full name
                langCode = fullLang.substring(0, 2).toUpperCase();
            }
        });

        // 4. Construct the Final String
        const finalString = `${movieTitle} (${year}) [${langCode}] [tmdbid-${id}]`;

        // Check for existing span
        const existingSpan = titleElement.querySelector('.tmdb-folder-span');
        if (existingSpan) {
            if (existingSpan.getAttribute('data-full-string') === finalString) return;
            existingSpan.remove();
        }

        // 5. Create and Style the Display Span
        const idSpan = document.createElement('span');
        idSpan.className = 'tmdb-folder-span';
        idSpan.setAttribute('data-full-string', finalString);
        idSpan.textContent = ` ${finalString}`; // Show the WHOLE folder name in the title

        idSpan.style.fontSize = '1.1rem';
        idSpan.style.fontWeight = 'normal';
        idSpan.style.color = '#90cea1'; // TMDB green color for visibility
        idSpan.style.backgroundColor = 'rgba(0,0,0,0.1)';
        idSpan.style.padding = '2px 8px';
        idSpan.style.borderRadius = '5px';
        idSpan.style.marginLeft = '15px';
        idSpan.style.cursor = 'pointer';
        idSpan.style.border = '1px dashed #90cea1';
        idSpan.title = 'Click to copy full folder name';

        // Click to copy functionality
        idSpan.addEventListener('click', () => {
            GM_setClipboard(finalString, 'text');

            // Visual feedback
            const originalText = idSpan.textContent;
            idSpan.textContent = ' ✅ Copied to Clipboard!';
            idSpan.style.color = '#fff';
            idSpan.style.backgroundColor = '#01b4e4'; // TMDB blue

            setTimeout(() => {
                idSpan.textContent = originalText;
                idSpan.style.color = '#90cea1';
                idSpan.style.backgroundColor = 'rgba(0,0,0,0.1)';
            }, 1000);
        });

        titleElement.appendChild(idSpan);
    }

    // Observer to handle page transitions (TMDB is a Single Page App)
    const observer = new MutationObserver(() => displayTmdbId());
    const mainContent = document.querySelector('main');
    if (mainContent) observer.observe(mainContent, { childList: true, subtree: true });

    displayTmdbId();
})();
