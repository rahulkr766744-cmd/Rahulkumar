/* ==========================================
   CSAB PREFERENCE ORDER TOOL
========================================== */


/* ==========================================
   GLOBAL VARIABLES
========================================== */

let colleges = [];

let preferences = [];

let draggedItem = null;


/* ==========================================
   DOM ELEMENTS
========================================== */

const collegeList =
    document.getElementById("collegeList");

const preferenceList =
    document.getElementById("preferenceList");

const searchInput =
    document.getElementById("searchInput");

const typeFilter =
    document.getElementById("typeFilter");

const stateFilter =
    document.getElementById("stateFilter");

const clearFilters =
    document.getElementById("clearFilters");

const saveBtn =
    document.getElementById("saveBtn");

const exportCsvBtn =
    document.getElementById("exportCsvBtn");

const exportJsonBtn =
    document.getElementById("exportJsonBtn");

const importJson =
    document.getElementById("importJson");

const clearPreferences =
    document.getElementById("clearPreferences");

const themeToggle =
    document.getElementById("themeToggle");

const toast =
    document.getElementById("toast");

const collegeCount =
    document.getElementById("collegeCount");

const branchCount =
    document.getElementById("branchCount");

const preferenceCount =
    document.getElementById("preferenceCount");

const resultCount =
    document.getElementById("resultCount");


/* ==========================================
   LOAD COLLEGES
========================================== */

async function loadColleges() {

    try {

        const response =
            await fetch("colleges.json");

        if (!response.ok) {

            throw new Error(
                "Could not load colleges.json"
            );

        }

        colleges =
            await response.json();

        initializeFilters();

        updateStatistics();

        renderColleges();

        loadSavedPreferences();

    }

    catch (error) {

        console.error(error);

        collegeList.innerHTML = `

            <div class="empty-state">

                <div class="empty-icon">
                    ⚠️
                </div>

                <h3>
                    Could not load college data
                </h3>

                <p>
                    Make sure colleges.json is in
                    the same folder as index.html.
                </p>

            </div>

        `;

    }

}


/* ==========================================
   INITIALIZE FILTERS
========================================== */

function initializeFilters() {

    const types =
        [...new Set(
            colleges.map(college => college.type)
        )].sort();


    const states =
        [...new Set(
            colleges.map(college => college.state)
        )].sort();


    types.forEach(type => {

        const option =
            document.createElement("option");

        option.value = type;

        option.textContent = type;

        typeFilter.appendChild(option);

    });


    states.forEach(state => {

        const option =
            document.createElement("option");

        option.value = state;

        option.textContent = state;

        stateFilter.appendChild(option);

    });

}


/* ==========================================
   STATISTICS
========================================== */

function updateStatistics() {

    const totalBranches =
        colleges.reduce(

            (total, college) =>

                total +
                college.branches.length,

            0

        );


    collegeCount.textContent =
        colleges.length;


    branchCount.textContent =
        totalBranches;


    preferenceCount.textContent =
        preferences.length;

}


/* ==========================================
   FILTER COLLEGES
========================================== */

function getFilteredColleges() {

    const search =
        searchInput.value
            .trim()
            .toLowerCase();


    const selectedType =
        typeFilter.value;


    const selectedState =
        stateFilter.value;


    return colleges.filter(college => {

        const matchesType =

            selectedType === "all" ||

            college.type === selectedType;


        const matchesState =

            selectedState === "all" ||

            college.state === selectedState;


        const collegeMatches =

            college.institute
                .toLowerCase()
                .includes(search)

            ||

            college.shortName
                .toLowerCase()
                .includes(search);


        const branchMatches =

            college.branches.some(branch =>

                branch
                    .toLowerCase()
                    .includes(search)

            );


        const matchesSearch =

            search === "" ||

            collegeMatches ||

            branchMatches;


        return (

            matchesType &&

            matchesState &&

            matchesSearch

        );

    });

}


/* ==========================================
   RENDER COLLEGES
========================================== */

function renderColleges() {

    const filteredColleges =
        getFilteredColleges();


    resultCount.textContent =

        `${filteredColleges.length} colleges`;


    if (filteredColleges.length === 0) {

        collegeList.innerHTML = `

            <div class="empty-state">

                <div class="empty-icon">
                    🔍
                </div>

                <h3>
                    No colleges found
                </h3>

                <p>
                    Try changing your search
                    or filters.
                </p>

            </div>

        `;

        return;

    }


    collegeList.innerHTML = "";


    filteredColleges.forEach(college => {

        const card =
            document.createElement("div");

        card.className =
            "college-card";


        const collegeMatchesSearch =

            college.institute
                .toLowerCase()
                .includes(
                    searchInput.value
                        .trim()
                        .toLowerCase()
                )

            ||

            college.shortName
                .toLowerCase()
                .includes(
                    searchInput.value
                        .trim()
                        .toLowerCase()
                );


        let branchesToShow =
            college.branches;


        if (

            searchInput.value
                .trim()
                .length > 0 &&

            !collegeMatchesSearch

        ) {

            branchesToShow =

                college.branches.filter(

                    branch =>

                        branch
                            .toLowerCase()
                            .includes(

                                searchInput.value
                                    .trim()
                                    .toLowerCase()

                            )

                );

        }


        card.innerHTML = `

            <div class="college-info">

                <div class="college-name">

                    ${escapeHTML(
                        college.institute
                    )}

                </div>

                <div class="college-meta">

                    <span class="badge">

                        ${escapeHTML(
                            college.type
                        )}

                    </span>

                    <span>

                        ${escapeHTML(
                            college.state
                        )}

                    </span>

                </div>

            </div>

            <div class="branch-list">

                ${branchesToShow.map(

                    branch =>

                        createBranchHTML(
                            college,
                            branch
                        )

                ).join("")}

            </div>

        `;


        collegeList.appendChild(card);

    });

}


/* ==========================================
   CREATE BRANCH HTML
========================================== */

function createBranchHTML(
    college,
    branch
) {

    const id =
        createPreferenceId(
            college,
            branch
        );


    const exists =

        preferences.some(
            item => item.id === id
        );


    return `

        <div class="branch-item">

            <span class="branch-name">

                ${escapeHTML(branch)}

            </span>

            <button

                class="add-btn
                ${exists ? "added" : ""}"

                data-college=
                "${escapeAttribute(
                    college.institute
                )}"

                data-shortname=
                "${escapeAttribute(
                    college.shortName
                )}"

                data-type=
                "${escapeAttribute(
                    college.type
                )}"

                data-state=
                "${escapeAttribute(
                    college.state
                )}"

                data-branch=
                "${escapeAttribute(
                    branch
                )}"

                ${exists ? "disabled" : ""}

            >

                ${exists
                    ? "✓ Added"
                    : "+ Add"}

            </button>

        </div>

    `;

}


/* ==========================================
   CREATE UNIQUE ID
========================================== */

function createPreferenceId(
    college,
    branch
) {

    return (

        college.institute +

        "|" +

        branch

    );

}


/* ==========================================
   ADD PREFERENCE
========================================== */

function addPreference(
    college,
    branch
) {

    const id =
        createPreferenceId(
            college,
            branch
        );


    const exists =

        preferences.some(
            item => item.id === id
        );


    if (exists) {

        showToast(
            "Already added!"
        );

        return;

    }


    preferences.push({

        id: id,

        institute:
            college.institute,

        shortName:
            college.shortName,

        type:
            college.type,

        state:
            college.state,

        branch:
            branch

    });


    renderPreferences();

    renderColleges();

    updateStatistics();

    showToast(
        "Added to preference list"
    );

}


/* ==========================================
   RENDER PREFERENCES
========================================== */

function renderPreferences() {

    preferenceList.innerHTML = "";


    if (preferences.length === 0) {

        preferenceList.innerHTML = `

            <div class="empty-state">

                <div class="empty-icon">
                    📋
                </div>

                <h3>
                    No preferences added
                </h3>

                <p>
                    Add colleges and branches
                    from the left side.
                </p>

            </div>

        `;

        return;

    }


    preferences.forEach(
        (item, index) => {

            const element =
                document.createElement("div");

            element.className =
                "preference-item";

            element.draggable = true;

            element.dataset.id =
                item.id;


            element.innerHTML = `

                <div class="drag-icon">
                    ☰
                </div>

                <div class="preference-number">

                    ${index + 1}

                </div>

                <div class="preference-details">

                    <div class="
                        preference-college">

                        ${escapeHTML(
                            item.institute
                        )}

                    </div>

                    <div class="
                        preference-branch">

                        ${escapeHTML(
                            item.branch
                        )}

                    </div>

                    <div class="
                        preference-meta">

                        ${escapeHTML(
                            item.type
                        )}

                        •
                        
                        ${escapeHTML(
                            item.state
                        )}

                    </div>

                </div>

                <button

                    class="remove-btn"

                    data-id=
                    "${escapeAttribute(
                        item.id
                    )}"

                    title="Remove"

                >

                    ✕

                </button>

            `;


            preferenceList.appendChild(
                element
            );

        }
    );


    setupDragAndDrop();

}


/* ==========================================
   REMOVE PREFERENCE
========================================== */

function removePreference(id) {

    preferences =

        preferences.filter(
            item => item.id !== id
        );


    renderPreferences();

    renderColleges();

    updateStatistics();

}


/* ==========================================
   DRAG AND DROP
========================================== */

function setupDragAndDrop() {

    const items =

        document.querySelectorAll(
            ".preference-item"
        );


    items.forEach(item => {


        item.addEventListener(
            "dragstart",
            () => {

                draggedItem = item;

                item.classList.add(
                    "dragging"
                );

            }
        );


        item.addEventListener(
            "dragend",
            () => {

                item.classList.remove(
                    "dragging"
                );

                draggedItem = null;

                updatePreferenceOrder();

            }
        );


        item.addEventListener(
            "dragover",
            event => {

                event.preventDefault();


                if (

                    draggedItem === item

                ) {

                    return;

                }


                const rect =
                    item.getBoundingClientRect();


                const middle =
                    rect.top +
                    rect.height / 2;


                if (
                    event.clientY <
                    middle
                ) {

                    item.parentNode.insertBefore(

                        draggedItem,

                        item

                    );

                }

                else {

                    item.parentNode.insertBefore(

                        draggedItem,

                        item.nextSibling

                    );

                }

            }
        );

    });

}


/* ==========================================
   UPDATE PREFERENCE ORDER
========================================== */

function updatePreferenceOrder() {

    const ids =

        [...document.querySelectorAll(
            ".preference-item"
        )]

        .map(
            item =>
                item.dataset.id
        );


    preferences.sort(

        (a, b) =>

            ids.indexOf(a.id) -

            ids.indexOf(b.id)

    );


    renderPreferences();

    updateStatistics();

}


/* ==========================================
   SAVE PREFERENCES
========================================== */

function savePreferences() {

    localStorage.setItem(

        "csabPreferences",

        JSON.stringify(
            preferences
        )

    );


    showToast(
        "Preferences saved successfully!"
    );

}


/* ==========================================
   LOAD SAVED PREFERENCES
========================================== */

function loadSavedPreferences() {

    const saved =

        localStorage.getItem(
            "csabPreferences"
        );


    if (!saved) {

        renderPreferences();

        return;

    }


    try {

        preferences =
            JSON.parse(saved);


        renderPreferences();

        updateStatistics();

        renderColleges();

    }

    catch (error) {

        console.error(
            "Could not load saved preferences",
            error
        );

    }

}


/* ==========================================
   EXPORT CSV
========================================== */

function exportCSV() {

    if (preferences.length === 0) {

        showToast(
            "No preferences to export"
        );

        return;

    }


    let csv =

        "Preference No,Institute,Short Name,Type,State,Branch\n";


    preferences.forEach(

        (item, index) => {

            csv +=

                `${index + 1},` +

                `"${csvEscape(
                    item.institute
                )}",` +

                `"${csvEscape(
                    item.shortName
                )}",` +

                `"${csvEscape(
                    item.type
                )}",` +

                `"${csvEscape(
                    item.state
                )}",` +

                `"${csvEscape(
                    item.branch
                )}"\n`;

        }

    );


    downloadFile(

        csv,

        "csab-preference-list.csv",

        "text/csv"

    );


    showToast(
        "CSV downloaded"
    );

}


/* ==========================================
   EXPORT JSON
========================================== */

function exportJSON() {

    if (preferences.length === 0) {

        showToast(
            "No preferences to export"
        );

        return;

    }


    const data =

        JSON.stringify(
            preferences,
            null,
            2
        );


    downloadFile(

        data,

        "csab-preference-list.json",

        "application/json"

    );


    showToast(
        "JSON downloaded"
    );

}


/* ==========================================
   IMPORT JSON
========================================== */

function importPreferences(file) {

    const reader =
        new FileReader();


    reader.onload =
        function(event) {

            try {

                const imported =

                    JSON.parse(
                        event.target.result
                    );


                if (
                    !Array.isArray(
                        imported
                    )
                ) {

                    throw new Error(
                        "Invalid JSON format"
                    );

                }


                preferences =
                    imported;


                savePreferences();

                renderPreferences();

                renderColleges();

                updateStatistics();

                showToast(
                    "Preferences imported"
                );

            }

            catch (error) {

                alert(
                    "Invalid JSON file."
                );

            }

        };


    reader.readAsText(file);

}


/* ==========================================
   DOWNLOAD FILE
========================================== */

function downloadFile(

    content,

    filename,

    type

) {

    const blob =

        new Blob(

            [content],

            {
                type: type
            }

        );


    const url =

        URL.createObjectURL(
            blob
        );


    const link =
        document.createElement("a");


    link.href = url;

    link.download = filename;

    link.click();


    URL.revokeObjectURL(url);

}


/* ==========================================
   CLEAR PREFERENCES
========================================== */

function clearAllPreferences() {

    if (
        preferences.length === 0
    ) {

        return;

    }


    const confirmed =

        confirm(

            "Are you sure you want to remove all preferences?"

        );


    if (!confirmed) {

        return;

    }


    preferences = [];


    localStorage.removeItem(
        "csabPreferences"
    );


    renderPreferences();

    renderColleges();

    updateStatistics();

    showToast(
        "All preferences cleared"
    );

}


/* ==========================================
   CLEAR FILTERS
========================================== */

function resetFilters() {

    searchInput.value = "";

    typeFilter.value = "all";

    stateFilter.value = "all";

    renderColleges();

}


/* ==========================================
   TOAST
========================================== */

function showToast(message) {

    toast.textContent =
        message;


    toast.classList.add(
        "show"
    );


    setTimeout(

        () => {

            toast.classList.remove(
                "show"
            );

        },

        2500

    );

}


/* ==========================================
   CSV ESCAPE
========================================== */

function csvEscape(value) {

    return String(value)
        .replace(
            /"/g,
            '""'
        );

}


/* ==========================================
   HTML ESCAPE
========================================== */

function escapeHTML(value) {

    return String(value)

        .replace(
            /&/g,
            "&amp;"
        )

        .replace(
            /</g,
            "&lt;"
        )

        .replace(
            />/g,
            "&gt;"
        )

        .replace(
            /"/g,
            "&quot;"
        )

        .replace(
            /'/g,
            "&#039;"
        );

}


/* ==========================================
   ATTRIBUTE ESCAPE
========================================== */

function escapeAttribute(value) {

    return escapeHTML(value);

}


/* ==========================================
   EVENT LISTENERS
========================================== */


/* Search */

searchInput.addEventListener(

    "input",

    renderColleges

);


/* Type filter */

typeFilter.addEventListener(

    "change",

    renderColleges

);


/* State filter */

stateFilter.addEventListener(

    "change",

    renderColleges

);


/* Clear filters */

clearFilters.addEventListener(

    "click",

    resetFilters

);


/* Add branch */

collegeList.addEventListener(

    "click",

    event => {

        if (

            !event.target.classList
                .contains("add-btn")

        ) {

            return;

        }


        const button =
            event.target;


        const college = {

            institute:
                button.dataset.college,

            shortName:
                button.dataset.shortname,

            type:
                button.dataset.type,

            state:
                button.dataset.state

        };


        const branch =
            button.dataset.branch;


        addPreference(

            college,

            branch

        );

    }

);


/* Remove preference */

preferenceList.addEventListener(

    "click",

    event => {

        if (

            !event.target.classList
                .contains("remove-btn")

        ) {

            return;

        }


        const id =

            event.target.dataset.id;


        removePreference(id);

    }

);


/* Save */

saveBtn.addEventListener(

    "click",

    savePreferences

);


/* CSV */

exportCsvBtn.addEventListener(

    "click",

    exportCSV

);


/* JSON */

exportJsonBtn.addEventListener(

    "click",

    exportJSON

);


/* Import */

importJson.addEventListener(

    "change",

    event => {

        const file =
            event.target.files[0];


        if (file) {

            importPreferences(file);

        }


        event.target.value = "";

    }

);


/* Clear */

clearPreferences.addEventListener(

    "click",

    clearAllPreferences

);


/* ==========================================
   DARK MODE
========================================== */

function loadTheme() {

    const savedTheme =

        localStorage.getItem(
            "csabTheme"
        );


    if (
        savedTheme === "dark"
    ) {

        document.body.classList.add(
            "dark"
        );

        themeToggle.textContent =
            "☀️";

    }

}


themeToggle.addEventListener(

    "click",

    () => {

        document.body.classList.toggle(
            "dark"
        );


        const isDark =

            document.body.classList
                .contains("dark");


        localStorage.setItem(

            "csabTheme",

            isDark
                ? "dark"
                : "light"

        );


        themeToggle.textContent =

            isDark
                ? "☀️"
                : "🌙";

    }

);


/* ==========================================
   START APPLICATION
========================================== */

loadTheme();

loadColleges();