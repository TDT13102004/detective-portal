// ==========================================
// ỨNG DỤNG ĐIỀU CHỈNH LOGIC GIAO DIỆN
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    // Nav handling
    const navBtns = document.querySelectorAll('.nav-btn');
    const views = document.querySelectorAll('.view');

    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // update active state
            navBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // show target view
            const targetId = btn.getAttribute('data-target');
            views.forEach(v => {
                if (v.id === targetId) {
                    v.classList.remove('hidden');
                    v.classList.add('active');
                } else {
                    v.classList.add('hidden');
                    v.classList.remove('active');
                }
            });
        });
    });

    // --- Dossier Search Feature ---
    const btnSearch = document.getElementById('btn-search');
    const inputName = document.getElementById('search-name');
    const inputDob = document.getElementById('search-dob');
    const errorMsg = document.getElementById('search-error');
    const resultBox = document.getElementById('search-result');

    function searchTarget() {
        // Prepare search inputs: remove extra spaces, uppercase
        const nameVal = inputName.value.replace(/\s+/g, ' ').trim().toUpperCase();
        const dobVal = inputDob.value.trim();

        if(!nameVal || !dobVal) {
            showError("Vui lòng nhập đầy đủ Họ và Tên và Ngày tháng năm sinh.");
            return;
        }

        // Exact match
        const character = charactersDB.find(c => 
            c.name.trim().toUpperCase() === nameVal && 
            c.dob.trim() === dobVal
        );

        if (character) {
            errorMsg.classList.add('hidden');
            renderCharacter(character);
        } else {
            showError("⚠️ Không tìm thấy hồ sơ. Yêu cầu nhập CHÍNH XÁC Họ Tên (có dấu) và Ngày sinh.");
            resultBox.classList.add('hidden');
        }
    }

    function showError(msg) {
        errorMsg.innerText = msg;
        errorMsg.classList.remove('hidden');
    }

    function renderCharacter(char) {
        resultBox.innerHTML = `
            <img src="${char.image}" alt="Portrait" class="portrait" onerror="this.src='https://via.placeholder.com/150/000000/00f3ff?text=NO+IMAGE'">
            <div class="dossier-info">
                <h2>${char.name}</h2>
                <div class="meta">
                    <span>DOB: ${char.dob}</span>
                    <span class="tag">${char.status}</span>
                </div>
                <div class="bio">
                    <p>${char.bio}</p>
                </div>
                ${char.extra ? `<div class="extra-info" style="color: var(--accent); padding: 10px; border: 1px dashed var(--accent);"><p><strong>GHI CHÚ MẬT:</strong> ${char.extra}</p></div>` : ''}
            </div>
        `;
        resultBox.classList.remove('hidden');
    }

    btnSearch.addEventListener('click', searchTarget);
    inputName.addEventListener('keypress', e => {
        if(e.key === 'Enter') searchTarget();
    });
    inputDob.addEventListener('keypress', e => {
        if(e.key === 'Enter') searchTarget();
    });


    // --- Evidence Folders Feature ---
    const foldersGrid = document.getElementById('folders-grid');
    const modalOverlay = document.getElementById('modal-overlay');
    
    const pwdModal = document.getElementById('password-modal');
    const evidenceModal = document.getElementById('evidence-modal');
    
    const inputPwd = document.getElementById('folder-password');
    const pwdError = document.getElementById('password-error');
    const btnSubmitPwd = document.getElementById('btn-submit-pwd');
    const btnCancelPwd = document.getElementById('btn-cancel-pwd');
    
    const btnCloseGallery = document.getElementById('btn-close-gallery');
    const galleryContainer = document.getElementById('gallery-container');
    const galleryTitle = document.getElementById('gallery-folder-name');
    
    // Slider elements
    const btnPrevSlide = document.getElementById('btn-prev-slide');
    const btnNextSlide = document.getElementById('btn-next-slide');
    const slideIndicator = document.getElementById('slide-indicator');

    let currentSelectedFolder = null;
    let currentImages = [];
    let currentSlideIndex = 0;

    // Render folders
    function renderFolders() {
        foldersGrid.innerHTML = '';
        foldersDB.forEach(folder => {
            const card = document.createElement('div');
            card.className = 'folder-card';
            card.innerHTML = `
                <div class="folder-icon">🗂️</div>
                <h3>${folder.name}</h3>
                <div class="lock-status" style="margin-top:10px; font-size:12px; color:var(--error);">🔒 ĐÃ KHÓA</div>
            `;
            card.addEventListener('click', () => openPasswordPrompt(folder));
            foldersGrid.appendChild(card);
        });
    }

    function openPasswordPrompt(folder) {
        currentSelectedFolder = folder;
        document.getElementById('modal-folder-name').innerText = folder.name;
        inputPwd.value = '';
        pwdError.classList.add('hidden');
        
        modalOverlay.classList.remove('hidden');
        pwdModal.classList.remove('hidden');
        evidenceModal.classList.add('hidden');
        inputPwd.focus();
    }

    function closeModals() {
        modalOverlay.classList.add('hidden');
        pwdModal.classList.add('hidden');
        evidenceModal.classList.add('hidden');
        currentSelectedFolder = null;
        currentImages = [];
    }

    function verifyPassword() {
        const pwd = inputPwd.value;
        if (pwd === currentSelectedFolder.password) {
            // Success
            pwdModal.classList.add('hidden');
            openGallery(currentSelectedFolder);
        } else {
            // Fail
            pwdError.classList.remove('hidden');
            inputPwd.value = '';
            inputPwd.focus();
        }
    }

    function updateSlide() {
        if (currentImages.length === 0) return;
        galleryContainer.innerHTML = '';
        const img = document.createElement('img');
        img.src = currentImages[currentSlideIndex];
        img.className = 'evidence-img';
        img.onerror = () => { img.src = 'https://via.placeholder.com/400x300/050b14/00f3ff?text=IMAGE+NOT+FOUND'; };
        galleryContainer.appendChild(img);
        
        slideIndicator.innerText = `${currentSlideIndex + 1} / ${currentImages.length}`;
        
        btnPrevSlide.disabled = currentSlideIndex === 0;
        btnNextSlide.disabled = currentSlideIndex === currentImages.length - 1;
    }

    btnPrevSlide.addEventListener('click', () => {
        if (currentSlideIndex > 0) {
            currentSlideIndex--;
            updateSlide();
        }
    });

    btnNextSlide.addEventListener('click', () => {
        if (currentSlideIndex < currentImages.length - 1) {
            currentSlideIndex++;
            updateSlide();
        }
    });

    function openGallery(folder) {
        galleryTitle.innerText = folder.name;
        galleryContainer.innerHTML = '';
        
        if (folder.images && folder.images.length > 0) {
            currentImages = folder.images;
            currentSlideIndex = 0;
            btnPrevSlide.style.display = 'block';
            btnNextSlide.style.display = 'block';
            slideIndicator.style.display = 'block';
            updateSlide();
        } else {
            btnPrevSlide.style.display = 'none';
            btnNextSlide.style.display = 'none';
            slideIndicator.style.display = 'none';
            galleryContainer.innerHTML = '<p style="text-align:center; width:100%; color:var(--text-muted);">Thư mục trống.</p>';
        }

        evidenceModal.classList.remove('hidden');
    }

    btnCancelPwd.addEventListener('click', closeModals);
    btnCloseGallery.addEventListener('click', closeModals);
    btnSubmitPwd.addEventListener('click', verifyPassword);
    inputPwd.addEventListener('keypress', e => {
        if(e.key === 'Enter') verifyPassword();
    });
    
    // allow clicking on overlay to close
    modalOverlay.addEventListener('click', (e) => {
        if(e.target === modalOverlay) closeModals();
    });

    // Init
    renderFolders();
});
