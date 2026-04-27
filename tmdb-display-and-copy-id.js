// ==UserScript==
// @name         TMDB - Display and Copy Folder Name (ISO-Accurate)
// @namespace    http://tampermonkey.net/
// @version      1.6
// @description  Copies folder name using true ISO 639-1 language codes.
// @author       Gemini
// @match        https://www.themoviedb.org/*
// @grant        GM_setClipboard
// ==/UserScript==

(function() {
    'use strict';

    // True ISO 639-1 Mapping (Add more as needed)
    const isoMap = {
        "English": "EN", "French": "FR", "Tamil": "TA", "Korean": "KO",
        "Spanish": "ES", "Japanese": "JA", "German": "DE", "Chinese": "ZH",
        "Italian": "IT", "Russian": "RU", "Hindi": "HI", "Malayalam": "ML",
        "Telugu": "TE", "Kannada": "KN", "Portuguese": "PT", "Arabic": "AR",
        "Turkish": "TR", "Swedish": "SV", "Danish": "DA", "Thai": "TH",
        "Vietnamese": "VI", "Polish": "PL", "Dutch": "NL"
    };

    function displayTmdbId() {
        const pathSegments = window.location.pathname.split('/');
        if (pathSegments.length < 3 || (pathSegments[1] !== 'movie' && pathSegments[1] !== 'tv')) return;

        const titleElement = document.querySelector("div.title > h2");
        if (!titleElement) return;

        let idPart = pathSegments[2].split('-')[0];
        const id = parseInt(idPart, 10);
        if (isNaN(id)) return;

        // 1. Get Clean Title and Year
        const movieTitle = titleElement.querySelector('a')?.innerText.trim() || "Unknown";
        const yearMatch = titleElement.querySelector('span.release_date')?.innerText.match(/\d{4}/);
        const year = yearMatch ? yearMatch[0] : "0000";

        // 2. Scrape Original Language from Sidebar
        let langTag = "__";
        const facts = document.querySelectorAll('.facts p');
        facts.forEach(p => {
            // TMDB structure: <strong>Original Language</strong> " Language Name"
            if (p.innerText.includes('Original Language')) {
                let fullLang = p.innerText.replace('Original Language', '').trim();
                langTag = isoMap[fullLang] || fullLang.substring(0, 2).toUpperCase();
            }
        });

        const finalString = `${movieTitle} (${year}) [${langTag}] [tmdbid-${id}]`;

        // Avoid double-rendering
        const existingSpan = titleElement.querySelector('.tmdb-folder-span');
        if (existingSpan) {
            if (existingSpan.getAttribute('data-full-string') === finalString) return;
            existingSpan.remove();
        }

        // 3. Create the Display/Copy Span
        const idSpan = document.createElement('span');
        idSpan.className = 'tmdb-folder-span';
        idSpan.setAttribute('data-full-string', finalString);
        idSpan.textContent = ` ${finalString}`;

        idSpan.style.cssText = `
            font-size: 1.1rem; font-weight: normal; color: #90cea1;
            background: rgba(0,0,0,0.1); padding: 4px 10px; border-radius: 5px;
            margin-left: 15px; cursor: pointer; border: 1px dashed #90cea1;
            display: inline-block; vertical-align: middle;
        `;

        idSpan.addEventListener('click', () => {
            GM_setClipboard(finalString, 'text');
            const originalText = idSpan.textContent;
            idSpan.textContent = ' ✅ Folder Name Copied!';
            idSpan.style.backgroundColor = '#01b4e4';
            idSpan.style.color = '#fff';

            setTimeout(() => {
                idSpan.textContent = originalText;
                idSpan.style.backgroundColor = 'rgba(0,0,0,0.1)';
                idSpan.style.color = '#90cea1';
            }, 1200);
        });

        titleElement.appendChild(idSpan);
    }

    // TMDB uses dynamic loading, so we need to watch for content changes
    const observer = new MutationObserver(() => displayTmdbId());
    const mainContent = document.querySelector('main');
    if (mainContent) observer.observe(mainContent, { childList: true, subtree: true });

    displayTmdbId();
})();
