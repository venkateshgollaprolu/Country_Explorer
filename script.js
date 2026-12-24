
/* =========================================================
   COUNTRY EXPLORER
   FINAL CONSOLIDATED JAVASCRIPT
   Application Features: Stages 01–10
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

    attractionCategoryFilters: document.getElementById(
        "attractionCategoryFilters"
    ),

    currentYear: document.getElementById("currentYear")
};


/* =========================================================
   02. CONFIGURATION
========================================================= */

const CONFIG = {
    API_URL: "https://countries.dev/countries",

    API_FIELDS: [
        "name",
        "alpha2Code",
        "alpha3Code",
        "capital",
        "region",
        "subregion",
        "population",
        "area",
        "currencies",
        "languages",
        "callingCodes",
        "timezones",
        "borders",
        "latlng",
        "flags",
        "maps"
    ],

    ATTRACTIONS_URL: "data/attractions.json",

    STORAGE_KEYS: {
        THEME: "countryExplorer_theme",
        FAVORITES: "countryExplorer_favorites",
        COMPARISON: "countryExplorer_comparison"
    },

    DEFAULT_THEME: "dark",
    COUNTRIES_PER_PAGE: 9,
    MAX_COMPARISON_COUNTRIES: 3,
    REQUEST_TIMEOUT: 15000,
    SEARCH_DELAY: 300,
    DEFAULT_MAP_ZOOM: 5,

    ATTRACTION_CATEGORIES: [
        "historical",
        "beaches",
        "nature",
        "cultural",
        "landmarks",
        "adventure"
    ]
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

    attractions: [],
    filteredAttractions: [],
    selectedAttraction: null,
    selectedAttractionCategory: "all",

    currentPage: 1,
    currentTheme: CONFIG.DEFAULT_THEME,

    mapInstance: null,
    mapMarker: null,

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
    console.log("COUNTRY EXPLORER INITIALIZED");

    initializeTheme();

    initializeMobileNavigation();

    initializeLocalStorage();

    initializeFooter();

    initializeEventListeners();

    hideElement(DOM.countryDetails);

    hideElement(DOM.countryMapSection);

    hideElement(DOM.attractionDetails);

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

        const url =
            `${CONFIG.API_URL}?fields=${fields}&sort=name`;

        const response = await fetch(url, {
            method: "GET",
            headers: {
                Accept: "application/json"
            },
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

        renderFavorites();

        renderComparisonSelection();

        console.log(
            `Successfully loaded ${countries.length} countries.`
        );

    } catch (error) {
        console.error("Country API error:", error);

        if (error.name === "AbortError") {
            showError(
                "Request timed out. Please try again."
            );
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
    if (!country?.name || !country?.alpha3Code) {
        return null;
    }

    const currencies = Array.isArray(country.currencies)
        ? country.currencies
        : [];

    const languages = Array.isArray(country.languages)
        ? country.languages
        : [];

    const callingCodes = Array.isArray(country.callingCodes)
        ? country.callingCodes
        : [];

    const flagURL =
        country.flags?.svg ||
        country.flags?.png ||
        (
            country.alpha2Code
                ? `https://countries.dev/flags/${country.alpha2Code.toLowerCase()}.svg`
                : ""
        );

    return {
        code: country.alpha3Code,

        name: country.name,

        officialName: country.name,

        flag: flagURL,

        flagAlt: `Flag of ${country.name}`,

        capital: Array.isArray(country.capital)
            ? country.capital[0] || "N/A"
            : country.capital || "N/A",

        region: country.region || "N/A",

        subregion: country.subregion || "N/A",

        population: Number(country.population) || 0,

        area: Number(country.area) || 0,

        currencies,

        currencyNames: currencies
            .map(item => item.name)
            .filter(Boolean),

        currencyCodes: currencies
            .map(item =>
                item.symbol
                    ? `${item.name} (${item.symbol})`
                    : item.name
            )
            .filter(Boolean),

        languages: languages.map(item =>
            typeof item === "string"
                ? item
                : item.name
        ).filter(Boolean),

        timezones: country.timezones || [],

        callingCode: callingCodes.length
            ? `+${callingCodes[0]}`
            : "N/A",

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
   11. APPLY SEARCH, FILTERS AND SORTING
========================================================= */

function applyCountryFilters() {
    let countries = [...AppState.allCountries];

    // Search by country name or capital.
    if (AppState.searchQuery) {
        const query =
            AppState.searchQuery.toLowerCase();

        countries = countries.filter(country => {
            const nameMatch =
                country.name.toLowerCase().includes(query);

            const capitalMatch =
                country.capital.toLowerCase().includes(query);

            return nameMatch || capitalMatch;
        });
    }

    // Region filter.
    if (AppState.selectedRegion !== "all") {
        countries = countries.filter(country =>
            country.region === AppState.selectedRegion
        );
    }

    // Population filter.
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
   12. RESET FILTERS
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

    const fragment =
        document.createDocumentFragment();

    AppState.displayedCountries.forEach(country => {
        fragment.appendChild(
            createCountryCard(country)
        );
    });

    DOM.countryGrid.appendChild(fragment);

    updatePagination();
}


/* =========================================================
   14. CREATE COUNTRY CARD
========================================================= */

function createCountryCard(country) {
    const card = createElement(
        "article",
        "country-card"
    );

    card.dataset.countryCode = country.code;

    const imageContainer = createElement(
        "div",
        "country-card-image"
    );

    const image = createElement("img");

    image.src = country.flag;

    image.alt =
        country.flagAlt || `Flag of ${country.name}`;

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

    capital.textContent =
        `Capital: ${country.capital}`;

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

        createInfoItem(
            "Country Code",
            country.code
        )
    );

    const actions = createElement(
        "div",
        "country-card-actions"
    );

    // View details.
    const detailsButton = createElement("button");

    detailsButton.type = "button";

    detailsButton.textContent = "View Details";

    detailsButton.dataset.action = "details";

    detailsButton.dataset.code = country.code;

    // Favorite button.
    const favoriteButton = createElement("button");

    favoriteButton.type = "button";

    favoriteButton.textContent =
        AppState.favoriteCountries.includes(country.code)
            ? "♥"
            : "♡";

    favoriteButton.dataset.action = "favorite";

    favoriteButton.dataset.code = country.code;

    favoriteButton.setAttribute(
        "aria-label",
        `Toggle favorite for ${country.name}`
    );

    // Comparison button.
    const compareButton = createElement("button");

    compareButton.type = "button";

    const isSelected =
        AppState.comparisonCountries.includes(country.code);

    compareButton.textContent =
        isSelected ? "Selected" : "Compare";

    compareButton.dataset.action = "compare";

    compareButton.dataset.code = country.code;

    actions.append(
        detailsButton,
        favoriteButton,
        compareButton
    );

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


function createInfoItem(label, value) {
    const item = createElement("div");

    const heading = createElement("span");

    heading.textContent = label;

    const data = createElement("strong");

    data.textContent = value || "N/A";

    item.append(
        heading,
        data
    );

    return item;
}


/* =========================================================
   15. PAGINATION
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
   16. COUNTRY DETAILS PAGE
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

    setDetailText(
        DOM.detailCountryName,
        country.name
    );

    setDetailText(
        DOM.detailOfficialName,
        country.officialName
    );

    setDetailText(
        DOM.detailCapital,
        country.capital
    );

    setDetailText(
        DOM.detailRegion,
        country.region
    );

    setDetailText(
        DOM.detailSubregion,
        country.subregion
    );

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
                const name =
                    currency.name || "Unknown currency";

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

    // Interactive map.
    initializeCountryMap(country);

    // Tourist attractions.
    loadCountryAttractions(country);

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
        const borderCountry =
            AppState.allCountries.find(
                item => item.code === borderCode
            );

        const button = createElement(
            "button",
            "border-country-button"
        );

        button.type = "button";

        button.textContent =
            borderCountry
                ? borderCountry.name
                : borderCode;

        button.dataset.code = borderCode;

        button.addEventListener("click", () => {
            showCountryDetails(borderCode);
        });

        container.appendChild(button);
    });
}


function returnToCountryList() {
    AppState.selectedCountry = null;

    destroyCountryMap();

    hideElement(DOM.countryDetails);

    hideElement(DOM.attractionDetails);

    showElement(DOM.countryGrid);

    updatePagination();

    scrollToSection(DOM.countryGrid);
}


/* =========================================================
   17. FAVORITES MANAGEMENT
========================================================= */

function toggleFavorite(countryCode) {
    const index =
        AppState.favoriteCountries.indexOf(countryCode);

    if (index >= 0) {
        AppState.favoriteCountries.splice(index, 1);
    } else {
        AppState.favoriteCountries.push(countryCode);
    }

    saveData(
        CONFIG.STORAGE_KEYS.FAVORITES,
        AppState.favoriteCountries
    );

    updateFavoriteCount();

    renderFavorites();

    renderCountryCards();

    updateDetailFavoriteButton();
}


function toggleSelectedCountryFavorite() {
    if (!AppState.selectedCountry) return;

    toggleFavorite(
        AppState.selectedCountry.code
    );
}


function renderFavorites() {
    if (!DOM.favoritesGrid) return;

    DOM.favoritesGrid.innerHTML = "";

    const favoriteCountries =
        AppState.favoriteCountries
            .map(code =>
                AppState.allCountries.find(
                    country => country.code === code
                )
            )
            .filter(Boolean);

    updateFavoriteCount();

    if (favoriteCountries.length === 0) {
        showElement(DOM.favoritesEmpty);

        return;
    }

    hideElement(DOM.favoritesEmpty);

    favoriteCountries.forEach(country => {
        DOM.favoritesGrid.appendChild(
            createCountryCard(country)
        );
    });
}


function updateFavoriteCount() {
    if (!DOM.favoriteCount) return;

    DOM.favoriteCount.textContent =
        `${AppState.favoriteCountries.length} Saved`;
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

    DOM.detailFavoriteButton.textContent =
        isFavorite
            ? "♥ Remove from Favorites"
            : "♡ Add to Favorites";

    DOM.detailFavoriteButton.setAttribute(
        "aria-pressed",
        String(isFavorite)
    );
}


/* =========================================================
   18. COUNTRY COMPARISON
========================================================= */

function toggleComparison(countryCode) {
    const index =
        AppState.comparisonCountries.indexOf(countryCode);

    if (index >= 0) {
        AppState.comparisonCountries.splice(index, 1);

    } else {
        if (
            AppState.comparisonCountries.length >=
            CONFIG.MAX_COMPARISON_COUNTRIES
        ) {
            alert(
                `You can compare a maximum of ${CONFIG.MAX_COMPARISON_COUNTRIES} countries.`
            );

            return;
        }

        AppState.comparisonCountries.push(countryCode);
    }

    saveData(
        CONFIG.STORAGE_KEYS.COMPARISON,
        AppState.comparisonCountries
    );

    renderComparisonSelection();

    renderCountryCards();

    renderFavorites();
}


function renderComparisonSelection() {
    if (!DOM.comparisonSelection) return;

    const total =
        AppState.comparisonCountries.length;

    DOM.comparisonSelection.textContent =
        total === 0
            ? "Select countries using the comparison buttons on country cards."
            : `${total} of ${CONFIG.MAX_COMPARISON_COUNTRIES} countries selected.`;
}


function compareSelectedCountries() {
    if (!DOM.comparisonResults) return;

    DOM.comparisonResults.innerHTML = "";

    if (AppState.comparisonCountries.length < 2) {
        DOM.comparisonResults.textContent =
            "Please select at least two countries to compare.";

        return;
    }

    const countries =
        AppState.comparisonCountries
            .map(code =>
                AppState.allCountries.find(
                    country => country.code === code
                )
            )
            .filter(Boolean);

    const table = createElement("table");

    table.className = "comparison-table";

    const header = createElement("tr");

    const heading = createElement("th");

    heading.textContent = "Information";

    header.appendChild(heading);

    countries.forEach(country => {
        const cell = createElement("th");

        cell.textContent = country.name;

        header.appendChild(cell);
    });

    table.appendChild(header);

    const comparisonRows = [
        {
            label: "Capital",
            getValue: country => country.capital
        },
        {
            label: "Region",
            getValue: country => country.region
        },
        {
            label: "Population",
            getValue: country => formatNumber(country.population)
        },
        {
            label: "Area",
            getValue: country => formatArea(country.area)
        },
        {
            label: "Currency",
            getValue: country =>
                country.currencyNames.join(", ") || "N/A"
        },
        {
            label: "Languages",
            getValue: country =>
                country.languages.join(", ") || "N/A"
        },
        {
            label: "Time Zones",
            getValue: country =>
                country.timezones.join(", ") || "N/A"
        },
        {
            label: "Driving Side",
            getValue: country => country.drivingSide
        }
    ];

    comparisonRows.forEach(row => {
        const tableRow = createElement("tr");

        const labelCell = createElement("td");

        labelCell.textContent = row.label;

        tableRow.appendChild(labelCell);

        countries.forEach(country => {
            const cell = createElement("td");

            cell.textContent = row.getValue(country);

            tableRow.appendChild(cell);
        });

        table.appendChild(tableRow);
    });

    DOM.comparisonResults.appendChild(table);
}


function clearComparison() {
    AppState.comparisonCountries = [];

    saveData(
        CONFIG.STORAGE_KEYS.COMPARISON,
        []
    );

    if (DOM.comparisonResults) {
        DOM.comparisonResults.innerHTML = "";
    }

    renderComparisonSelection();

    renderCountryCards();

    renderFavorites();
}


/* =========================================================
   19. INTERACTIVE COUNTRY MAP
========================================================= */

function initializeCountryMap(country) {
    if (!DOM.countryMapSection || !DOM.countryMap) {
        return;
    }

    showElement(DOM.countryMapSection);

    setDetailText(
        DOM.mapCountryName,
        `${country.name} - Geographic Location`
    );

    if (typeof L === "undefined") {
        showMapMessage(
            "Map library could not be loaded. Check your internet connection."
        );

        return;
    }

    const coordinates = country.coordinates;

    if (
        !Array.isArray(coordinates) ||
        coordinates.length < 2 ||
        !Number.isFinite(Number(coordinates[0])) ||
        !Number.isFinite(Number(coordinates[1]))
    ) {
        showMapMessage(
            "Geographical coordinates are not available for this country."
        );

        return;
    }

    const latitude = Number(coordinates[0]);

    const longitude = Number(coordinates[1]);

    if (
        latitude < -90 ||
        latitude > 90 ||
        longitude < -180 ||
        longitude > 180
    ) {
        showMapMessage("Invalid geographical coordinates.");

        return;
    }

    if (AppState.mapInstance) {
        AppState.mapInstance.remove();

        AppState.mapInstance = null;

        AppState.mapMarker = null;
    }

    DOM.countryMap.innerHTML = "";

    DOM.countryMap.style.display = "block";

    DOM.countryMap.style.height = "420px";

    AppState.mapInstance = L.map(DOM.countryMap, {
        center: [latitude, longitude],
        zoom: CONFIG.DEFAULT_MAP_ZOOM,
        scrollWheelZoom: false
    });

    L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            maxZoom: 18,

            attribution:
                '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors'
        }
    ).addTo(AppState.mapInstance);

    AppState.mapMarker = L.marker([
        latitude,
        longitude
    ]).addTo(AppState.mapInstance);

    AppState.mapMarker.bindPopup(
        `<strong>${escapeHTML(country.name)}</strong><br>
         Capital: ${escapeHTML(country.capital)}`
    );

    AppState.mapMarker.openPopup();

    setTimeout(() => {
        if (AppState.mapInstance) {
            AppState.mapInstance.invalidateSize();
        }
    }, 200);
}


function showMapMessage(message) {
    if (!DOM.countryMap) return;

    if (AppState.mapInstance) {
        AppState.mapInstance.remove();

        AppState.mapInstance = null;

        AppState.mapMarker = null;
    }

    DOM.countryMap.innerHTML = "";

    const messageElement = createElement(
        "div",
        "map-message"
    );

    messageElement.textContent = message;

    DOM.countryMap.style.display = "flex";

    DOM.countryMap.style.alignItems = "center";

    DOM.countryMap.style.justifyContent = "center";

    DOM.countryMap.appendChild(messageElement);
}


function destroyCountryMap() {
    if (AppState.mapInstance) {
        AppState.mapInstance.remove();

        AppState.mapInstance = null;

        AppState.mapMarker = null;
    }

    hideElement(DOM.countryMapSection);
}


/* =========================================================
   20. TOURIST ATTRACTIONS DATA
========================================================= */

/*
   Data source:
   data/attractions.json

   Each attraction should contain:
   id, countryCode, name, category, description,
   location, image, latitude and longitude.
*/


async function loadCountryAttractions(country) {
    if (!DOM.attractionsGrid) return;

    AppState.attractions = [];

    AppState.filteredAttractions = [];

    AppState.selectedAttraction = null;

    AppState.selectedAttractionCategory = "all";

    DOM.attractionsGrid.innerHTML = "";

    hideElement(DOM.attractionDetails);

    setDetailText(
        DOM.attractionsCountryName,
        country.name
    );

    updateAttractionCategoryButtons();

    try {
        const response = await fetch(
            CONFIG.ATTRACTIONS_URL
        );

        if (!response.ok) {
            throw new Error(
                `Attractions data error: ${response.status}`
            );
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error(
                "Invalid attractions data format."
            );
        }

        AppState.attractions = data.filter(
            attraction =>
                attraction.countryCode === country.code
        );

        AppState.filteredAttractions =
            [...AppState.attractions];

        renderAttractions();

    } catch (error) {
        console.error(
            "Unable to load attractions:",
            error
        );

        AppState.attractions = [];

        AppState.filteredAttractions = [];

        renderAttractions();

    }
}


/* =========================================================
   21. ATTRACTION CATEGORY FILTERS
========================================================= */

function handleAttractionCategory(category) {
    AppState.selectedAttractionCategory = category;

    if (category === "all") {
        AppState.filteredAttractions =
            [...AppState.attractions];

    } else {
        AppState.filteredAttractions =
            AppState.attractions.filter(
                attraction =>
                    attraction.category?.toLowerCase() === category
            );
    }

    updateAttractionCategoryButtons();

    renderAttractions();
}


function updateAttractionCategoryButtons() {
    if (!DOM.attractionCategoryFilters) return;

    const buttons =
        DOM.attractionCategoryFilters.querySelectorAll(
            "[data-category]"
        );

    buttons.forEach(button => {
        const isActive =
            button.dataset.category ===
            AppState.selectedAttractionCategory;

        button.classList.toggle("active", isActive);

        button.setAttribute(
            "aria-pressed",
            String(isActive)
        );
    });
}


/* =========================================================
   22. RENDER TOURIST ATTRACTIONS
========================================================= */

function renderAttractions() {
    if (!DOM.attractionsGrid) return;

    DOM.attractionsGrid.innerHTML = "";

    const attractions =
        AppState.filteredAttractions;

    if (!attractions.length) {
        showElement(DOM.attractionsEmpty);

        return;
    }

    hideElement(DOM.attractionsEmpty);

    const fragment =
        document.createDocumentFragment();

    attractions.forEach(attraction => {
        fragment.appendChild(
            createAttractionCard(attraction)
        );
    });

    DOM.attractionsGrid.appendChild(fragment);
}


function createAttractionCard(attraction) {
    const card = createElement(
        "article",
        "attraction-card"
    );

    const image = createElement("img");

    image.src = attraction.image || "";

    image.alt = attraction.name || "Tourist attraction";

    image.loading = "lazy";

    image.onerror = () => {
        image.style.display = "none";
    };

    const content = createElement(
        "div",
        "attraction-card-content"
    );

    const category = createElement(
        "span",
        "attraction-card-category"
    );

    category.textContent =
        attraction.category || "Attraction";

    const title = createElement("h3");

    title.textContent =
        attraction.name || "Unnamed attraction";

    const location = createElement("p");

    location.textContent =
        attraction.location || "Location unavailable";

    const button = createElement("button");

    button.type = "button";

    button.textContent = "Explore Details";

    button.dataset.attractionId =
        attraction.id;

    content.append(
        category,
        title,
        location,
        button
    );

    card.append(
        image,
        content
    );

    return card;
}


/* =========================================================
   23. ATTRACTION DETAILS
========================================================= */

function showAttractionDetails(attractionId) {
    const attraction =
        AppState.attractions.find(
            item => String(item.id) === String(attractionId)
        );

    if (!attraction) {
        console.warn("Attraction not found:", attractionId);

        return;
    }

    AppState.selectedAttraction = attraction;

    setDetailText(
        DOM.attractionName,
        attraction.name
    );

    setDetailText(
        DOM.attractionCategory,
        attraction.category
    );

    setDetailText(
        DOM.attractionDescription,
        attraction.description
    );

    setDetailText(
        DOM.attractionLocation,
        attraction.location
    );

    if (DOM.attractionImage) {
        DOM.attractionImage.src =
            attraction.image || "";

        DOM.attractionImage.alt =
            attraction.name || "Tourist attraction";

        DOM.attractionImage.hidden =
            !attraction.image;
    }

    if (DOM.googleMapsLink) {
        const mapsURL =
            attraction.googleMaps ||
            (
                Number.isFinite(Number(attraction.latitude)) &&
                Number.isFinite(Number(attraction.longitude))
                    ? `https://www.google.com/maps?q=${attraction.latitude},${attraction.longitude}`
                    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        `${attraction.name}, ${attraction.location || ""}`
                    )}`
            );

        DOM.googleMapsLink.href = mapsURL;

        DOM.googleMapsLink.target = "_blank";

        DOM.googleMapsLink.rel =
            "noopener noreferrer";
    }

    showElement(DOM.attractionDetails);

    scrollToSection(DOM.attractionDetails);
}


function closeAttractionDetails() {
    AppState.selectedAttraction = null;

    hideElement(DOM.attractionDetails);
}


/* =========================================================
   24. NUMBER FORMATTING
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
   25. LOCAL STORAGE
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
            "Storage save failed:",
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
            "Storage retrieval failed:",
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
            "Storage removal failed:",
            error
        );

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
        Array.isArray(favorites)
            ? [...new Set(favorites)]
            : [];

    AppState.comparisonCountries =
        Array.isArray(comparison)
            ? [...new Set(comparison)].slice(
                0,
                CONFIG.MAX_COMPARISON_COUNTRIES
            )
            : [];

    updateFavoriteCount();

    renderComparisonSelection();
}

/* =========================================================
   COUNTRY COUNT
========================================================= */

function updateCountryCount(count) {
    if (!DOM.countryCount) return;

    DOM.countryCount.textContent =
        `${count} Countries Found`;
}
/* =========================================================
   26. THEME MANAGEMENT
========================================================= */

function initializeTheme() {
    const savedTheme = getStoredData(
        CONFIG.STORAGE_KEYS.THEME,
        CONFIG.DEFAULT_THEME
    );

    applyTheme(
        savedTheme === "light"
            ? "light"
            : "dark"
    );
}


function applyTheme(theme) {
    if (
        theme !== "dark" &&
        theme !== "light"
    ) {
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
    applyTheme(
        AppState.currentTheme === "dark"
            ? "light"
            : "dark"
    );
}


/* =========================================================
   27. MOBILE NAVIGATION
========================================================= */

function initializeMobileNavigation() {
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
   28. LOADING AND ERROR MANAGEMENT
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
   29. GENERAL UTILITIES
========================================================= */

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


function escapeHTML(value) {
    return String(value ?? "").replace(
        /[&<>"']/g,
        character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[character]
    );
}


/* =========================================================
   30. FOOTER
========================================================= */

function initializeFooter() {
    if (DOM.currentYear) {
        DOM.currentYear.textContent =
            new Date().getFullYear();
    }
}


/* =========================================================
   31. EVENT LISTENERS
========================================================= */

function initializeEventListeners() {

    // Theme.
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

            closeAttractionDetails();
        }
    });


    // API retry.
    DOM.retryButton?.addEventListener(
        "click",
        fetchCountries
    );


    // Search.
    DOM.countrySearch?.addEventListener(
        "input",
        debouncedSearch
    );

    DOM.searchButton?.addEventListener(
        "click",
        handleSearch
    );

    DOM.countrySearch?.addEventListener(
        "keydown",
        event => {
            if (event.key === "Enter") {
                event.preventDefault();

                handleSearch();
            }
        }
    );


    // Filters.
    DOM.regionFilter?.addEventListener(
        "change",
        handleRegionFilter
    );

    DOM.populationFilter?.addEventListener(
        "change",
        handlePopulationFilter
    );

    DOM.sortFilter?.addEventListener(
        "change",
        handleSorting
    );

    DOM.resetFilters?.addEventListener(
        "click",
        resetAllFilters
    );


    // Country card actions.
    function handleCountryCardAction(event) {
        const button = event.target.closest(
            "button[data-action]"
        );

        if (!button) return;

        const code = button.dataset.code;

        if (!code) return;

        switch (button.dataset.action) {
            case "details":
                showCountryDetails(code);
                break;

            case "favorite":
                toggleFavorite(code);
                break;

            case "compare":
                toggleComparison(code);
                break;
        }
    }

    DOM.countryGrid?.addEventListener(
        "click",
        handleCountryCardAction
    );

    DOM.favoritesGrid?.addEventListener(
        "click",
        handleCountryCardAction
    );


    // Country details.
    DOM.backToCountries?.addEventListener(
        "click",
        returnToCountryList
    );

    DOM.detailFavoriteButton?.addEventListener(
        "click",
        toggleSelectedCountryFavorite
    );


    // Comparison.
    DOM.compareButton?.addEventListener(
        "click",
        compareSelectedCountries
    );

    DOM.clearComparison?.addEventListener(
        "click",
        clearComparison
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


    // Attraction categories.
    DOM.attractionCategoryFilters?.addEventListener(
        "click",
        event => {
            const button = event.target.closest(
                "[data-category]"
            );

            if (!button) return;

            handleAttractionCategory(
                button.dataset.category
            );
        }
    );


    // Attraction card details.
    DOM.attractionsGrid?.addEventListener(
        "click",
        event => {
            const button = event.target.closest(
                "[data-attraction-id]"
            );

            if (!button) return;

            showAttractionDetails(
                button.dataset.attractionId
            );
        }
    );


    // Close attraction details.
    DOM.closeAttractionDetails?.addEventListener(
        "click",
        closeAttractionDetails
    );


    console.log("All event listeners initialized.");
}


/* =========================================================
   32. START APPLICATION
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    initializeApp
);


/* =========================================================
   END OF FINAL CONSOLIDATED SCRIPT
========================================================= */
