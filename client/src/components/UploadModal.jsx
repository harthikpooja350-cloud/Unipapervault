import React, { useState, useEffect } from 'react';
import axios from 'axios';

// Known paper abbreviation catalog for instant auto-recognition
const KNOWN_SUBJECTS = {
    'ae': { subject: 'Additional English', code: 'AECAE11', sem: '1st Sem', course: 'BCA' },
    'ade': { subject: 'Analog and Digital Electronics', code: 'DSCE113', sem: '3rd Sem', course: 'BCA' },
    'afa': { subject: 'Advanced Financial Accounting', code: 'DCBC211', sem: '2nd Sem', course: 'B.Com' },
    'ba': { subject: 'Statistics for Business Decisions-I', code: 'DCBA113', sem: '1st Sem', course: 'BBA' },
    'be': { subject: 'Business Environment', code: 'DCBC113', sem: '1st Sem', course: 'B.Com' },
    'bm': { subject: 'Soft Skill For Service Industry', code: 'DCAM113', sem: '1st Sem', course: 'BBA' },
    'br': { subject: 'Business Regulations', code: 'DCBC213', sem: '2nd Sem', course: 'B.Com' },
    'ca_bca': { subject: 'Computer Architecture', code: 'DCCA113', sem: '1st Sem', course: 'BCA' },
    'ca_bcom': { subject: 'Corporate Administration', code: 'DCBC214', sem: '2nd Sem', course: 'B.Com' },
    'pst': { subject: 'Problem Solving Techniques with C', code: 'DCCA112', sem: '1st Sem', course: 'BCA' },
    'os': { subject: 'Operating Systems', code: 'BCAC302', sem: '3rd Sem', course: 'BCA' },
    'dbms': { subject: 'Database Management Systems', code: 'BCAC301', sem: '3rd Sem', course: 'BCA' },
    'cn': { subject: 'Computer Networks', code: 'BCAC401', sem: '4th Sem', course: 'BCA' },
    'se': { subject: 'Software Engineering', code: 'BCAC402', sem: '4th Sem', course: 'BCA' },
    'ai': { subject: 'Artificial Intelligence', code: 'BCAC501', sem: '5th Sem', course: 'BCA' },
    'ml': { subject: 'Machine Learning', code: 'BCAC601', sem: '6th Sem', course: 'BCA' },
    'maths': { subject: 'Mathematics', code: 'BCAC102', sem: '1st Sem', course: 'BCA' },
    'evs': { subject: 'Environmental Studies', code: 'AECEVS1', sem: '1st Sem', course: 'BCA' },
    'kan': { subject: 'Kannada Language', code: 'AECKAN1', sem: '1st Sem', course: 'BCA' },
    'hin': { subject: 'Hindi Language', code: 'AECHIN1', sem: '1st Sem', course: 'BCA' },
    'eng': { subject: 'Generic English', code: 'AECENG1', sem: '1st Sem', course: 'BCA' },
    'py': { subject: 'Python Programming', code: 'BCAC201', sem: '2nd Sem', course: 'BCA' },
    'java': { subject: 'Java Programming', code: 'BCAC303', sem: '3rd Sem', course: 'BCA' },
};

const SAMPLE_JSON_TEMPLATE = `[
  {
    "file_name": "Ade_Bsc_Bcu.pdf",
    "paper_code": "DCEL111",
    "subject_name": "Analog and Digital Electronics - I",
    "semester": "Sem 1",
    "examination_session": "January/February 2025",
    "scheme": "SEP 2024 Scheme",
    "target_courses": ["B.Sc"],
    "primary_category": "B.Sc"
  },
  {
    "file_name": "ca_bca.pdf",
    "paper_code": "DCCA113",
    "subject_name": "Computer Architecture",
    "semester": "1st Sem",
    "examination_session": "2025",
    "scheme": "SEP",
    "target_courses": ["BCA"],
    "primary_category": "BCA"
  },
  {
    "file_name": "pst.pdf",
    "paper_code": "DCCA112",
    "subject_name": "Problem Solving Techniques",
    "semester": "Sem 1",
    "examination_session": "2025",
    "scheme": "SEP",
    "target_courses": ["BCA"],
    "primary_category": "BCA"
  }
]`;

export default function UploadModal({ isOpen, onClose, onUploadSuccess, apiBase, onNotification, user }) {
    // Wizard step: 1 = File selection & JSON Mapping, 2 = Rearrange & Review Sections
    const [step, setStep] = useState(1);

    // Step 1 Base Form Data (serves as defaults / fallbacks)
    const [formData, setFormData] = useState({
        subject: '',
        code: '',
        course: 'BCA',
        university: 'Bengaluru City University',
        year: '2025',
        sem: '1st Sem',
        type: 'SEP',
        materialType: 'Question Paper',
        description: ''
    });

    // File selections
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [isFolderMode, setIsFolderMode] = useState(false);

    // JSON Mapping
    const [showJsonSection, setShowJsonSection] = useState(false);
    const [jsonInput, setJsonInput] = useState('');
    const [jsonStatus, setJsonStatus] = useState(null); // { valid: true/false, message: '' }
    const [jsonFileName, setJsonFileName] = useState('');

    // Step 2 Processed and Rearranged Items
    const [processedFiles, setProcessedFiles] = useState([]);
    const [viewMode, setViewMode] = useState('sections'); // 'sections' | 'table'

    // Upload Execution State
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState({ current: 0, total: 0, currentFilename: '' });

    // Scroll Lock Effect
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    // Reset when modal opens/closes
    useEffect(() => {
        if (isOpen) {
            setStep(1);
            setUploading(false);
            setProgress({ current: 0, total: 0, currentFilename: '' });
        }
    }, [isOpen]);

    // Live validate JSON when typing or loading
    useEffect(() => {
        if (!jsonInput.trim()) {
            setJsonStatus(null);
            return;
        }
        try {
            const parsed = JSON.parse(jsonInput);
            const count = Array.isArray(parsed) ? parsed.length : Object.keys(parsed).length;
            setJsonStatus({ valid: true, message: `Valid JSON: ${count} mapping rule${count === 1 ? '' : 's'} detected` });
        } catch (err) {
            setJsonStatus({ valid: false, message: `JSON Syntax error: ${err.message}` });
        }
    }, [jsonInput]);

    // Handle JSON file upload
    const handleJsonFileUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setJsonFileName(file.name);
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const text = event.target.result;
                setJsonInput(text);
                const parsed = JSON.parse(text);
                const count = Array.isArray(parsed) ? parsed.length : Object.keys(parsed).length;
                setJsonStatus({ valid: true, message: `Loaded ${file.name} (${count} rules)` });
                setShowJsonSection(true);
            } catch (err) {
                setJsonStatus({ valid: false, message: `Invalid JSON file: ${err.message}` });
            }
        };
        reader.readAsText(file);
    };

    // Load sample template
    const handleLoadSampleJson = () => {
        setJsonInput(SAMPLE_JSON_TEMPLATE);
        setShowJsonSection(true);
        setJsonFileName('sample_template.json');
    };

    // Format JSON in editor
    const handleFormatJson = () => {
        if (!jsonInput.trim()) return;
        try {
            const parsed = JSON.parse(jsonInput);
            setJsonInput(JSON.stringify(parsed, null, 2));
            setJsonStatus({ valid: true, message: 'JSON formatted cleanly' });
        } catch (err) {
            setJsonStatus({ valid: false, message: `Cannot format invalid JSON: ${err.message}` });
        }
    };

    // File selection handler
    const handleFileChange = (e) => {
        const rawFiles = Array.from(e.target.files || []);
        const pdfFiles = rawFiles.filter(f => f.name && !f.name.startsWith('.') && (f.name.toLowerCase().endsWith('.pdf') || f.type === 'application/pdf'));
        setSelectedFiles(pdfFiles);
    };

    // Normalizers and Extractors for JSON mapping schemas
    const normalizeSemester = (val) => {
        if (!val) return '';
        const str = String(val).trim();
        const m = str.match(/\b([1-8])(?:st|nd|rd|th)?\b/i) ||
                  str.match(/(?:sem|semester)[\s-_]*([1-8])/i) ||
                  str.match(/([1-8])[\s-_]*(?:sem|semester)/i);
        if (m) {
            const num = m[1];
            const suffixes = { '1': '1st', '2': '2nd', '3': '3rd', '4': '4th', '5': '5th', '6': '6th', '7': '7th', '8': '8th' };
            return `${suffixes[num] || num + 'th'} Sem`;
        }
        if (/odd/i.test(str)) return 'Odd Sem';
        if (/even/i.test(str)) return 'Even Sem';
        return str;
    };

    const normalizeScheme = (val) => {
        if (!val) return '';
        const u = String(val).toUpperCase();
        if (u.includes('SEP')) return 'SEP';
        if (u.includes('NEP')) return 'NEP';
        if (u.includes('CBCS')) return 'CBCS';
        return String(val);
    };

    const extractYear = (val) => {
        if (!val) return '';
        const m = String(val).match(/\b(201[5-9]|202[0-9])\b/);
        return m ? m[1] : String(val);
    };

    const extractCourse = (rule) => {
        if (!rule) return '';
        let val = rule.primary_category || rule.course || rule.class || rule.department;
        if (!val && rule.target_courses) {
            val = Array.isArray(rule.target_courses) ? rule.target_courses[0] : rule.target_courses;
        }
        if (!val && rule.target_course) {
            val = Array.isArray(rule.target_course) ? rule.target_course[0] : rule.target_course;
        }
        if (!val) return '';
        val = String(val).trim();
        const u = val.toUpperCase().replace(/\./g, '');
        if (u === 'BSC') return 'B.Sc';
        if (u === 'BCOM') return 'B.Com';
        if (u === 'BA') return 'B.A';
        if (u === 'BTECH') return 'B.Tech CSE';
        if (u === 'BE') return 'BE';
        return val;
    };

    // ==========================================
    // SMART MATCHING & METADATA EXTRACTION ENGINE
    // ==========================================
    const matchPaperMetadata = (file, jsonRules, defaults) => {
        const rawFilename = file.name || '';
        const stem = rawFilename.replace(/\.[^/.]+$/, '');
        const cleanStem = stem.replace(/^\d+-/, ''); // strip leading timestamp
        const cleanSpaces = cleanStem.replace(/[-_]/g, ' ').trim();
        const stemLower = cleanStem.toLowerCase();

        let matched = {
            id: `paper_${Math.random().toString(36).substring(2, 9)}_${Date.now()}`,
            file: file,
            filename: rawFilename,
            subject: '',
            code: '',
            course: '',
            sem: '',
            year: '',
            scheme: '',
            materialType: defaults.materialType || 'Question Paper',
            university: defaults.university || 'Bengaluru City University',
            matchSource: 'default', // 'json' | 'auto' | 'default'
            matchNote: ''
        };

        // 1. Check against uploaded JSON mapping (supports user schema & standard schemas)
        if (jsonRules) {
            if (Array.isArray(jsonRules)) {
                for (const rule of jsonRules) {
                    const rName = String(rule.file_name || rule.fileName || rule.filename || rule.name || rule.paper || rule.file || '').toLowerCase().trim();
                    const cleanRName = rName.replace(/\.pdf$/i, '');
                    const rCode = String(rule.paper_code || rule.paperCode || rule.code || '').toLowerCase().trim();
                    const rSubject = String(rule.subject_name || rule.subjectName || rule.subject || rule.title || '').toLowerCase().trim();

                    const matchesName = cleanRName && (stemLower.includes(cleanRName) || cleanRName.includes(stemLower));
                    const matchesCode = rCode && stemLower.includes(rCode);
                    const matchesSub = rSubject && stemLower.includes(rSubject);

                    if (matchesName || matchesCode || matchesSub) {
                        matched.subject = rule.subject_name || rule.subjectName || rule.subject || rule.title || '';
                        matched.code = (rule.paper_code || rule.paperCode || rule.code || '').toUpperCase();
                        matched.course = extractCourse(rule);
                        matched.sem = normalizeSemester(rule.semester || rule.sem);
                        matched.year = extractYear(rule.examination_session || rule.session || rule.exam_session || rule.year);
                        matched.scheme = normalizeScheme(rule.scheme || rule.type);
                        matched.matchSource = 'json';
                        matched.matchNote = `Matched JSON: ${matched.code || cleanRName || matched.subject}`;
                        break;
                    }
                }
            } else if (typeof jsonRules === 'object') {
                for (const [key, val] of Object.entries(jsonRules)) {
                    const keyLower = key.toLowerCase().trim();
                    const isKeyInStem = stemLower.includes(keyLower) || keyLower.includes(stemLower);

                    let valObj = typeof val === 'object' && val !== null ? val : null;
                    let valCode = valObj ? (valObj.paper_code || valObj.paperCode || valObj.code || '') : (typeof val === 'string' && /^[A-Z0-9]{5,10}$/i.test(val) ? val : '');
                    let valSubject = valObj ? (valObj.subject_name || valObj.subjectName || valObj.subject || valObj.title || '') : (typeof val === 'string' && !valCode ? val : '');

                    const isCodeInStem = valCode && stemLower.includes(valCode.toLowerCase());

                    if (isKeyInStem || isCodeInStem) {
                        if (valObj) {
                            matched.subject = valSubject || (!/^[A-Z0-9]{5,10}$/i.test(key) ? key : '');
                            matched.code = (valCode || (/^[A-Z0-9]{5,10}$/i.test(key) ? key : '')).toUpperCase();
                            matched.course = extractCourse(valObj);
                            matched.sem = normalizeSemester(valObj.semester || valObj.sem);
                            matched.year = extractYear(valObj.examination_session || valObj.session || valObj.year);
                            matched.scheme = normalizeScheme(valObj.scheme || valObj.type);
                        } else if (typeof val === 'string') {
                            if (/^[A-Z0-9]{5,10}$/i.test(key)) {
                                matched.code = key.toUpperCase();
                                matched.subject = val;
                            } else {
                                matched.subject = key;
                                matched.code = val.toUpperCase();
                            }
                        }
                        matched.matchSource = 'json';
                        matched.matchNote = `Matched JSON key: ${key}`;
                        break;
                    }
                }
            }
        }

        // 2. Built-in Subject & Code Abbreviation Catalog
        if (!matched.subject || !matched.code) {
            for (const [k, info] of Object.entries(KNOWN_SUBJECTS)) {
                const kRegex = new RegExp(`(^|_|-|\\s)${k}(_|-|\\s|\\d|$)`, 'i');
                if (kRegex.test(stemLower) || stemLower.startsWith(k)) {
                    if (!matched.subject) matched.subject = info.subject;
                    if (!matched.code) matched.code = info.code;
                    if (!matched.course) matched.course = info.course;
                    if (!matched.sem) matched.sem = info.sem;
                    if (matched.matchSource === 'default') {
                        matched.matchSource = 'auto';
                        matched.matchNote = `Recognized key: ${k.toUpperCase()}`;
                    }
                    break;
                }
            }
        }

        // 3. Regex Course / Class Extraction
        if (!matched.course) {
            const courseMatch = cleanSpaces.match(/\b(bca|b\.sc|bsc|b\.com|bcom|bba|mca|mba|b\.tech|btech|b\.e|be|m\.tech|ba|b\.a)\b/i);
            if (courseMatch) {
                const cVal = courseMatch[1].toUpperCase().replace(/\./g, '');
                if (cVal === 'BCOM') matched.course = 'B.Com';
                else if (cVal === 'BSC') matched.course = 'B.Sc';
                else if (cVal === 'BA') matched.course = 'B.A';
                else if (cVal === 'BTECH') matched.course = 'B.Tech CSE';
                else if (cVal === 'BE') matched.course = 'BE';
                else matched.course = cVal;

                if (matched.matchSource === 'default') {
                    matched.matchSource = 'auto';
                    matched.matchNote = `Detected Course: ${matched.course}`;
                }
            }
        }

        // 4. Regex Semester Extraction
        if (!matched.sem) {
            const semMatch = cleanSpaces.match(/\b([1-8])(?:st|nd|rd|th)?(?:\s*|_|-)*(?:sem|semester)?\b/i) ||
                             cleanSpaces.match(/(?:sem|semester)(?:\s*|_|-)*([1-8])/i);
            if (semMatch) {
                const num = semMatch[1];
                const suffixes = { '1': '1st', '2': '2nd', '3': '3rd', '4': '4th', '5': '5th', '6': '6th', '7': '7th', '8': '8th' };
                matched.sem = `${suffixes[num] || num + 'th'} Sem`;
                if (matched.matchSource === 'default') {
                    matched.matchSource = 'auto';
                    matched.matchNote = `Detected Sem: ${matched.sem}`;
                }
            } else if (/\bodd\s*sem\b/i.test(cleanSpaces)) {
                matched.sem = 'Odd Sem';
            } else if (/\beven\s*sem\b/i.test(cleanSpaces)) {
                matched.sem = 'Even Sem';
            }
        }

        // 5. Regex Year Extraction
        if (!matched.year) {
            const yearMatch = cleanSpaces.match(/\b(201[5-9]|202[0-9])\b/);
            if (yearMatch) {
                matched.year = yearMatch[1];
            }
        }

        // 6. Regex Scheme Extraction
        if (!matched.scheme) {
            const schemeMatch = cleanSpaces.match(/\b(sep|nep|cbcs)\b/i);
            if (schemeMatch) {
                matched.scheme = schemeMatch[1].toUpperCase();
            }
        }

        // 7. Regex Paper Code Extraction (e.g. DCCA113, AECAE11, 21CS54, BCAC101)
        if (!matched.code) {
            const codeMatch = cleanSpaces.match(/\b([A-Za-z]{2,6}\d{1,4}[A-Za-z]?|\d{2}[A-Za-z]{2,4}\d{2,4})\b/);
            if (codeMatch) {
                const candidate = codeMatch[1].toUpperCase();
                const stopWords = ['SEMESTER', 'MARKS', 'JAN', 'FEB', 'EXAM', 'FINAL', 'MODEL', 'PAPER', 'PAGE'];
                if (!stopWords.includes(candidate)) {
                    matched.code = candidate;
                    if (matched.matchSource === 'default') {
                        matched.matchSource = 'auto';
                        matched.matchNote = `Found Code: ${candidate}`;
                    }
                }
            }
        }

        // 8. Clean Subject Title
        if (!matched.subject) {
            let cleanSub = cleanSpaces;
            // Remove course, sem, year, scheme, code, and keywords
            cleanSub = cleanSub.replace(/\b(bca|bsc|bcom|bba|mca|mba|be|btech|ba|sep|nep|cbcs|sem|semester|\d+(?:st|nd|rd|th)?|20\d{2}|paper|question|exam|model)\b/gi, '');
            if (matched.code) {
                cleanSub = cleanSub.replace(new RegExp(matched.code, 'gi'), '');
            }
            cleanSub = cleanSub.replace(/\s+/g, ' ').trim();

            if (cleanSub.length >= 2) {
                matched.subject = cleanSub.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
            } else {
                matched.subject = cleanSpaces.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
            }
        }

        // 9. Apply fallbacks from Step 1 defaults
        if (!matched.course) matched.course = defaults.course || 'BCA';
        if (!matched.sem) matched.sem = defaults.sem || '1st Sem';
        if (!matched.year) matched.year = defaults.year || '2025';
        if (!matched.scheme) matched.scheme = defaults.type || 'SEP';

        return matched;
    };

    // Transition from Step 1 to Step 2
    const handleNextStep = () => {
        if (selectedFiles.length === 0) {
            alert('Please select at least one PDF file or choose a folder containing PDF files.');
            return;
        }

        let parsedJson = null;
        if (jsonInput.trim()) {
            try {
                parsedJson = JSON.parse(jsonInput);
            } catch (err) {
                const proceedAnyway = window.confirm(
                    `⚠️ JSON has syntax errors: "${err.message}".\n\nWould you like to proceed using automatic filename recognition instead?`
                );
                if (!proceedAnyway) return;
            }
        }

        // Process all selected files
        const processed = selectedFiles.map(file => matchPaperMetadata(file, parsedJson, formData));
        setProcessedFiles(processed);
        setStep(2);
    };

    // Update single paper field in Step 2
    const handleUpdatePaper = (id, field, value) => {
        setProcessedFiles(prev => prev.map(p => p.id === id ? { ...p, [field]: value } : p));
    };

    // Remove single paper in Step 2
    const handleRemovePaper = (id) => {
        setProcessedFiles(prev => prev.filter(p => p.id !== id));
    };

    // Batch apply field to all papers
    const handleBatchApply = (field, value) => {
        if (!value) return;
        setProcessedFiles(prev => prev.map(p => ({ ...p, [field]: value })));
    };

    // Grouping papers by Class & Semester for Section view
    const groupedSections = React.useMemo(() => {
        const map = {};
        processedFiles.forEach(item => {
            const course = item.course || 'Unassigned Class';
            const sem = item.sem || 'Unassigned Sem';
            const key = `${course} • ${sem}`;
            if (!map[key]) {
                map[key] = {
                    key,
                    course,
                    sem,
                    papers: []
                };
            }
            map[key].papers.push(item);
        });
        return Object.values(map);
    }, [processedFiles]);

    // Statistics for Step 2 banner
    const stats = React.useMemo(() => {
        const total = processedFiles.length;
        const jsonMatched = processedFiles.filter(p => p.matchSource === 'json').length;
        const autoMatched = processedFiles.filter(p => p.matchSource === 'auto').length;
        const manualDefault = processedFiles.filter(p => p.matchSource === 'default').length;
        return { total, jsonMatched, autoMatched, manualDefault };
    }, [processedFiles]);

    // Export current mapped items as a JSON template file
    const handleExportMapping = () => {
        const mapping = processedFiles.map(p => ({
            name: p.filename,
            code: p.code,
            subject: p.subject,
            course: p.course,
            sem: p.sem,
            year: p.year,
            scheme: p.scheme
        }));
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(mapping, null, 2));
        const downloadAnchor = document.createElement('a');
        downloadAnchor.setAttribute("href", dataStr);
        downloadAnchor.setAttribute("download", "papers_mapping.json");
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
    };

    // ==========================================
    // FINAL SUBMISSION & UPLOAD
    // ==========================================
    const handleFinalUpload = async () => {
        if (processedFiles.length === 0) {
            alert('No files to upload.');
            return;
        }

        setUploading(true);
        setProgress({ current: 0, total: processedFiles.length, currentFilename: '' });

        let successCount = 0;
        let failCount = 0;

        for (let i = 0; i < processedFiles.length; i++) {
            const item = processedFiles[i];
            setProgress({ current: i, total: processedFiles.length, currentFilename: item.filename });

            const data = new FormData();
            data.append('subject', item.subject || item.filename.replace(/\.[^/.]+$/, ''));
            data.append('code', item.code || '');
            data.append('course', item.course || 'BCA');
            data.append('university', item.university || formData.university || 'Bengaluru City University');
            data.append('year', item.year || '2025');
            data.append('sem', item.sem || '1st Sem');
            data.append('type', item.scheme || 'SEP');
            data.append('scheme', item.scheme || 'SEP');
            data.append('materialType', item.materialType || 'Question Paper');
            data.append('description', formData.description || '');
            data.append('file', item.file, item.filename);
            data.append('uploader', user?.email || 'anonymous');
            data.append('uploaderName', user?.name || (user?.email ? user.email.split('@')[0] : 'Community Peer'));
            data.append('uploaderRole', user?.role || 'student');

            try {
                await axios.post(`${apiBase}/papers`, data, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                successCount++;
            } catch (err) {
                console.error(`Failed to upload ${item.filename}`, err);
                failCount++;
            }

            setProgress(prev => ({ ...prev, current: i + 1 }));
        }

        setUploading(false);
        onUploadSuccess();
        onClose();

        if (failCount === 0) {
            onNotification(`🎉 Successfully uploaded and categorized ${successCount} paper${successCount > 1 ? 's' : ''}!`, 'success');
        } else {
            onNotification(`Uploaded ${successCount} papers. Failed: ${failCount}`, 'warning');
        }

        // Reset
        setSelectedFiles([]);
        setProcessedFiles([]);
        setStep(1);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100]" aria-labelledby="modal-title-upload" role="dialog" aria-modal="true">
            {/* Backdrop */}
            <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm transition-opacity" onClick={uploading ? undefined : onClose}></div>

            <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                <div className="flex min-h-full items-end justify-center p-3 text-center sm:items-center sm:p-4">
                    <div
                        className={`relative transform overflow-hidden rounded-2xl bg-white text-left shadow-2xl transition-all sm:my-8 w-full ${
                            step === 2 ? 'sm:max-w-4xl lg:max-w-5xl' : 'sm:max-w-xl'
                        }`}
                    >
                        {/* Modal Header */}
                        <div className="bg-white px-5 pt-5 pb-4 border-b border-slate-100 sm:px-6">
                            <div className="flex justify-between items-start">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                                            <span>🤝</span> {user && user.role === 'admin' ? 'Upload & Map Papers' : 'Share Study Material with Peers'}
                                        </h3>
                                        {/* Step Indicator Badge */}
                                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                                            step === 1 ? 'bg-primary-100 text-primary-700' : 'bg-emerald-100 text-emerald-800'
                                        }`}>
                                            Step {step} of 2: {step === 1 ? 'Select Files & JSON' : 'Rearrange Sections'}
                                        </span>
                                    </div>
                                    <p className="text-xs text-slate-500 mt-1">
                                        {step === 1
                                            ? 'Upload papers, optionally attach JSON rules or codes, and auto-match into classes and semesters.'
                                            : 'Rearrange papers into their sections (Class, Semester, Paper Code) and verify before saving.'}
                                    </p>
                                </div>
                                {!uploading && (
                                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors p-1 rounded-lg hover:bg-slate-100">
                                        <i className="ri-close-line text-2xl"></i>
                                    </button>
                                )}
                            </div>

                            {/* Stepper Progress Bar */}
                            <div className="mt-3 flex items-center gap-2">
                                <div className="flex-1 h-1.5 rounded-full bg-primary-600"></div>
                                <div className={`flex-1 h-1.5 rounded-full transition-colors ${step === 2 ? 'bg-primary-600' : 'bg-slate-200'}`}></div>
                            </div>
                        </div>

                        {/* ======================================================== */}
                        {/* STEP 1: SELECT PAPERS & OPTIONAL JSON MAPPING           */}
                        {/* ======================================================== */}
                        {step === 1 && (
                            <div className="px-5 py-4 sm:px-6 space-y-4 max-h-[72vh] overflow-y-auto">
                                {/* Contributor Tag Banner */}
                                <div className="bg-gradient-to-r from-primary-50 to-indigo-50 border border-primary-200/80 rounded-xl p-3 flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-2.5">
                                        <div className="w-8 h-8 rounded-full bg-primary-600 text-white flex items-center justify-center font-bold text-xs shadow-sm">
                                            {user?.name ? user.name[0].toUpperCase() : 'P'}
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-slate-800">
                                                {user?.name || 'Community Student'}
                                            </p>
                                            <p className="text-[11px] text-primary-700 font-medium">
                                                {user?.role === 'admin' ? '🛡️ Verified Admin' : '🎓 Peer Contributor'}
                                            </p>
                                        </div>
                                    </div>
                                    <span className="bg-white/80 text-primary-700 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-primary-200">
                                        P2P Community
                                    </span>
                                </div>

                                {/* Resource Type Selector */}
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                                        Resource Type
                                    </label>
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                        {[
                                            { label: 'Question Paper', icon: 'ri-file-text-line' },
                                            { label: 'Handwritten Notes', icon: 'ri-edit-line' },
                                            { label: 'Solved Solutions', icon: 'ri-checkbox-circle-line' },
                                            { label: 'Formula Sheet', icon: 'ri-functions' }
                                        ].map(item => {
                                            const isSelected = formData.materialType === item.label;
                                            return (
                                                <button
                                                    key={item.label}
                                                    type="button"
                                                    onClick={() => setFormData({ ...formData, materialType: item.label })}
                                                    className={`p-2 rounded-xl border text-xs font-semibold flex flex-col items-center justify-center gap-1 transition-all ${
                                                        isSelected
                                                            ? 'border-primary-500 bg-primary-50/80 text-primary-700 ring-2 ring-primary-500/20'
                                                            : 'border-slate-200 hover:border-slate-300 text-slate-600 bg-white'
                                                    }`}
                                                >
                                                    <i className={`${item.icon} text-base ${isSelected ? 'text-primary-600' : 'text-slate-400'}`}></i>
                                                    <span className="text-[11px] leading-tight text-center">{item.label}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Upload Mode Toggle & File Input */}
                                <div className="border border-slate-200 rounded-xl p-3.5 bg-slate-50/70 space-y-3">
                                    <div className="flex items-center justify-between">
                                        <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                                            Select Papers
                                        </label>
                                        <div className="flex bg-slate-200 p-0.5 rounded-lg">
                                            <button
                                                type="button"
                                                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                                                    !isFolderMode ? 'bg-white text-primary-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                                                }`}
                                                onClick={() => {
                                                    setIsFolderMode(false);
                                                    setSelectedFiles([]);
                                                }}
                                            >
                                                Single File
                                            </button>
                                            <button
                                                type="button"
                                                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                                                    isFolderMode ? 'bg-white text-primary-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                                                }`}
                                                onClick={() => {
                                                    setIsFolderMode(true);
                                                    setSelectedFiles([]);
                                                }}
                                            >
                                                Folder / Multiple Files
                                            </button>
                                        </div>
                                    </div>

                                    {/* File Picker */}
                                    <div>
                                        <input
                                            type="file"
                                            accept=".pdf,application/pdf"
                                            webkitdirectory={isFolderMode ? "" : undefined}
                                            directory={isFolderMode ? "" : undefined}
                                            multiple={isFolderMode}
                                            onChange={handleFileChange}
                                            className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-primary-600 file:text-white hover:file:bg-primary-700 cursor-pointer"
                                        />
                                        {selectedFiles.length > 0 && (
                                            <div className="mt-2.5 flex items-center justify-between text-xs bg-white border border-emerald-200 rounded-lg p-2 text-emerald-800">
                                                <div className="flex items-center gap-2">
                                                    <i className="ri-checkbox-circle-fill text-emerald-600 text-base"></i>
                                                    <span className="font-semibold">
                                                        {selectedFiles.length} PDF file{selectedFiles.length > 1 ? 's' : ''} ready for matching
                                                    </span>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => setSelectedFiles([])}
                                                    className="text-slate-400 hover:text-rose-600 text-[11px] underline"
                                                >
                                                    Clear
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* ======================================================== */}
                                {/* JSON MAPPING & CODE MATCHER SECTION                      */}
                                {/* ======================================================== */}
                                <div className="border border-indigo-100 rounded-xl bg-gradient-to-br from-indigo-50/40 via-white to-purple-50/40 overflow-hidden">
                                    <div
                                        className="p-3.5 flex items-center justify-between cursor-pointer hover:bg-indigo-50/50 transition-colors select-none"
                                        onClick={() => setShowJsonSection(!showJsonSection)}
                                    >
                                        <div className="flex items-center gap-2">
                                            <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-sm shadow-xs">
                                                <i className="ri-code-s-slash-line"></i>
                                            </div>
                                            <div>
                                                <span className="text-xs font-bold text-slate-800 block">
                                                    Smart Match via JSON Mapping (Code, Sem, Class)
                                                </span>
                                                <span className="text-[11px] text-slate-500">
                                                    Upload or paste JSON with subject codes & names to automatically categorize papers
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {jsonStatus && (
                                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                                    jsonStatus.valid ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                                                }`}>
                                                    {jsonStatus.valid ? 'Valid JSON' : 'Syntax Error'}
                                                </span>
                                            )}
                                            <i className={`ri-arrow-down-s-line text-lg text-slate-400 transition-transform ${showJsonSection ? 'rotate-180' : ''}`}></i>
                                        </div>
                                    </div>

                                    {showJsonSection && (
                                        <div className="p-3.5 pt-1 border-t border-indigo-100 space-y-2.5">
                                            {/* Action Buttons */}
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <div className="flex items-center gap-2">
                                                    <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold bg-white border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 cursor-pointer shadow-2xs">
                                                        <i className="ri-upload-2-line text-indigo-600"></i>
                                                        <span>Upload .json File</span>
                                                        <input
                                                            type="file"
                                                            accept=".json,application/json"
                                                            onChange={handleJsonFileUpload}
                                                            className="hidden"
                                                        />
                                                    </label>
                                                    <button
                                                        type="button"
                                                        onClick={handleLoadSampleJson}
                                                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold bg-indigo-50 border border-indigo-200 rounded-lg text-indigo-700 hover:bg-indigo-100 transition-colors"
                                                    >
                                                        <i className="ri-file-code-line"></i>
                                                        <span>Load Sample Template</span>
                                                    </button>
                                                </div>

                                                <div className="flex items-center gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={handleFormatJson}
                                                        className="px-2 py-1 text-[11px] font-medium text-slate-600 hover:text-slate-900 border border-slate-200 rounded-md bg-white hover:bg-slate-50"
                                                    >
                                                        Format
                                                    </button>
                                                    {jsonInput && (
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setJsonInput('');
                                                                setJsonFileName('');
                                                                setJsonStatus(null);
                                                            }}
                                                            className="px-2 py-1 text-[11px] font-medium text-rose-600 hover:text-rose-700 border border-rose-200 rounded-md bg-rose-50"
                                                        >
                                                            Clear
                                                        </button>
                                                    )}
                                                </div>
                                            </div>

                                            {/* JSON Editor Textarea */}
                                            <div className="relative">
                                                <textarea
                                                    rows={6}
                                                    value={jsonInput}
                                                    onChange={e => setJsonInput(e.target.value)}
                                                    placeholder='[&#10;  { "name": "ca_bca", "code": "DCCA113", "subject": "Computer Architecture", "course": "BCA", "sem": "1st Sem" }&#10;]'
                                                    className="w-full font-mono text-xs p-2.5 bg-slate-900 text-emerald-400 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder:text-slate-600"
                                                />
                                            </div>

                                            {/* Status message banner */}
                                            {jsonStatus && (
                                                <div className={`text-xs px-2.5 py-1.5 rounded-lg flex items-center gap-2 ${
                                                    jsonStatus.valid ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
                                                }`}>
                                                    <i className={jsonStatus.valid ? 'ri-checkbox-circle-fill text-emerald-600' : 'ri-error-warning-fill text-rose-600'}></i>
                                                    <span>{jsonStatus.message}</span>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* Default / Fallback Settings */}
                                <div className="space-y-3 pt-1">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                            Default / Fallback Metadata
                                        </span>
                                        <span className="text-[11px] text-slate-400">
                                            (Applied if not matched from JSON or filename)
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-600 mb-1">Class / Course</label>
                                            <select
                                                className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                                                value={formData.course}
                                                onChange={e => setFormData({ ...formData, course: e.target.value })}
                                            >
                                                <option>BCA</option>
                                                <option>B.Com</option>
                                                <option>BBA</option>
                                                <option>B.Sc</option>
                                                <option>B.Tech CSE</option>
                                                <option>BE</option>
                                                <option>MCA</option>
                                                <option>MBA</option>
                                                <option>B.A</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-semibold text-slate-600 mb-1">Semester</label>
                                            <select
                                                className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                                                value={formData.sem}
                                                onChange={e => setFormData({ ...formData, sem: e.target.value })}
                                            >
                                                <option value="1st Sem">1st Sem</option>
                                                <option value="2nd Sem">2nd Sem</option>
                                                <option value="3rd Sem">3rd Sem</option>
                                                <option value="4th Sem">4th Sem</option>
                                                <option value="5th Sem">5th Sem</option>
                                                <option value="6th Sem">6th Sem</option>
                                                <option value="7th Sem">7th Sem</option>
                                                <option value="8th Sem">8th Sem</option>
                                                <option value="Odd Sem">Odd Sem</option>
                                                <option value="Even Sem">Even Sem</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-semibold text-slate-600 mb-1">Scheme</label>
                                            <select
                                                className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                                                value={formData.type}
                                                onChange={e => setFormData({ ...formData, type: e.target.value })}
                                            >
                                                <option value="SEP">SEP (2024-25)</option>
                                                <option value="NEP">NEP (2021)</option>
                                                <option value="CBCS">CBCS</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-semibold text-slate-600 mb-1">Year</label>
                                            <select
                                                className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                                                value={formData.year}
                                                onChange={e => setFormData({ ...formData, year: e.target.value })}
                                            >
                                                <option>2025</option>
                                                <option>2024</option>
                                                <option>2023</option>
                                                <option>2022</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-600 mb-1">University</label>
                                            <input
                                                type="text"
                                                className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-lg"
                                                value={formData.university}
                                                onChange={e => setFormData({ ...formData, university: e.target.value })}
                                                list="uni-options"
                                            />
                                            <datalist id="uni-options">
                                                <option value="Bengaluru City University" />
                                                <option value="Bengaluru North University" />
                                                <option value="Bangalore University" />
                                                <option value="VTU" />
                                                <option value="Anna University" />
                                            </datalist>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-semibold text-slate-600 mb-1">Note for Peers (Optional)</label>
                                            <input
                                                type="text"
                                                className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-lg"
                                                placeholder="e.g. Includes Unit 1 to 4 questions with key solutions"
                                                value={formData.description}
                                                onChange={e => setFormData({ ...formData, description: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* ======================================================== */}
                        {/* STEP 2: REARRANGE INTO SECTIONS & VERIFY METADATA        */}
                        {/* ======================================================== */}
                        {step === 2 && (
                            <div className="px-5 py-4 sm:px-6 space-y-4 max-h-[72vh] overflow-y-auto">
                                {/* Match Stats Banner */}
                                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-xs font-bold text-slate-700">
                                            {stats.total} Paper{stats.total > 1 ? 's' : ''} ready:
                                        </span>
                                        {stats.jsonMatched > 0 && (
                                            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1">
                                                <i className="ri-check-double-line"></i> {stats.jsonMatched} Matched via JSON
                                            </span>
                                        )}
                                        {stats.autoMatched > 0 && (
                                            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-100 text-indigo-800 flex items-center gap-1">
                                                <i className="ri-flashlight-line"></i> {stats.autoMatched} Auto-Detected
                                            </span>
                                        )}
                                        {stats.manualDefault > 0 && (
                                            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-200 text-slate-700">
                                                {stats.manualDefault} Default
                                            </span>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={handleExportMapping}
                                            title="Export this mapping configuration as a JSON file"
                                            className="px-2.5 py-1 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 flex items-center gap-1 shadow-2xs transition-colors"
                                        >
                                            <i className="ri-download-2-line text-indigo-600"></i>
                                            <span>Export JSON</span>
                                        </button>

                                        {/* View Mode Toggle */}
                                        <div className="flex bg-slate-200 p-0.5 rounded-lg text-xs font-semibold">
                                        <button
                                            type="button"
                                            onClick={() => setViewMode('sections')}
                                            className={`px-2.5 py-1 rounded-md transition-all flex items-center gap-1 ${
                                                viewMode === 'sections' ? 'bg-white text-primary-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                                            }`}
                                        >
                                            <i className="ri-folder-open-line"></i>
                                            <span>Sections</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setViewMode('table')}
                                            className={`px-2.5 py-1 rounded-md transition-all flex items-center gap-1 ${
                                                viewMode === 'table' ? 'bg-white text-primary-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                                            }`}
                                        >
                                            <i className="ri-table-line"></i>
                                            <span>Table</span>
                                        </button>
                                        </div>
                                    </div>
                                </div>

                                {/* Batch Update Bar */}
                                <div className="p-2.5 bg-gradient-to-r from-primary-50/60 to-indigo-50/60 rounded-xl border border-primary-200/60 flex flex-wrap items-center gap-3 text-xs">
                                    <span className="font-bold text-slate-700 flex items-center gap-1">
                                        <i className="ri-sound-module-line text-primary-600"></i> Batch Apply:
                                    </span>
                                    <div className="flex items-center gap-1.5">
                                        <span className="text-slate-500">Course:</span>
                                        <select
                                            className="px-2 py-1 text-xs border border-slate-200 rounded-md bg-white"
                                            onChange={e => handleBatchApply('course', e.target.value)}
                                            defaultValue=""
                                        >
                                            <option value="" disabled>Select...</option>
                                            <option value="BCA">BCA</option>
                                            <option value="B.Com">B.Com</option>
                                            <option value="BBA">BBA</option>
                                            <option value="B.Sc">B.Sc</option>
                                            <option value="B.Tech CSE">B.Tech CSE</option>
                                            <option value="BE">BE</option>
                                            <option value="MCA">MCA</option>
                                            <option value="MBA">MBA</option>
                                        </select>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <span className="text-slate-500">Sem:</span>
                                        <select
                                            className="px-2 py-1 text-xs border border-slate-200 rounded-md bg-white"
                                            onChange={e => handleBatchApply('sem', e.target.value)}
                                            defaultValue=""
                                        >
                                            <option value="" disabled>Select...</option>
                                            <option value="1st Sem">1st Sem</option>
                                            <option value="2nd Sem">2nd Sem</option>
                                            <option value="3rd Sem">3rd Sem</option>
                                            <option value="4th Sem">4th Sem</option>
                                            <option value="5th Sem">5th Sem</option>
                                            <option value="6th Sem">6th Sem</option>
                                            <option value="Odd Sem">Odd Sem</option>
                                            <option value="Even Sem">Even Sem</option>
                                        </select>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <span className="text-slate-500">Scheme:</span>
                                        <select
                                            className="px-2 py-1 text-xs border border-slate-200 rounded-md bg-white"
                                            onChange={e => handleBatchApply('scheme', e.target.value)}
                                            defaultValue=""
                                        >
                                            <option value="" disabled>Select...</option>
                                            <option value="SEP">SEP</option>
                                            <option value="NEP">NEP</option>
                                            <option value="CBCS">CBCS</option>
                                        </select>
                                    </div>
                                </div>

                                {/* ========================================== */}
                                {/* SECTIONS VIEW (Grouped by Course & Sem)    */}
                                {/* ========================================== */}
                                {viewMode === 'sections' && (
                                    <div className="space-y-4">
                                        {groupedSections.map(section => (
                                            <div key={section.key} className="border border-slate-200 rounded-2xl bg-white overflow-hidden shadow-2xs">
                                                {/* Section Header */}
                                                <div className="bg-gradient-to-r from-slate-50 to-indigo-50/30 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-6 h-6 rounded-md bg-primary-600 text-white flex items-center justify-center text-xs font-bold">
                                                            <i className="ri-folder-fill"></i>
                                                        </div>
                                                        <h4 className="text-sm font-bold text-slate-800">
                                                            Section: {section.course} — {section.sem}
                                                        </h4>
                                                        <span className="text-xs bg-white border border-slate-200 px-2 py-0.5 rounded-full font-semibold text-slate-600">
                                                            {section.papers.length} paper{section.papers.length > 1 ? 's' : ''}
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Papers in this section */}
                                                <div className="p-3 space-y-3">
                                                    {section.papers.map(paper => (
                                                        <div
                                                            key={paper.id}
                                                            className="p-3 border border-slate-200/90 rounded-xl bg-slate-50/50 hover:bg-white hover:border-primary-300 transition-all space-y-2.5"
                                                        >
                                                            {/* Filename & Match Badge Row */}
                                                            <div className="flex items-center justify-between gap-2">
                                                                <div className="flex items-center gap-2 min-w-0">
                                                                    <i className="ri-file-pdf-fill text-rose-500 text-lg shrink-0"></i>
                                                                    <span className="text-xs font-bold text-slate-800 truncate" title={paper.filename}>
                                                                        {paper.filename}
                                                                    </span>
                                                                    {paper.matchSource === 'json' && (
                                                                        <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                                                                            <i className="ri-check-line"></i> JSON Matched
                                                                        </span>
                                                                    )}
                                                                    {paper.matchSource === 'auto' && (
                                                                        <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800 border border-indigo-200 flex items-center gap-1">
                                                                            <i className="ri-flashlight-line"></i> Auto-Detected
                                                                        </span>
                                                                    )}
                                                                </div>

                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleRemovePaper(paper.id)}
                                                                    className="text-slate-400 hover:text-rose-600 transition-colors p-1 rounded-lg hover:bg-rose-50"
                                                                    title="Remove from batch"
                                                                >
                                                                    <i className="ri-delete-bin-line text-sm"></i>
                                                                </button>
                                                            </div>

                                                            {/* Editable Metadata Fields for this Paper */}
                                                            <div className="grid grid-cols-1 sm:grid-cols-6 gap-2">
                                                                {/* Subject Name (Col 1-2) */}
                                                                <div className="sm:col-span-2">
                                                                    <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Subject Title</label>
                                                                    <input
                                                                        type="text"
                                                                        className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:ring-1 focus:ring-primary-500 focus:border-primary-500 font-medium"
                                                                        value={paper.subject}
                                                                        placeholder="Subject name"
                                                                        onChange={e => handleUpdatePaper(paper.id, 'subject', e.target.value)}
                                                                    />
                                                                </div>

                                                                {/* Paper Code (Col 3) */}
                                                                <div>
                                                                    <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Paper Code</label>
                                                                    <input
                                                                        type="text"
                                                                        className="w-full px-2.5 py-1.5 text-xs font-mono font-bold text-indigo-700 border border-slate-200 rounded-lg bg-white focus:ring-1 focus:ring-primary-500"
                                                                        value={paper.code}
                                                                        placeholder="e.g. DCCA113"
                                                                        onChange={e => handleUpdatePaper(paper.id, 'code', e.target.value.toUpperCase())}
                                                                    />
                                                                </div>

                                                                {/* Class / Course (Col 4) */}
                                                                <div>
                                                                    <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Class / Course</label>
                                                                    <select
                                                                        className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                                                                        value={paper.course}
                                                                        onChange={e => handleUpdatePaper(paper.id, 'course', e.target.value)}
                                                                    >
                                                                        <option>BCA</option>
                                                                        <option>B.Com</option>
                                                                        <option>BBA</option>
                                                                        <option>B.Sc</option>
                                                                        <option>B.Tech CSE</option>
                                                                        <option>BE</option>
                                                                        <option>MCA</option>
                                                                        <option>MBA</option>
                                                                        <option>B.A</option>
                                                                    </select>
                                                                </div>

                                                                {/* Sem (Col 5) */}
                                                                <div>
                                                                    <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Semester</label>
                                                                    <select
                                                                        className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                                                                        value={paper.sem}
                                                                        onChange={e => handleUpdatePaper(paper.id, 'sem', e.target.value)}
                                                                    >
                                                                        <option value="1st Sem">1st Sem</option>
                                                                        <option value="2nd Sem">2nd Sem</option>
                                                                        <option value="3rd Sem">3rd Sem</option>
                                                                        <option value="4th Sem">4th Sem</option>
                                                                        <option value="5th Sem">5th Sem</option>
                                                                        <option value="6th Sem">6th Sem</option>
                                                                        <option value="Odd Sem">Odd Sem</option>
                                                                        <option value="Even Sem">Even Sem</option>
                                                                    </select>
                                                                </div>

                                                                {/* Scheme & Year (Col 6) */}
                                                                <div className="flex gap-1.5">
                                                                    <div className="flex-1">
                                                                        <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Scheme</label>
                                                                        <select
                                                                            className="w-full px-1.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                                                                            value={paper.scheme}
                                                                            onChange={e => handleUpdatePaper(paper.id, 'scheme', e.target.value)}
                                                                        >
                                                                            <option value="SEP">SEP</option>
                                                                            <option value="NEP">NEP</option>
                                                                            <option value="CBCS">CBCS</option>
                                                                        </select>
                                                                    </div>
                                                                    <div className="flex-1">
                                                                        <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Year</label>
                                                                        <select
                                                                            className="w-full px-1.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                                                                            value={paper.year}
                                                                            onChange={e => handleUpdatePaper(paper.id, 'year', e.target.value)}
                                                                        >
                                                                            <option>2025</option>
                                                                            <option>2024</option>
                                                                            <option>2023</option>
                                                                            <option>2022</option>
                                                                        </select>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* ========================================== */}
                                {/* COMPACT TABLE VIEW                         */}
                                {/* ========================================== */}
                                {viewMode === 'table' && (
                                    <div className="border border-slate-200 rounded-xl overflow-x-auto bg-white">
                                        <table className="w-full text-left text-xs">
                                            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[10px]">
                                                <tr>
                                                    <th className="px-3 py-2.5">File</th>
                                                    <th className="px-3 py-2.5">Subject</th>
                                                    <th className="px-3 py-2.5">Code</th>
                                                    <th className="px-3 py-2.5">Course</th>
                                                    <th className="px-3 py-2.5">Sem</th>
                                                    <th className="px-3 py-2.5">Scheme</th>
                                                    <th className="px-3 py-2.5">Year</th>
                                                    <th className="px-3 py-2.5 text-right">Action</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100">
                                                {processedFiles.map(paper => (
                                                    <tr key={paper.id} className="hover:bg-slate-50/70">
                                                        <td className="px-3 py-2 max-w-[150px] truncate" title={paper.filename}>
                                                            <div className="font-semibold text-slate-800 truncate">{paper.filename}</div>
                                                            <span className="text-[10px] text-slate-400">{paper.matchSource}</span>
                                                        </td>
                                                        <td className="px-3 py-2 min-w-[180px]">
                                                            <input
                                                                type="text"
                                                                className="w-full px-2 py-1 text-xs border border-slate-200 rounded"
                                                                value={paper.subject}
                                                                onChange={e => handleUpdatePaper(paper.id, 'subject', e.target.value)}
                                                            />
                                                        </td>
                                                        <td className="px-3 py-2 min-w-[110px]">
                                                            <input
                                                                type="text"
                                                                className="w-full px-2 py-1 text-xs font-mono font-bold text-indigo-700 border border-slate-200 rounded uppercase"
                                                                value={paper.code}
                                                                onChange={e => handleUpdatePaper(paper.id, 'code', e.target.value.toUpperCase())}
                                                            />
                                                        </td>
                                                        <td className="px-3 py-2">
                                                            <select
                                                                className="px-2 py-1 text-xs border border-slate-200 rounded"
                                                                value={paper.course}
                                                                onChange={e => handleUpdatePaper(paper.id, 'course', e.target.value)}
                                                            >
                                                                <option>BCA</option>
                                                                <option>B.Com</option>
                                                                <option>BBA</option>
                                                                <option>B.Sc</option>
                                                                <option>B.Tech CSE</option>
                                                                <option>BE</option>
                                                                <option>MCA</option>
                                                                <option>MBA</option>
                                                            </select>
                                                        </td>
                                                        <td className="px-3 py-2">
                                                            <select
                                                                className="px-2 py-1 text-xs border border-slate-200 rounded"
                                                                value={paper.sem}
                                                                onChange={e => handleUpdatePaper(paper.id, 'sem', e.target.value)}
                                                            >
                                                                <option value="1st Sem">1st Sem</option>
                                                                <option value="2nd Sem">2nd Sem</option>
                                                                <option value="3rd Sem">3rd Sem</option>
                                                                <option value="4th Sem">4th Sem</option>
                                                                <option value="5th Sem">5th Sem</option>
                                                                <option value="6th Sem">6th Sem</option>
                                                                <option value="Odd Sem">Odd Sem</option>
                                                                <option value="Even Sem">Even Sem</option>
                                                            </select>
                                                        </td>
                                                        <td className="px-3 py-2">
                                                            <select
                                                                className="px-1.5 py-1 text-xs border border-slate-200 rounded"
                                                                value={paper.scheme}
                                                                onChange={e => handleUpdatePaper(paper.id, 'scheme', e.target.value)}
                                                            >
                                                                <option value="SEP">SEP</option>
                                                                <option value="NEP">NEP</option>
                                                                <option value="CBCS">CBCS</option>
                                                            </select>
                                                        </td>
                                                        <td className="px-3 py-2">
                                                            <select
                                                                className="px-1.5 py-1 text-xs border border-slate-200 rounded"
                                                                value={paper.year}
                                                                onChange={e => handleUpdatePaper(paper.id, 'year', e.target.value)}
                                                            >
                                                                <option>2025</option>
                                                                <option>2024</option>
                                                                <option>2023</option>
                                                                <option>2022</option>
                                                            </select>
                                                        </td>
                                                        <td className="px-3 py-2 text-right">
                                                            <button
                                                                type="button"
                                                                onClick={() => handleRemovePaper(paper.id)}
                                                                className="text-slate-400 hover:text-rose-600 p-1"
                                                            >
                                                                <i className="ri-delete-bin-line"></i>
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}

                                {/* Progress Bar during Upload */}
                                {uploading && (
                                    <div className="bg-slate-900 text-white p-4 rounded-2xl shadow-lg space-y-2">
                                        <div className="flex justify-between items-center text-xs">
                                            <span className="font-semibold flex items-center gap-2">
                                                <i className="ri-loader-4-line animate-spin text-primary-400"></i>
                                                Uploading paper {progress.current} of {progress.total}...
                                            </span>
                                            <span className="font-mono text-emerald-400">
                                                {progress.total > 0 ? Math.round((progress.current / progress.total) * 100) : 0}%
                                            </span>
                                        </div>
                                        <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                                            <div
                                                className="bg-gradient-to-r from-primary-500 to-emerald-400 h-full transition-all duration-300"
                                                style={{ width: `${progress.total > 0 ? (progress.current / progress.total) * 100 : 0}%` }}
                                            ></div>
                                        </div>
                                        {progress.currentFilename && (
                                            <p className="text-[11px] text-slate-400 truncate">
                                                Processing: {progress.currentFilename}
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* ======================================================== */}
                        {/* MODAL FOOTER & ACTION BUTTONS                            */}
                        {/* ======================================================== */}
                        <div className="bg-slate-50 px-5 py-3.5 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5">
                            {/* Left Side: Back / Cancel button */}
                            <div>
                                {step === 2 && !uploading ? (
                                    <button
                                        type="button"
                                        onClick={() => setStep(1)}
                                        className="inline-flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-2xs ring-1 ring-inset ring-slate-300 hover:bg-slate-50 transition-colors"
                                    >
                                        <i className="ri-arrow-left-line"></i>
                                        <span>Back to Step 1</span>
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        disabled={uploading}
                                        onClick={onClose}
                                        className="inline-flex w-full sm:w-auto justify-center rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs ring-1 ring-inset ring-slate-300 hover:bg-slate-50 disabled:opacity-50"
                                    >
                                        Cancel
                                    </button>
                                )}
                            </div>

                            {/* Right Side: Step Navigation & Upload Button */}
                            <div className="flex items-center gap-2">
                                {step === 1 ? (
                                    <button
                                        type="button"
                                        onClick={handleNextStep}
                                        disabled={selectedFiles.length === 0}
                                        className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-primary-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-primary-500 disabled:opacity-50 transition-all cursor-pointer"
                                    >
                                        <span>Next: Match & Rearrange Sections ({selectedFiles.length})</span>
                                        <i className="ri-arrow-right-line"></i>
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={handleFinalUpload}
                                        disabled={uploading || processedFiles.length === 0}
                                        className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-500 disabled:opacity-50 transition-all cursor-pointer"
                                    >
                                        {uploading ? (
                                            <>
                                                <i className="ri-loader-4-line animate-spin"></i>
                                                <span>Uploading {progress.current}/{progress.total}...</span>
                                            </>
                                        ) : (
                                            <>
                                                <i className="ri-upload-cloud-line text-sm"></i>
                                                <span>Confirm & Upload All ({processedFiles.length} Papers)</span>
                                            </>
                                        )}
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
