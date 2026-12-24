
/* =========================================================
   COUNTRY EXPLORER
   Stage 04 - JavaScript Foundation

   File: script.js
========================================================= */


/* =========================================================
   01. DOM ELEMENTS
========================================================= */

const DOM = {

    // Header
    themeToggle: document.getElementById("themeToggle"),
    mobileMenuToggle: document.getElementById("mobileMenuToggle"),
    mainNavigation: document.querySelector(".main-navigation"),

    // Search
    countrySearch: document.getElementById("countrySearch"),
    searchButton: document.getElementById("searchButton"),

    // Filters
    regionFilter: document.getElementById("regionFilter"),
    sortFilter: document.getElementById("sortFilter"),
    populationFilter: document.getElementById("populationFilter"),
    resetFilters: document.getElementById("resetFilters"),

    // Countries
    countryGrid: document.getElementById("countryGrid"),
    countryCount: document.getElementById("countryCount"),

    // Loading and error
    loadingIndicator: document.getElementById("loadingIndicator"),
    errorMessage: document.getElementById("errorMessage"),
    errorText: document.getElementById("errorText"),
    retryButton: document.getElementById("retryButton"),
    emptyState: document.getElementById("emptyState"),

    // Pagination
    paginationContainer: document.getElementById("paginationContainer"),
    previousPage: document.getElementById("previousPage"),
    nextPage: document.getElementById("nextPage"),
    pageInfo: document.getElementById("pageInfo"),

    // Favourites
    favoritesGrid: document.getElementById("favoritesGrid"),
    favoriteCount: document.getElementById("favoriteCount"),
    favoritesEmpty: document.getElementById("favoritesEmpty"),

    // Comparison
    comparisonSelection: document.getElementById("comparisonSelection"),
    compareButton: document.getElementById("compareButton"),
    clearComparison: document.getElementById("clearComparison"),
    comparisonResults: document.getElementById("comparisonResults"),

    // Country details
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

    // Map
    countryMapSection: document.getElementById("countryMapSection"),
    countryMap: document.getElementById("countryMap"),
    mapCountryName: document.getElementById("mapCountryName"),

    // Attractions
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

    // Footer
    currentYear: document.getElementById("currentYear")

};


/* =========================================================
   02. APPLICATION CONFIGURATION
========================================================= */

const CONFIG = {

    APP_NAME: "Country Explorer",

    STORAGE_KEYS: {
        THEME: "countryExplorer_theme",
        FAVORITES: "countryExplorer_favorites",
        COMPARISON: "countryExplorer_comparison"
    },

    DEFAULT_THEME: "dark",

    COUNTRIES_PER_PAGE: 9,

    MAX_COMPARISON_COUNTRIES: 3

};


/* =========================================================
   03. APPLICATION STATE
========================================================= */

const AppState = {

    // Country data
    allCountries: [],
    filteredCountries: [],
    displayedCountries: [],

    // User selections
    favoriteCountries: [],
    comparisonCountries: [],

    // Selected country
    selectedCountry: null,

    // Pagination
    currentPage: 1,

    // Current theme
    currentTheme: CONFIG.DEFAULT_THEME,

    // Application status
    isLoading: false,
    hasError: false,

    // Search and filter state
    searchQuery: "",
    selectedRegion: "all",
    selectedPopulation: "all",
    selectedSort: "name-asc"

};


/* =========================================================
   04. APPLICATION INITIALIZATION
========================================================= */

function initializeApp() {

    console.log("====================================");
    console.log("COUNTRY EXPLORER INITIALIZED");
    console.log("JavaScript Foundation: Stage 04");
    console.log("====================================");

    try {

        initializeTheme();

        initializeMobileNavigation();

        initializeLocalStorage();

        initializeFooter();

        initializeEventListeners();

        console.log("Application foundation loaded successfully.");

    } catch (error) {

        console.error(
            "Application initialization failed:",
            error
        );

    }

}


/* =========================================================
   05. THEME MANAGEMENT
========================================================= */

function initializeTheme() {

    const savedTheme = getStoredData(
        CONFIG.STORAGE_KEYS.THEME,
        CONFIG.DEFAULT_THEME
    );

    // This project currently uses the premium dark theme.
    // The theme controller is prepared for future expansion.

    AppState.currentTheme =
        savedTheme === "light" ? "light" : "dark";

    applyTheme(AppState.currentTheme);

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

    saveData(
        CONFIG.STORAGE_KEYS.THEME,
        theme
    );

}


function toggleTheme() {

    const newTheme =
        AppState.currentTheme === "dark"
            ? "light"
            : "dark";

    applyTheme(newTheme);

}


/* =========================================================
   06. MOBILE NAVIGATION
========================================================= */

function initializeMobileNavigation() {

    if (!DOM.mobileMenuToggle || !DOM.mainNavigation) {
        return;
    }

    DOM.mainNavigation.classList.remove("active");

    DOM.mobileMenuToggle.setAttribute(
        "aria-expanded",
        "false"
    );

}


function toggleMobileMenu() {

    if (!DOM.mobileMenuToggle || !DOM.mainNavigation) {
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

    if (!DOM.mainNavigation || !DOM.mobileMenuToggle) {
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
   07. LOCAL STORAGE MANAGEMENT
========================================================= */

function saveData(key, value) {

    try {

        localStorage.setItem(
            key,
            JSON.stringify(value)
        );

        return true;

    } catch (error) {

        console.error(
            "Unable to save local data:",
            error
        );

        return false;

    }

}


function getStoredData(key, defaultValue = null) {

    try {

        const storedValue =
            localStorage.getItem(key);

        if (storedValue === null) {
            return defaultValue;
        }

        return JSON.parse(storedValue);

    } catch (error) {

        console.error(
            "Unable to retrieve local data:",
            error
        );

        return defaultValue;

    }

}


function removeStoredData(key) {

    try {

        localStorage.removeItem(key);

        return true;

    } catch (error) {

        console.error(
            "Unable to remove local data:",
            error
        );

        return false;

    }

}


function initializeLocalStorage() {

    const savedFavorites = getStoredData(
        CONFIG.STORAGE_KEYS.FAVORITES,
        []
    );

    const savedComparison = getStoredData(
        CONFIG.STORAGE_KEYS.COMPARISON,
        []
    );

    AppState.favoriteCountries =
        Array.isArray(savedFavorites)
            ? savedFavorites
            : [];

    AppState.comparisonCountries =
        Array.isArray(savedComparison)
            ? savedComparison
            : [];

    updateFavoriteCount();

    updateComparisonSelection();

}


/* =========================================================
   08. NUMBER FORMATTING UTILITIES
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

        return (
            (number / 1000000000).toFixed(2) +
            " Billion"
        );

    }

    if (number >= 1000000) {

        return (
            (number / 1000000).toFixed(2) +
            " Million"
        );

    }

    if (number >= 1000) {

        return (
            (number / 1000).toFixed(1) +
            "K"
        );

    }

    return formatNumber(number);

}


function formatArea(area) {

    const number = Number(area);

    if (!Number.isFinite(number)) {
        return "N/A";
    }

    return formatNumber(number) + " km²";

}


function capitalizeText(text) {

    if (!text || typeof text !== "string") {
        return "";
    }

    return text.charAt(0).toUpperCase() +
        text.slice(1).toLowerCase();

}


/* =========================================================
   09. GENERAL UTILITY FUNCTIONS
========================================================= */

function debounce(callback, delay = 300) {

    let timeoutId;

    return function (...args) {

        clearTimeout(timeoutId);

        timeoutId = setTimeout(() => {

            callback.apply(this, args);

        }, delay);

    };

}


function createElement(tagName, className = "") {

    const element =
        document.createElement(tagName);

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

    if (!element) {
        return;
    }

    element.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}


function getCountryCode(country) {

    return country?.cca3 || "";

}


/* =========================================================
   10. LOADING STATE MANAGEMENT
========================================================= */

function showLoading(message = "Discovering countries...") {

    AppState.isLoading = true;

    AppState.hasError = false;

    if (DOM.loadingIndicator) {

        showElement(DOM.loadingIndicator);

        const loadingText =
            DOM.loadingIndicator.querySelector("p");

        if (loadingText) {
            loadingText.textContent = message;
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

    AppState.isLoading = false;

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
   11. FAVORITE COUNT MANAGEMENT
========================================================= */

function updateFavoriteCount() {

    if (!DOM.favoriteCount) {
        return;
    }

    const total =
        AppState.favoriteCountries.length;

    DOM.favoriteCount.textContent =
        `${total} Saved`;

}


function updateComparisonSelection() {

    if (!DOM.comparisonSelection) {
        return;
    }

    const total =
        AppState.comparisonCountries.length;

    DOM.comparisonSelection.textContent =
        total === 0
            ? "Select countries using the comparison buttons on country cards."
            : `${total} of ${CONFIG.MAX_COMPARISON_COUNTRIES} countries selected.`;

}


/* =========================================================
   12. FOOTER INITIALIZATION
========================================================= */

function initializeFooter() {

    if (DOM.currentYear) {

        DOM.currentYear.textContent =
            new Date().getFullYear();

    }

}


/* =========================================================
   13. EVENT LISTENERS
========================================================= */

function initializeEventListeners() {

    // Theme
    if (DOM.themeToggle) {

        DOM.themeToggle.addEventListener(
            "click",
            toggleTheme
        );

    }


    // Mobile navigation
    if (DOM.mobileMenuToggle) {

        DOM.mobileMenuToggle.addEventListener(
            "click",
            toggleMobileMenu
        );

    }


    // Close mobile menu after navigation
    if (DOM.mainNavigation) {

        DOM.mainNavigation
            .querySelectorAll("a")
            .forEach(link => {

                link.addEventListener(
                    "click",
                    closeMobileMenu
                );

            });

    }


    // Close menu when clicking outside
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


    // Close mobile menu with Escape key
    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {
            closeMobileMenu();
        }

    });


    console.log("Event listeners initialized.");

}


/* =========================================================
   14. APPLICATION STARTUP
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    initializeApp
);


/* =========================================================
   END OF STAGE 04
========================================================= */
