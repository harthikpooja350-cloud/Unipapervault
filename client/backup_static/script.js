// Dummy Data for Papers
const papers = [
    {
        id: 1,
        subject: "Mechanical",
        code: "1768nkjn",
        course: "B.Tech Mech",
        university: "VTU",
        year: "2025",
        sem: "Even Sem",
        type: "SEP",
        downloads: 0,
        image: "paper-preview.jpg"
    },
    {
        id: 2,
        subject: "Operating Systems",
        code: "CS-504",
        course: "B.Tech CSE",
        university: "VTU",
        year: "2023",
        sem: "Even Sem",
        type: "NEP",
        downloads: 980
    },
    {
        id: 3,
        subject: "Engineering Mathematics III",
        code: "MAT-301",
        course: "B.Tech Common",
        university: "JNTU",
        year: "2022",
        sem: "Odd Sem",
        type: "NEP",
        downloads: 2100
    },
    {
        id: 4,
        subject: "Database Management Systems",
        code: "CS-405",
        course: "B.Tech CSE",
        university: "Anna Univ",
        year: "2023",
        sem: "Odd Sem",
        type: "SEP",
        downloads: 850
    },
    {
        id: 5,
        subject: "Digital Logic Design",
        code: "EC-302",
        course: "B.Tech ECE",
        university: "VTU",
        year: "2022",
        sem: "Even Sem",
        type: "SEP",
        downloads: 670
    },
    {
        id: 6,
        subject: "Machine Learning",
        code: "CS-701",
        course: "B.Tech CSE",
        university: "Mumbai Univ",
        year: "2024",
        sem: "Even Sem",
        type: "NEP",
        downloads: 3200
    },
    {
        id: 7,
        subject: "Computer Networks",
        code: "CS-601",
        course: "B.Tech CSE",
        university: "JNTU",
        year: "2023",
        sem: "Odd Sem",
        type: "SEP",
        downloads: 1100
    },
    {
        id: 8,
        subject: "Microprocessors",
        code: "EC-503",
        course: "B.Tech ECE",
        university: "VTU",
        year: "2021",
        sem: "Odd Sem",
        type: "SEP",
        downloads: 540
    },
    {
        id: 9,
        subject: "Software Engineering",
        code: "CS-502",
        course: "B.Tech CSE",
        university: "Anna Univ",
        year: "2022",
        sem: "Even Sem",
        type: "SEP",
        downloads: 920
    },
    {
        id: 10,
        subject: "Cloud Computing",
        code: "CS-801",
        course: "B.Tech CSE",
        university: "VTU",
        year: "2023",
        sem: "Even Sem",
        type: "NEP",
        downloads: 1500
    }
];

// Function to render cards
function renderPapers(data) {
    const grid = document.getElementById('papers-grid');
    grid.innerHTML = ''; // Clear existing

    if (data.length === 0) {
        grid.innerHTML = `
            <div class="col-span-full text-center py-20">
                <i class="ri-file-search-line text-4xl text-slate-300 mb-3"></i>
                <p class="text-slate-500">No papers found matching your criteria.</p>
            </div>
        `;
        return;
    }

    data.forEach((paper, index) => {
        const card = document.createElement('div');
        card.style.animationDelay = `${index * 50}ms`;
        card.className = "bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group animate-fade-in-up fill-mode-backwards";

        // Pass ID to handlePreview instead of just subject to look up properties
        card.innerHTML = `
            <div class="flex justify-between items-start mb-4">
                <span class="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold border border-indigo-100">
                    ${paper.code}
                </span>
                <span class="text-xs text-slate-400 font-medium flex items-center">
                    <i class="ri-download-cloud-2-line mr-1"></i> ${paper.downloads}
                </span>
            </div>
            
            <h3 class="font-bold text-slate-800 text-lg mb-2 leading-tight group-hover:text-primary-600 transition-colors line-clamp-2">
                ${paper.subject}
            </h3>
            
            <div class="flex flex-wrap gap-y-2 text-sm text-slate-500 mb-6">
                <div class="flex items-center w-1/2">
                    <i class="ri-calendar-line mr-2 text-slate-400"></i>
                    ${paper.year}
                </div>
                <div class="flex items-center w-1/2">
                    <i class="ri-bank-line mr-2 text-slate-400"></i>
                    ${paper.university}
                </div>
                <div class="flex items-center w-1/2">
                    <i class="ri-git-branch-line mr-2 text-slate-400"></i>
                    ${paper.sem}
                </div>
                <div class="flex items-center w-1/2">
                    <i class="ri-book-mark-line mr-2 text-slate-400"></i>
                    ${paper.type}
                </div>
            </div>

            <div class="flex gap-3 mt-auto">
                <button onclick="handleDownload('${paper.subject}')" class="flex-1 bg-primary-600 hover:bg-primary-700 text-white py-2.5 rounded-xl text-sm font-medium transition-colors shadow-md shadow-primary-500/20 flex items-center justify-center gap-2">
                    <i class="ri-download-line"></i> Download
                </button>
                <button onclick="handlePreview(${paper.id})" class="px-4 py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-sm font-medium transition-colors">
                    Preview
                </button>
            </div>
        `;
        grid.appendChild(card);
    });
}

// Button Handlers
window.handleDownload = (subject) => {
    alert(`Downloading paper: ${subject}\n\n(This is a demo action)`);
};

let currentPaperId = null;

window.handlePreview = (id) => {
    const paper = papers.find(p => p.id === id);
    if (!paper) return;

    currentPaperId = id;
    const modal = document.getElementById('preview-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalImage = document.getElementById('modal-image');
    const modalPlaceholder = document.getElementById('modal-placeholder');

    modalTitle.innerText = `Preview: ${paper.subject}`;

    if (paper.image) {
        modalImage.src = paper.image;
        modalImage.classList.remove('hidden');
        modalPlaceholder.classList.add('hidden');
    } else {
        modalImage.src = '';
        modalImage.classList.add('hidden');
        modalPlaceholder.classList.remove('hidden');
    }

    modal.classList.remove('hidden');
};

window.closeModal = () => {
    document.getElementById('preview-modal').classList.add('hidden');
};

window.downloadCurrent = () => {
    const paper = papers.find(p => p.id === currentPaperId);
    if (paper) handleDownload(paper.subject);
    closeModal();
};

// Filter Logic
function setupFilterListeners() {
    // Selectors matched to index.html structure
    const universitySelect = document.querySelector('#filter-panel select:nth-of-type(1)');
    const syllabusRadios = document.querySelectorAll('input[name="syllabus"]');
    const semTypeRadios = document.querySelectorAll('input[name="sem_type"]');
    const courseSelect = document.querySelector('#filter-panel select:nth-of-type(2)');
    const yearSelect = document.querySelector('#filter-panel select:nth-of-type(3)');
    const subjectSelect = document.querySelector('#filter-panel select:nth-of-type(4)'); // Added in fix
    const sortSelect = document.querySelector('.flex.items-center.gap-3 select');
    const applyBtn = document.querySelector('#filter-panel button');

    // Search elements
    const searchInput = document.querySelector('input[type="text"]');
    const searchBtn = document.querySelector('.max-w-4xl button');

    const getFilterCriteria = () => {
        return {
            university: universitySelect ? universitySelect.value : '',
            syllabus: document.querySelector('input[name="syllabus"]:checked') ? document.querySelector('input[name="syllabus"]:checked').nextElementSibling.innerText.trim() : 'All',
            semType: document.querySelector('input[name="sem_type"]:checked') ? document.querySelector('input[name="sem_type"]:checked').nextElementSibling.innerText.trim() : 'Both',
            course: courseSelect ? courseSelect.value : '',
            year: yearSelect ? yearSelect.value : '',
            subject: subjectSelect ? subjectSelect.value : '',
            sort: sortSelect ? sortSelect.value : 'newest',
            searchQuery: searchInput ? searchInput.value.toLowerCase() : ''
        };
    };

    const applyFilters = () => {
        const criteria = getFilterCriteria();

        let filtered = papers.filter(paper => {
            // Text Search
            if (criteria.searchQuery) {
                const searchStr = `${paper.subject} ${paper.code} ${paper.course}`.toLowerCase();
                if (!searchStr.includes(criteria.searchQuery)) return false;
            }

            // Dropdowns
            if (criteria.university && !paper.university.includes(criteria.university)) return false;
            if (criteria.course && !paper.course.includes(criteria.course)) return false;
            if (criteria.year && paper.year !== criteria.year) return false;

            // Subject Dropdown (Fuzzy match for demo as logic is loosely coupled to dummy data)
            if (criteria.subject) {
                const content = (paper.subject + paper.code).toUpperCase();
                if (!content.includes(criteria.subject)) return false;
            }

            // Radios
            // Syllabus: 'All', 'NEP', 'SEP'
            if (criteria.syllabus !== 'All' && paper.type !== criteria.syllabus) return false;

            // Sem Type: 'Both', 'Odd', 'Even'
            if (criteria.semType !== 'Both' && !paper.sem.includes(criteria.semType)) return false;

            return true;
        });

        // Sorting
        if (criteria.sort === 'newest') {
            filtered.sort((a, b) => b.year - a.year);
        } else if (criteria.sort === 'oldest') {
            filtered.sort((a, b) => a.year - b.year);
        } else if (criteria.sort === 'popular') {
            filtered.sort((a, b) => b.downloads - a.downloads);
        }

        renderPapers(filtered);
    };

    // Attach Listeners
    if (universitySelect) universitySelect.addEventListener('change', applyFilters);
    if (courseSelect) courseSelect.addEventListener('change', applyFilters);
    if (yearSelect) yearSelect.addEventListener('change', applyFilters);
    if (subjectSelect) subjectSelect.addEventListener('change', applyFilters);
    if (sortSelect) sortSelect.addEventListener('change', applyFilters);
    if (applyBtn) applyBtn.addEventListener('click', applyFilters);

    syllabusRadios.forEach(r => r.addEventListener('change', applyFilters));
    semTypeRadios.forEach(r => r.addEventListener('change', applyFilters));

    // Search Listeners
    if (searchBtn) searchBtn.addEventListener('click', applyFilters);
    if (searchInput) {
        searchInput.addEventListener('keyup', (e) => {
            if (e.key === 'Enter') applyFilters();
        });
    }
}

// Nav Interactions
function setupNavInteractions() {
    const navLinks = document.querySelectorAll('nav a');
    // About, How it Works, Upload, Login are 1, 2, 3, 4 indices roughly
    // Let's iterate and just add simple alerts for demo purposes
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const text = link.innerText;
            alert(`Navigating to: ${text}\n\n(This is a demo action)`);
        });
    });
}

// Mobile Filter Toggle Logic
function setupMobileFilters() {
    const toggleBtn = document.getElementById('filter-toggle');
    const filterPanel = document.getElementById('filter-panel');
    const icon = document.getElementById('filter-icon');

    if (toggleBtn && filterPanel) {
        toggleBtn.addEventListener('click', () => {
            filterPanel.classList.toggle('active');

            // Icon rotation
            if (filterPanel.classList.contains('active')) {
                icon.style.transform = 'rotate(180deg)';
                filterPanel.classList.remove('hidden');
            } else {
                icon.style.transform = 'rotate(0deg)';
            }
        });
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    console.log("UniPaper Vault Initialized");
    renderPapers(papers);
    setupMobileFilters();
    setupFilterListeners();
    setupNavInteractions();
});
