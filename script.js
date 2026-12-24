
/* =========================================================
   COUNTRY EXPLORER
   Stage 08 - Country Details Page
   File: script.js
========================================================= */


/* =========================================================
   01. DOM ELEMENTS
========================================================= */

const DOM = {
    themeToggle: document.getElementById("themeToggle"),
    mobileMenuToggle: document.getElementById("mobileMenuToggle"),
    mainNavigation: document.querySelector(".main-navigation"),

    countrySearch: document.getElementById("countrySearch"),
    searchButton: document.getElementById("searchButton"),

    regionFilter: document.getElementById("regionFilter"),
    sortFilter: document.getElementById("sortFilter"),
    populationFilter: document.getElementById("populationFilter"),
    resetFilters: document.getElementById("resetFilters"),

    countryGrid: document.getElementById("countryGrid"),
    countryCount: document.getElementById("countryCount"),

    loadingIndicator: document.getElementById("loadingIndicator"),
    errorMessage: document.getElementById("errorMessage"),
    errorText: document.getElementById("errorText"),
    retryButton: document.getElementById("retryButton"),
    emptyState: document.getElementById("emptyState"),

    paginationContainer: document.getElementById("paginationContainer"),
    previousPage: document.getElementById("previousPage"),
    nextPage: document.getElementById("nextPage"),
    pageInfo: document.getElementById("pageInfo"),

    favoritesGrid: document.getElementById("favoritesGrid"),
    favoriteCount: document.getElementById("favoriteCount"),
    favoritesEmpty: document.getElementById("favoritesEmpty"),

    comparisonSelection: document.getElementById("comparisonSelection"),
    compareButton: document.getElementById("compareButton"),
    clearComparison: document.getElementById("clearComparison"),
    comparisonResults: document.getElementById("comparisonResults"),

    countryDetails: document.getElementById("countryDetails"),
    backToCountries: document.getElementById("backToCountries"),
    detailCountryName: document.getElementById("detailCountryName"),
    detailOfficialName: document.getElementById("detailOfficialName"),
    detailFlag: document.getElementById("detailFlag"),
    detailCapital: document.getElementById("detailCapital"),
    detailRegion: document.getElementById("detailRegion"),
    detailSubregion: document.getElementById("detailSubregion"),
    detailPopulation: document.getElementById("detailPopulation"),
    detailArea: document.getElementById("detailArea"),
    detailCurrency: document.getElementById("detailCurrency"),
    detailLanguages: document.getElementById("detailLanguages"),
    detailTimezones: document.getElementById("detailTimezones"),
    detailCallingCode: document.getElementById("detailCallingCode"),
    detailDrivingSide: document.getElementById("detailDrivingSide"),
    detailFavoriteButton: document.getElementById("detailFavoriteButton"),
    borderCountriesList: document.getElementById("borderCountriesList"),

    countryMapSection: document.getElementById("countryMapSection"),
    countryMap: document.getElementById("countryMap"),
    mapCountryName: document.getElementById("mapCountryName"),

    attractionsSection: document.getElementById("attractionsSection"),
    attractionsGrid: document.getElementById("attractionsGrid"),
    attractionsCountryName: document.getElementById("attractionsCountryName"),
    attractionsEmpty: document.getElementById("attractionsEmpty"),
    attractionDetails: document.getElementById("attractionDetails"),
    attractionImage: document.getElementById("attractionImage"),
    attractionName: document.getElementById("attractionName"),
    attractionCategory: document.getElementById("attractionCategory"),
    attractionDescription: document.getElementById("attractionDescription"),
    attractionLocation: document.getElementById("attractionLocation"),
    googleMapsLink: document.getElementById("googleMapsLink"),
    closeAttractionDetails: document.getElementById("closeAttractionDetails"),

    currentYear: document.getElementById("currentYear")
};


/* =========================================================
   02. CONFIGURATION
========================================================= */

const CONFIG = {
    API_URL: "https://restcountries.com/v3.1/all",

    API_FIELDS: [
        "name", "cca3", "flags", "capital", "region",
        "subregion", "population", "area", "currencies",
        "languages", "timezones", "idd", "car",
        "borders", "latlng", "maps"
    ],

    STORAGE_KEYS: {
        THEME: "countryExplorer_theme",
        FAVORITES: "countryExplorer_favorites",
        COMPARISON: "countryExplorer_comparison"
    },

    DEFAULT_THEME: "dark",
    COUNTRIES_PER_PAGE: 9,
    MAX_COMPARISON_COUNTRIES: 3,
    REQUEST_TIMEOUT: 15000,
    SEARCH_DELAY: 300
};


/* =========================================================
   03. APPLICATION STATE
========================================================= */

const AppState = {
    allCountries: [],
    filteredCountries: [],
    displayedCountries: [],

    favoriteCountries: [],
    comparisonCountries: [],

    selectedCountry: null,

    currentPage: 1,
    currentTheme: CONFIG.DEFAULT_THEME,

    isLoading: false,
    hasError: false,

    searchQuery: "",
    selectedRegion: "all",
    selectedPopulation: "all",
    selectedSort: "name-asc"
};


/* =========================================================
   04. APPLICATION INITIALIZATION
========================================================= */

function initializeApp() {
    console.log("COUNTRY EXPLORER - STAGE 08");

    initializeTheme();
    initializeMobileNavigation();
    initializeLocalStorage();
    initializeFooter();
    initializeEventListeners();

    hideElement(DOM.countryDetails);

    fetchCountries();
}


/* =========================================================
   05. REST COUNTRIES API
========================================================= */

async function fetchCountries() {
    showLoading("Fetching country information...");
    clearError();

    const controller = new AbortController();

    const timeoutId = setTimeout(
        () => controller.abort(),
        CONFIG.REQUEST_TIMEOUT
    );

    try {
        const fields = CONFIG.API_FIELDS.join(",");
        const url = `${CONFIG.API_URL}?fields=${fields}`;

        const response = await fetch(url, {
            headers: { Accept: "application/json" },
            signal: controller.signal
        });

        if (!response.ok) {
            throw new Error(`API error: ${response.status}`);
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error("Invalid API response.");
        }

        const countries = data
            .map(normalizeCountry)
            .filter(Boolean);

        if (!countries.length) {
            throw new Error("No valid country records found.");
        }

        AppState.allCountries = countries;

        applyCountryFilters();

        console.log(
            `Successfully loaded ${countries.length} countries.`
        );

    } catch (error) {
        console.error("Country API error:", error);

        if (error.name === "AbortError") {
            showError("Request timed out. Please try again.");
        } else {
            showError(
                "Unable to load countries. Check your internet connection and retry."
            );
        }

    } finally {
        clearTimeout(timeoutId);
        hideLoading();
    }
}


/* =========================================================
   06. NORMALIZE COUNTRY DATA
========================================================= */

function normalizeCountry(country) {
    if (!country?.name?.common || !country.cca3) {
        return null;
    }

    const currencies = country.currencies
        ? Object.values(country.currencies)
        : [];

    const languages = country.languages
        ? Object.values(country.languages)
        : [];

    const callingCode = country.idd
        ? (
            (country.idd.root || "") +
            (
                country.idd.suffixes?.length
                    ? country.idd.suffixes[0]
                    : ""
            )
        )
        : "N/A";

    return {
        code: country.cca3,
        name: country.name.common,
        officialName: country.name.official || country.name.common,

        flag: country.flags?.svg || country.flags?.png || "",
        flagAlt: country.flags?.alt || "",

        capital: country.capital?.[0] || "N/A",
        region: country.region || "N/A",
        subregion: country.subregion || "N/A",

        population: Number(country.population) || 0,
        area: Number(country.area) || 0,

        currencies,

        currencyNames: currencies
            .map(item => item.name)
            .filter(Boolean),

        currencyCodes: currencies
            .map(item => item.symbol
                ? `${item.name} (${item.symbol})`
                : item.name)
            .filter(Boolean),

        languages,
        timezones: country.timezones || [],
        callingCode,
        drivingSide: country.car?.side || "N/A",
        borders: country.borders || [],
        coordinates: country.latlng || [],

        googleMaps: country.maps?.googleMaps || "",
        openStreetMap: country.maps?.openStreetMaps || ""
    };
}


/* =========================================================
   07. SEARCH FUNCTIONALITY
========================================================= */

function handleSearch() {
    AppState.searchQuery =
        DOM.countrySearch?.value.trim() || "";

    applyCountryFilters();
}

const debouncedSearch = debounce(
    handleSearch,
    CONFIG.SEARCH_DELAY
);


/* =========================================================
   08. REGION FILTER
========================================================= */

function handleRegionFilter() {
    AppState.selectedRegion =
        DOM.regionFilter?.value || "all";

    applyCountryFilters();
}


/* =========================================================
   09. POPULATION FILTER
========================================================= */

function handlePopulationFilter() {
    AppState.selectedPopulation =
        DOM.populationFilter?.value || "all";

    applyCountryFilters();
}


/* =========================================================
   10. SORTING FUNCTIONALITY
========================================================= */

function handleSorting() {
    AppState.selectedSort =
        DOM.sortFilter?.value || "name-asc";

    applyCountryFilters();
}


/* =========================================================
   11. APPLY ALL SEARCH AND FILTER OPTIONS
========================================================= */

function applyCountryFilters() {
    let countries = [...AppState.allCountries];

    // Search by country name or capital.
    if (AppState.searchQuery) {
        const query = AppState.searchQuery.toLowerCase();

        countries = countries.filter(country => {
            const nameMatch =
                country.name.toLowerCase().includes(query);

            const capitalMatch =
                country.capital.toLowerCase().includes(query);

            return nameMatch || capitalMatch;
        });
    }

    // Region filtering.
    if (AppState.selectedRegion !== "all") {
        countries = countries.filter(country =>
            country.region === AppState.selectedRegion
        );
    }

    // Population filtering.
    switch (AppState.selectedPopulation) {
        case "small":
            countries = countries.filter(
                country => country.population < 1000000
            );
            break;

        case "medium":
            countries = countries.filter(
                country =>
                    country.population >= 1000000 &&
                    country.population <= 50000000
            );
            break;

        case "large":
            countries = countries.filter(
                country =>
                    country.population > 50000000 &&
                    country.population <= 100000000
            );
            break;

        case "very-large":
            countries = countries.filter(
                country => country.population > 100000000
            );
            break;
    }

    // Sorting.
    switch (AppState.selectedSort) {
        case "name-asc":
            countries.sort((a, b) =>
                a.name.localeCompare(b.name)
            );
            break;

        case "name-desc":
            countries.sort((a, b) =>
                b.name.localeCompare(a.name)
            );
            break;

        case "population-desc":
            countries.sort((a, b) =>
                b.population - a.population
            );
            break;

        case "population-asc":
            countries.sort((a, b) =>
                a.population - b.population
            );
            break;

        case "area-desc":
            countries.sort((a, b) =>
                b.area - a.area
            );
            break;

        case "area-asc":
            countries.sort((a, b) =>
                a.area - b.area
            );
            break;
    }

    AppState.filteredCountries = countries;
    AppState.currentPage = 1;

    renderCountryCards();
}


/* =========================================================
   12. RESET ALL FILTERS
========================================================= */

function resetAllFilters() {
    AppState.searchQuery = "";
    AppState.selectedRegion = "all";
    AppState.selectedPopulation = "all";
    AppState.selectedSort = "name-asc";

    if (DOM.countrySearch) {
        DOM.countrySearch.value = "";
    }

    if (DOM.regionFilter) {
        DOM.regionFilter.value = "all";
    }

    if (DOM.populationFilter) {
        DOM.populationFilter.value = "all";
    }

    if (DOM.sortFilter) {
        DOM.sortFilter.value = "name-asc";
    }

    applyCountryFilters();
}


/* =========================================================
   13. COUNTRY CARD RENDERING
========================================================= */

function renderCountryCards() {
    if (!DOM.countryGrid) return;

    DOM.countryGrid.innerHTML = "";

    const startIndex =
        (AppState.currentPage - 1) *
        CONFIG.COUNTRIES_PER_PAGE;

    const endIndex =
        startIndex + CONFIG.COUNTRIES_PER_PAGE;

    AppState.displayedCountries =
        AppState.filteredCountries.slice(
            startIndex,
            endIndex
        );

    updateCountryCount(
        AppState.filteredCountries.length
    );

    if (AppState.displayedCountries.length === 0) {
        showElement(DOM.emptyState);
        hideElement(DOM.paginationContainer);
        return;
    }

    hideElement(DOM.emptyState);

    const fragment = document.createDocumentFragment();

    AppState.displayedCountries.forEach(country => {
        fragment.appendChild(createCountryCard(country));
    });

    DOM.countryGrid.appendChild(fragment);

    updatePagination();
}


/* =========================================================
   14. CREATE COUNTRY CARD
========================================================= */

function createCountryCard(country) {
    const card = createElement("article", "country-card");

    card.dataset.countryCode = country.code;

    const imageContainer = createElement(
        "div",
        "country-card-image"
    );

    const image = createElement("img");

    image.src = country.flag;
    image.alt = country.flagAlt ||
        `Flag of ${country.name}`;

    image.loading = "lazy";

    image.onerror = () => {
        image.alt = `Flag unavailable for ${country.name}`;
        image.style.display = "none";
    };

    imageContainer.appendChild(image);

    const content = createElement(
        "div",
        "country-card-content"
    );

    const title = createElement("h3");
    title.textContent = country.name;

    const capital = createElement("p");
    capital.textContent = `Capital: ${country.capital}`;

    const information = createElement(
        "div",
        "country-card-info"
    );

    information.append(
        createInfoItem("Region", country.region),
        createInfoItem(
            "Population",
            formatPopulation(country.population)
        ),
        createInfoItem(
            "Area",
            formatArea(country.area)
        ),
        createInfoItem("Country Code", country.code)
    );

    const actions = createElement(
        "div",
        "country-card-actions"
    );

    const detailsButton = createElement("button");
    detailsButton.type = "button";
    detailsButton.textContent = "View Details";
    detailsButton.dataset.action = "details";
    detailsButton.dataset.code = country.code;

    actions.appendChild(detailsButton);

    content.append(
        title,
        capital,
        information,
        actions
    );

    card.append(imageContainer, content);

    return card;
}


function createInfoItem(label, value) {
    const item = createElement("div");

    const heading = createElement("span");
    heading.textContent = label;

    const data = createElement("strong");
    data.textContent = value || "N/A";

    item.append(heading, data);

    return item;
}


/* =========================================================
   15. COUNTRY DETAILS PAGE
========================================================= */

function showCountryDetails(countryCode) {
    const country = AppState.allCountries.find(
        item => item.code === countryCode
    );

    if (!country) {
        console.warn("Country not found:", countryCode);
        return;
    }

    AppState.selectedCountry = country;

    setDetailText(DOM.detailCountryName, country.name);
    setDetailText(DOM.detailOfficialName, country.officialName);
    setDetailText(DOM.detailCapital, country.capital);
    setDetailText(DOM.detailRegion, country.region);
    setDetailText(DOM.detailSubregion, country.subregion);

    setDetailText(
        DOM.detailPopulation,
        formatNumber(country.population)
    );

    setDetailText(
        DOM.detailArea,
        formatArea(country.area)
    );

    setDetailText(
        DOM.detailCurrency,
        country.currencies.length
            ? country.currencies.map(currency => {
                const name = currency.name || "Unknown currency";
                const symbol = currency.symbol
                    ? ` (${currency.symbol})`
                    : "";

                return `${name}${symbol}`;
            }).join(", ")
            : "N/A"
    );

    setDetailText(
        DOM.detailLanguages,
        country.languages.length
            ? country.languages.join(", ")
            : "N/A"
    );

    setDetailText(
        DOM.detailTimezones,
        country.timezones.length
            ? country.timezones.join(", ")
            : "N/A"
    );

    setDetailText(
        DOM.detailCallingCode,
        country.callingCode
    );

    setDetailText(
        DOM.detailDrivingSide,
        country.drivingSide
    );

    if (DOM.detailFlag) {
        DOM.detailFlag.src = country.flag || "";
        DOM.detailFlag.alt =
            country.flagAlt || `Flag of ${country.name}`;

        DOM.detailFlag.hidden = !country.flag;
    }

    renderBorderCountries(country);
    updateDetailFavoriteButton();

    hideElement(DOM.countryGrid);
    hideElement(DOM.paginationContainer);
    hideElement(DOM.emptyState);

    showElement(DOM.countryDetails);

    scrollToSection(DOM.countryDetails);
}


function setDetailText(element, value) {
    if (element) {
        element.textContent = value || "N/A";
    }
}


function renderBorderCountries(country) {
    const container = DOM.borderCountriesList;

    if (!container) return;

    container.innerHTML = "";

    if (!country.borders.length) {
        const message = createElement("span");
        message.textContent = "No land borders";

        container.appendChild(message);
        return;
    }

    country.borders.forEach(borderCode => {
        const borderCountry = AppState.allCountries.find(
            item => item.code === borderCode
        );

        const button = createElement(
            "button",
            "border-country-button"
        );

        button.type = "button";

        button.textContent = borderCountry
            ? borderCountry.name
            : borderCode;

        button.dataset.code = borderCode;

        button.setAttribute(
            "aria-label",
            `View details for ${borderCountry?.name || borderCode}`
        );

        button.addEventListener("click", () => {
            showCountryDetails(borderCode);
        });

        container.appendChild(button);
    });
}


function returnToCountryList() {
    AppState.selectedCountry = null;

    hideElement(DOM.countryDetails);
    showElement(DOM.countryGrid);

    if (
        AppState.filteredCountries.length >
        CONFIG.COUNTRIES_PER_PAGE
    ) {
        showElement(DOM.paginationContainer);
    }

    scrollToSection(DOM.countryGrid);
}


/* =========================================================
   16. COUNTRY FAVORITES
========================================================= */

function toggleSelectedCountryFavorite() {
    const country = AppState.selectedCountry;

    if (!country) return;

    const index = AppState.favoriteCountries.indexOf(
        country.code
    );

    if (index >= 0) {
        AppState.favoriteCountries.splice(index, 1);
    } else {
        AppState.favoriteCountries.push(country.code);
    }

    saveData(
        CONFIG.STORAGE_KEYS.FAVORITES,
        AppState.favoriteCountries
    );

    updateFavoriteCount();
    updateDetailFavoriteButton();
}


function updateDetailFavoriteButton() {
    if (
        !DOM.detailFavoriteButton ||
        !AppState.selectedCountry
    ) {
        return;
    }

    const isFavorite =
        AppState.favoriteCountries.includes(
            AppState.selectedCountry.code
        );

    DOM.detailFavoriteButton.textContent = isFavorite
        ? "♥ Remove from Favorites"
        : "♡ Add to Favorites";

    DOM.detailFavoriteButton.setAttribute(
        "aria-pressed",
        String(isFavorite)
    );
}


/* =========================================================
   17. PAGINATION
========================================================= */

function updatePagination() {
    const totalPages = Math.ceil(
        AppState.filteredCountries.length /
        CONFIG.COUNTRIES_PER_PAGE
    );

    if (totalPages <= 1) {
        hideElement(DOM.paginationContainer);
        return;
    }

    showElement(DOM.paginationContainer);

    if (DOM.pageInfo) {
        DOM.pageInfo.textContent =
            `Page ${AppState.currentPage} of ${totalPages}`;
    }

    if (DOM.previousPage) {
        DOM.previousPage.disabled =
            AppState.currentPage <= 1;
    }

    if (DOM.nextPage) {
        DOM.nextPage.disabled =
            AppState.currentPage >= totalPages;
    }
}


function goToPreviousPage() {
    if (AppState.currentPage > 1) {
        AppState.currentPage--;

        renderCountryCards();

        scrollToSection(DOM.countryGrid);
    }
}


function goToNextPage() {
    const totalPages = Math.ceil(
        AppState.filteredCountries.length /
        CONFIG.COUNTRIES_PER_PAGE
    );

    if (AppState.currentPage < totalPages) {
        AppState.currentPage++;

        renderCountryCards();

        scrollToSection(DOM.countryGrid);
    }
}


/* =========================================================
   18. NUMBER FORMATTING
========================================================= */

function formatNumber(value) {
    const number = Number(value);

    if (!Number.isFinite(number)) {
        return "N/A";
    }

    return new Intl.NumberFormat("en-US").format(number);
}


function formatPopulation(population) {
    const number = Number(population);

    if (!Number.isFinite(number)) {
        return "N/A";
    }

    if (number >= 1000000000) {
        return `${(number / 1000000000).toFixed(2)} Billion`;
    }

    if (number >= 1000000) {
        return `${(number / 1000000).toFixed(2)} Million`;
    }

    if (number >= 1000) {
        return `${(number / 1000).toFixed(1)}K`;
    }

    return formatNumber(number);
}


function formatArea(area) {
    const number = Number(area);

    if (!Number.isFinite(number)) {
        return "N/A";
    }

    return `${formatNumber(number)} km²`;
}


/* =========================================================
   19. LOCAL STORAGE
========================================================= */

function saveData(key, value) {
    try {
        localStorage.setItem(
            key,
            JSON.stringify(value)
        );

        return true;

    } catch (error) {
        console.error("Storage save failed:", error);
        return false;
    }
}


function getStoredData(key, defaultValue = null) {
    try {
        const storedValue = localStorage.getItem(key);

        if (storedValue === null) {
            return defaultValue;
        }

        return JSON.parse(storedValue);

    } catch (error) {
        console.error("Storage retrieval failed:", error);
        return defaultValue;
    }
}


function removeStoredData(key) {
    try {
        localStorage.removeItem(key);
        return true;

    } catch (error) {
        console.error("Storage removal failed:", error);
        return false;
    }
}


function initializeLocalStorage() {
    const favorites = getStoredData(
        CONFIG.STORAGE_KEYS.FAVORITES,
        []
    );

    const comparison = getStoredData(
        CONFIG.STORAGE_KEYS.COMPARISON,
        []
    );

    AppState.favoriteCountries =
        Array.isArray(favorites) ? favorites : [];

    AppState.comparisonCountries =
        Array.isArray(comparison) ? comparison : [];

    updateFavoriteCount();
    updateComparisonSelection();
}


function updateFavoriteCount() {
    if (!DOM.favoriteCount) return;

    DOM.favoriteCount.textContent =
        `${AppState.favoriteCountries.length} Saved`;
}


function updateComparisonSelection() {
    if (!DOM.comparisonSelection) return;

    const total = AppState.comparisonCountries.length;

    DOM.comparisonSelection.textContent =
        total === 0
            ? "Select countries using the comparison buttons on country cards."
            : `${total} of ${CONFIG.MAX_COMPARISON_COUNTRIES} countries selected.`;
}


/* =========================================================
   20. THEME MANAGEMENT
========================================================= */

function initializeTheme() {
    const savedTheme = getStoredData(
        CONFIG.STORAGE_KEYS.THEME,
        CONFIG.DEFAULT_THEME
    );

    applyTheme(
        savedTheme === "light" ? "light" : "dark"
    );
}


function applyTheme(theme) {
    if (theme !== "dark" && theme !== "light") {
        theme = "dark";
    }

    AppState.currentTheme = theme;

    document.documentElement.dataset.theme = theme;

    if (DOM.themeToggle) {
        DOM.themeToggle.textContent =
            theme === "dark" ? "🌙" : "☀️";

        DOM.themeToggle.setAttribute(
            "aria-label",
            theme === "dark"
                ? "Switch to light mode"
                : "Switch to dark mode"
        );
    }

    saveData(CONFIG.STORAGE_KEYS.THEME, theme);
}


function toggleTheme() {
    applyTheme(
        AppState.currentTheme === "dark"
            ? "light"
            : "dark"
    );
}


/* =========================================================
   21. MOBILE NAVIGATION
========================================================= */

function initializeMobileNavigation() {
    if (
        !DOM.mobileMenuToggle ||
        !DOM.mainNavigation
    ) {
        return;
    }

    DOM.mainNavigation.classList.remove("active");

    DOM.mobileMenuToggle.setAttribute(
        "aria-expanded",
        "false"
    );
}


function toggleMobileMenu() {
    if (
        !DOM.mobileMenuToggle ||
        !DOM.mainNavigation
    ) {
        return;
    }

    const isOpen =
        DOM.mainNavigation.classList.toggle("active");

    DOM.mobileMenuToggle.textContent =
        isOpen ? "✕" : "☰";

    DOM.mobileMenuToggle.setAttribute(
        "aria-expanded",
        String(isOpen)
    );
}


function closeMobileMenu() {
    if (
        !DOM.mobileMenuToggle ||
        !DOM.mainNavigation
    ) {
        return;
    }

    DOM.mainNavigation.classList.remove("active");

    DOM.mobileMenuToggle.textContent = "☰";

    DOM.mobileMenuToggle.setAttribute(
        "aria-expanded",
        "false"
    );
}


/* =========================================================
   22. LOADING AND ERROR MANAGEMENT
========================================================= */

function showLoading(message = "Discovering countries...") {
    AppState.isLoading = true;
    AppState.hasError = false;

    if (DOM.loadingIndicator) {
        showElement(DOM.loadingIndicator);

        const text =
            DOM.loadingIndicator.querySelector("p");

        if (text) {
            text.textContent = message;
        }
    }

    hideElement(DOM.errorMessage);
    hideElement(DOM.emptyState);
}


function hideLoading() {
    AppState.isLoading = false;

    hideElement(DOM.loadingIndicator);
}


function showError(message) {
    AppState.hasError = true;

    hideLoading();

    if (DOM.errorText) {
        DOM.errorText.textContent = message;
    }

    showElement(DOM.errorMessage);
}


function clearError() {
    AppState.hasError = false;

    hideElement(DOM.errorMessage);
}


/* =========================================================
   23. GENERAL UTILITIES
========================================================= */

function createElement(tagName, className = "") {
    const element = document.createElement(tagName);

    if (className) {
        element.className = className;
    }

    return element;
}


function showElement(element) {
    if (element) {
        element.hidden = false;
    }
}


function hideElement(element) {
    if (element) {
        element.hidden = true;
    }
}


function scrollToSection(element) {
    if (!element) return;

    element.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


function debounce(callback, delay = 300) {
    let timeoutId;

    return function (...args) {
        clearTimeout(timeoutId);

        timeoutId = setTimeout(() => {
            callback.apply(this, args);
        }, delay);
    };
}


/* =========================================================
   24. FOOTER
========================================================= */

function initializeFooter() {
    if (DOM.currentYear) {
        DOM.currentYear.textContent =
            new Date().getFullYear();
    }
}


/* =========================================================
   25. EVENT LISTENERS
========================================================= */

function initializeEventListeners() {

    // Theme toggle.
    DOM.themeToggle?.addEventListener(
        "click",
        toggleTheme
    );

    // Mobile navigation.
    DOM.mobileMenuToggle?.addEventListener(
        "click",
        toggleMobileMenu
    );

    DOM.mainNavigation?.querySelectorAll("a").forEach(link => {
        link.addEventListener(
            "click",
            closeMobileMenu
        );
    });

    document.addEventListener("click", event => {
        if (
            DOM.mainNavigation &&
            DOM.mobileMenuToggle &&
            !DOM.mainNavigation.contains(event.target) &&
            !DOM.mobileMenuToggle.contains(event.target)
        ) {
            closeMobileMenu();
        }
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeMobileMenu();
        }
    });

    // API retry.
    DOM.retryButton?.addEventListener(
        "click",
        fetchCountries
    );

    // Search while typing.
    DOM.countrySearch?.addEventListener(
        "input",
        debouncedSearch
    );

    // Search button.
    DOM.searchButton?.addEventListener(
        "click",
        handleSearch
    );

    // Enter key search.
    DOM.countrySearch?.addEventListener(
        "keydown",
        event => {
            if (event.key === "Enter") {
                event.preventDefault();
                handleSearch();
            }
        }
    );

    // Region filter.
    DOM.regionFilter?.addEventListener(
        "change",
        handleRegionFilter
    );

    // Population filter.
    DOM.populationFilter?.addEventListener(
        "change",
        handlePopulationFilter
    );

    // Sorting.
    DOM.sortFilter?.addEventListener(
        "change",
        handleSorting
    );

    // Reset filters.
    DOM.resetFilters?.addEventListener(
        "click",
        resetAllFilters
    );

    // Country details.
    // Event delegation supports dynamically generated cards.
    DOM.countryGrid?.addEventListener("click", event => {
        const button = event.target.closest(
            'button[data-action="details"]'
        );

        if (!button || button.disabled) {
            return;
        }

        showCountryDetails(button.dataset.code);
    });

    // Back to country list.
    DOM.backToCountries?.addEventListener(
        "click",
        returnToCountryList
    );

    // Favorite toggle on details page.
    DOM.detailFavoriteButton?.addEventListener(
        "click",
        toggleSelectedCountryFavorite
    );

    // Pagination.
    DOM.previousPage?.addEventListener(
        "click",
        goToPreviousPage
    );

    DOM.nextPage?.addEventListener(
        "click",
        goToNextPage
    );

    console.log("All event listeners initialized.");
}


/* =========================================================
   26. START APPLICATION
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    initializeApp
);


/* =========================================================
   END OF STAGE 08
========================================================= */
