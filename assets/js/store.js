/**
 * Client-Side LocalStorage CMS & Data Store
 * 100% Pure HTML, CSS, & JavaScript (Zero PHP required!)
 * Hotel Varn Inn By Epsilon
 */

const STORAGE_KEY_SETTINGS = 'varn_hotel_settings';
const STORAGE_KEY_ROOMS = 'varn_hotel_rooms';
const STORAGE_KEY_DINING = 'varn_hotel_dining';
const STORAGE_KEY_EVENTS = 'varn_hotel_events';
const STORAGE_KEY_AMENITIES = 'varn_hotel_amenities';
const STORAGE_KEY_GALLERY = 'varn_hotel_gallery';
const STORAGE_KEY_BOOKINGS = 'varn_hotel_bookings';
const STORAGE_KEY_MESSAGES = 'varn_hotel_messages';
const STORAGE_KEY_AUTH = 'varn_admin_session';

// Default Seed Data
const DEFAULT_SETTINGS = {
    hotel_name: 'Hotel Varn Inn By Epsilon',
    hotel_brand: 'By Epsilon',
    tagline: 'Luxury Hospitality • Booking Open Now',
    banner_status: 'BOOKING OPEN NOW',
    sub_tagline: 'Comfort Beyond Expectations • Perfect Place For Every Occasion',
    phone_1: '+91 7534999777',
    phone_2: '+91 8937999777',
    whatsapp: '917534999777',
    email: 'reservations@epsilonhotels.in',
    website: 'www.epsilonhotels.in',
    address: 'NH-58, Haridwar Road, near Vedandam Banquet Hall, Sherpur, ROORKEE, Uttarakhand 247667',
    google_maps_url: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d13838.318288593444!2d77.8821946!3d29.8660312!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390eb36e2fefec77%3A0x63351d38260d3d2!2sNH-58%2C%20Roorkee%2C%20Uttarakhand!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin',
    hero_title: 'Where Luxury Meets Royal Grandeur',
    hero_subtitle: 'Roorkee’s premier destination featuring opulent suites, grand banquet celebrations, open-air sky lounge dining, and royal hospitality.',
    sky_lounge_hours: '5:00 PM – 11:30 PM Daily',
    restaurant_hours: '7:00 AM – 11:00 PM Daily',
    social_facebook: 'https://facebook.com/epsilonhotels',
    social_instagram: 'https://instagram.com/varninnhotel'
};

const DEFAULT_ROOMS = [
    {
        id: 1,
        title: 'Deluxe Executive Room',
        category: 'Deluxe',
        price_per_night: 3499,
        discount_price: 2799,
        capacity_adults: 2,
        capacity_children: 1,
        size_sqft: 380,
        bed_type: 'King Bed or Twin Beds',
        view_type: 'Garden & City View',
        short_desc: 'Elegantly furnished with plush Italian linens, ergonomic work desk, ambient lighting, and high-speed optical Wi-Fi.',
        full_desc: 'The Deluxe Executive Room delivers a soothing sanctuary with custom warm wood paneling, designer furnishings, smart climate control, and a marble bath with premium organic toiletries.',
        image_url: 'assets/images/room-deluxe.jpg',
        badge: 'Most Popular',
        amenities: ['High Speed Wi-Fi', 'Smart 55" 4K TV', 'Rain Shower', 'Mini Bar', '24/7 Room Service'],
        is_featured: 1
    },
    {
        id: 2,
        title: 'Super Deluxe Luxury Suite',
        category: 'Luxury',
        price_per_night: 5499,
        discount_price: 4499,
        capacity_adults: 3,
        capacity_children: 1,
        size_sqft: 520,
        bed_type: 'Royal King Bed',
        view_type: 'Panoramic Sunset Skyline',
        short_desc: 'Spacious haven with separate lounge seating, illuminated golden headboards, bespoke art, and panoramic sunset vistas.',
        full_desc: 'Designed for discerning travelers seeking sophistication. Includes private dressing area, automated blackout curtains, Nespresso bar, deep soaking tub, and priority Sky Lounge access.',
        image_url: 'assets/images/room-luxury.jpg',
        badge: 'Luxury Choice',
        amenities: ['Panoramic View', 'Bathtub & Rain Shower', 'Private Lounge', 'Free Breakfast', 'Nespresso Bar'],
        is_featured: 1
    },
    {
        id: 3,
        title: 'Presidential Royal Suite',
        category: 'Presidential',
        price_per_night: 8999,
        discount_price: 7499,
        capacity_adults: 4,
        capacity_children: 2,
        size_sqft: 950,
        bed_type: 'Imperial Master King Bed',
        view_type: '360° Skyline & Haridwar Road View',
        short_desc: 'The zenith of opulence. Features private dining salon, marble fireplace, powder room, butler pantry, and luxury jacuzzis.',
        full_desc: 'Experience supreme luxury in our flagship Presidential Suite. Handcrafted gold-leaf trims, Italian marble flooring, dedicated 24-hour butler assistance, private sound system, and VIP privileges.',
        image_url: 'assets/images/room-suite.jpg',
        badge: 'Royal Flagship',
        amenities: ['Dedicated Butler', 'Private Dining Salon', 'Jacuzzi Bath', 'Sky Lounge Access', 'Free Airport Pickup'],
        is_featured: 1
    }
];

const DEFAULT_DINING = [
    {
        category: 'Signature Starters',
        items: [
            { id: 1, name: 'Bhatti Da Murgh Tikka', price: 495, desc: 'Tender chicken morsels marinated in Kashmiri chili and roasted in clay tandoor.', dietary: 'non-veg', is_special: true },
            { id: 2, name: 'Truffle & Cheese Dahi Ke Kebab', price: 425, desc: 'Silky hung yogurt infused with melted aged cheese and a hint of truffle oil.', dietary: 'veg', is_special: true }
        ]
    },
    {
        category: 'Royal Main Course',
        items: [
            { id: 3, name: 'Varn Inn Dal Makhani', price: 385, desc: 'Slow-cooked black lentils simmered for 24 hours with churned white butter.', dietary: 'veg', is_special: true },
            { id: 4, name: 'Awadhi Dum Gosht Nihari', price: 645, desc: 'Melt-in-mouth mutton shanks braised in aromatic Lucknowi spices.', dietary: 'non-veg', is_special: true }
        ]
    },
    {
        category: 'Sky Lounge Elixirs & Mocktails',
        items: [
            { id: 5, name: 'Roorkee Sunset Gold', price: 295, desc: 'Passion fruit, smoked rosemary sprig, sparkling tonic, and 24k gold leaf rim.', dietary: 'veg', is_special: true },
            { id: 6, name: 'Epsilon Botanical Elixir', price: 450, desc: 'Elderflower, cucumber ribbons, pink peppercorns, and Mediterranean tonic.', dietary: 'veg', is_special: false }
        ]
    }
];

const DEFAULT_EVENTS = [
    {
        id: 1,
        name: 'The Grand Varn Banquet Hall',
        subtitle: 'Roorkee’s Most Prestigious Celebration Destination',
        capacity_theater: 200,
        capacity_banquet: 150,
        size_sqft: 4000,
        description: 'A breath-taking pillarless ballroom adorned with crystal chandeliers, customizable mood lighting, grand stage, and royal bridal suite. Perfect for weddings, sangeet, and grand galas up to 200 guests.',
        features: ['Crystal Chandeliers', 'Pillarless Architecture', 'Dedicated Dining Hall', 'Bridal Dressing Suite', 'Valet Car Parking'],
        image_url: 'assets/images/banquet.jpg'
    },
    {
        id: 2,
        name: 'Epsilon Executive Conference Hall',
        subtitle: 'High-Tech Boardroom & Corporate Center',
        capacity_theater: 150,
        capacity_banquet: 80,
        size_sqft: 2200,
        description: 'Engineered for high-stakes meetings, corporate summits, and seminars. Fitted with laser projectors, surround acoustics, dual video conferencing hubs, and ergonomic executive seating.',
        features: ['4K Laser Projection', 'Dual Video Conferencing', 'High-Speed Wi-Fi', 'Podium & Mic Systems', 'Dedicated Coffee Lounge'],
        image_url: 'assets/images/conference.jpg'
    }
];

const DEFAULT_AMENITIES = [
    { id: 1, title: 'Opulent Luxury Rooms & Suites', desc: 'King plush bedding, marble bathrooms, smart climate control and 24/7 in-room dining.', icon: '🛏️', image_url: 'assets/images/room-luxury.jpg' },
    { id: 2, title: 'Grand Banquet Hall (4,000 sq.ft)', desc: 'Pillarless architectural marvel accommodating up to 200 guests for weddings and royal celebrations.', icon: '👑', image_url: 'assets/images/banquet.jpg' },
    { id: 3, title: 'Open Rooftop Sky Lounge', desc: 'Mesmerizing skyline vistas, handcrafted elixirs, live grills, and ambient starlit seating.', icon: '🍸', image_url: 'assets/images/rooftop.jpg' },
    { id: 4, title: 'Pool Party & Cabana Zone', desc: 'Crystal azure waters with poolside loungers, sunken bar, and sound systems for private gatherings.', icon: '🏊', image_url: 'assets/images/pool.jpg' },
    { id: 5, title: 'Executive Conference Hall', desc: '4K laser projection, dual video conferencing, high-speed optical Wi-Fi, and acoustic sound.', icon: '🎤', image_url: 'assets/images/conference.jpg' },
    { id: 6, title: 'Fine Dining Multi-Cuisine Restaurant', desc: 'Master chefs curating authentic Awadhi, Mughlai, Continental, and Pan-Asian delicacies.', icon: '🍽️', image_url: 'assets/images/dining.jpg' }
];

const DEFAULT_GALLERY = [
    { id: 1, title: 'Grand Facade at Twilight', category: 'Exterior', image_url: 'assets/images/facade.jpg' },
    { id: 2, title: 'Super Deluxe Master Suite', category: 'Rooms', image_url: 'assets/images/room-luxury.jpg' },
    { id: 3, title: 'Deluxe King Executive Room', category: 'Rooms', image_url: 'assets/images/room-deluxe.jpg' },
    { id: 4, title: 'Presidential Skyline Penthouse', category: 'Rooms', image_url: 'assets/images/room-suite.jpg' },
    { id: 5, title: 'Royal Wedding Banquet Setup', category: 'Banquet', image_url: 'assets/images/banquet.jpg' },
    { id: 6, title: 'Sky Lounge Rooftop at Sunset', category: 'Rooftop', image_url: 'assets/images/rooftop.jpg' },
    { id: 7, title: 'Illuminated Pool Party Zone', category: 'Pool', image_url: 'assets/images/pool.jpg' },
    { id: 8, title: 'Executive Boardroom & Conference', category: 'Events', image_url: 'assets/images/conference.jpg' },
    { id: 9, title: 'Gourmet Cuisine & Cocktail Plating', category: 'Dining', image_url: 'assets/images/dining.jpg' }
];

const DEFAULT_BOOKINGS = [
    {
        id: 101,
        booking_code: 'VARN-9821',
        guest_name: 'Rajesh Sharma',
        guest_email: 'rajesh.sharma@example.com',
        guest_phone: '+91 9876543210',
        room_id: 2,
        room_title: 'Super Deluxe Luxury Suite',
        check_in: '2026-10-05',
        check_out: '2026-10-08',
        guests_count: 2,
        special_requests: 'Anniversary celebration, high floor with skyline view requested.',
        total_price: 13497,
        status: 'confirmed',
        created_at: '2026-09-14T10:15:00.000Z'
    },
    {
        id: 102,
        booking_code: 'VARN-7412',
        guest_name: 'Dr. Ananya Verma',
        guest_email: 'ananya.v@iitr.ac.in',
        guest_phone: '+91 9837012345',
        room_id: 1,
        room_title: 'Deluxe Executive Room',
        check_in: '2026-10-12',
        check_out: '2026-10-14',
        guests_count: 1,
        special_requests: 'IIT Roorkee academic conference guest. Late check-in at 8 PM.',
        total_price: 5598,
        status: 'pending',
        created_at: '2026-09-15T08:30:00.000Z'
    },
    {
        id: 103,
        booking_code: 'VARN-3654',
        guest_name: 'Vikramjit Singh Oberoi',
        guest_email: 'vikram.oberoi@globaltech.com',
        guest_phone: '+91 9911223344',
        room_id: 3,
        room_title: 'Presidential Royal Suite',
        check_in: '2026-10-20',
        check_out: '2026-10-23',
        guests_count: 3,
        special_requests: 'VIP airport transfer and dedicated butler service required.',
        total_price: 22497,
        status: 'pending',
        created_at: '2026-09-15T11:45:00.000Z'
    }
];

const DEFAULT_MESSAGES = [
    {
        id: 201,
        name: 'Pradeep Goel',
        email: 'pgoel.industries@gmail.com',
        phone: '+91 9897123456',
        subject: 'Wedding Banquet Inquiry for Dec 2026',
        message: 'Looking to book The Grand Varn Banquet Hall for 200 guests wedding reception. Please provide menu packages and bridal suite inclusions.',
        status: 'unread',
        created_at: '2026-09-15T09:20:00.000Z'
    },
    {
        id: 202,
        name: 'Meenakshi Sundaram',
        email: 'meenakshi@designcorp.in',
        phone: '+91 9756112233',
        subject: 'Corporate Annual Meet at Conference Hall',
        message: 'We require the Executive Conference Hall for full-day seminar with 70 attendees. Need AV equipment, projector, and lunch buffet arrangements.',
        status: 'unread',
        created_at: '2026-09-15T12:05:00.000Z'
    }
];

const REMOTE_KEY_MAP = {
    settings: STORAGE_KEY_SETTINGS,
    rooms: STORAGE_KEY_ROOMS,
    dining: STORAGE_KEY_DINING,
    events: STORAGE_KEY_EVENTS,
    amenities: STORAGE_KEY_AMENITIES,
    gallery: STORAGE_KEY_GALLERY,
    bookings: STORAGE_KEY_BOOKINGS,
    messages: STORAGE_KEY_MESSAGES
};

const HotelStore = {
    _activeEndpoint: null,
    _syncMode: 'checking',
    _lastPushPromise: Promise.resolve(false),
    _pushChain: Promise.resolve(true),

    _getCandidateEndpoints() {
        const isAdmin = typeof window !== 'undefined' && window.location && window.location.pathname.includes('/admin/');
        const phpPath = isAdmin ? '../api/store.php' : 'api/store.php';
        return ['/api/store', phpPath];
    },

    _safeParse(raw, fallback) {
        if (!raw) return fallback;
        try {
            const parsed = JSON.parse(raw);
            return parsed !== null && parsed !== undefined ? parsed : fallback;
        } catch (e) {
            return fallback;
        }
    },

    _cloneDefault(val) {
        return JSON.parse(JSON.stringify(val));
    },

    _getDefaultSnapshot() {
        return {
            settings: this._cloneDefault(DEFAULT_SETTINGS),
            rooms: this._cloneDefault(DEFAULT_ROOMS),
            dining: this._cloneDefault(DEFAULT_DINING),
            events: this._cloneDefault(DEFAULT_EVENTS),
            amenities: this._cloneDefault(DEFAULT_AMENITIES),
            gallery: this._cloneDefault(DEFAULT_GALLERY),
            bookings: this._cloneDefault(DEFAULT_BOOKINGS),
            messages: this._cloneDefault(DEFAULT_MESSAGES)
        };
    },

    async _fetchJsonNoStore(url, options = {}) {
        if (typeof fetch !== 'function') return null;
        const sep = url.includes('?') ? '&' : '?';
        const res = await fetch(`${url}${sep}_=${Date.now()}`, {
            cache: 'no-store',
            ...options
        });
        if (!res.ok) return null;
        const ct = (res.headers && res.headers.get && res.headers.get('content-type')) || '';
        if (!ct.includes('application/json')) return null;
        return res.json();
    },

    async _ensureEndpoint() {
        if (this._activeEndpoint) return this._activeEndpoint;
        if (typeof window === 'undefined' || !window.location || window.location.protocol === 'file:') {
            this._syncMode = 'local-only';
            return null;
        }
        for (const ep of this._getCandidateEndpoints()) {
            try {
                const json = await this._fetchJsonNoStore(ep, { method: 'GET' });
                if (json && json.ok && json.data && typeof json.data === 'object') {
                    this._activeEndpoint = ep;
                    this._syncMode = 'multi-device';
                    return ep;
                }
            } catch (e) {
                // Try next candidate
            }
        }
        this._syncMode = 'local-only';
        return null;
    },

    _pushToServer(payload) {
        const run = async () => {
            try {
                const ep = await this._ensureEndpoint();
                if (!ep) return false;
                const sep = ep.includes('?') ? '&' : '?';
                const res = await fetch(`${ep}${sep}_=${Date.now()}`, {
                    method: 'POST',
                    cache: 'no-store',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                if (!res.ok) return false;
                const json = await res.json();
                return Boolean(json && json.ok);
            } catch (e) {
                return false;
            }
        };
        const chained = this._pushChain.then(run, run);
        this._pushChain = chained.catch(() => false);
        this._lastPushPromise = chained;
        return chained;
    },

    flushSync() {
        return this._lastPushPromise;
    },

    getSyncMode() {
        return this._syncMode;
    },

    async syncFromServer() {
        if (typeof window === 'undefined' || !window.location || window.location.protocol === 'file:') {
            this._syncMode = 'local-only';
            return false;
        }
        const candidates = this._activeEndpoint ? [this._activeEndpoint] : this._getCandidateEndpoints();
        for (const ep of candidates) {
            try {
                const json = await this._fetchJsonNoStore(ep, { method: 'GET' });
                if (json && json.ok && json.data && typeof json.data === 'object') {
                    this._activeEndpoint = ep;
                    this._syncMode = 'multi-device';
                    const serverData = json.data;
                    const serverKeys = Object.keys(serverData);

                    if (serverKeys.length === 0) {
                        await this._pushToServer({
                            action: 'seed',
                            data: {
                                settings: this.getSettings(),
                                rooms: this.getRooms(),
                                dining: this.getDining(),
                                events: this.getEvents(),
                                amenities: this.getAmenities(),
                                gallery: this.getGallery(),
                                bookings: this.getBookings(),
                                messages: this.getMessages()
                            }
                        });
                    } else {
                        const missingData = {};
                        for (const k of Object.keys(REMOTE_KEY_MAP)) {
                            if (serverData[k] !== undefined) {
                                localStorage.setItem(REMOTE_KEY_MAP[k], JSON.stringify(serverData[k]));
                            } else {
                                missingData[k] = this._cloneDefault(this._getDefaultSnapshot()[k]);
                            }
                        }
                        if (Object.keys(missingData).length > 0) {
                            await this._pushToServer({ action: 'seed', data: missingData });
                        }
                        this.getSettings();
                        this.getEvents();
                        this.getAmenities();
                    }

                    window.dispatchEvent(new CustomEvent('hotelstore:synced', { detail: { multiDevice: true } }));
                    return true;
                }
            } catch (e) {
                // Try next candidate
            }
        }
        this._syncMode = 'local-only';
        window.dispatchEvent(new CustomEvent('hotelstore:synced', { detail: { multiDevice: false } }));
        return false;
    },

    // 1. Settings
    getSettings() {
        const data = localStorage.getItem(STORAGE_KEY_SETTINGS);
        if (!data) {
            localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
            return DEFAULT_SETTINGS;
        }
        try {
            const parsed = JSON.parse(data);
            let migrated = false;
            if (typeof parsed.banner_status === 'string' && /opening\s*soon/i.test(parsed.banner_status)) {
                parsed.banner_status = DEFAULT_SETTINGS.banner_status;
                migrated = true;
            }
            if (typeof parsed.tagline === 'string' && /opening\s*soon/i.test(parsed.tagline)) {
                parsed.tagline = DEFAULT_SETTINGS.tagline;
                migrated = true;
            }
            if (migrated) {
                localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(parsed));
            }
            return parsed;
        } catch (e) {
            return DEFAULT_SETTINGS;
        }
    },
    saveSettings(newSettings) {
        const current = this.getSettings();
        const updated = { ...current, ...newSettings };
        localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(updated));
        this._pushToServer({ key: 'settings', value: updated });
        return updated;
    },

    // 2. Rooms
    getRooms() {
        const data = localStorage.getItem(STORAGE_KEY_ROOMS);
        if (!data) {
            localStorage.setItem(STORAGE_KEY_ROOMS, JSON.stringify(DEFAULT_ROOMS));
            return DEFAULT_ROOMS;
        }
        try {
            const parsed = JSON.parse(data);
            return Array.isArray(parsed) ? parsed : DEFAULT_ROOMS;
        } catch (e) {
            return DEFAULT_ROOMS;
        }
    },
    saveRoom(room) {
        const rooms = this.getRooms();
        if (room.id) {
            const idx = rooms.findIndex(r => Number(r.id) === Number(room.id));
            if (idx !== -1) {
                rooms[idx] = { ...rooms[idx], ...room, id: Number(room.id) };
            } else {
                rooms.push({ ...room, id: Number(room.id) });
            }
        } else {
            room.id = Date.now();
            rooms.push(room);
        }
        localStorage.setItem(STORAGE_KEY_ROOMS, JSON.stringify(rooms));
        this._pushToServer({ key: 'rooms', value: rooms });
        return rooms;
    },
    deleteRoom(id) {
        const rooms = this.getRooms().filter(r => Number(r.id) !== Number(id));
        localStorage.setItem(STORAGE_KEY_ROOMS, JSON.stringify(rooms));
        this._pushToServer({ key: 'rooms', value: rooms });
        return rooms;
    },

    // 3. Dining
    getDining() {
        const data = localStorage.getItem(STORAGE_KEY_DINING);
        if (!data) {
            localStorage.setItem(STORAGE_KEY_DINING, JSON.stringify(DEFAULT_DINING));
            return DEFAULT_DINING;
        }
        const parsed = this._safeParse(data, DEFAULT_DINING);
        return Array.isArray(parsed) ? parsed : DEFAULT_DINING;
    },
    saveDish(categoryName, dish) {
        const dining = this.getDining();
        if (dish.id) {
            dining.forEach(c => {
                if (c.category.toLowerCase() !== categoryName.toLowerCase()) {
                    c.items = (c.items || []).filter(i => Number(i.id) !== Number(dish.id));
                }
            });
        }
        let cat = dining.find(c => c.category.toLowerCase() === categoryName.toLowerCase());
        if (!cat) {
            cat = { category: categoryName, items: [] };
            dining.push(cat);
        }
        if (dish.id) {
            const idx = cat.items.findIndex(i => Number(i.id) === Number(dish.id));
            if (idx !== -1) {
                cat.items[idx] = { ...cat.items[idx], ...dish, id: Number(dish.id) };
            } else {
                cat.items.push({ ...dish, id: Number(dish.id) });
            }
        } else {
            dish.id = Date.now();
            cat.items.push(dish);
        }
        localStorage.setItem(STORAGE_KEY_DINING, JSON.stringify(dining));
        this._pushToServer({ key: 'dining', value: dining });
        return dining;
    },
    deleteDish(id) {
        const dining = this.getDining();
        dining.forEach(cat => {
            cat.items = cat.items.filter(i => i.id !== Number(id));
        });
        localStorage.setItem(STORAGE_KEY_DINING, JSON.stringify(dining));
        this._pushToServer({ key: 'dining', value: dining });
        return dining;
    },

    // 4. Events
    getEvents() {
        const data = localStorage.getItem(STORAGE_KEY_EVENTS);
        if (!data) {
            localStorage.setItem(STORAGE_KEY_EVENTS, JSON.stringify(DEFAULT_EVENTS));
            return DEFAULT_EVENTS;
        }
        try {
            const parsed = JSON.parse(data);
            let migrated = false;
            if (Array.isArray(parsed)) {
                parsed.forEach(ev => {
                    if (Number(ev.id) === 1 && Number(ev.size_sqft) === 6500 && Number(ev.capacity_theater) === 600) {
                        ev.size_sqft = 4000;
                        ev.capacity_theater = 200;
                        ev.capacity_banquet = 150;
                        ev.description = DEFAULT_EVENTS[0].description;
                        ev.features = DEFAULT_EVENTS[0].features;
                        migrated = true;
                    }
                });
                if (migrated) localStorage.setItem(STORAGE_KEY_EVENTS, JSON.stringify(parsed));
            }
            return parsed;
        } catch (e) {
            return DEFAULT_EVENTS;
        }
    },
    saveEvent(eventItem) {
        const events = this.getEvents();
        if (eventItem.id) {
            const idx = events.findIndex(e => Number(e.id) === Number(eventItem.id));
            if (idx !== -1) {
                events[idx] = { ...events[idx], ...eventItem, id: Number(eventItem.id) };
            } else {
                events.push({ ...eventItem, id: Number(eventItem.id) });
            }
        } else {
            eventItem.id = Date.now();
            events.push(eventItem);
        }
        localStorage.setItem(STORAGE_KEY_EVENTS, JSON.stringify(events));
        this._pushToServer({ key: 'events', value: events });
        return events;
    },
    deleteEvent(id) {
        const events = this.getEvents().filter(e => Number(e.id) !== Number(id));
        localStorage.setItem(STORAGE_KEY_EVENTS, JSON.stringify(events));
        this._pushToServer({ key: 'events', value: events });
        return events;
    },

    // 5. Amenities
    getAmenities() {
        const data = localStorage.getItem(STORAGE_KEY_AMENITIES);
        if (!data) {
            localStorage.setItem(STORAGE_KEY_AMENITIES, JSON.stringify(DEFAULT_AMENITIES));
            return DEFAULT_AMENITIES;
        }
        try {
            const parsed = JSON.parse(data);
            let migrated = false;
            if (Array.isArray(parsed)) {
                parsed.forEach(am => {
                    if (Number(am.id) === 2 && am.title === 'Grand Banquet Hall (6,500 sq.ft)') {
                        am.title = DEFAULT_AMENITIES[1].title;
                        am.desc = DEFAULT_AMENITIES[1].desc;
                        migrated = true;
                    }
                });
                if (migrated) localStorage.setItem(STORAGE_KEY_AMENITIES, JSON.stringify(parsed));
            }
            return parsed;
        } catch (e) {
            return DEFAULT_AMENITIES;
        }
    },
    saveAmenity(amenity) {
        const amenities = this.getAmenities();
        if (amenity.id) {
            const idx = amenities.findIndex(a => Number(a.id) === Number(amenity.id));
            if (idx !== -1) {
                amenities[idx] = { ...amenities[idx], ...amenity, id: Number(amenity.id) };
            } else {
                amenities.push({ ...amenity, id: Number(amenity.id) });
            }
        } else {
            amenity.id = Date.now();
            amenities.push(amenity);
        }
        localStorage.setItem(STORAGE_KEY_AMENITIES, JSON.stringify(amenities));
        this._pushToServer({ key: 'amenities', value: amenities });
        return amenities;
    },
    deleteAmenity(id) {
        const amenities = this.getAmenities().filter(a => Number(a.id) !== Number(id));
        localStorage.setItem(STORAGE_KEY_AMENITIES, JSON.stringify(amenities));
        this._pushToServer({ key: 'amenities', value: amenities });
        return amenities;
    },

    // 6. Gallery
    getGallery() {
        const data = localStorage.getItem(STORAGE_KEY_GALLERY);
        if (!data) {
            localStorage.setItem(STORAGE_KEY_GALLERY, JSON.stringify(DEFAULT_GALLERY));
            return DEFAULT_GALLERY;
        }
        const parsed = this._safeParse(data, DEFAULT_GALLERY);
        return Array.isArray(parsed) ? parsed : DEFAULT_GALLERY;
    },
    saveGalleryItem(item) {
        const gallery = this.getGallery();
        if (item.id) {
            const idx = gallery.findIndex(g => Number(g.id) === Number(item.id));
            if (idx !== -1) {
                gallery[idx] = { ...gallery[idx], ...item, id: Number(item.id) };
            } else {
                gallery.unshift({ ...item, id: Number(item.id) });
            }
        } else {
            item.id = Date.now();
            gallery.unshift(item);
        }
        localStorage.setItem(STORAGE_KEY_GALLERY, JSON.stringify(gallery));
        this._pushToServer({ key: 'gallery', value: gallery });
        return gallery;
    },
    deleteGalleryItem(id) {
        const gallery = this.getGallery().filter(g => Number(g.id) !== Number(id));
        localStorage.setItem(STORAGE_KEY_GALLERY, JSON.stringify(gallery));
        this._pushToServer({ key: 'gallery', value: gallery });
        return gallery;
    },

    // 7. Bookings
    getBookings() {
        const data = localStorage.getItem(STORAGE_KEY_BOOKINGS);
        if (!data) {
            localStorage.setItem(STORAGE_KEY_BOOKINGS, JSON.stringify(DEFAULT_BOOKINGS));
            return DEFAULT_BOOKINGS;
        }
        const parsed = this._safeParse(data, DEFAULT_BOOKINGS);
        return Array.isArray(parsed) ? parsed : DEFAULT_BOOKINGS;
    },
    addBooking(booking) {
        const bookings = this.getBookings();
        booking.id = Date.now();
        booking.booking_code = 'VARN-' + Math.floor(1000 + Math.random() * 9000);
        booking.created_at = new Date().toISOString();
        booking.status = 'pending';
        bookings.unshift(booking);
        localStorage.setItem(STORAGE_KEY_BOOKINGS, JSON.stringify(bookings));
        this._pushToServer({ action: 'append', key: 'bookings', item: booking });
        return booking;
    },
    updateBookingStatus(id, status) {
        const bookings = this.getBookings();
        const b = bookings.find(item => item.id === Number(id));
        if (b) b.status = status;
        localStorage.setItem(STORAGE_KEY_BOOKINGS, JSON.stringify(bookings));
        this._pushToServer({ key: 'bookings', value: bookings });
        return bookings;
    },
    deleteBooking(id) {
        const bookings = this.getBookings().filter(item => item.id !== Number(id));
        localStorage.setItem(STORAGE_KEY_BOOKINGS, JSON.stringify(bookings));
        this._pushToServer({ key: 'bookings', value: bookings });
        return bookings;
    },

    // 8. Messages
    getMessages() {
        const data = localStorage.getItem(STORAGE_KEY_MESSAGES);
        if (!data) {
            localStorage.setItem(STORAGE_KEY_MESSAGES, JSON.stringify(DEFAULT_MESSAGES));
            return DEFAULT_MESSAGES;
        }
        return JSON.parse(data);
    },
    addMessage(msg) {
        const msgs = this.getMessages();
        msg.id = Date.now();
        msg.created_at = new Date().toISOString();
        msg.status = 'unread';
        msgs.unshift(msg);
        localStorage.setItem(STORAGE_KEY_MESSAGES, JSON.stringify(msgs));
        this._pushToServer({ action: 'append', key: 'messages', item: msg });
        return msg;
    },
    updateMessageStatus(id, status) {
        const msgs = this.getMessages();
        const m = msgs.find(item => item.id === Number(id));
        if (m) m.status = status;
        localStorage.setItem(STORAGE_KEY_MESSAGES, JSON.stringify(msgs));
        this._pushToServer({ key: 'messages', value: msgs });
        return msgs;
    },
    deleteMessage(id) {
        const msgs = this.getMessages().filter(item => item.id !== Number(id));
        localStorage.setItem(STORAGE_KEY_MESSAGES, JSON.stringify(msgs));
        this._pushToServer({ key: 'messages', value: msgs });
        return msgs;
    },

    // 9. Auth (Client-side Session)
    isAdminLoggedIn() {
        return sessionStorage.getItem(STORAGE_KEY_AUTH) === 'logged_in';
    },
    adminLogin(user, pass) {
        if (user === 'admin' && pass === 'admin123') {
            sessionStorage.setItem(STORAGE_KEY_AUTH, 'logged_in');
            return true;
        }
        return false;
    },
    adminLogout() {
        sessionStorage.removeItem(STORAGE_KEY_AUTH);
    },

    // 10. Factory Reset
    resetAllData() {
        const defaults = this._getDefaultSnapshot();
        for (const k of Object.keys(REMOTE_KEY_MAP)) {
            localStorage.setItem(REMOTE_KEY_MAP[k], JSON.stringify(defaults[k]));
        }
        this._pushToServer({ action: 'replace_all', data: defaults });
        return true;
    }
};

window.HotelStore = HotelStore;
