/**
 * Admin Panel Framework & Shared Logic
 * 100% Pure HTML, CSS, & JavaScript (No PHP required!)
 * Hotel Varn Inn By Epsilon
 */

// Format INR helper
function formatINR(val) {
    return '₹' + Number(val || 0).toLocaleString('en-IN');
}

// Format Date helper
function formatDate(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return isNaN(d) ? dateStr : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

// Toast notification
function showAdminToast(msg, type = 'success') {
    let container = document.getElementById('adminToastContainer');
    if (!container) {
        container = document.createElement('div');
        container.id = 'adminToastContainer';
        container.style.cssText = 'position:fixed;bottom:2rem;right:2rem;z-index:99999;display:flex;flex-direction:column;gap:0.75rem;pointer-events:none;';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    const bg = type === 'success' ? '#10b981' : type === 'danger' ? '#ef4444' : '#f59e0b';
    toast.style.cssText = `background:${bg};color:#fff;padding:0.85rem 1.4rem;border-radius:8px;font-weight:600;font-size:0.9rem;box-shadow:0 10px 30px rgba(0,0,0,0.5);display:flex;align-items:center;gap:0.6rem;pointer-events:auto;animation:slideIn 0.3s ease;`;
    toast.innerHTML = `<span>${msg}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(10px)';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3200);
}

// Auth Guard & Sidebar Injector
function initAdminPage(activePageName, pageTitle = 'Executive Portal') {
    // 1. Check Auth (except for login page)
    if (activePageName !== 'login') {
        if (!HotelStore.isAdminLoggedIn()) {
            window.location.href = 'login.html';
            return;
        }
    } else {
        if (HotelStore.isAdminLoggedIn()) {
            window.location.href = 'index.html';
            return;
        }
        return; // Don't build sidebar on login page
    }

    // Counts for badges
    const bookings = HotelStore.getBookings();
    const pendingCount = bookings.filter(b => b.status === 'pending').length;
    const messages = HotelStore.getMessages();
    const unreadCount = messages.filter(m => m.status === 'unread').length;

    // 2. Build Sidebar
    const sidebar = document.getElementById('adminSidebar');
    if (sidebar) {
        sidebar.innerHTML = `
            <div class="admin-brand">
                <div>
                    <div class="admin-brand-title">HOTEL VARN INN</div>
                    <div class="admin-brand-subtitle">Executive CMS Portal</div>
                </div>
                <button type="button" class="admin-sidebar-close" id="sidebarCloseBtn" aria-label="Close navigation">&times;</button>
            </div>

            <nav class="admin-nav">
                <a href="index.html" class="admin-nav-item ${activePageName === 'dashboard' ? 'active' : ''}">
                    <span>Dashboard</span>
                </a>

                <a href="bookings.html" class="admin-nav-item ${activePageName === 'bookings' ? 'active' : ''}">
                    <span>Reservations</span>
                    ${pendingCount > 0 ? `<span class="admin-nav-badge">${pendingCount}</span>` : ''}
                </a>

                <a href="settings.html" class="admin-nav-item ${activePageName === 'settings' ? 'active' : ''}">
                    <span>Website Customizer</span>
                </a>

                <a href="rooms.html" class="admin-nav-item ${activePageName === 'rooms' ? 'active' : ''}">
                    <span>Rooms & Suites</span>
                </a>

                <a href="dining.html" class="admin-nav-item ${activePageName === 'dining' ? 'active' : ''}">
                    <span>Sky Lounge & Dining</span>
                </a>

                <a href="events.html" class="admin-nav-item ${activePageName === 'events' ? 'active' : ''}">
                    <span>Banquets & Events</span>
                </a>

                <a href="amenities.html" class="admin-nav-item ${activePageName === 'amenities' ? 'active' : ''}">
                    <span>Hotel Amenities</span>
                </a>

                <a href="gallery.html" class="admin-nav-item ${activePageName === 'gallery' ? 'active' : ''}">
                    <span>Photo Gallery</span>
                </a>

                <a href="messages.html" class="admin-nav-item ${activePageName === 'messages' ? 'active' : ''}">
                    <span>Guest Inquiries</span>
                    ${unreadCount > 0 ? `<span class="admin-nav-badge" style="background:#a78bfa;color:#1e1b4b;">${unreadCount}</span>` : ''}
                </a>
            </nav>

            <div class="admin-sidebar-footer">
                <div class="admin-user-info">
                    <div class="admin-avatar">AD</div>
                    <div>
                        <div class="admin-username">Executive Admin</div>
                        <div class="admin-role">Super Administrator</div>
                    </div>
                </div>
                <div style="display:flex;gap:0.5rem;margin-top:0.75rem;">
                    <a href="../index.html" target="_blank" class="btn btn-adm-secondary btn-adm-sm" style="flex:1;text-align:center;text-decoration:none;">View Site &rarr;</a>
                    <button type="button" id="adminLogoutBtn" class="btn btn-adm-danger btn-adm-sm" style="flex:1;">Logout</button>
                </div>
            </div>
        `;

        document.getElementById('adminLogoutBtn')?.addEventListener('click', () => {
            HotelStore.adminLogout();
            window.location.href = 'login.html';
        });
    }

    // 3. Build Topbar
    const topbar = document.getElementById('adminTopbar');
    if (topbar) {
        topbar.innerHTML = `
            <div style="display:flex;align-items:center;gap:0.75rem;min-width:0;">
                <button type="button" class="btn btn-adm-secondary btn-adm-sm" id="sidebarToggle" style="display:none;flex-shrink:0;" aria-label="Open menu">&#9776; Menu</button>
                <h1 class="font-heading admin-topbar-title">${pageTitle}</h1>
            </div>
            <div class="admin-topbar-actions" style="display:flex;align-items:center;gap:1rem;flex-shrink:0;">
                <div class="admin-topbar-location" id="adminSyncBadge">
                    <span id="adminSyncDot" style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#f59e0b;"></span>
                    <span id="adminSyncText">Checking Sync...</span>
                </div>
                <a href="../index.html" target="_blank" class="btn btn-adm-gold btn-adm-sm" style="text-decoration:none;">Live Site ↗</a>
            </div>
        `;

        const updateSyncBadge = (multiDevice) => {
            const dot = document.getElementById('adminSyncDot');
            const txt = document.getElementById('adminSyncText');
            if (!dot || !txt) return;
            if (multiDevice) {
                dot.style.background = '#10b981';
                txt.textContent = 'Multi-Device Sync Active';
            } else {
                dot.style.background = '#f59e0b';
                txt.textContent = 'Local Browser Mode';
            }
        };

        if (window.HotelStore && typeof HotelStore.syncFromServer === 'function') {
            HotelStore.syncFromServer().then(updateSyncBadge);
        } else {
            updateSyncBadge(false);
        }

        let backdrop = document.getElementById('adminSidebarBackdrop');
        if (!backdrop) {
            backdrop = document.createElement('div');
            backdrop.id = 'adminSidebarBackdrop';
            backdrop.className = 'admin-sidebar-backdrop';
            document.body.appendChild(backdrop);
        }

        const setSidebarOpen = (isOpen) => {
            sidebar?.classList.toggle('open', isOpen);
            backdrop.classList.toggle('open', isOpen);
            document.body.style.overflow = isOpen ? 'hidden' : '';
        };

        document.getElementById('sidebarToggle')?.addEventListener('click', () => {
            setSidebarOpen(!sidebar?.classList.contains('open'));
        });
        document.getElementById('sidebarCloseBtn')?.addEventListener('click', () => setSidebarOpen(false));
        backdrop.addEventListener('click', () => setSidebarOpen(false));
        sidebar?.querySelectorAll('.admin-nav-item').forEach(link => {
            link.addEventListener('click', () => {
                if (window.innerWidth <= 992) setSidebarOpen(false);
            });
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && sidebar?.classList.contains('open')) {
                setSidebarOpen(false);
            }
        });
    }
}

const HOTEL_IMAGE_PRESETS = [
    { label: 'Deluxe Room', path: 'assets/images/room-deluxe.jpg' },
    { label: 'Luxury Suite', path: 'assets/images/room-luxury.jpg' },
    { label: 'Royal Suite', path: 'assets/images/room-suite.jpg' },
    { label: 'Facade', path: 'assets/images/facade.jpg' },
    { label: 'Banquet Hall', path: 'assets/images/banquet.jpg' },
    { label: 'Sky Lounge', path: 'assets/images/rooftop.jpg' },
    { label: 'Pool Zone', path: 'assets/images/pool.jpg' },
    { label: 'Conference', path: 'assets/images/conference.jpg' },
    { label: 'Fine Dining', path: 'assets/images/dining.jpg' }
];

function resolveAdminImageUrl(url, fallback = 'assets/images/room-deluxe.jpg') {
    const src = (url || fallback || '').trim();
    if (!src) return `../${fallback}`;
    if (/^(data:|blob:|https?:\/\/|\/|\.\.\/)/i.test(src)) return src;
    return `../${src}`;
}

function compressImageFile(file, maxSize = 1200, quality = 0.82) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Could not read selected photo.'));
        reader.onload = () => {
            const img = new Image();
            img.onerror = () => reject(new Error('Invalid image file.'));
            img.onload = () => {
                let { width, height } = img;
                if (width > maxSize || height > maxSize) {
                    if (width >= height) {
                        height = Math.round((height * maxSize) / width);
                        width = maxSize;
                    } else {
                        width = Math.round((width * maxSize) / height);
                        height = maxSize;
                    }
                }
                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
                const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
                resolve(canvas.toDataURL(mime, quality));
            };
            img.src = reader.result;
        };
        reader.readAsDataURL(file);
    });
}

function setPhotoPickerValue(inputId, url, labelText = null) {
    const input = document.getElementById(inputId);
    const picker = document.querySelector(`[data-photo-picker-for="${inputId}"]`);
    if (!input) return;

    const fallback = input.getAttribute('data-default-image') || 'assets/images/room-deluxe.jpg';
    const finalUrl = (url || fallback).trim();
    input.value = finalUrl;

    if (!picker) return;
    const thumb = picker.querySelector('.adm-photo-thumb');
    const status = picker.querySelector('.adm-photo-status');
    if (thumb) thumb.src = resolveAdminImageUrl(finalUrl, fallback);
    if (status) {
        if (labelText) {
            status.textContent = labelText;
        } else if (finalUrl.startsWith('data:')) {
            status.textContent = 'Selected from device gallery (ready to save)';
        } else {
            const fileName = finalUrl.split('/').pop();
            status.textContent = `Active photo: ${fileName}`;
        }
    }

    picker.querySelectorAll('.adm-preset-item').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-path') === finalUrl);
    });
}

function initPhotoPicker({ inputId, containerId, defaultImage = 'assets/images/room-deluxe.jpg' }) {
    const input = document.getElementById(inputId);
    const container = document.getElementById(containerId);
    if (!input || !container) return;

    input.setAttribute('data-default-image', defaultImage);
    if (!input.value) input.value = defaultImage;

    const presetsHtml = HOTEL_IMAGE_PRESETS.map(p => `
        <button type="button" class="adm-preset-item" data-path="${p.path}" title="${p.label}">
            <img src="../${p.path}" alt="${p.label}">
            <span>${p.label}</span>
        </button>
    `).join('');

    container.innerHTML = `
        <div class="adm-photo-picker" data-photo-picker-for="${inputId}">
            <input type="file" accept="image/*" style="display:none;" class="adm-photo-file-input">
            <img src="${resolveAdminImageUrl(input.value, defaultImage)}" alt="Selected Photo" class="adm-photo-thumb" title="Click to open photo gallery">
            <div class="adm-photo-meta">
                <div class="adm-photo-actions">
                    <button type="button" class="btn btn-adm-gold btn-adm-sm adm-open-gallery-btn">Open Photo Gallery</button>
                    <button type="button" class="btn btn-adm-secondary btn-adm-sm adm-toggle-presets-btn">Hotel Library</button>
                </div>
                <div class="adm-photo-status">Click "Open Photo Gallery" to pick a photo from your device</div>
            </div>
            <div class="adm-preset-grid">
                ${presetsHtml}
            </div>
        </div>
    `;

    const picker = container.querySelector('.adm-photo-picker');
    const fileInput = picker.querySelector('.adm-photo-file-input');
    const thumb = picker.querySelector('.adm-photo-thumb');
    const openBtn = picker.querySelector('.adm-open-gallery-btn');
    const togglePresetsBtn = picker.querySelector('.adm-toggle-presets-btn');
    const presetGrid = picker.querySelector('.adm-preset-grid');

    const openFileDialog = () => fileInput.click();
    openBtn.addEventListener('click', openFileDialog);
    thumb.addEventListener('click', openFileDialog);

    togglePresetsBtn.addEventListener('click', () => {
        presetGrid.classList.toggle('open');
    });

    presetGrid.querySelectorAll('.adm-preset-item').forEach(btn => {
        btn.addEventListener('click', () => {
            const path = btn.getAttribute('data-path');
            setPhotoPickerValue(inputId, path);
            presetGrid.classList.remove('open');
        });
    });

    fileInput.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
            const dataUrl = await compressImageFile(file);
            setPhotoPickerValue(inputId, dataUrl, `Selected: ${file.name}`);
            showAdminToast('Photo selected from gallery!');
        } catch (err) {
            showAdminToast(err.message || 'Could not load selected image', 'danger');
        } finally {
            fileInput.value = '';
        }
    });

    setPhotoPickerValue(inputId, input.value);
}

window.initAdminPage = initAdminPage;
window.showAdminToast = showAdminToast;
window.formatINR = formatINR;
window.formatDate = formatDate;
window.resolveAdminImageUrl = resolveAdminImageUrl;
window.initPhotoPicker = initPhotoPicker;
window.setPhotoPickerValue = setPhotoPickerValue;
