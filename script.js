
/* =========================================================
   COUNTRY EXPLORER
   Stage 06 - Country Cards & Dynamic Rendering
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
    REQUEST_TIMEOUT: 15000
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
    console.log("COUNTRY EXPLORER - STAGE 06");

    initializeTheme();
    initializeMobileNavigation();
    initializeLocalStorage();
    initializeFooter();
    initializeEventListeners();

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

        console.table(
            countries.slice(0, 5).map(country => ({
                name: country.name,
                capital: country.capital,
                region: country.region,
                population: country.population
            }))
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
    if (
        !country?.name?.common ||
        !country.cca3
    ) {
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
   07. COUNTRY CARD RENDERING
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

    if (AppState.displayedCountries.length === 0) {
        showElement(DOM.emptyState);
        hideElement(DOM.paginationContainer);
        updateCountryCount(0);
        return;
    }

    hideElement(DOM.emptyState);

    const fragment = document.createDocumentFragment();

    AppState.displayedCountries.forEach(country => {
        fragment.appendChild(createCountryCard(country));
    });

    DOM.countryGrid.appendChild(fragment);

    updateCountryCount(AppState.filteredCountries.length);

    updatePagination();
}


/* =========================================================
   08. CREATE INDIVIDUAL COUNTRY CARD
========================================================= */

function createCountryCard(country) {
    const card = createElement("article", "country-card");

    card.dataset.countryCode = country.code;

    // Country image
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

    // Card content
    const content = createElement(
        "div",
        "country-card-content"
    );

    const title = createElement("h3");
    title.textContent = country.name;

    const capital = createElement("p");
    capital.textContent = `Capital: ${country.capital}`;

    // Country information
    const information = createElement(
        "div",
        "country-card-info"
    );

    const regionItem = createInfoItem(
        "Region",
        country.region
    );

    const populationItem = createInfoItem(
        "Population",
        formatPopulation(country.population)
    );

    const areaItem = createInfoItem(
        "Area",
        formatArea(country.area)
    );

    const codeItem = createInfoItem(
        "Country Code",
        country.code
    );

    information.append(
        regionItem,
        populationItem,
        areaItem,
        codeItem
    );

    // Actions
    const actions = createElement(
        "div",
        "country-card-actions"
    );

    const detailsButton = createElement("button");
    detailsButton.type = "button";
    detailsButton.textContent = "View Details";
    detailsButton.dataset.action = "details";
    detailsButton.dataset.code = country.code;
    detailsButton.disabled = true;
    detailsButton.title =
        "Country details will be enabled in Stage 08";

    actions.appendChild(detailsButton);

    content.append(
        title,
        capital,
        information,
        actions
    );

    card.append(
        imageContainer,
        content
    );

    return card;
}


/* =========================================================
   09. CREATE INFORMATION ITEM
========================================================= */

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
   10. PAGINATION
========================================================= */

function updatePagination() {
    const totalCountries =
        AppState.filteredCountries.length;

    const totalPages = Math.ceil(
        totalCountries / CONFIG.COUNTRIES_PER_PAGE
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
   11. COUNTRY FILTER FOUNDATION
========================================================= */

function applyCountryFilters() {
    let countries = [...AppState.allCountries];

    // Search by country name or capital
    if (AppState.searchQuery) {
        const query = AppState.searchQuery.toLowerCase();

        countries = countries.filter(country =>
            country.name.toLowerCase().includes(query) ||
            country.capital.toLowerCase().includes(query)
        );
    }

    // Region filter
    if (AppState.selectedRegion !== "all") {
        countries = countries.filter(country =>
            country.region === AppState.selectedRegion
        );
    }

    // Population filter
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

    // Sorting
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
   12. NUMBER FORMATTING
========================================================= */

function formatNumber(value) {
    const number = Number(value);

    if (!Number.isFinite(number)) return "N/A";

    return new Intl.NumberFormat("en-US").format(number);
}


function formatPopulation(population) {
    const number = Number(population);

    if (!Number.isFinite(number)) return "N/A";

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

    if (!Number.isFinite(number)) return "N/A";

    return `${formatNumber(number)} km²`;
}


/* =========================================================
   13. LOCAL STORAGE
========================================================= */

function saveData(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (error) {
        console.error("Storage save failed:", error);
        return false;
    }
}


function getStoredData(key, defaultValue = null) {
    try {
        const storedValue = localStorage.getItem(key);

        if (storedValue === null) return defaultValue;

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
   14. THEME MANAGEMENT
========================================================= */

function initializeTheme() {
    const savedTheme = getStoredData(
        CONFIG.STORAGE_KEYS.THEME,
        CONFIG.DEFAULT_THEME
    );

    applyTheme(savedTheme === "light" ? "light" : "dark");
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
   15. MOBILE NAVIGATION
========================================================= */

function initializeMobileNavigation() {
    if (!DOM.mobileMenuToggle || !DOM.mainNavigation) return;

    DOM.mainNavigation.classList.remove("active");

    DOM.mobileMenuToggle.setAttribute(
        "aria-expanded",
        "false"
    );
}


function toggleMobileMenu() {
    if (!DOM.mobileMenuToggle || !DOM.mainNavigation) return;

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
    if (!DOM.mobileMenuToggle || !DOM.mainNavigation) return;

    DOM.mainNavigation.classList.remove("active");
    DOM.mobileMenuToggle.textContent = "☰";

    DOM.mobileMenuToggle.setAttribute(
        "aria-expanded",
        "false"
    );
}


/* =========================================================
   16. LOADING AND ERROR STATES
========================================================= */

function showLoading(message = "Discovering countries...") {
    AppState.isLoading = true;
    AppState.hasError = false;

    if (DOM.loadingIndicator) {
        showElement(DOM.loadingIndicator);

        const text = DOM.loadingIndicator.querySelector("p");

        if (text) text.textContent = message;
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
   17. GENERAL UTILITIES
========================================================= */

function createElement(tagName, className = "") {
    const element = document.createElement(tagName);

    if (className) element.className = className;

    return element;
}


function showElement(element) {
    if (element) element.hidden = false;
}


function hideElement(element) {
    if (element) element.hidden = true;
}


function scrollToSection(element) {
    if (!element) return;

    element.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


/* =========================================================
   18. FOOTER
========================================================= */

function initializeFooter() {
    if (DOM.currentYear) {
        DOM.currentYear.textContent =
            new Date().getFullYear();
    }
}


/* =========================================================
   19. EVENT LISTENERS
========================================================= */

function initializeEventListeners() {

    // Theme
    DOM.themeToggle?.addEventListener(
        "click",
        toggleTheme
    );

    // Mobile menu
    DOM.mobileMenuToggle?.addEventListener(
        "click",
        toggleMobileMenu
    );

    DOM.mainNavigation?.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", closeMobileMenu);
    });

    // Close mobile menu when clicking outside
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

    // Escape key
    document.addEventListener("keydown", event => {
        if (event.key === "Escape") closeMobileMenu();
    });

    // Retry API request
    DOM.retryButton?.addEventListener(
        "click",
        fetchCountries
    );

    // Pagination
    DOM.previousPage?.addEventListener(
        "click",
        goToPreviousPage
    );

    DOM.nextPage?.addEventListener(
        "click",
        goToNextPage
    );

    console.log("Event listeners initialized.");
}


/* =========================================================
   20. START APPLICATION
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    initializeApp
);


/* =========================================================
   END OF STAGE 06
========================================================= */
