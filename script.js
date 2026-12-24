
/* =========================================================
   COUNTRY EXPLORER
   Stage 05 - REST Countries API Integration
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
   02. APPLICATION CONFIGURATION
========================================================= */

const CONFIG = {

    APP_NAME: "Country Explorer",

    API_URL:
        "https://restcountries.com/v3.1/all",

    API_FIELDS: [
        "name",
        "cca3",
        "flags",
        "capital",
        "region",
        "subregion",
        "population",
        "area",
        "currencies",
        "languages",
        "timezones",
        "idd",
        "car",
        "borders",
        "latlng",
        "maps"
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

    console.log("====================================");
    console.log("COUNTRY EXPLORER");
    console.log("Stage 05 - API Integration");
    console.log("====================================");

    try {

        initializeTheme();

        initializeMobileNavigation();

        initializeLocalStorage();

        initializeFooter();

        initializeEventListeners();

        // Load country information from the API.
        fetchCountries();

    } catch (error) {

        console.error(
            "Application initialization failed:",
            error
        );

    }

}


/* =========================================================
   05. REST COUNTRIES API INTEGRATION
========================================================= */

async function fetchCountries() {

    showLoading("Fetching country information...");

    clearError();

    const controller = new AbortController();

    const timeoutId = setTimeout(() => {
        controller.abort();
    }, CONFIG.REQUEST_TIMEOUT);

    try {

        const fields = CONFIG.API_FIELDS.join(",");

        const apiURL =
            `${CONFIG.API_URL}?fields=${fields}`;

        console.log("API Request:", apiURL);

        const response = await fetch(apiURL, {
            method: "GET",
            headers: {
                "Accept": "application/json"
            },
            signal: controller.signal
        });

        if (!response.ok) {

            throw new Error(
                `API request failed with status ${response.status}`
            );

        }

        const data = await response.json();

        if (!Array.isArray(data)) {

            throw new Error(
                "Invalid API response: Expected an array of countries."
            );

        }

        if (data.length === 0) {

            throw new Error(
                "The API returned no country records."
            );

        }

        // Process and normalize country records.
        const countries = data
            .map(normalizeCountry)
            .filter(Boolean);

        if (countries.length === 0) {

            throw new Error(
                "No valid country information was received."
            );

        }

        // Store the retrieved data.
        AppState.allCountries = countries;

        AppState.filteredCountries = [...countries];

        AppState.currentPage = 1;

        AppState.hasError = false;

        // Update country count.
        updateCountryCount(countries.length);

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

        console.log(
            "Complete country data:",
            AppState.allCountries
        );

        console.log(
            "API integration completed successfully."
        );

    } catch (error) {

        console.error(
            "Country API Error:",
            error
        );

        if (error.name === "AbortError") {

            showError(
                "The API request timed out. Please check your connection and try again."
            );

        } else {

            showError(
                "Unable to retrieve country information. " +
                "Check your internet connection and try again."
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
        !country ||
        !country.name ||
        !country.name.common ||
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

        officialName:
            country.name.official || country.name.common,

        flag: country.flags?.svg ||
            country.flags?.png || "",

        flagAlt: country.flags?.alt || "",

        capital:
            country.capital?.[0] || "N/A",

        region:
            country.region || "N/A",

        subregion:
            country.subregion || "N/A",

        population:
            Number(country.population) || 0,

        area:
            Number(country.area) || 0,

        currencies: currencies,

        currencyNames: currencies.map(currency =>
            currency.name
        ).filter(Boolean),

        currencyCodes: currencies.map(currency =>
            currency.symbol
                ? `${currency.name} (${currency.symbol})`
                : currency.name
        ).filter(Boolean),

        languages: languages,

        timezones:
            country.timezones || [],

        callingCode: callingCode,

        drivingSide:
            country.car?.side || "N/A",

        borders:
            country.borders || [],

        coordinates:
            country.latlng || [],

        googleMaps:
            country.maps?.googleMaps || "",

        openStreetMap:
            country.maps?.openStreetMaps || ""

    };

}


/* =========================================================
   07. COUNTRY COUNT
========================================================= */

function updateCountryCount(total) {

    if (DOM.countryCount) {

        DOM.countryCount.textContent =
            formatNumber(total);

    }

}


/* =========================================================
   08. THEME MANAGEMENT
========================================================= */

function initializeTheme() {

    const savedTheme = getStoredData(
        CONFIG.STORAGE_KEYS.THEME,
        CONFIG.DEFAULT_THEME
    );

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
   09. MOBILE NAVIGATION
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
   10. LOCAL STORAGE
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
   11. NUMBER FORMATTING UTILITIES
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
   12. GENERAL UTILITY FUNCTIONS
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

    return country?.code || "";

}


/* =========================================================
   13. LOADING & ERROR MANAGEMENT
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
   14. FAVOURITES & COMPARISON COUNTS
========================================================= */

function updateFavoriteCount() {

    if (!DOM.favoriteCount) {
        return;
    }

    DOM.favoriteCount.textContent =
        `${AppState.favoriteCountries.length} Saved`;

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
   15. FOOTER INITIALIZATION
========================================================= */

function initializeFooter() {

    if (DOM.currentYear) {

        DOM.currentYear.textContent =
            new Date().getFullYear();

    }

}


/* =========================================================
   16. EVENT LISTENERS
========================================================= */

function initializeEventListeners() {

    // Theme
    if (DOM.themeToggle) {

        DOM.themeToggle.addEventListener(
            "click",
            toggleTheme
        );

    }


    // Mobile menu
    if (DOM.mobileMenuToggle) {

        DOM.mobileMenuToggle.addEventListener(
            "click",
            toggleMobileMenu
        );

    }


    // Navigation links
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


    // Click outside menu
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

        if (event.key === "Escape") {
            closeMobileMenu();
        }

    });


    // Retry API request
    if (DOM.retryButton) {

        DOM.retryButton.addEventListener(
            "click",
            fetchCountries
        );

    }


    console.log("Event listeners initialized.");

}


/* =========================================================
   17. APPLICATION STARTUP
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    initializeApp
);


/* =========================================================
   END OF STAGE 05
========================================================= */
