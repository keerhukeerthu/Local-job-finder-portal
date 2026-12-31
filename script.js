"use strict";

const STORAGE_KEYS = {
    jobs: "localjob_jobs",
    registrations: "localjob_registrations",
    applications: "localjob_applications",
    feedback: "localjob_feedback"
};

const sampleJobs = [
    {
        id: "sample-1", title: "Computer Operator", company: "Tindivanam Digital Services",
        location: "Tindivanam", category: "IT", salary: "₹15,000/month",
        description: "Operate office computers, maintain records, and support everyday digital tasks for our local team.",
        requirements: "Basic computer knowledge, typing skills, and attention to detail.",
        contactEmail: "careers@tindivanamdigital.example", postedDate: "2026-12-28"
    },
    {
        id: "sample-2", title: "Data Entry Operator", company: "Southway Records",
        location: "Villupuram", category: "Office", salary: "₹12,000/month",
        description: "Enter customer and inventory records into approved systems and help keep information up to date.",
        requirements: "Good typing speed, basic spreadsheet skills, and accuracy.",
        contactEmail: "jobs@southwayrecords.example", postedDate: "2026-12-27"
    },
    {
        id: "sample-3", title: "Sales Assistant", company: "Mailam Retail Mart",
        location: "Mailam", category: "Sales", salary: "₹11,500/month",
        description: "Help customers, arrange product displays, and process in-store sales at our busy local shop.",
        requirements: "Friendly communication and a willingness to learn.",
        contactEmail: "hiring@mailamretail.example", postedDate: "2026-12-26"
    },
    {
        id: "sample-4", title: "Receptionist", company: "Greenleaf Clinic",
        location: "Tindivanam", category: "Administration", salary: "₹14,000/month",
        description: "Welcome visitors, manage appointments, and answer phone calls at a community clinic.",
        requirements: "Professional communication and basic office software skills.",
        contactEmail: "office@greenleafclinic.example", postedDate: "2026-12-25"
    },
    {
        id: "sample-5", title: "Staff Nurse", company: "Cauvery Care Hospital",
        location: "Tindivanam", category: "Healthcare", salary: "₹22,000/month",
        description: "Support patient care and coordinate with doctors and nursing staff in a supportive team.",
        requirements: "Valid nursing qualification and current professional registration.",
        contactEmail: "careers@cauverycare.example", postedDate: "2026-12-24"
    },
    {
        id: "sample-6", title: "Warehouse Associate", company: "TN Supply Hub",
        location: "Gingee", category: "Manufacturing", salary: "₹16,000/month",
        description: "Receive, pack, and dispatch goods at a local distribution centre.",
        requirements: "Physical fitness and the ability to follow workplace safety procedures.",
        contactEmail: "people@tnsupplyhub.example", postedDate: "2026-12-23"
    }
];

function isJob(value) {
    return value && typeof value === "object"
        && ["id", "title", "company", "location", "category", "salary", "description", "requirements", "contactEmail"].every(key => typeof value[key] === "string");
}

function readArray(key, fallback, isValid) {
    try {
        const saved = localStorage.getItem(key);
        if (saved === null) return { value: fallback, missing: true };
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) && parsed.every(isValid)
            ? { value: parsed, missing: false }
            : { value: fallback, missing: false };
    } catch (error) {
        return { value: fallback, missing: false };
    }
}

function saveArray(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (error) {
        return false;
    }
}

function loadJobs() {
    const result = readArray(STORAGE_KEYS.jobs, sampleJobs, isJob);
    if (result.missing) saveArray(STORAGE_KEYS.jobs, result.value);
    if (!result.value.length && !result.missing) return result.value;
    return result.value;
}

function isRecord(value) {
    return value && typeof value === "object" && !Array.isArray(value);
}

let jobs = loadJobs();
let selectedJobId = "";
let visibleJobs = jobs.slice();

const views = [...document.querySelectorAll(".view")];
const navLinks = [...document.querySelectorAll(".nav-link")];
const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.getElementById("main-nav");
const filterLocation = document.getElementById("filter-location");
const filterRole = document.getElementById("filter-role");
const filterCategory = document.getElementById("filter-category");
const jobList = document.getElementById("job-list");
const listingJobList = document.getElementById("listing-job-list");

function setView(viewId) {
    const target = document.getElementById(viewId);
    if (!target || !target.classList.contains("view")) return;
    views.forEach(view => {
        const active = view === target;
        view.hidden = !active;
        view.classList.toggle("view-active", active);
    });
    const selectedNav = viewId === "listings" || viewId === "job-details" || viewId === "apply" ? "search" : viewId;
    navLinks.forEach(link => {
        const active = link.dataset.view === selectedNav || (selectedNav === "post-job" && link.dataset.view === "post-job");
        link.classList.toggle("active", active);
        if (active) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
    });
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-view]").forEach(control => {
    control.addEventListener("click", event => {
        event.preventDefault();
        setView(control.dataset.view);
    });
});

menuToggle.addEventListener("click", () => {
    const open = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
});

function normalized(value) {
    return String(value || "").trim().toLocaleLowerCase();
}

function populateCategories() {
    const currentValue = filterCategory.value;
    const categories = [...new Set(jobs.map(job => job.category).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    filterCategory.replaceChildren();
    const allOption = document.createElement("option");
    allOption.value = "";
    allOption.textContent = "All categories";
    filterCategory.append(allOption);
    categories.forEach(category => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        filterCategory.append(option);
    });
    filterCategory.value = categories.includes(currentValue) ? currentValue : "";
}

function createJobCard(job) {
    const card = document.createElement("article");
    card.className = "job-card";

    const top = document.createElement("div");
    top.className = "job-card-top";
    const mark = document.createElement("span");
    mark.className = "company-mark";
    mark.textContent = job.company.trim().charAt(0).toLocaleUpperCase() || "J";
    const category = document.createElement("span");
    category.className = "category-badge";
    category.textContent = job.category;
    top.append(mark, category);

    const title = document.createElement("h3");
    title.textContent = job.title;
    const company = document.createElement("p");
    company.className = "company-name";
    company.textContent = job.company;
    const location = document.createElement("p");
    location.className = "job-location";
    location.textContent = job.location;
    const salary = document.createElement("p");
    salary.className = "job-salary";
    salary.textContent = job.salary;
    const footer = document.createElement("div");
    footer.className = "job-card-footer";
    const details = document.createElement("button");
    details.type = "button";
    details.textContent = "View Details →";
    details.addEventListener("click", () => showJobDetails(job.id));
    footer.append(details);
    card.append(top, title, company, location, salary, footer);
    return card;
}

function showEmpty(container) {
    const empty = document.createElement("p");
    empty.className = "no-jobs";
    empty.textContent = "No jobs found. Try changing or clearing the filters.";
    container.replaceChildren(empty);
}

function renderJobCards(container, jobSet) {
    container.replaceChildren();
    if (!jobSet.length) {
        showEmpty(container);
        return;
    }
    jobSet.forEach(job => container.append(createJobCard(job)));
}

function renderRecentJobs() {
    const recent = document.getElementById("recent-job-list");
    recent.replaceChildren();
    jobs.slice(0, 3).forEach(job => {
        const card = document.createElement("article");
        card.className = "recent-card";
        const text = document.createElement("div");
        const title = document.createElement("h3");
        title.textContent = job.title;
        const company = document.createElement("p");
        company.textContent = `${job.company} · ${job.location}`;
        text.append(title, company);
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = "Details";
        button.addEventListener("click", () => showJobDetails(job.id));
        card.append(text, button);
        recent.append(card);
    });
    document.getElementById("job-count").textContent = String(jobs.length);
}

function matchesSearch(job, filters) {
    const locationMatches = !filters.location || normalized(job.location).includes(filters.location);
    const roleMatches = !filters.role || normalized(`${job.title} ${job.company} ${job.description} ${job.requirements}`).includes(filters.role);
    const categoryMatches = !filters.category || normalized(job.category) === filters.category;
    return locationMatches && roleMatches && categoryMatches;
}

function getFilters() {
    return {
        location: normalized(filterLocation.value),
        role: normalized(filterRole.value),
        category: normalized(filterCategory.value)
    };
}

function updateListings() {
    const filters = getFilters();
    visibleJobs = jobs.filter(job => matchesSearch(job, filters));
    const parts = [];
    if (filters.location) parts.push(`Location: ${filterLocation.value.trim()}`);
    if (filters.role) parts.push(`Role: ${filterRole.value.trim()}`);
    if (filters.category) parts.push(`Category: ${filterCategory.value}`);
    document.getElementById("listing-context").textContent = parts.length ? `Filters — ${parts.join(" · ")}` : "Showing all available local jobs.";
    document.getElementById("search-summary").textContent = visibleJobs.length ? `${visibleJobs.length} ${visibleJobs.length === 1 ? "job" : "jobs"} found` : "No jobs found";
    renderJobCards(jobList, visibleJobs);
    renderJobCards(listingJobList, visibleJobs);
}

document.getElementById("quick-search").addEventListener("submit", event => {
    event.preventDefault();
    filterLocation.value = document.getElementById("quick-location").value.trim();
    filterRole.value = document.getElementById("quick-role").value.trim();
    filterCategory.value = "";
    updateListings();
    setView("listings");
});

document.getElementById("job-search-form").addEventListener("submit", event => {
    event.preventDefault();
    updateListings();
    setView("listings");
});

[filterLocation, filterRole, filterCategory].forEach(field => {
    field.addEventListener(field.tagName === "SELECT" ? "change" : "input", updateListings);
});

document.getElementById("clear-filters").addEventListener("click", () => {
    filterLocation.value = "";
    filterRole.value = "";
    filterCategory.value = "";
    updateListings();
});

function makeElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
}

function showJobDetails(jobId) {
    const job = jobs.find(item => item.id === jobId);
    if (!job) return;
    selectedJobId = job.id;
    const content = document.getElementById("details-content");
    content.replaceChildren();

    content.append(
        makeElement("p", "eyebrow", "Job details"),
        makeElement("h2", "", job.title),
        makeElement("p", "details-company", job.company)
    );
    content.querySelector("h2").id = "details-title";
    const grid = makeElement("div", "detail-grid");
    [["Location", job.location], ["Category", job.category], ["Salary", job.salary], ["Posted", job.postedDate || "Recently"]].forEach(([label, value]) => {
        const item = makeElement("div", "detail-item");
        item.append(makeElement("small", "", label), makeElement("strong", "", value));
        grid.append(item);
    });
    content.append(grid, makeElement("h3", "", "About the role"), makeElement("p", "", job.description));
    content.append(makeElement("h3", "", "Requirements"), makeElement("p", "", job.requirements));
    content.append(makeElement("h3", "", "Contact information"));
    const contact = makeElement("p", "contact-email");
    const emailLink = makeElement("a", "", job.contactEmail);
    emailLink.href = `mailto:${encodeURIComponent(job.contactEmail)}`;
    contact.append(emailLink);
    content.append(contact);
    const applyButton = makeElement("button", "primary-button", "Apply for this job");
    applyButton.type = "button";
    applyButton.addEventListener("click", () => openApplication(job));
    content.append(applyButton);
    setView("job-details");
}

function openApplication(job) {
    selectedJobId = job.id;
    document.getElementById("apply-job-title").textContent = `${job.title} at ${job.company} · ${job.location}`;
    clearFormMessage(document.getElementById("application-form"));
    setView("apply");
}

document.getElementById("back-to-listings").addEventListener("click", () => setView("listings"));

function clearFieldError(field) {
    const label = field.closest("label");
    const error = label ? label.querySelector(".field-error") : null;
    if (error) error.textContent = "";
    field.classList.remove("field-invalid");
    field.removeAttribute("aria-invalid");
}

function showFieldError(field, message) {
    const label = field.closest("label");
    const error = label ? label.querySelector(".field-error") : null;
    if (error) error.textContent = message;
    field.classList.add("field-invalid");
    field.setAttribute("aria-invalid", "true");
}

function clearFormMessage(form) {
    const message = form.querySelector(".form-message");
    message.textContent = "";
    message.className = "form-message";
}

function setFormMessage(form, message, type) {
    const element = form.querySelector(".form-message");
    element.textContent = message;
    element.className = `form-message ${type}`;
}

function validEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validateForm(form) {
    clearFormMessage(form);
    let firstInvalid = null;
    const fields = [...form.querySelectorAll("[required]")];
    fields.forEach(field => {
        clearFieldError(field);
        const value = field.value.trim();
        let error = "";
        if (!value) error = "This field is required.";
        else if (field.type === "email" && !validEmail(value)) error = "Enter a valid email address.";
        else if (field.type === "tel" && !/^[+()\d\s-]{7,20}$/.test(value)) error = "Enter a valid phone number.";
        if (error) {
            showFieldError(field, error);
            if (!firstInvalid) firstInvalid = field;
        }
    });
    if (firstInvalid) {
        setFormMessage(form, "Please correct the highlighted fields.", "error");
        firstInvalid.focus();
        return false;
    }
    return true;
}

document.querySelectorAll("form").forEach(form => {
    form.addEventListener("input", event => {
        if (event.target.matches("[required]")) clearFieldError(event.target);
    });
    form.addEventListener("change", event => {
        if (event.target.matches("[required]")) clearFieldError(event.target);
    });
});

function readSavedRecords(key) {
    const result = readArray(key, [], isRecord);
    return result.value;
}

function persistRecords(key, records, form) {
    if (!saveArray(key, records)) {
        setFormMessage(form, "Your browser could not save this data. Check available storage and try again.", "error");
        return false;
    }
    return true;
}

document.getElementById("registration-form").addEventListener("submit", event => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!validateForm(form)) return;
    const data = Object.fromEntries(new FormData(form).entries());
    data.name = data.name.trim();
    data.email = data.email.trim().toLocaleLowerCase();
    data.phone = data.phone.trim();
    data.location = data.location.trim();
    data.skills = data.skills.trim();
    data.experience = data.experience.trim();
    const registrations = readSavedRecords(STORAGE_KEYS.registrations);
    if (registrations.some(item => normalized(item.email) === data.email)) {
        showFieldError(form.elements.email, "A profile with this email is already registered.");
        form.elements.email.focus();
        setFormMessage(form, "This email already has a profile.", "error");
        return;
    }
    if (!persistRecords(STORAGE_KEYS.registrations, [...registrations, data], form)) return;
    form.reset();
    setFormMessage(form, "Success! Your profile has been saved on this device.", "success");
});

document.getElementById("employer-form").addEventListener("submit", event => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!validateForm(form)) return;
    const data = Object.fromEntries(new FormData(form).entries());
    const job = {
        id: `job-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        title: data.title.trim(),
        company: data.company.trim(),
        location: data.location.trim(),
        category: data.category,
        salary: data.salary.trim(),
        description: data.description.trim(),
        requirements: data.requirements.trim(),
        contactEmail: data.contactEmail.trim().toLocaleLowerCase(),
        postedDate: new Date().toISOString().slice(0, 10)
    };
    if (!persistRecords(STORAGE_KEYS.jobs, [job, ...jobs], form)) return;
    jobs.unshift(job);
    filterLocation.value = "";
    filterRole.value = "";
    filterCategory.value = "";
    populateCategories();
    updateListings();
    renderRecentJobs();
    form.reset();
    setFormMessage(form, "Success! Your job is now live in the listings.", "success");
    setView("listings");
});

document.getElementById("application-form").addEventListener("submit", event => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!validateForm(form)) return;
    const job = jobs.find(item => item.id === selectedJobId);
    if (!job) {
        setFormMessage(form, "This job is no longer available. Please choose another listing.", "error");
        return;
    }
    const data = Object.fromEntries(new FormData(form).entries());
    data.name = data.name.trim();
    data.email = data.email.trim().toLocaleLowerCase();
    data.phone = data.phone.trim();
    data.message = data.message.trim();
    const applications = readSavedRecords(STORAGE_KEYS.applications);
    if (applications.some(item => item.jobId === job.id && normalized(item.email) === data.email)) {
        showFieldError(form.elements.email, "This email has already been used to apply for this job.");
        form.elements.email.focus();
        setFormMessage(form, "You have already applied to this job with this email.", "error");
        return;
    }
    const application = { jobId: job.id, ...data, submittedAt: new Date().toISOString() };
    if (!persistRecords(STORAGE_KEYS.applications, [...applications, application], form)) return;
    form.reset();
    setFormMessage(form, "Success! Your application has been saved.", "success");
});

document.getElementById("contact-form").addEventListener("submit", event => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!validateForm(form)) return;
    const data = Object.fromEntries(new FormData(form).entries());
    data.name = data.name.trim();
    data.email = data.email.trim().toLocaleLowerCase();
    data.message = data.message.trim();
    const feedback = readSavedRecords(STORAGE_KEYS.feedback);
    if (!persistRecords(STORAGE_KEYS.feedback, [...feedback, { ...data, submittedAt: new Date().toISOString() }], form)) return;
    form.reset();
    setFormMessage(form, "Thank you! Your feedback has been saved.", "success");
});

populateCategories();
updateListings();
renderRecentJobs();
