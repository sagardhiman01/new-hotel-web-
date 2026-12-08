/**
 * Client-Side Controller & Hydration Layer
 * 100% Pure HTML, CSS, & JavaScript (Zero PHP required!)
 * Hotel Varn Inn By Epsilon
 */

// Helper to format Indian Rupee
function formatINR(amount) {
    return '₹' + Number(amount).toLocaleString('en-IN');
}

// 1. Hydrate Site Settings from HotelStore
function hydrateSiteSettings() {
    if (!window.HotelStore) return;
    const s = HotelStore.getSettings();

    // Hotel name & Brand
    const shortHotelName = (s.hotel_name || 'Hotel Varn Inn').replace(/\s+By Epsilon$/i, '');
    document.querySelectorAll('[data-bind="hotel_name"]').forEach(el => {
        el.textContent = shortHotelName;
    });
    document.querySelectorAll('[data-bind="hotel_name_full"]').forEach(el => {
        el.textContent = s.hotel_name || 'Hotel Varn Inn By Epsilon';
    });
    document.querySelectorAll('[data-bind="hotel_brand"]').forEach(el => {
        el.textContent = s.hotel_brand || 'By Epsilon';
    });

    // Hero title & subtitle
    document.querySelectorAll('[data-bind="hero_title"]').forEach(el => {
        if (s.hero_title && s.hero_title !== 'Where Luxury Meets Royal Grandeur') {
            el.textContent = s.hero_title;
        }
    });
    document.querySelectorAll('[data-bind="hero_subtitle"]').forEach(el => {
        if (s.hero_subtitle) el.textContent = s.hero_subtitle;
    });

    // Phone 1 (preserve icon SVG inside links if present)
    document.querySelectorAll('[data-bind="phone_1"]').forEach(el => {
        const val = s.phone_1 || '+91 7534999777';
        const textTarget = el.querySelector('[data-bind-text]') || el;
        textTarget.textContent = val;
        if (el.tagName === 'A') el.href = `tel:${val.replace(/[^0-9+]/g, '')}`;
    });

    // Phone 2
    document.querySelectorAll('[data-bind="phone_2"]').forEach(el => {
        const val = s.phone_2 || '+91 8937999777';
        const textTarget = el.querySelector('[data-bind-text]') || el;
        textTarget.textContent = val;
        if (el.tagName === 'A') el.href = `tel:${val.replace(/[^0-9+]/g, '')}`;
    });

    // Address
    document.querySelectorAll('[data-bind="address"]').forEach(el => {
        el.textContent = s.address || 'NH-58, Haridwar Road, near Vedandam Banquet Hall, Sherpur, ROORKEE, Uttarakhand 247667';
    });

    // Google Maps Embed URL
    document.querySelectorAll('[data-bind="google_maps_url"]').forEach(el => {
        if (s.google_maps_url && el.tagName === 'IFRAME' && el.src !== s.google_maps_url) {
            el.src = s.google_maps_url;
        }
    });

    // Email
    document.querySelectorAll('[data-bind="email"]').forEach(el => {
        el.textContent = s.email || 'reservations@epsilonhotels.in';
        if (el.tagName === 'A') el.href = `mailto:${s.email || 'reservations@epsilonhotels.in'}`;
    });

    // Website
    document.querySelectorAll('[data-bind="website"]').forEach(el => {
        el.textContent = s.website || 'www.epsilonhotels.in';
    });

    // Banner Status / Tagline
    document.querySelectorAll('[data-bind="banner_status"]').forEach(el => {
        el.textContent = s.banner_status || 'BOOKING OPEN NOW';
    });
    document.querySelectorAll('[data-bind="tagline"]').forEach(el => {
        el.textContent = s.tagline || 'Luxury Hospitality • Booking Open Now';
    });

    // WhatsApp links & display text
    const waNum = (s.whatsapp || '917534999777').replace(/[^0-9]/g, '');
    document.querySelectorAll('[data-bind="whatsapp_link"]').forEach(el => {
        el.href = `https://wa.me/${waNum}?text=Hello%20Hotel%20Varn%20Inn,%20I%20would%20like%20to%20inquire%20about%20room%20booking%20and%20events.`;
    });
    document.querySelectorAll('[data-bind="whatsapp_display"]').forEach(el => {
        el.textContent = waNum.startsWith('91') && waNum.length === 12
            ? `+91 ${waNum.slice(2, 7)} ${waNum.slice(7)}`
            : `+${waNum}`;
    });

    // Operating Hours
    document.querySelectorAll('[data-bind="sky_lounge_hours"]').forEach(el => {
        el.textContent = s.sky_lounge_hours || '5:00 PM – 11:30 PM Daily';
    });
    document.querySelectorAll('[data-bind="restaurant_hours"]').forEach(el => {
        el.textContent = s.restaurant_hours || '7:00 AM – 11:00 PM Daily';
    });
}

// Helper to compute room pricing cleanly
function getRoomPricing(room) {
    const regularPrice = Number(room.price_per_night) || 0;
    const rawDiscount = room.discount_price;
    const discountPrice = (rawDiscount !== null && rawDiscount !== '' && rawDiscount !== undefined)
        ? Number(rawDiscount)
        : null;
    const effectivePrice = (discountPrice !== null && discountPrice > 0) ? discountPrice : regularPrice;
    const hasDiscount = discountPrice !== null && discountPrice > 0 && regularPrice > discountPrice;
    return { regularPrice, discountPrice, effectivePrice, hasDiscount };
}

function populateRoomSelect(select, rooms, includePlaceholder = false) {
    if (!select || !Array.isArray(rooms) || rooms.length === 0) return;
    const previousValue = select.value;
    select.innerHTML = includePlaceholder ? '<option value="">-- Choose your preferred room --</option>' : '';

    rooms.forEach(room => {
        const opt = document.createElement('option');
        const { effectivePrice } = getRoomPricing(room);
        opt.value = room.id;
        opt.setAttribute('data-price', effectivePrice);
        opt.textContent = `${room.title} (${formatINR(effectivePrice)} / night)`;
        select.appendChild(opt);
    });

    if (previousValue && rooms.some(r => String(r.id) === String(previousValue))) {
        select.value = previousValue;
    } else if (!includePlaceholder && rooms.length > 0) {
        select.value = String((rooms[1] || rooms[0]).id);
    }
}

// 2. Populate Rooms in Booking Modal & Quick Booking Bar
function hydrateBookingModalRooms() {
    if (!window.HotelStore) return;
    const rooms = HotelStore.getRooms();
    populateRoomSelect(document.getElementById('modalRoomSelect'), rooms, true);
    populateRoomSelect(document.getElementById('quickRoomCategory'), rooms, false);
}

// Shared renderer for Room Cards (Index & Rooms pages)
function renderRoomCards(container, rooms) {
    if (!container || !Array.isArray(rooms)) return;

    container.innerHTML = '';
    if (rooms.length === 0) {
        container.innerHTML = '<div style="text-align:center;padding:3rem 1.5rem;background:#ffffff;border:1px solid var(--gold-border);border-radius:12px;color:var(--text-secondary);">Suites are currently being updated. Please call our reservation desk for availability.</div>';
        return;
    }
    rooms.forEach((room, idx) => {
        const isReversed = idx % 2 === 1;
        const amenitiesHtml = (room.amenities || []).map(a => `<span class="amenity-pill">${a}</span>`).join('');
        const { regularPrice, effectivePrice, hasDiscount } = getRoomPricing(room);
        const originalPrice = hasDiscount
            ? `<span style="text-decoration:line-through;color:var(--text-muted);font-size:0.95rem;margin-right:0.5rem;">${formatINR(regularPrice)}</span>`
            : '';

        const card = document.createElement('div');
        card.className = 'suite-card-magazine';

        card.innerHTML = `
            <div class="suite-photo-wrap" style="${isReversed ? 'order:2;' : ''}">
                <img src="${room.image_url || 'assets/images/room-luxury.jpg'}" alt="${room.title}" loading="lazy">
                ${room.badge ? `<span class="suite-badge">${room.badge}</span>` : ''}
            </div>
            <div class="suite-details-wrap" style="${isReversed ? 'order:1;' : ''}">
                <div class="suite-class-eyebrow">${room.category || 'Luxury'} Class</div>
                <h2 class="suite-title">${room.title}</h2>
                <div class="suite-specs-row">
                    <span>${room.bed_type || 'King Bed'}</span> • <span>${room.capacity_adults || 2} Adults</span> • <span>${room.size_sqft || 400} sq.ft</span> • <span>${room.view_type || 'City View'}</span>
                </div>
                <p class="suite-desc">
                    ${room.short_desc || room.full_desc || ''}
                </p>
                <div style="margin-bottom:1.5rem;">
                    ${amenitiesHtml}
                </div>
                <div class="suite-pricing-action">
                    <div>
                        ${originalPrice}
                        <span class="suite-rate-num">${formatINR(effectivePrice)}</span>
                        <span class="suite-rate-period">/ night</span>
                    </div>
                    <button type="button" class="btn btn-gold btn-sm" data-open-booking data-room-id="${room.id}">
                        Reserve Suite
                    </button>
                </div>
            </div>
        `;
        container.appendChild(card);
    });
}

// 3. Dynamic Hydration for Home & Rooms Pages + Comparison Table
function hydrateRoomsComparisonTable(rooms) {
    const table = document.getElementById('roomsComparisonTable');
    if (!table || !Array.isArray(rooms) || rooms.length === 0) return;

    const headerCells = rooms.map((room, idx) => {
        const isHighlight = idx === 1;
        return `<th style="padding:1.1rem 1.4rem;text-align:center;font-family:var(--font-serif);color:${isHighlight ? 'var(--gold-dark)' : 'var(--text-primary)'};font-size:0.95rem;${isHighlight ? 'background:rgba(212,143,31,0.08);' : ''}">${room.title}</th>`;
    }).join('');

    const specs = [
        { label: 'Room Size', render: r => `${r.size_sqft || 400} sq.ft` },
        { label: 'Bedding Type', render: r => r.bed_type || 'King Bed' },
        { label: 'Maximum Adults', render: r => `${r.capacity_adults || 2} Adults` },
        { label: 'View Type', render: r => r.view_type || 'City View' },
        {
            label: 'Direct Online Tariff',
            isPrice: true,
            render: r => {
                const { regularPrice, effectivePrice, hasDiscount } = getRoomPricing(r);
                const strike = hasDiscount ? `<div style="text-decoration:line-through;color:var(--text-muted);font-size:0.8rem;">${formatINR(regularPrice)}</div>` : '';
                return `${strike}<strong style="color:var(--gold-dark);font-size:1.15rem;">${formatINR(effectivePrice)}</strong><br><span style="font-size:0.75rem;color:var(--text-muted);">+ taxes</span>`;
            }
        }
    ];

    const bodyRows = specs.map((spec, rowIdx) => {
        const isLast = rowIdx === specs.length - 1;
        const rowBorder = isLast ? '' : 'border-bottom:1px solid var(--border-subtle);';
        const pad = spec.isPrice ? '1.2rem 1.4rem' : '1rem 1.4rem';
        const cells = rooms.map((room, colIdx) => {
            const isHighlight = colIdx === 1;
            const bg = isHighlight ? 'background:rgba(212,143,31,0.04);' : '';
            const fw = (isHighlight && !spec.isPrice) ? 'font-weight:600;' : '';
            return `<td style="padding:${pad};text-align:center;${bg}${fw}">${spec.render(room)}</td>`;
        }).join('');

        return `<tr style="${rowBorder}"><td style="padding:${pad};font-weight:600;color:var(--text-primary);">${spec.label}</td>${cells}</tr>`;
    }).join('');

    table.innerHTML = `
        <thead>
            <tr style="background:var(--bg-surface-elevated);border-bottom:2px solid var(--gold);">
                <th style="padding:1.1rem 1.4rem;text-align:left;font-family:var(--font-serif);color:var(--text-primary);font-size:0.95rem;">Features</th>
                ${headerCells}
            </tr>
        </thead>
        <tbody style="font-size:0.85rem;color:var(--text-secondary);">
            ${bodyRows}
        </tbody>
    `;
}

function hydrateFooterRooms(rooms) {
    if (!Array.isArray(rooms) || rooms.length === 0) return;
    document.querySelectorAll('[data-bind="footer_rooms"]').forEach(ul => {
        const itemsHtml = rooms.map(r => `<li><a href="rooms.html" class="footer-link">${r.title}</a></li>`).join('');
        ul.innerHTML = `${itemsHtml}<li><a href="amenities.html" class="footer-link">All Hotel Amenities</a></li>`;
    });
}

function hydrateRoomsPage() {
    if (!window.HotelStore) return;
    const rooms = HotelStore.getRooms();
    if (!Array.isArray(rooms)) return;

    renderRoomCards(document.getElementById('homeRoomsContainer'), rooms);
    renderRoomCards(document.getElementById('roomsCatalogContainer'), rooms);
    hydrateRoomsComparisonTable(rooms);
    hydrateFooterRooms(rooms);
}

// 4. Dynamic Hydration for Dining Page
function hydrateDiningPage() {
    const container = document.getElementById('diningMenuContainer');
    if (!container || !window.HotelStore) return;

    const dining = HotelStore.getDining();
    if (!Array.isArray(dining) || dining.length === 0) return;

    container.innerHTML = '';
    dining.forEach(cat => {
        const catCard = document.createElement('div');
        catCard.style.cssText = 'background:var(--bg-card);border:1px solid var(--gold-border);border-radius:10px;padding:2rem;box-shadow:var(--shadow-subtle);';

        let dishesHtml = '';
        (cat.items || []).forEach(item => {
            const vegIcon = item.dietary === 'veg' ? '<span class="dietary-symbol veg"></span>' : '<span class="dietary-symbol nonveg"></span>';
            const specialTag = item.is_special ? '<span style="font-size:0.7rem;color:var(--gold-dark);margin-left:0.4rem;">★ Chef\'s Special</span>' : '';

            dishesHtml += `
                <div>
                    <div style="display:flex;justify-content:space-between;font-weight:600;color:var(--text-primary);font-size:0.95rem;">
                        <span>${vegIcon}${item.name} ${specialTag}</span>
                        <span class="text-gold">${formatINR(item.price)}</span>
                    </div>
                    <p style="font-size:0.82rem;color:var(--text-secondary);margin-top:0.25rem;">${item.desc || ''}</p>
                </div>
            `;
        });

        catCard.innerHTML = `
            <h3 class="font-serif" style="font-size:1.5rem;color:var(--gold-dark);margin-bottom:1.25rem;border-bottom:1px solid var(--gold-border);padding-bottom:0.6rem;">${cat.category}</h3>
            <div class="dining-menu-grid">
                ${dishesHtml || '<p style="color:var(--text-muted);font-size:0.85rem;">No items currently listed in this section.</p>'}
            </div>
        `;
        container.appendChild(catCard);
    });
}

// 4B. Dynamic Hydration for Events & Banquets Page + Home Banquet Card
function hydrateEventsPage() {
    if (!window.HotelStore) return;
    const events = HotelStore.getEvents();
    if (!Array.isArray(events) || events.length === 0) return;

    const settings = HotelStore.getSettings();
    const phoneHref = `tel:${(settings.phone_1 || '+917534999777').replace(/[^0-9+]/g, '')}`;

    // Update Home page Banquet card if present
    const homeBanquet = document.getElementById('homeBanquetCard');
    if (homeBanquet && events[0]) {
        const b = events[0];
        const imgEl = homeBanquet.querySelector('img');
        const titleEl = homeBanquet.querySelector('.experience-title');
        const descEl = homeBanquet.querySelector('.experience-desc');
        if (imgEl && b.image_url) imgEl.src = b.image_url;
        if (titleEl) titleEl.textContent = b.name;
        if (descEl) descEl.textContent = `A ${Number(b.size_sqft || 4000).toLocaleString('en-IN')} sq.ft ballroom with ${b.capacity_theater || 200} maximum gathering capacity.`;
    }

    const container = document.getElementById('eventsCatalogContainer');
    if (container) {
        container.innerHTML = '';
        events.forEach((ev, idx) => {
            const isReversed = idx % 2 === 1;
            const featuresHtml = (ev.features || []).map(f => `<span class="amenity-pill">${f}</span>`).join('');
            const card = document.createElement('div');
            card.className = 'suite-card-magazine';
            card.innerHTML = `
                <div class="suite-photo-wrap" style="${isReversed ? 'order:2;' : ''}">
                    <img src="${ev.image_url || 'assets/images/banquet.jpg'}" alt="${ev.name}" loading="lazy">
                    <span class="suite-badge" style="background:linear-gradient(135deg, #f59e0b, #997b24);color:#07090e;font-weight:700;">${Number(ev.size_sqft || 4000).toLocaleString('en-IN')} SQ.FT VENUE</span>
                </div>
                <div class="suite-details-wrap" style="${isReversed ? 'order:1;' : ''}">
                    <div class="suite-class-eyebrow">${ev.subtitle || 'Celebrations & Events'}</div>
                    <h2 class="suite-title">${ev.name}</h2>
                    <div class="suite-specs-row">
                        <span>${ev.capacity_theater || 200} Theater Capacity</span> • <span>${ev.capacity_banquet || 150} Banquet Seating</span> • <span>${Number(ev.size_sqft || 4000).toLocaleString('en-IN')} sq.ft</span>
                    </div>
                    <p class="suite-desc">${ev.description || ''}</p>
                    <div style="margin-bottom:1.5rem;">${featuresHtml}</div>
                    <div class="suite-pricing-action">
                        <div>
                            <span class="suite-rate-num" style="font-size:1.4rem;">Custom Packages</span>
                            <div class="suite-rate-period">Bespoke Wedding &amp; Corporate Rates</div>
                        </div>
                        <a href="${phoneHref}" class="btn btn-gold btn-sm">Inquire for Dates &rarr;</a>
                    </div>
                </div>
            `;
            container.appendChild(card);
        });
    }

    const capTable = document.getElementById('eventsCapacityTable');
    if (capTable) {
        const rowsHtml = events.map((ev, idx) => {
            const border = idx === events.length - 1 ? '' : 'border-bottom:1px solid var(--border-subtle);';
            return `
                <tr style="${border}">
                    <td style="padding:1rem 1.4rem;font-weight:700;color:var(--text-primary);">${ev.name}</td>
                    <td style="padding:1rem 1.4rem;text-align:center;">${Number(ev.size_sqft || 0).toLocaleString('en-IN')} sq.ft</td>
                    <td style="padding:1rem 1.4rem;text-align:center;">${ev.capacity_theater || '—'} Guests</td>
                    <td style="padding:1rem 1.4rem;text-align:center;background:rgba(212,143,31,0.04);font-weight:600;">${ev.capacity_banquet || '—'} Guests</td>
                    <td style="padding:1rem 1.4rem;text-align:center;color:var(--gold-dark);font-weight:700;">${ev.capacity_theater || '—'} Max Gathering</td>
                </tr>
            `;
        }).join('');
        capTable.innerHTML = `
            <thead>
                <tr style="background:var(--bg-surface-elevated);border-bottom:2px solid var(--gold);">
                    <th style="padding:1.1rem 1.4rem;text-align:left;font-family:var(--font-serif);color:var(--text-primary);font-size:0.95rem;">Venue Name</th>
                    <th style="padding:1.1rem 1.4rem;text-align:center;font-family:var(--font-serif);color:var(--text-primary);font-size:0.95rem;">Area (Sq.Ft)</th>
                    <th style="padding:1.1rem 1.4rem;text-align:center;font-family:var(--font-serif);color:var(--text-primary);font-size:0.95rem;">Theater Style</th>
                    <th style="padding:1.1rem 1.4rem;text-align:center;font-family:var(--font-serif);color:var(--gold-dark);font-size:0.95rem;background:rgba(212,143,31,0.08);">Round Table Gala</th>
                    <th style="padding:1.1rem 1.4rem;text-align:center;font-family:var(--font-serif);color:var(--text-primary);font-size:0.95rem;">Max Gathering</th>
                </tr>
            </thead>
            <tbody style="font-size:0.85rem;color:var(--text-secondary);">${rowsHtml}</tbody>
        `;
    }
}

// 4C. Dynamic Hydration for Amenities Page
function hydrateAmenitiesPage() {
    const container = document.getElementById('amenitiesGrid');
    if (!container || !window.HotelStore) return;

    const amenities = HotelStore.getAmenities();
    if (!Array.isArray(amenities) || amenities.length === 0) return;

    container.innerHTML = '';
    amenities.forEach(am => {
        const card = document.createElement('div');
        card.className = 'experience-card';
        card.innerHTML = `
            <img src="${am.image_url || 'assets/images/facade.jpg'}" alt="${am.title}" loading="lazy">
            <div class="experience-overlay">
                <span class="experience-tag">${am.category || 'Luxury Amenity'}</span>
                <h3 class="experience-title">${am.title}</h3>
                <p class="experience-desc">${am.desc || ''}</p>
                <button type="button" class="btn btn-gold btn-sm" data-open-booking style="align-self:flex-start;">Reserve Experience &rarr;</button>
            </div>
        `;
        container.appendChild(card);
    });
}

// 5. Dynamic Hydration for Gallery Page
function hydrateGalleryPage() {
    const container = document.getElementById('galleryGrid');
    if (!container || !window.HotelStore) return;

    const gallery = HotelStore.getGallery();
    if (!Array.isArray(gallery) || gallery.length === 0) return;

    container.innerHTML = '';
    gallery.forEach(item => {
        const div = document.createElement('div');
        div.className = 'gallery-item';
        div.setAttribute('data-category', item.category || 'Exterior');

        const imgSrc = item.image_url || 'assets/images/facade.jpg';
        const imgTitle = item.title || 'Hotel Varn Inn';

        div.innerHTML = `
            <div class="experience-card" style="height:380px;cursor:pointer;">
                <img src="${imgSrc}" alt="${imgTitle}" loading="lazy">
                <div class="experience-overlay">
                    <span class="experience-tag">${item.category || 'Luxury'}</span>
                    <h3 class="experience-title" style="font-size:1.4rem;">${imgTitle}</h3>
                </div>
            </div>
        `;
        div.addEventListener('click', () => {
            if (typeof openLightbox === 'function') {
                openLightbox(imgSrc, imgTitle);
            }
        });
        container.appendChild(div);
    });
}

// Date & Validation Helpers
function getLocalDateISO(offsetDays = 0) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + offsetDays);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
}

function addDaysISO(dateStr, days) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr || '')) return getLocalDateISO(days);
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + days);
    const yyyy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
}

function validateGuestName(rawName) {
    const name = String(rawName || '').trim();
    if (name.length < 2 || name.length > 80) {
        return { valid: false, error: 'Please enter your full name (2 to 80 characters).' };
    }
    if (!/^[A-Za-z][A-Za-z\s'.-]{1,79}$/.test(name)) {
        return { valid: false, error: 'Full name should contain letters only (no numbers or special symbols).' };
    }
    const lettersOnly = name.replace(/[^A-Za-z]/g, '');
    if (lettersOnly.length < 2 || /^(.)\1+$/i.test(lettersOnly)) {
        return { valid: false, error: 'Please enter a valid full name.' };
    }
    return { valid: true, value: name.replace(/\s+/g, ' ') };
}

function validatePhone(rawPhone) {
    const phone = String(rawPhone || '').trim();
    if (!phone || !/^[+\d\s()-]{7,20}$/.test(phone)) {
        return { valid: false, error: 'Please enter a valid mobile number (digits only, e.g. +91 98765 43210).' };
    }
    const digits = phone.replace(/\D/g, '');
    if (/^(.)\1+$/.test(digits) || digits === '1234567890' || digits === '0123456789' || digits === '911234567890') {
        return { valid: false, error: 'Please enter a real mobile number.' };
    }
    if (phone.startsWith('+')) {
        if (digits.length < 10 || digits.length > 15) {
            return { valid: false, error: 'International mobile number must be 10 to 15 digits.' };
        }
        if (digits.startsWith('91')) {
            const local = digits.slice(2);
            if (local.length !== 10 || !/^[6-9]\d{9}$/.test(local) || /^(.)\1+$/.test(local)) {
                return { valid: false, error: 'Indian mobile number after +91 must be 10 valid digits starting with 6–9.' };
            }
        }
    } else {
        const local = (digits.length === 11 && digits.startsWith('0'))
            ? digits.slice(1)
            : (digits.length === 12 && digits.startsWith('91'))
                ? digits.slice(2)
                : digits;
        if (!/^[6-9]\d{9}$/.test(local) || /^(.)\1+$/.test(local)) {
            return { valid: false, error: 'Please enter a valid 10-digit mobile number starting with 6–9.' };
        }
    }
    return { valid: true, value: phone.replace(/\s+/g, ' ') };
}

function validateEmail(rawEmail) {
    const email = String(rawEmail || '').trim();
    if (!email || email.length > 120 || email.includes('..') || !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email)) {
        return { valid: false, error: 'Please enter a valid email address (e.g. name@example.com).' };
    }
    return { valid: true, value: email };
}

function validateStayDates(checkInStr, checkOutStr) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(checkInStr || '') || !/^\d{4}-\d{2}-\d{2}$/.test(checkOutStr || '')) {
        return { valid: false, error: 'Please select valid Check-In and Check-Out dates.' };
    }
    const today = getLocalDateISO(0);
    if (checkInStr < today) {
        return { valid: false, error: 'Check-In date cannot be in the past.', field: 'check_in' };
    }
    if (checkOutStr <= checkInStr) {
        return { valid: false, error: 'Check-Out date must be at least 1 day after Check-In date.', field: 'check_out' };
    }
    const [y1, m1, d1] = checkInStr.split('-').map(Number);
    const [y2, m2, d2] = checkOutStr.split('-').map(Number);
    const inDate = new Date(y1, m1 - 1, d1);
    const outDate = new Date(y2, m2 - 1, d2);
    const nights = Math.round((outDate - inDate) / 86400000);
    if (nights < 1) {
        return { valid: false, error: 'Minimum stay is 1 night.', field: 'check_out' };
    }
    if (nights > 90) {
        return { valid: false, error: 'Maximum online booking duration is 90 nights. Please call our desk for longer stays.', field: 'check_out' };
    }
    return { valid: true, nights };
}

function getOrCreateErrorBanner(form) {
    let banner = form.querySelector('.form-error-banner');
    if (!banner) {
        banner = document.createElement('div');
        banner.className = 'form-error-banner';
        const submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn && submitBtn.parentNode === form) {
            form.insertBefore(banner, submitBtn);
        } else {
            form.prepend(banner);
        }
    }
    return banner;
}

function showFormValidationError(form, fieldName, message) {
    form.querySelectorAll('.is-invalid').forEach(el => el.classList.remove('is-invalid'));
    const banner = getOrCreateErrorBanner(form);
    banner.textContent = message;
    banner.style.display = 'block';

    if (fieldName) {
        const fieldEl = form.querySelector(`[name="${fieldName}"]`);
        if (fieldEl) {
            fieldEl.classList.add('is-invalid');
            fieldEl.focus();
        }
    }

    if (typeof showToast === 'function') {
        showToast(message, 'error');
    }
}

function clearFormValidationState(form) {
    form.querySelectorAll('.is-invalid').forEach(el => el.classList.remove('is-invalid'));
    const banner = form.querySelector('.form-error-banner');
    if (banner) {
        banner.textContent = '';
        banner.style.display = 'none';
    }
}

function updateBookingPriceSummary(form) {
    if (!form || !window.HotelStore) return;
    let summary = form.querySelector('.booking-price-summary');
    if (!summary) {
        summary = document.createElement('div');
        summary.className = 'booking-price-summary';
        const submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn && submitBtn.parentNode === form) {
            form.insertBefore(summary, submitBtn);
        } else {
            form.appendChild(summary);
        }
    }

    const roomId = form.querySelector('[name="room_id"]')?.value;
    const checkIn = form.querySelector('[name="check_in"]')?.value;
    const checkOut = form.querySelector('[name="check_out"]')?.value;
    const rooms = HotelStore.getRooms();
    const room = rooms.find(r => Number(r.id) === Number(roomId));
    const dateRes = validateStayDates(checkIn, checkOut);

    if (!room) {
        summary.style.display = 'none';
        return;
    }

    const { effectivePrice } = getRoomPricing(room);
    if (dateRes.valid) {
        const total = effectivePrice * dateRes.nights;
        summary.style.display = 'flex';
        summary.innerHTML = `
            <span><strong>${room.title}</strong> • ${dateRes.nights} ${dateRes.nights === 1 ? 'Night' : 'Nights'} &times; ${formatINR(effectivePrice)}</span>
            <strong style="color:var(--gold-dark);font-size:1rem;">Total: ${formatINR(total)}</strong>
        `;
    } else {
        summary.style.display = 'flex';
        summary.innerHTML = `
            <span><strong>${room.title}</strong></span>
            <span style="color:var(--gold-dark);font-weight:600;">${formatINR(effectivePrice)} / night</span>
        `;
    }
}

function initBookingFormEnhancements() {
    const today = getLocalDateISO(0);
    const tomorrow = getLocalDateISO(1);

    const quickIn = document.getElementById('quickCheckIn');
    const quickOut = document.getElementById('quickCheckOut');
    if (quickIn) {
        quickIn.min = today;
        if (!quickIn.value || quickIn.value < today) quickIn.value = today;
    }
    if (quickOut) {
        const minOut = quickIn ? addDaysISO(quickIn.value, 1) : tomorrow;
        quickOut.min = minOut;
        if (!quickOut.value || quickOut.value <= (quickIn ? quickIn.value : today)) quickOut.value = minOut;
    }
    if (quickIn && quickOut) {
        quickIn.addEventListener('change', () => {
            if (quickIn.value < today) quickIn.value = today;
            const next = addDaysISO(quickIn.value, 1);
            quickOut.min = next;
            if (!quickOut.value || quickOut.value <= quickIn.value) quickOut.value = next;
        });
    }

    const bookingForm = document.getElementById('globalBookingForm');
    if (!bookingForm) return;
    bookingForm.noValidate = true;

    const modalIn = bookingForm.querySelector('[name="check_in"]');
    const modalOut = bookingForm.querySelector('[name="check_out"]');
    const roomSelect = bookingForm.querySelector('[name="room_id"]');

    if (modalIn) {
        modalIn.min = today;
        if (!modalIn.value || modalIn.value < today) modalIn.value = today;
    }
    if (modalOut) {
        const minOut = modalIn ? addDaysISO(modalIn.value, 1) : tomorrow;
        modalOut.min = minOut;
        if (!modalOut.value || modalOut.value <= (modalIn ? modalIn.value : today)) modalOut.value = minOut;
    }

    if (modalIn && modalOut) {
        modalIn.addEventListener('change', () => {
            const next = addDaysISO(modalIn.value || today, 1);
            modalOut.min = next;
            if (!modalOut.value || modalOut.value <= modalIn.value) modalOut.value = next;
            updateBookingPriceSummary(bookingForm);
        });
        modalOut.addEventListener('change', () => updateBookingPriceSummary(bookingForm));
    }

    if (roomSelect) {
        roomSelect.addEventListener('change', () => updateBookingPriceSummary(bookingForm));
    }

    bookingForm.addEventListener('input', (e) => {
        if (e.target.classList) e.target.classList.remove('is-invalid');
        const banner = bookingForm.querySelector('.form-error-banner');
        if (banner) banner.style.display = 'none';
    });

    updateBookingPriceSummary(bookingForm);
}

// 6. Booking Submission (100% Client-side via HotelStore with Strict Validation)
function handleBookingSubmit(form) {
    if (!window.HotelStore) return;
    clearFormValidationState(form);

    const formData = new FormData(form);
    const raw = Object.fromEntries(formData.entries());

    const nameRes = validateGuestName(raw.guest_name);
    if (!nameRes.valid) return showFormValidationError(form, 'guest_name', nameRes.error);

    const phoneRes = validatePhone(raw.guest_phone);
    if (!phoneRes.valid) return showFormValidationError(form, 'guest_phone', phoneRes.error);

    const emailRes = validateEmail(raw.guest_email);
    if (!emailRes.valid) return showFormValidationError(form, 'guest_email', emailRes.error);

    const rooms = HotelStore.getRooms();
    const selectedRoom = rooms.find(r => Number(r.id) === Number(raw.room_id));
    if (!raw.room_id || !selectedRoom) {
        return showFormValidationError(form, 'room_id', 'Please select a valid Room or Suite.');
    }

    const dateRes = validateStayDates(raw.check_in, raw.check_out);
    if (!dateRes.valid) return showFormValidationError(form, dateRes.field || 'check_in', dateRes.error);

    const nightlyRate = getRoomPricing(selectedRoom).effectivePrice;
    const quickGuests = document.getElementById('quickGuests')?.value;
    const payload = {
        guest_name: nameRes.value,
        guest_phone: phoneRes.value,
        guest_email: emailRes.value,
        room_id: Number(selectedRoom.id),
        room_title: selectedRoom.title,
        check_in: raw.check_in,
        check_out: raw.check_out,
        nights: dateRes.nights,
        guests_count: quickGuests ? Number(quickGuests) : (selectedRoom.capacity_adults || 2),
        total_price: nightlyRate * dateRes.nights,
        special_requests: String(raw.special_requests || '').trim()
    };

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span>Securing Reservation...</span>';

    setTimeout(async () => {
        const newBooking = HotelStore.addBooking(payload);
        await HotelStore.flushSync();

        if (typeof playLuxurySound === 'function') playLuxurySound('chime');

        if (typeof showToast === 'function') {
            showToast(`Reservation Confirmed! Booking Ref: ${newBooking.booking_code} (${payload.nights} ${payload.nights === 1 ? 'Night' : 'Nights'} • ${formatINR(payload.total_price)}).`, 'success');
        } else {
            alert(`Reservation Confirmed!\nYour Booking Reference: ${newBooking.booking_code}\nTotal: ${formatINR(payload.total_price)}`);
        }

        form.reset();
        const modalIn = form.querySelector('[name="check_in"]');
        const modalOut = form.querySelector('[name="check_out"]');
        if (modalIn) modalIn.value = getLocalDateISO(0);
        if (modalOut) modalOut.value = getLocalDateISO(1);
        hydrateBookingModalRooms();
        updateBookingPriceSummary(form);

        const modal = document.getElementById('globalBookingModal');
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }

        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
    }, 350);
}

// 7. Contact Form Submission (100% Client-side via HotelStore with Validation)
function handleContactSubmit(form) {
    if (!window.HotelStore) return;
    clearFormValidationState(form);

    const formData = new FormData(form);
    const raw = Object.fromEntries(formData.entries());

    const nameRes = validateGuestName(raw.name);
    if (!nameRes.valid) return showFormValidationError(form, 'name', nameRes.error);

    const phoneRes = validatePhone(raw.phone);
    if (!phoneRes.valid) return showFormValidationError(form, 'phone', phoneRes.error);

    const emailRes = validateEmail(raw.email);
    if (!emailRes.valid) return showFormValidationError(form, 'email', emailRes.error);

    const msgText = String(raw.message || '').trim();
    const msgEl = form.querySelector('[name="message"]');
    if (msgEl?.hasAttribute('required') && msgText.length < 5) {
        return showFormValidationError(form, 'message', 'Please enter your message (at least 5 characters).');
    }

    const payload = {
        name: nameRes.value,
        phone: phoneRes.value,
        email: emailRes.value,
        subject: String(raw.subject || '').trim(),
        message: msgText || `Event inquiry (${String(raw.subject || 'General').trim()})`
    };

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span>Sending Message...</span>';

    setTimeout(async () => {
        HotelStore.addMessage(payload);
        await HotelStore.flushSync();

        if (typeof playLuxurySound === 'function') playLuxurySound('chime');

        if (typeof showToast === 'function') {
            showToast('Thank you! Your message has been received by our concierge desk.', 'success');
        } else {
            alert('Thank you! Your message has been received by Hotel Varn Inn. We will contact you shortly.');
        }

        form.reset();
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
    }, 350);
}

function hydrateAllPublicSections() {
    hydrateSiteSettings();
    hydrateBookingModalRooms();
    hydrateRoomsPage();
    hydrateDiningPage();
    hydrateEventsPage();
    hydrateAmenitiesPage();
    hydrateGalleryPage();
    const bookingForm = document.getElementById('globalBookingForm');
    if (bookingForm) updateBookingPriceSummary(bookingForm);
}

// Initialize on DOM Ready
document.addEventListener('DOMContentLoaded', () => {
    hydrateAllPublicSections();
    initBookingFormEnhancements();

    if (window.HotelStore && typeof HotelStore.syncFromServer === 'function') {
        HotelStore.syncFromServer().then((synced) => {
            if (synced) hydrateAllPublicSections();
        });
    }

    // Attach booking form listener
    const bookingForm = document.getElementById('globalBookingForm');
    if (bookingForm) {
        bookingForm.addEventListener('submit', (e) => {
            e.preventDefault();
            handleBookingSubmit(bookingForm);
        });
    }

    // Attach contact form listener
    const contactForm = document.getElementById('contactInquiryForm');
    if (contactForm) {
        contactForm.noValidate = true;
        contactForm.addEventListener('input', (e) => {
            if (e.target.classList) e.target.classList.remove('is-invalid');
            const banner = contactForm.querySelector('.form-error-banner');
            if (banner) banner.style.display = 'none';
        });
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            handleContactSubmit(contactForm);
        });
    }
});

// Keep open tabs & bfcache pages synchronized when Admin updates data
window.addEventListener('storage', (e) => {
    if (e.key && e.key.startsWith('varn_hotel_')) {
        hydrateAllPublicSections();
    }
});

window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
        hydrateAllPublicSections();
    }
    if (window.HotelStore && typeof HotelStore.syncFromServer === 'function') {
        HotelStore.syncFromServer().then((synced) => {
            if (synced) hydrateAllPublicSections();
        });
    }
});

document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && window.HotelStore && typeof HotelStore.syncFromServer === 'function') {
        HotelStore.syncFromServer().then((synced) => {
            if (synced) hydrateAllPublicSections();
        });
    }
});

window.addEventListener('focus', () => {
    if (window.HotelStore && typeof HotelStore.syncFromServer === 'function') {
        HotelStore.syncFromServer().then((synced) => {
            if (synced) hydrateAllPublicSections();
        });
    }
});
