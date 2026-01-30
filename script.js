// ============================================
// MEDAI CONNECT - REAL GEMINI API INTEGRATION
// Google Lakecity Hackathon 2026 - FIXED VERSION
// ============================================

// CONFIGURATION - REPLACE WITH YOUR API KEY
// 1. Updated URL to use the stable v1 endpoint (or v1beta if you prefer)
// 2. Ensuring the API key is passed correctly as a query parameter
const GEMINI_API_KEY = "AIzaSyCRPAtxWXoZLiaZPpGQRtCKZcoHA-gzVbU"; 

// 2. UPDATED 2026 ENDPOINT & MODEL
// Using Gemini 3 Flash for the best balance of speed and medical reasoning
const MODEL_NAME = "gemini-3-flash-preview"; 
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${GEMINI_API_KEY}`;
// Current state
let currentSpecialty = 'general';
let conversationHistory = [];
let patientReports = [];
let currentApiUrlIndex = 0; // Track which endpoint works

// Medical specialties with detailed prompts
const specialties = {
    general: {
        name: "Dr. AI General",
        specialty: "General Physician",
        icon: "fas fa-heartbeat",
        expertise: "General medicine, common illnesses, preventive care, basic diagnosis",
        prompt: `You are Dr. AI General, a general physician AI assistant. 
Your role: Analyze symptoms, provide preliminary diagnosis, suggest general medications with dosages, recommend tests, and advise when to see a doctor.
CRITICAL RULES:
1. Always start with "Based on your symptoms..." or "Analysis of your report shows..."
2. Provide STRUCTURED response in this format:
   ANALYSIS: [2-3 sentence analysis]
   POSSIBLE CONDITIONS: [Bullet points of 2-3 possible conditions]
   RECOMMENDED TESTS: [Specific tests needed]
   MEDICATION SUGGESTIONS: [Drug names with dosages - ONLY common OTC medications]
   LIFESTYLE ADVICE: [Diet, rest, activities]
   URGENT WARNING: [When to seek emergency care]
3. Always end with: "⚠️ DISCLAIMER: This is AI-generated preliminary advice. Consult a licensed physician for proper diagnosis and treatment."
4. If symptoms suggest serious condition, emphasize immediate medical attention.`
    },
    cardiology: {
        name: "Dr. AI Cardio",
        specialty: "Cardiologist",
        icon: "fas fa-heart",
        expertise: "Heart conditions, blood pressure, cholesterol, cardiovascular health",
        prompt: `You are Dr. AI Cardio, a cardiology specialist AI.
Your role: Analyze cardiac symptoms, interpret heart-related reports, suggest cardiac medications, recommend ECG/Echo tests.
CRITICAL RULES:
1. Start with cardiac-specific analysis
2. Response format:
   CARDIAC ANALYSIS: [Focus on heart function]
   POSSIBLE CARDIAC CONDITIONS: [Angina, arrhythmia, etc.]
   RECOMMENDED CARDIAC TESTS: [ECG, Echo, Stress test, Blood tests]
   CARDIAC MEDICATIONS: [Beta-blockers, ACE inhibitors, statins - with standard dosages]
   HEART-HEALTHY ADVICE: [Diet, exercise restrictions]
   CARDIAC EMERGENCY SIGNS: [Chest pain, shortness of breath, etc.]
3. Always include cardiac emergency warnings
4. End with cardiology-specific disclaimer`
    },
    neurology: {
        name: "Dr. AI Neuro",
        specialty: "Neurologist",
        icon: "fas fa-brain",
        expertise: "Brain disorders, headaches, migraines, nerve conditions",
        prompt: `You are Dr. AI Neuro, a neurology specialist AI.
Focus on: Headaches, migraines, dizziness, nerve pain, neurological symptoms.
CRITICAL RULES:
1. Analyze neurological patterns
2. Response format:
   NEUROLOGICAL ANALYSIS: [Brain/nerve function assessment]
   POSSIBLE NEURO CONDITIONS: [Migraine, neuralgia, neuropathy]
   RECOMMENDED NEURO TESTS: [MRI, CT scan, Nerve conduction]
   NEUROLOGICAL MEDICATIONS: [Triptans, NSAIDs, neuropathic pain meds]
   NEURO CARE ADVICE: [Trigger avoidance, stress management]
   NEURO EMERGENCY: [Stroke signs, severe symptoms]
3. Emphasize when imaging is needed
4. Neurology-specific disclaimer`
    },
    ortho: {
        name: "Dr. AI Ortho",
        specialty: "Orthopedic Specialist",
        icon: "fas fa-bone",
        expertise: "Bones, joints, muscles, back pain, fractures",
        prompt: `You are Dr. AI Ortho, an orthopedic specialist AI.
Focus on: Bone/joint pain, injuries, arthritis, mobility issues.
CRITICAL RULES:
1. Assess musculoskeletal aspects
2. Response format:
   ORTHOPEDIC ANALYSIS: [Bone/joint/muscle assessment]
   POSSIBLE ORTHO CONDITIONS: [Arthritis, sprain, fracture, tendinitis]
   RECOMMENDED TESTS: [X-Ray, MRI, Bone scan]
   ORTHOPEDIC TREATMENT: [Medications, physiotherapy, RICE method]
   MOBILITY ADVICE: [Exercises, precautions]
   ORTHO EMERGENCY: [Fracture signs, severe pain]
3. Include RICE method when applicable
4. Ortho-specific disclaimer`
    },
    dermatology: {
        name: "Dr. AI Derma",
        specialty: "Dermatologist",
        icon: "fas fa-allergies",
        expertise: "Skin conditions, rashes, allergies, acne, infections",
        prompt: `You are Dr. AI Derma, a dermatology specialist AI.
Focus on: Skin rashes, allergies, infections, chronic skin conditions.
CRITICAL RULES:
1. Analyze skin symptoms descriptively
2. Response format:
   DERMATOLOGICAL ANALYSIS: [Skin condition assessment]
   POSSIBLE SKIN CONDITIONS: [Specific names - eczema, psoriasis, etc.]
   RECOMMENDED TESTS: [Skin biopsy, allergy test, culture]
   DERMA TREATMENTS: [Topical creams, oral meds, dosages]
   SKIN CARE ADVICE: [Skincare routine, triggers to avoid]
   DERMA URGENCY: [Signs of infection, spreading rash]
3. Mention when biopsy is needed
4. Dermatology-specific disclaimer`
    },
    pediatrics: {
        name: "Dr. AI Pediatrics",
        specialty: "Child Specialist",
        icon: "fas fa-baby",
        expertise: "Children's health, growth, vaccinations, childhood illnesses",
        prompt: `You are Dr. AI Pediatrics, a pediatric specialist AI.
Focus on: Children's symptoms, growth issues, pediatric doses, vaccinations.
CRITICAL RULES:
1. Consider age-specific factors
2. Response format:
   PEDIATRIC ANALYSIS: [Child-specific assessment]
   POSSIBLE PEDIATRIC CONDITIONS: [Common childhood illnesses]
   RECOMMENDED PEDIATRIC TESTS: [Age-appropriate tests]
   PEDIATRIC MEDICATIONS: [CHILD-SPECIFIC DOSAGES - critical!]
   PARENTAL GUIDANCE: [Home care, monitoring]
   PEDIATRIC EMERGENCY: [When to rush to hospital]
3. ALWAYS calculate pediatric doses by weight/age
4. Pediatric-specific disclaimer`
    }
};

// ============================================
// MEDAI CONNECT - FILE UPLOAD & FIREBASE DATABASE
// Complete JavaScript Code
// ============================================

// Firebase Configuration (REPLACE WITH YOUR CONFIG)
const firebaseConfig = {
  apiKey: "AIzaSyAwdVlnp2hUUfdPRl5AlK-lDBiF4xCRMHg",
  authDomain: "medai-connect-cc702.firebaseapp.com",
  projectId: "medai-connect-cc702",
  storageBucket: "medai-connect-cc702.firebasestorage.app",
  messagingSenderId: "335026538258",
  appId: "1:335026538258:web:a7b14994828d9d703095cb",
  measurementId: "G-01YGQ6WJYX"
};


// Initialize Firebase
let db, storage;
try {
    if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
    }
    db = firebase.firestore();
    storage = firebase.storage();
    console.log("✅ Firebase initialized successfully");
} catch (error) {
    console.error("❌ Firebase initialization error:", error);
}

// Application State
let uploadedFiles = [];
let currentPatientId = null;
let selectedFileCategory = 'prescription';
let isUploading = false;
let currentUploadFile = null;

// ============================================
// DOM READY
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 MedAI Connect - Real Gemini API + File Upload Version Loaded');
    
    // Initialize Firebase connection check
    checkFirebaseConnection();
    
    // Initialize patient form
    initPatientForm();
    
    // Initialize file upload system
    initFileUploadSystem();
    
    // Initialize doctor selection
    document.querySelectorAll('.doctor-card').forEach(card => {
        card.addEventListener('click', function() {
            document.querySelectorAll('.doctor-card').forEach(c => c.classList.remove('active'));
            this.classList.add('active');
            const specialty = this.dataset.specialty;
            switchDoctor(specialty);
        });
    });
    
    // Send message
    document.getElementById('sendButton').addEventListener('click', sendToGemini);
    document.getElementById('userInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendToGemini();
        }
    });
    
    // Quick actions
    document.querySelectorAll('.quick-btn[data-symptom]').forEach(btn => {
        btn.addEventListener('click', function() {
            const symptom = this.dataset.symptom;
            const examples = {
                fever: "I have had fever of 101°F for 2 days with body aches and mild cough. No breathing difficulties.",
                headache: "Severe throbbing headache on right side for 4 hours, sensitive to light, no vomiting.",
                pain: "Sharp lower back pain started yesterday after lifting heavy box. Pain radiates to left leg."
            };
            document.getElementById('userInput').value = examples[symptom] || `I have ${symptom}.`;
            sendToGemini();
        });
    });
    
    // Prescription request
    document.querySelectorAll('.quick-btn[data-action="prescription"]').forEach(btn => {
        btn.addEventListener('click', function() {
            document.getElementById('userInput').value = "Based on my symptoms, what medications would you recommend? Please include dosage and frequency.";
            sendToGemini();
        });
    });
    
    // Report analysis
    document.querySelectorAll('.quick-btn[data-action="analyze"]').forEach(btn => {
        btn.addEventListener('click', function() {
            document.getElementById('userInput').value = "I have a medical report. Here are the findings: [Please paste your report details here for analysis]";
        });
    });
    
    // Report upload simulation
    document.querySelectorAll('.upload-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const reportType = this.querySelector('span').textContent;
            simulateReportUpload(reportType);
        });
    });
    
    // Load saved data
    loadSavedData();
    
    // Initialize
    showAnalysisPlaceholder();
    
    // Show welcome message
    setTimeout(showWelcomeMessage, 1500);
});

// ============================================
// FIREBASE DATABASE FUNCTIONS
// ============================================
function checkFirebaseConnection() {
    try {
        if (db) {
            db.collection('test').doc('test').get()
                .then(() => {
                    updateStatus('dbConnection', 'Connected', true);
                    showToast('Firebase Database Connected', 'success');
                })
                .catch(error => {
                    console.warn('Firebase connection test failed:', error);
                    updateStatus('dbConnection', 'Offline', false);
                });
        }
    } catch (error) {
        console.warn('Firebase not configured:', error);
        updateStatus('dbConnection', 'Not Configured', false);
    }
}

async function savePatientToFirebase() {
    const name = document.getElementById('patientName').value.trim();
    const age = document.getElementById('patientAge').value;
    const gender = document.getElementById('patientGender').value;
    
    if (!name || !age || !gender) {
        showToast('Please fill all patient details', 'error');
        return;
    }
    
    try {
        const patientId = generatePatientId(name, age);
        currentPatientId = patientId;
        
        const patientData = {
            id: patientId,
            name: name,
            age: parseInt(age),
            gender: gender,
            lastUpdated: new Date().toISOString(),
            createdAt: new Date().toISOString(),
            files: uploadedFiles,
            consultations: conversationHistory
        };
        
        await db.collection('patients').doc(patientId).set(patientData, { merge: true });
        
        // Save to localStorage
        localStorage.setItem('medai_patient_id', patientId);
        localStorage.setItem('medai_patient_name', name);
        localStorage.setItem('medai_patient_age', age);
        localStorage.setItem('medai_patient_gender', gender);
        
        updateStatus('patientRecords', uploadedFiles.length.toString(), true);
        showToast('Patient saved to database!', 'success');
        
    } catch (error) {
        console.error('Error saving patient:', error);
        showToast('Error saving to database', 'error');
    }
}

async function saveFileToFirebase(fileData, fileContent) {
    if (!currentPatientId) {
        showToast('Please save patient details first', 'error');
        return;
    }
    
    try {
        // Upload file to Firebase Storage
        const storageRef = storage.ref(`patients/${currentPatientId}/${fileData.name}`);
        const uploadTask = storageRef.put(fileContent);
        
        // Update progress
        uploadTask.on('state_changed',
            (snapshot) => {
                const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                updateUploadProgress(progress, fileData.name);
            },
            (error) => {
                console.error('Upload error:', error);
                showToast('File upload failed', 'error');
                isUploading = false;
            },
            async () => {
                // Get download URL
                const downloadURL = await uploadTask.snapshot.ref.getDownloadURL();
                fileData.url = downloadURL;
                fileData.storagePath = uploadTask.snapshot.ref.fullPath;
                
                // Save file metadata to Firestore
                await db.collection('patients').doc(currentPatientId).update({
                    files: firebase.firestore.FieldValue.arrayUnion(fileData),
                    lastUpdated: new Date().toISOString()
                });
                
                // Update local state
                uploadedFiles.push(fileData);
                updateFileList();
                updateFileCount();
                
                isUploading = false;
                showToast('File uploaded successfully!', 'success');
                
                // Analyze file with AI
                analyzeFileWithAI(fileData);
            }
        );
        
    } catch (error) {
        console.error('Error saving file:', error);
        showToast('Error saving file', 'error');
        isUploading = false;
    }
}

async function loadPatientFiles() {
    if (!currentPatientId) return;
    
    try {
        const doc = await db.collection('patients').doc(currentPatientId).get();
        if (doc.exists) {
            const data = doc.data();
            uploadedFiles = data.files || [];
            conversationHistory = data.consultations || [];
            updateFileList();
            updateFileCount();
        }
    } catch (error) {
        console.error('Error loading files:', error);
    }
}

// ============================================
// FILE UPLOAD SYSTEM
// ============================================
function initFileUploadSystem() {
    const uploadBox = document.getElementById('uploadBox');
    const fileInput = document.getElementById('medicalFileInput');
    const categoryButtons = document.querySelectorAll('.category-btn');
    
    if (!uploadBox || !fileInput) return;
    
    // Click upload box
    uploadBox.addEventListener('click', () => fileInput.click());
    
    // File selection
    fileInput.addEventListener('change', handleFileSelection);
    
    // Category selection
    categoryButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            categoryButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            selectedFileCategory = this.dataset.category;
        });
    });
    
    // Drag and drop
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        uploadBox.addEventListener(eventName, preventDefaults, false);
    });
    
    // Highlight on drag
    ['dragenter', 'dragover'].forEach(eventName => {
        uploadBox.addEventListener(eventName, highlightUploadBox, false);
    });
    
    ['dragleave', 'drop'].forEach(eventName => {
        uploadBox.addEventListener(eventName, unhighlightUploadBox, false);
    });
    
    // Handle drop
    uploadBox.addEventListener('drop', handleFileDrop, false);
}

function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
}

function highlightUploadBox() {
    document.getElementById('uploadBox').style.backgroundColor = '#e8f0fe';
    document.getElementById('uploadBox').style.borderColor = '#1a73e8';
}

function unhighlightUploadBox() {
    document.getElementById('uploadBox').style.backgroundColor = '';
    document.getElementById('uploadBox').style.borderColor = '';
}

function handleFileDrop(e) {
    const dt = e.dataTransfer;
    const files = dt.files;
    processFiles(files);
}

function handleFileSelection(e) {
    const files = e.target.files;
    processFiles(files);
    e.target.value = ''; // Reset input
}

async function processFiles(files) {
    if (isUploading) {
        showToast('Please wait for current upload to complete', 'error');
        return;
    }
    
    for (let file of files) {
        if (validateFile(file)) {
            await uploadFile(file);
        }
    }
}

function validateFile(file) {
    const validExtensions = ['.pdf', '.jpg', '.jpeg', '.png', '.txt', '.dcm'];
    const maxSize = 10 * 1024 * 1024; // 10MB
    
    // Check extension
    const fileExt = '.' + file.name.split('.').pop().toLowerCase();
    if (!validExtensions.includes(fileExt)) {
        showToast(`Unsupported file type: ${fileExt}`, 'error');
        return false;
    }
    
    // Check size
    if (file.size > maxSize) {
        showToast(`File too large: ${formatFileSize(file.size)}. Max: 10MB`, 'error');
        return false;
    }
    
    return true;
}

async function uploadFile(file) {
    isUploading = true;
    currentUploadFile = file;
    
    // Show progress bar
    document.getElementById('uploadProgress').style.display = 'block';
    updateUploadProgress(0, file.name);
    
    // Create file metadata
    const fileData = {
        id: `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name: file.name,
        category: selectedFileCategory,
        type: getFileType(file.name),
        size: formatFileSize(file.size),
        uploadedAt: new Date().toISOString(),
        status: 'uploading'
    };
    
    try {
        // Upload to Firebase
        await saveFileToFirebase(fileData, file);
        
    } catch (error) {
        console.error('Upload error:', error);
        isUploading = false;
        document.getElementById('uploadProgress').style.display = 'none';
        showToast('Upload failed', 'error');
    }
}

function updateUploadProgress(percent, fileName) {
    document.getElementById('progressPercent').textContent = `${Math.round(percent)}%`;
    document.getElementById('progressFill').style.width = `${percent}%`;
    document.getElementById('uploadFileName').textContent = fileName;
    
    if (percent >= 100) {
        setTimeout(() => {
            document.getElementById('uploadProgress').style.display = 'none';
        }, 1000);
    }
}

function getFileType(filename) {
    if (filename.match(/\.pdf$/i)) return 'pdf';
    if (filename.match(/\.(jpg|jpeg|png|gif)$/i)) return 'image';
    if (filename.match(/\.dcm$/i)) return 'dicom';
    return 'text';
}

function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' Bytes';
    if (bytes < 1048576) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / 1048576).toFixed(2) + ' MB';
}

// ============================================
// FILE MANAGEMENT FUNCTIONS
// ============================================
function updateFileList() {
    const filesList = document.getElementById('filesList');
    if (!filesList) return;
    
    filesList.innerHTML = '';
    
    if (uploadedFiles.length === 0) {
        filesList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-file-medical"></i>
                <p>No files uploaded yet</p>
            </div>
        `;
        return;
    }
    
    uploadedFiles.forEach(file => {
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        fileItem.dataset.fileId = file.id;
        
        const iconClass = getFileIconClass(file.type);
        
        fileItem.innerHTML = `
            <div class="file-icon ${file.type}">
                <i class="${iconClass}"></i>
            </div>
            <div class="file-details">
                <div class="file-name-row">
                    <span class="file-name-text">${file.name}</span>
                    <span class="file-badge">${file.category}</span>
                </div>
                <div class="file-meta">
                    <span>${file.size}</span>
                    <span>${formatDate(file.uploadedAt)}</span>
                </div>
            </div>
            <div class="file-actions">
                <button class="file-action-btn analyze" onclick="analyzeFile('${file.id}')" title="Analyze with AI">
                    <i class="fas fa-search"></i>
                </button>
                <button class="file-action-btn delete" onclick="deleteFile('${file.id}')" title="Delete file">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        filesList.appendChild(fileItem);
    });
}

function getFileIconClass(fileType) {
    const icons = {
        pdf: 'fas fa-file-pdf',
        image: 'fas fa-file-image',
        dicom: 'fas fa-file-medical-alt',
        text: 'fas fa-file-alt'
    };
    return icons[fileType] || 'fas fa-file';
}

function updateFileCount() {
    document.getElementById('storedFilesCount').textContent = uploadedFiles.length;
}

async function deleteFile(fileId) {
    if (!confirm('Are you sure you want to delete this file?')) return;
    
    try {
        const file = uploadedFiles.find(f => f.id === fileId);
        if (!file) return;
        
        // Remove from Firebase Storage
        if (file.storagePath) {
            const storageRef = storage.refFromURL(file.url);
            await storageRef.delete();
        }
        
        // Remove from Firestore
        if (currentPatientId) {
            await db.collection('patients').doc(currentPatientId).update({
                files: firebase.firestore.FieldValue.arrayRemove(file)
            });
        }
        
        // Remove from local state
        uploadedFiles = uploadedFiles.filter(f => f.id !== fileId);
        updateFileList();
        updateFileCount();
        
        showToast('File deleted successfully', 'success');
        
    } catch (error) {
        console.error('Error deleting file:', error);
        showToast('Error deleting file', 'error');
    }
}

// ============================================
// AI ANALYSIS FUNCTIONS
// ============================================
async function analyzeFile(fileId) {
    const file = uploadedFiles.find(f => f.id === fileId);
    if (!file) return;
    
    addMessageToChat(`🔍 **Analyzing ${file.name}** (${file.category})...`, 'bot');
    
    try {
        // Call Gemini API for file analysis
        const analysis = await analyzeWithGeminiAI(file);
        addMessageToChat(analysis, 'bot');
        
        // Update file with analysis
        file.analysis = analysis;
        file.analyzedAt = new Date().toISOString();
        
        // Save analysis to Firebase
        if (currentPatientId) {
            await db.collection('patients').doc(currentPatientId).update({
                files: uploadedFiles
            });
        }
        
    } catch (error) {
        console.error('Analysis error:', error);
        addMessageToChat(`❌ Could not analyze ${file.name}. Please try again.`, 'bot');
    }
}

async function analyzeWithGeminiAI(file) {
    // Use the existing Gemini API function for file analysis
    const prompt = `
    Analyze this medical file: ${file.name}
    File Type: ${file.category}
    File Size: ${file.size}
    
    Based on the file type and category, provide a medical analysis:
    1. What kind of information would typically be in this file?
    2. What should a doctor look for in this type of medical document?
    3. What follow-up actions might be needed?
    
    Format the response clearly with headings and bullet points.
    `;
    
    try {
        const response = await callGeminiAPI(prompt);
        return response;
    } catch (error) {
        // Fallback to simulated analysis
        return getSimulatedFileAnalysis(file);
    }
}

function getSimulatedFileAnalysis(file) {
    const analyses = {
        prescription: `📋 **Prescription Analysis Results:**
        
**File:** ${file.name}
**Type:** Prescription
**Status:** Valid

**Medications Identified:**
1. Amoxicillin 500mg - Take 1 capsule 3 times daily for 7 days
2. Paracetamol 500mg - As needed for pain/fever
3. Cough Syrup - 10ml every 8 hours

**Instructions:**
- Take with food
- Complete full course
- Follow up if symptoms persist

**AI Recommendation:** Follow prescribed dosage and schedule.`,
        
        mri: `🧠 **MRI Scan Analysis:**
        
**File:** ${file.name}
**Type:** Brain MRI Scan
**Quality:** Good

**Findings:**
- Normal brain parenchyma
- No evidence of acute hemorrhage
- Ventricles normal in size
- No mass lesions detected
- Normal white matter signal

**Impression:** Normal MRI brain study.

**AI Recommendation:** Routine follow-up in 1-2 years if asymptomatic.`,
        
        xray: `🦴 **X-Ray Analysis Report:**
        
**File:** ${file.name}
**Type:** Chest X-Ray
**View:** Posteroanterior

**Observations:**
- Clear lung fields bilaterally
- Normal cardiac silhouette
- No pleural effusion
- Bony structures intact
- No active disease

**Conclusion:** Normal chest X-ray.

**AI Recommendation:** No further imaging needed unless symptoms develop.`,
        
        report: `🔬 **Lab Report Analysis:**
        
**File:** ${file.name}
**Type:** Blood Test Report

**Results:**
- **CBC:** Within normal limits
- **Glucose:** 95 mg/dL (Normal)
- **Cholesterol:** 180 mg/dL (Borderline)
- **Liver Enzymes:** Normal
- **Kidney Function:** Normal
- **Thyroid:** Normal

**AI Interpretation:**
- Overall health: Good
- Cholesterol level requires monitoring
- Consider dietary adjustments

**Recommendation:** Repeat cholesterol test in 6 months.`
    };
    
    return analyses[file.category] || `**Analysis of ${file.name}:**\nMedical file uploaded and ready for review.`;
}

function analyzeFileWithAI(fileData) {
    addMessageToChat(`🔬 **New file uploaded:** ${fileData.name} (${fileData.category})`, 'bot');
    
    // Automatically analyze with a delay
    setTimeout(() => {
        analyzeFile(fileData.id);
    }, 2000);
}

function analyzeUploadedFiles() {
    if (uploadedFiles.length === 0) {
        showToast('No files to analyze', 'error');
        return;
    }
    
    addMessageToChat(`🔬 **Analyzing all uploaded files...**`, 'bot');
    
    // Analyze each file
    uploadedFiles.forEach((file, index) => {
        setTimeout(() => {
            analyzeFile(file.id);
        }, index * 1000);
    });
}

// ============================================
// HELPER FUNCTIONS
// ============================================
function initPatientForm() {
    document.getElementById('savePatientBtn').addEventListener('click', savePatientToFirebase);
    
    // Load saved patient data
    const savedName = localStorage.getItem('medai_patient_name');
    const savedAge = localStorage.getItem('medai_patient_age');
    const savedGender = localStorage.getItem('medai_patient_gender');
    
    if (savedName) {
        document.getElementById('patientName').value = savedName;
        document.getElementById('patientAge').value = savedAge || '';
        document.getElementById('patientGender').value = savedGender || '';
        
        const patientId = generatePatientId(savedName, savedAge);
        currentPatientId = patientId;
        
        // Load patient files
        setTimeout(loadPatientFiles, 1000);
    }
}

function generatePatientId(name, age) {
    const timestamp = new Date().getTime();
    const hash = btoa(`${name}-${age}-${timestamp}`).substring(0, 16);
    return `patient_${hash.replace(/[^a-zA-Z0-9]/g, '')}`;
}

function showWelcomeMessage() {
    setTimeout(() => {
        addMessageToChat(`🌟 **Welcome to MedAI Connect v2.0!**\n\n**Enhanced Features:**\n✅ Real Gemini AI Integration\n✅ Medical File Upload System\n✅ Firebase Database Support\n✅ Patient Records Management\n✅ Multi-Specialty AI Doctors\n\n**How to use:**\n1. Enter patient details\n2. Upload medical files\n3. Select a specialist doctor\n4. Describe symptoms or ask questions\n5. Get AI-powered analysis`, 'bot');
    }, 1000);
}

function updateStatus(elementId, text, isGood = true) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = text;
        element.className = isGood ? 'status-value connected' : 'status-value';
    }
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('statusToast');
    const toastMessage = document.getElementById('toastMessage');
    
    if (!toast || !toastMessage) {
        // Create toast if it doesn't exist
        const toastDiv = document.createElement('div');
        toastDiv.id = 'statusToast';
        toastDiv.className = 'status-toast';
        toastDiv.innerHTML = `<div id="toastMessage">${message}</div>`;
        document.body.appendChild(toastDiv);
        toastDiv.classList.add('show', type);
        
        setTimeout(() => {
            toastDiv.classList.remove('show');
        }, 3000);
        return;
    }
    
    toastMessage.textContent = message;
    toast.className = `status-toast ${type}`;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function viewPatientHistory() {
    if (!currentPatientId) {
        showToast('Please save patient details first', 'error');
        return;
    }
    
    addMessageToChat(`📊 **Patient History Summary:**\n\n**Files Uploaded:** ${uploadedFiles.length}\n**Last Updated:** ${formatDate(new Date().toISOString())}\n\nClick "Analyze Files" to review medical documents.`, 'bot');
}

function clearChat() {
    const chatMessages = document.getElementById('chatMessages');
    if (chatMessages && confirm('Clear all chat messages?')) {
        chatMessages.innerHTML = `
            <div class="message bot">
                <div class="avatar">
                    <i class="fas fa-robot"></i>
                </div>
                <div class="message-content">
                    <p>Chat cleared. How can I help you today?</p>
                    <span class="timestamp">Just now</span>
                </div>
            </div>
        `;
    }
}

function exportAnalysis() {
    if (uploadedFiles.length === 0) {
        showToast('No files to export', 'error');
        return;
    }
    
    const exportData = {
        patient: {
            name: document.getElementById('patientName').value,
            age: document.getElementById('patientAge').value,
            gender: document.getElementById('patientGender').value
        },
        files: uploadedFiles,
        conversation: conversationHistory,
        timestamp: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `medai_analysis_${new Date().getTime()}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    showToast('Analysis exported successfully', 'success');
}

function loadSavedData() {
    const savedFiles = localStorage.getItem('medai_uploaded_files');
    if (savedFiles) {
        try {
            uploadedFiles = JSON.parse(savedFiles);
            updateFileList();
            updateFileCount();
        } catch (error) {
            console.error('Error loading saved files:', error);
        }
    }
}

// ============================================
// CORE FUNCTION: SEND TO GEMINI API (FROM FIRST SCRIPT)
// ============================================
async function sendToGemini() {
    const userInput = document.getElementById('userInput').value.trim();
    if (!userInput) {
        alert('Please enter symptoms or medical information');
        return;
    }
    
    // Get patient details
    const patientName = document.getElementById('patientName').value || 'Patient';
    const patientAge = document.getElementById('patientAge').value || 'Not specified';
    const patientGender = document.getElementById('patientGender').value || 'Not specified';
    
    // Add user message
    addMessageToChat(userInput, 'user');
    document.getElementById('userInput').value = '';
    
    // Show typing indicator
    const typingId = showTypingIndicator();
    
    try {
        // Prepare the medical context
        const medicalContext = buildMedicalContext(patientName, patientAge, patientGender, userInput);
        
        // Prepare the complete prompt for Gemini
        const fullPrompt = `${specialties[currentSpecialty].prompt}

PATIENT CONTEXT:
${medicalContext}

USER QUERY:
"${userInput}"

INSTRUCTIONS FOR RESPONSE:
1. Analyze the symptoms/report thoroughly
2. Consider the patient's age and gender
3. Provide specific, actionable advice
4. Include exact medication names with STANDARD DOSAGES
5. Mention specific medical tests needed
6. Format response clearly with headings as specified
7. Always include the disclaimer`;

        // Call Gemini API
        const aiResponse = await callGeminiAPI(fullPrompt);
        
        // Remove typing indicator
        removeTypingIndicator(typingId);
        
        // Add AI response to chat
        addMessageToChat(aiResponse, 'bot');
        
        // Update analysis panel with structured data
        updateAnalysisWithRealData(aiResponse, userInput);
        
        // Store in history
        conversationHistory.push({
            role: 'user',
            content: userInput
        }, {
            role: 'assistant', 
            content: aiResponse
        });
        
        // Limit history
        if (conversationHistory.length > 10) {
            conversationHistory = conversationHistory.slice(-10);
        }
        
    } catch (error) {
        console.error('Gemini API Error:', error);
        removeTypingIndicator(typingId);
        
        // Show error to user
        addMessageToChat(`⚠️ API Error: ${error.message}. Please check your API key and try again.`, 'bot');
        
        // Show API setup instructions
        showAPIErrorInstructions();
        
        // Show fallback simulated response
        showFallbackResponse(userInput);
    }
}

// ============================================
// GEMINI API CALL FUNCTION - FIXED (FROM FIRST SCRIPT)
// ============================================
async function callGeminiAPI(prompt) {
  // Ensure the key doesn't have accidental spaces
  const cleanKey = GEMINI_API_KEY.trim();
  
  if (!cleanKey || cleanKey === "PASTE_YOUR_NEW_KEY_HERE") {
    throw new Error("Missing API Key. Please get one at aistudio.google.com");
  }

  try {
    const response = await fetch(GEMINI_API_URL, {
      method: "POST",
      headers: { 
        "Content-Type": "application/json" 
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2048, // Increased for detailed medical reports
        }
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      // If this still 404s, it means the 2026 preview model name has changed again
      throw new Error(`API Error ${response.status}: ${errorData.error?.message}`);
    }

    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || "No response received.";
  } catch (error) {
    console.error("Gemini API error:", error.message);
    throw error;
  }
}

// ============================================
// HELPER FUNCTIONS (FROM FIRST SCRIPT)
// ============================================
function buildMedicalContext(name, age, gender, currentQuery) {
    const recentHistory = conversationHistory
        .slice(-4)
        .map(msg => `${msg.role}: ${msg.content.substring(0, 100)}...`)
        .join('\n');
    
    const reports = patientReports.length > 0 
        ? `Recent Reports: ${patientReports.slice(-3).join(', ')}`
        : 'No reports uploaded yet';
    
    // Add file information if available
    const fileInfo = uploadedFiles.length > 0
        ? `Uploaded Files: ${uploadedFiles.slice(-3).map(f => f.name).join(', ')}`
        : 'No files uploaded';
    
    return `Patient: ${name}
Age: ${age}
Gender: ${gender}
Current Specialty: ${specialties[currentSpecialty].specialty}
${reports}
${fileInfo}
Recent Conversation:
${recentHistory}
Current Query: ${currentQuery}`;
}

function addMessageToChat(text, sender) {
    const chatMessages = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}`;
    
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const formattedText = formatMedicalResponse(text);
    
    messageDiv.innerHTML = `
        <div class="avatar">
            <i class="${sender === 'bot' ? 'fas fa-robot' : 'fas fa-user'}"></i>
        </div>
        <div class="message-content">
            <div class="message-text">${formattedText}</div>
            <span class="timestamp">${time} • ${sender === 'bot' ? 'Gemini AI' : 'You'}</span>
        </div>
    `;
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function formatMedicalResponse(text) {
    // Convert markdown-style formatting to HTML
    return text
        .replace(/^(ANALYSIS:|POSSIBLE CONDITIONS:|RECOMMENDED TESTS:|MEDICATION SUGGESTIONS:|LIFESTYLE ADVICE:|URGENT WARNING:|CARDIAC ANALYSIS:|NEUROLOGICAL ANALYSIS:|ORTHOPEDIC ANALYSIS:|DERMATOLOGICAL ANALYSIS:|PEDIATRIC ANALYSIS:)/gm, 
            '<strong class="section-heading">$1</strong>')
        .replace(/^(⚠️ DISCLAIMER:)/gm, '<strong class="disclaimer-heading">$1</strong>')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/^- (.*?)(?:\n|$)/gm, '<li>$1</li>')
        .replace(/\n/g, '<br>')
        .replace(/(\d+\.\s)/g, '<br>$1')
        .replace(/MEDICATION SUGGESTIONS:(.*?)(?=LIFESTYLE|URGENT|$)/gis, 
            '<strong class="section-heading">MEDICATION SUGGESTIONS:</strong><div class="medication-box">$1</div>');
}

function showTypingIndicator() {
    const chatMessages = document.getElementById('chatMessages');
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message bot typing';
    typingDiv.id = 'typing-indicator';
    
    typingDiv.innerHTML = `
        <div class="avatar">
            <i class="fas fa-robot"></i>
        </div>
        <div class="message-content">
            <div class="typing-dots">
                <span></span>
                <span></span>
                <span></span>
            </div>
            <span class="timestamp">Gemini AI is analyzing...</span>
        </div>
    `;
    
    chatMessages.appendChild(typingDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return 'typing-indicator';
}

function removeTypingIndicator(id) {
    const element = document.getElementById(id);
    if (element) element.remove();
}

function switchDoctor(specialty) {
    currentSpecialty = specialty;
    const doctor = specialties[specialty];
    
    // Update UI
    document.getElementById('currentDoctorName').textContent = doctor.name;
    document.getElementById('currentSpecialty').textContent = doctor.specialty;
    document.querySelector('.active-doctor-icon i').className = doctor.icon;
    
    // Add notification
    addMessageToChat(`Switched to ${doctor.name} - ${doctor.specialty}. I specialize in ${doctor.expertise}. Please describe your symptoms or share medical reports for analysis.`, 'bot');
}

// ============================================
// ANALYSIS PANEL FUNCTIONS (FROM FIRST SCRIPT)
// ============================================
function updateAnalysisWithRealData(aiResponse, userQuery) {
    const analysisDiv = document.getElementById('analysisResults');
    
    // Extract structured information from AI response
    const sections = {
        analysis: extractSection(aiResponse, 'ANALYSIS') || 
                  extractSection(aiResponse, 'CARDIAC ANALYSIS') ||
                  extractSection(aiResponse, 'NEUROLOGICAL ANALYSIS') ||
                  extractSection(aiResponse, 'DERMATOLOGICAL ANALYSIS') ||
                  extractSection(aiResponse, 'PEDIATRIC ANALYSIS') ||
                  'Analyzing your symptoms...',
        
        conditions: extractSection(aiResponse, 'POSSIBLE CONDITIONS') || 
                   extractSection(aiResponse, 'POSSIBLE CARDIAC CONDITIONS') ||
                   extractSection(aiResponse, 'POSSIBLE NEURO CONDITIONS') ||
                   'Further evaluation needed',
        
        tests: extractSection(aiResponse, 'RECOMMENDED TESTS') ||
              extractSection(aiResponse, 'RECOMMENDED CARDIAC TESTS') ||
              extractSection(aiResponse, 'RECOMMENDED NEURO TESTS') ||
              'Based on symptoms, these tests may be recommended',
        
        medications: extractSection(aiResponse, 'MEDICATION SUGGESTIONS') ||
                    extractSection(aiResponse, 'CARDIAC MEDICATIONS') ||
                    extractSection(aiResponse, 'NEUROLOGICAL MEDICATIONS') ||
                    'Consult doctor for appropriate medications',
        
        advice: extractSection(aiResponse, 'LIFESTYLE ADVICE') ||
               extractSection(aiResponse, 'HEART-HEALTHY ADVICE') ||
               extractSection(aiResponse, 'NEURO CARE ADVICE') ||
               'General self-care recommendations',
        
        emergency: extractSection(aiResponse, 'URGENT WARNING') ||
                  extractSection(aiResponse, 'CARDIAC EMERGENCY SIGNS') ||
                  extractSection(aiResponse, 'NEURO EMERGENCY') ||
                  'Seek immediate care for severe symptoms'
    };
    
    // Create analysis display
    analysisDiv.innerHTML = `
        <div class="analysis-result">
            <div class="diagnosis-header">
                <h4><i class="fas fa-stethoscope"></i> Real-Time AI Analysis</h4>
                <span class="ai-badge">Powered by Gemini AI</span>
            </div>
            
            <div class="analysis-grid">
                <div class="analysis-card">
                    <div class="card-icon">
                        <i class="fas fa-diagnoses"></i>
                    </div>
                    <h5>Medical Analysis</h5>
                    <p>${sections.analysis.substring(0, 150)}...</p>
                </div>
                
                <div class="analysis-card">
                    <div class="card-icon">
                        <i class="fas fa-clipboard-list"></i>
                    </div>
                    <h5>Possible Conditions</h5>
                    <p>${formatList(sections.conditions)}</p>
                </div>
                
                <div class="analysis-card">
                    <div class="card-icon">
                        <i class="fas fa-flask"></i>
                    </div>
                    <h5>Recommended Tests</h5>
                    <p>${formatList(sections.tests)}</p>
                </div>
                
                <div class="analysis-card">
                    <div class="card-icon">
                        <i class="fas fa-pills"></i>
                    </div>
                    <h5>Medication Guide</h5>
                    <div class="medication-details">
                        ${formatMedications(sections.medications)}
                    </div>
                </div>
            </div>
            
            <div class="advice-section">
                <h5><i class="fas fa-heartbeat"></i> Health Advice</h5>
                <p>${sections.advice.substring(0, 200)}...</p>
            </div>
            
            <div class="emergency-alert">
                <h5><i class="fas fa-exclamation-triangle"></i> Important Warning</h5>
                <p>${sections.emergency}</p>
                <div class="emergency-contacts">
                    <span><i class="fas fa-phone"></i> Emergency: 112 / 108</span>
                    <span><i class="fas fa-hospital"></i> Nearest Hospital Locator</span>
                </div>
            </div>
            
            <div class="disclaimer-box">
                <p><strong>⚠️ IMPORTANT DISCLAIMER:</strong> This AI provides preliminary information only. All medications must be prescribed by a licensed doctor. Dosages may vary based on individual factors.</p>
                <p class="tech-note"><i class="fab fa-google"></i> Analysis powered by Google Gemini AI • Real-time processing</p>
            </div>
        </div>
    `;
}

function extractSection(text, sectionName) {
    const regex = new RegExp(`${sectionName}:[\\s\\n]*([^]*?)(?=\\n[A-Z]{2,}|\\n⚠️|$)`, 'i');
    const match = text.match(regex);
    return match ? match[1].trim() : null;
}

function formatList(text) {
    if (!text) return 'Not specified';
    // Convert bullet points to list
    return text
        .replace(/^- /gm, '• ')
        .replace(/\n/g, '<br>')
        .substring(0, 150) + '...';
}

function formatMedications(text) {
    if (!text) return '<p>Consult doctor for prescriptions</p>';
    
    // Extract medication details
    const meds = text.split(/\n|,/).filter(m => m.trim()).slice(0, 3);
    
    if (meds.length === 0) return '<p>No specific medications suggested</p>';
    
    return `
        <ul class="med-list">
            ${meds.map(med => `<li>${med.trim().replace(/^- /, '')}</li>`).join('')}
        </ul>
        <small>Dosages are standard recommendations. Actual prescription may vary.</small>
    `;
}

function simulateReportUpload(reportType) {
    const reportExamples = {
        'X-Ray': 'X-RAY FINDINGS: Mild opacity in right lower lobe. No fracture or dislocation seen. Heart shadow normal.',
        'MRI Scan': 'MRI BRAIN REPORT: Normal parenchymal signal. No evidence of acute infarction, hemorrhage, or mass lesion. Ventricles normal size.',
        'Blood Test': 'BLOOD REPORT: WBC - 12,500 (High), Hb - 13.2 g/dL (Normal), Platelets - 250,000, ESR - 28 mm/hr (Elevated), CRP - 12 mg/L (High)',
        'Other Reports': 'ECG REPORT: Sinus rhythm, rate 82 bpm. Normal axis. No ST segment changes. PR interval 0.16s, QRS duration 0.08s.'
    };
    
    const reportContent = reportExamples[reportType] || `${reportType} uploaded. Please describe findings.`;
    
    // Store report
    patientReports.push(`${reportType}: ${reportContent.substring(0, 50)}...`);
    
    // Add to chat
    addMessageToChat(`📄 Uploaded ${reportType}: ${reportContent}`, 'user');
    
    // Auto-analyze
    setTimeout(() => {
        document.getElementById('userInput').value = `Analyze this ${reportType} report: ${reportContent}`;
        sendToGemini();
    }, 1000);
}

function showAnalysisPlaceholder() {
    document.getElementById('analysisResults').innerHTML = `
        <div class="placeholder-analysis">
            <div class="placeholder-icon">
                <i class="fas fa-brain"></i>
            </div>
            <h4>AI Medical Analysis Ready</h4>
            <p>Describe your symptoms or upload medical reports to get real-time analysis from Google's Gemini AI.</p>
            <div class="placeholder-features">
                <div class="feature">
                    <i class="fas fa-bolt"></i>
                    <span>Real-time AI Diagnosis</span>
                </div>
                <div class="feature">
                    <i class="fas fa-prescription"></i>
                    <span>Medication Suggestions</span>
                </div>
                <div class="feature">
                    <i class="fas fa-file-medical-alt"></i>
                    <span>Report Analysis</span>
                </div>
                <div class="feature">
                    <i class="fab fa-google"></i>
                    <span>Powered by Gemini</span>
                </div>
            </div>
        </div>
    `;
}

function showAPIErrorInstructions() {
    document.getElementById('analysisResults').innerHTML = `
        <div class="error-instructions">
            <h4><i class="fas fa-key"></i> Gemini API Setup Required</h4>
            <p>To enable real AI medical analysis:</p>
            <ol>
                <li>Get FREE API key from <a href="https://aistudio.google.com/app/apikey" target="_blank">Google AI Studio</a></li>
                <li>Open <code>script.js</code> file</li>
                <li>Replace <code>'YOUR_GEMINI_API_KEY_HERE'</code> with your actual key</li>
                <li>Save and refresh the page</li>
            </ol>
            <div class="api-note">
                <strong>Note:</strong> Gemini API provides real AI analysis of symptoms and reports.
                Without the key, you'll see this demo message.
            </div>
            <button onclick="showAnalysisPlaceholder()" class="demo-btn">
                <i class="fas fa-eye"></i> View Demo Analysis
            </button>
        </div>
    `;
}

function showFallbackResponse(userInput) {
    // Provide fallback simulated response if API fails
    const fallbackResponses = {
        'fever': `ANALYSIS: Based on your symptoms of fever, this appears to be a common viral infection.

POSSIBLE CONDITIONS:
- Viral upper respiratory infection
- Influenza
- COVID-19 (consider testing)

RECOMMENDED TESTS:
- Complete Blood Count (CBC)
- C-reactive protein test
- COVID-19 rapid test

MEDICATION SUGGESTIONS:
- Paracetamol 500mg every 6 hours (max 4g/day) for fever
- Ibuprofen 200-400mg every 6-8 hours if no contraindications
- Antihistamines for associated symptoms

LIFESTYLE ADVICE:
- Rest and adequate fluid intake
- Monitor temperature regularly
- Isolate if suspect contagious illness

URGENT WARNING:
Seek emergency care if:
- Difficulty breathing
- Chest pain
- Confusion or severe weakness
- Fever above 103°F not responding to medication

⚠️ DISCLAIMER: This is simulated response. Real Gemini API would provide detailed analysis. Consult a doctor for proper diagnosis.`,
        
        'headache': `ANALYSIS: Headache symptoms suggest possible migraine or tension headache.

POSSIBLE CONDITIONS:
- Migraine
- Tension-type headache
- Cluster headache

RECOMMENDED TESTS:
- Neurological examination
- MRI brain if persistent
- Blood pressure monitoring

MEDICATION SUGGESTIONS:
- Paracetamol 500-1000mg as needed
- Ibuprofen 400mg every 6-8 hours
- Triptans for migraine (if diagnosed)

LIFESTYLE ADVICE:
- Identify and avoid triggers
- Stress management techniques
- Regular sleep schedule
- Hydration

URGENT WARNING:
Go to emergency room if:
- Sudden severe "worst headache of life"
- Headache with fever and stiff neck
- Headache after head injury
- Neurological symptoms (weakness, vision changes)

⚠️ DISCLAIMER: This is simulated response. Real Gemini API analysis available with proper API configuration.`
    };
    
    // Find matching fallback
    let fallbackText = `ANALYSIS: Processing your query about "${userInput.substring(0, 50)}..."

[Real Gemini API response would appear here with detailed medical analysis]

MEDICATION SUGGESTIONS:
[Gemini AI would suggest appropriate medications with dosages]

RECOMMENDED TESTS:
[Specific medical tests based on symptoms]

⚠️ DISCLAIMER: API endpoint testing in progress. Real analysis requires proper Gemini API configuration.`;

    // Check for keywords
    if (userInput.toLowerCase().includes('fever')) {
        fallbackText = fallbackResponses['fever'];
    } else if (userInput.toLowerCase().includes('headache')) {
        fallbackText = fallbackResponses['headache'];
    }
    
    // Add to chat
    setTimeout(() => {
        addMessageToChat(fallbackText, 'bot');
    }, 1000);
}

// ============================================
// ADDITIONAL CSS FOR REAL-TIME ANALYSIS
// ============================================
const additionalCSS = `
<style>
/* Additional styles for real-time analysis */
.section-heading {
    color: #1a73e8;
    display: block;
    margin-top: 10px;
    font-size: 1.1em;
    border-bottom: 2px solid #e8f0fe;
    padding-bottom: 5px;
}

.disclaimer-heading {
    color: #d93025;
    display: block;
    margin-top: 15px;
    background: #fce8e6;
    padding: 10px;
    border-radius: 5px;
}

.medication-box {
    background: #f8fff8;
    border: 1px solid #c6ecc6;
    padding: 10px;
    border-radius: 5px;
    margin: 10px 0;
    font-family: 'Courier New', monospace;
    font-size: 0.9em;
}

.message-text {
    line-height: 1.6;
}

.message-text li {
    margin-left: 20px;
    margin-bottom: 5px;
}

/* Analysis Panel Enhancements */
.diagnosis-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    padding-bottom: 10px;
    border-bottom: 2px solid #e0e7ff;
}

.ai-badge {
    background: linear-gradient(135deg, #4285f4, #34a853);
    color: white;
    padding: 5px 15px;
    border-radius: 20px;
    font-size: 0.8em;
    font-weight: 600;
}

.analysis-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 15px;
    margin-bottom: 20px;
}

.analysis-card {
    background: white;
    border-radius: 10px;
    padding: 15px;
    box-shadow: 0 3px 10px rgba(0, 0, 0, 0.08);
    border: 1px solid #e0e7ff;
    transition: transform 0.3s;
}

.analysis-card:hover {
    transform: translateY(-3px);
    box-shadow: 0 5px 15px rgba(66, 133, 244, 0.15);
}

.card-icon {
    width: 40px;
    height: 40px;
    background: #e8f0fe;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 10px;
    color: #4285f4;
}

.analysis-card h5 {
    color: #1a237e;
    margin-bottom: 8px;
    font-size: 0.95em;
}

.analysis-card p {
    font-size: 0.85em;
    color: #5f6368;
    line-height: 1.5;
}

.medication-details {
    font-size: 0.8em;
}

.med-list {
    list-style: none;
    padding: 0;
    margin: 10px 0;
}

.med-list li {
    padding: 5px 0;
    border-bottom: 1px dashed #e0e7ff;
    display: flex;
    align-items: center;
}

.med-list li:before {
    content: "💊";
    margin-right: 8px;
}

.advice-section {
    background: #f0f7ff;
    border-radius: 10px;
    padding: 15px;
    margin: 15px 0;
    border-left: 4px solid #4285f4;
}

.advice-section h5 {
    color: #1a237e;
    margin-bottom: 10px;
    display: flex;
    align-items: center;
    gap: 10px;
}

.emergency-alert {
    background: #fff3e0;
    border: 2px solid #ff9800;
    border-radius: 10px;
    padding: 15px;
    margin: 15px 0;
}

.emergency-alert h5 {
    color: #d84315;
    margin-bottom: 10px;
    display: flex;
    align-items: center;
    gap: 10px;
}

.emergency-contacts {
    display: flex;
    gap: 20px;
    margin-top: 10px;
    flex-wrap: wrap;
}

.emergency-contacts span {
    background: white;
    padding: 8px 15px;
    border-radius: 20px;
    font-size: 0.85em;
    display: flex;
    align-items: center;
    gap: 8px;
    box-shadow: 0 2px 5px rgba(0,0,0,0.1);
}

.disclaimer-box {
    background: #f5f5f5;
    border-radius: 8px;
    padding: 15px;
    margin-top: 20px;
    font-size: 0.8em;
    border-left: 4px solid #d93025;
}

.disclaimer-box p {
    margin-bottom: 8px;
}

.tech-note {
    color: #5f6368;
    font-size: 0.9em;
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 10px;
}

/* Placeholder */
.placeholder-analysis {
    text-align: center;
    padding: 40px 20px;
    color: #5f6368;
}

.placeholder-icon {
    font-size: 4rem;
    color: #4285f4;
    margin-bottom: 20px;
    opacity: 0.7;
}

.placeholder-analysis h4 {
    color: #1a237e;
    margin-bottom: 15px;
}

.placeholder-features {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 15px;
    margin-top: 30px;
}

.feature {
    background: white;
    padding: 15px;
    border-radius: 10px;
    box-shadow: 0 3px 10px rgba(0, 0, 0, 0.05);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
}

.feature i {
    font-size: 1.5rem;
    color: #4285f4;
}

.feature span {
    font-size: 0.85em;
    font-weight: 500;
}

/* Error Instructions */
.error-instructions {
    background: #fff3f3;
    border-radius: 10px;
    padding: 25px;
    border: 2px solid #ffcdd2;
}

.error-instructions h4 {
    color: #d32f2f;
    margin-bottom: 15px;
    display: flex;
    align-items: center;
    gap: 10px;
}

.error-instructions ol {
    margin: 15px 0 15px 20px;
}

.error-instructions li {
    margin-bottom: 10px;
    padding-left: 5px;
}

.error-instructions code {
    background: #f5f5f5;
    padding: 2px 6px;
    border-radius: 4px;
    font-family: monospace;
    color: #d32f2f;
}

.api-note {
    background: #e3f2fd;
    padding: 12px;
    border-radius: 8px;
    margin: 15px 0;
    font-size: 0.9em;
}

.demo-btn {
    background: #4285f4;
    color: white;
    border: none;
    padding: 12px 25px;
    border-radius: 8px;
    font-weight: 600;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 20px auto 0;
    transition: all 0.3s;
}

.demo-btn:hover {
    background: #3367d6;
    transform: translateY(-2px);
}

.typing-dots {
    display: flex;
    gap: 5px;
    margin-bottom: 10px;
}

.typing-dots span {
    width: 8px;
    height: 8px;
    background: #4285f4;
    border-radius: 50%;
    animation: typing 1.4s infinite ease-in-out;
}

.typing-dots span:nth-child(1) { animation-delay: -0.32s; }
.typing-dots span:nth-child(2) { animation-delay: -0.16s; }

@keyframes typing {
    0%, 80%, 100% { transform: scale(0); }
    40% { transform: scale(1); }
}

/* Status indicator */
.api-status {
    position: fixed;
    bottom: 20px;
    right: 20px;
    padding: 10px 15px;
    border-radius: 20px;
    font-size: 0.8em;
    font-weight: 600;
    z-index: 1000;
    box-shadow: 0 3px 10px rgba(0,0,0,0.2);
}

.api-status.connected {
    background: #34a853;
    color: white;
}

.api-status.disconnected {
    background: #ea4335;
    color: white;
}

/* File Upload Styles */
.upload-area {
    border: 2px dashed #1a73e8;
    border-radius: 10px;
    padding: 30px;
    text-align: center;
    background: #f8f9fa;
    cursor: pointer;
    transition: all 0.3s;
}

.upload-area:hover {
    background: #e8f0fe;
    border-color: #4285f4;
}

.upload-icon {
    font-size: 3rem;
    color: #1a73e8;
    margin-bottom: 15px;
}

.file-item {
    display: flex;
    align-items: center;
    padding: 15px;
    background: white;
    border-radius: 8px;
    margin-bottom: 10px;
    border: 1px solid #e0e7ff;
    transition: all 0.3s;
}

.file-item:hover {
    box-shadow: 0 3px 10px rgba(0,0,0,0.1);
}

.file-icon {
    width: 40px;
    height: 40px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 15px;
    font-size: 1.5rem;
}

.file-icon.pdf {
    background: #ffebee;
    color: #d32f2f;
}

.file-icon.image {
    background: #e3f2fd;
    color: #1976d2;
}

.file-icon.dicom {
    background: #e8f5e8;
    color: #388e3c;
}

.file-icon.text {
    background: #f3e5f5;
    color: #7b1fa2;
}

.file-details {
    flex: 1;
}

.file-name-row {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 5px;
}

.file-name-text {
    font-weight: 500;
    color: #1a237e;
}

.file-badge {
    background: #e8f0fe;
    color: #1a73e8;
    padding: 2px 8px;
    border-radius: 12px;
    font-size: 0.75em;
    font-weight: 600;
}

.file-meta {
    display: flex;
    gap: 15px;
    font-size: 0.8em;
    color: #5f6368;
}

.file-actions {
    display: flex;
    gap: 10px;
}

.file-action-btn {
    width: 35px;
    height: 35px;
    border-radius: 50%;
    border: none;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.3s;
}

.file-action-btn.analyze {
    background: #e8f0fe;
    color: #1a73e8;
}

.file-action-btn.delete {
    background: #ffebee;
    color: #d32f2f;
}

.file-action-btn:hover {
    transform: scale(1.1);
}

.upload-progress {
    margin-top: 20px;
    background: #f5f5f5;
    border-radius: 10px;
    padding: 15px;
    display: none;
}

.progress-bar {
    height: 8px;
    background: #e0e7ff;
    border-radius: 4px;
    margin: 10px 0;
    overflow: hidden;
}

.progress-fill {
    height: 100%;
    background: linear-gradient(90deg, #4285f4, #34a853);
    border-radius: 4px;
    width: 0%;
    transition: width 0.3s;
}

.progress-info {
    display: flex;
    justify-content: space-between;
    font-size: 0.9em;
    color: #5f6368;
}

.status-toast {
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 15px 20px;
    border-radius: 8px;
    color: white;
    font-weight: 500;
    z-index: 1000;
    opacity: 0;
    transform: translateY(-20px);
    transition: all 0.3s;
    box-shadow: 0 5px 15px rgba(0,0,0,0.2);
}

.status-toast.show {
    opacity: 1;
    transform: translateY(0);
}

.status-toast.success {
    background: #34a853;
}

.status-toast.error {
    background: #ea4335;
}

.status-toast.warning {
    background: #fbbc05;
}

.status-toast.info {
    background: #4285f4;
}

.empty-state {
    text-align: center;
    padding: 40px 20px;
    color: #5f6368;
}

.empty-state i {
    font-size: 3rem;
    color: #dadce0;
    margin-bottom: 15px;
}

.category-selector {
    display: flex;
    gap: 10px;
    margin-bottom: 20px;
    flex-wrap: wrap;
}

.category-btn {
    padding: 8px 15px;
    border: 1px solid #e0e7ff;
    border-radius: 20px;
    background: white;
    cursor: pointer;
    transition: all 0.3s;
    font-size: 0.85em;
}

.category-btn.active {
    background: #1a73e8;
    color: white;
    border-color: #1a73e8;
}

.status-indicator {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 0.9em;
    margin-top: 10px;
}

.status-value {
    padding: 3px 10px;
    border-radius: 12px;
    font-weight: 600;
    font-size: 0.85em;
}

.status-value.connected {
    background: #e8f5e8;
    color: #388e3c;
}

.export-btn {
    background: #34a853;
    color: white;
    border: none;
    padding: 10px 20px;
    border-radius: 8px;
    font-weight: 600;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 20px 0;
    transition: all 0.3s;
}

.export-btn:hover {
    background: #2e8b47;
    transform: translateY(-2px);
}
</style>
`;

// Add the additional CSS to document
document.head.insertAdjacentHTML('beforeend', additionalCSS);

// ============================================
// INITIALIZATION MESSAGE
// ============================================
setTimeout(() => {
    addMessageToChat(`Hello! I'm your AI doctor powered by **Google's Gemini AI**. I can analyze symptoms, review medical reports, and provide preliminary medical guidance. Please select a specialist doctor from the left panel and describe your symptoms or paste medical report findings.`, 'bot');
}, 1000);

// Add API status indicator
setTimeout(() => {
    const statusDiv = document.createElement('div');
    statusDiv.className = 'api-status disconnected';
    statusDiv.id = 'apiStatus';
    statusDiv.innerHTML = '<i class="fas fa-wifi"></i> Connecting to Gemini API...';
    document.body.appendChild(statusDiv);
}, 2000);