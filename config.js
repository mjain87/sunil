/**
 * =====================================================================
 *  SINGLE CONTROL FILE  -  edit ONLY this file, then run:  node build.js
 *  Company details, logo, design, contact, forms, rental rates, cities,
 *  tour categories and packages are all managed from here.
 * =====================================================================
 */
module.exports = {
  /* ------------------------- COMPANY ------------------------- */
  company: {
    name: "WanderRoute Travels",            // <- your brand name
    legalName: "WanderRoute Mobility Pvt Ltd",
    tagline: "Tour Packages & Vehicle Rental Across India",
    domain: "https://www.example.com",       // <- your live domain, no trailing slash
    foundedYear: 2020,
    logoInitials: "WR",                      // used for the auto-generated SVG logo
    logoImage: "",                           // optional: "/images/logo.png" (put file in /public/images)
    ogImage: "",                             // optional: "/images/share.jpg" (1200x630)
    address: {
      street: "Office 12, Sample Business Hub, Main Road",
      locality: "Ghatkopar West",
      city: "Mumbai",
      region: "Maharashtra",
      postalCode: "400086",
      country: "IN",
    },
    phone: "+91 90000 00000",
    phoneRaw: "+919000000000",
    whatsappNumber: "919000000000",          // country code + number, digits only
    whatsappMessage: "Hi, I would like to get a quote for a trip / vehicle rental.",
    email: "info@example.com",
    hours: "Mon-Sun, 7:00 AM - 11:00 PM",
    social: { facebook: "", instagram: "", x: "", linkedin: "", youtube: "" },
    googleRating: null,   // set to { value: "4.8", count: "120" } ONLY with your real, verifiable rating
    // PLACEHOLDER numbers: replace with your real figures before going live
    stats: [
      { n: "50,000+", l: "Happy Travellers" },
      { n: "9,000+", l: "Trips Completed" },
      { n: "300+", l: "Vehicles in Network" },
      { n: "5", l: "Cities Served" },
    ],
  },

  /* -------------------------- DESIGN ------------------------- */
  design: {
    primary: "#0e5a6b",
    primaryDark: "#083f4c",
    accent: "#f59e0b",
    whatsapp: "#25d366",
    ink: "#13232b",
    muted: "#5b6b73",
    bg: "#f6f9fa",
    card: "#ffffff",
    radius: "14px",
    font: "system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif",
    headerHeight: 68,   // px
    footerBarHeight: 54 // px
  },

  /* --------------------------- FORMS ------------------------- */
  forms: {
    web3formsKey: "YOUR_WEB3FORMS_ACCESS_KEY",  // get a free key at web3forms.com
    subjectPrefix: "New Enquiry",
    successMessage: "Thank you! Our team will call you back shortly.",
  },

  /* ---------------------- RENTAL SERVICES -------------------- */
  // Rates are in INR. Change here and every page/table updates.
  rental: {
    currency: "₹",
    notes: [
      "Rates are indicative and exclude tolls, parking, state taxes and GST unless stated.",
      "Minimum billing applies per day as listed for each vehicle.",
      "Night halt charges apply for driving between 10 PM and 6 AM on outstation trips.",
    ],
    vehicles: [
      {
        slug: "tempo-traveller", name: "Tempo Traveller", icon: "🚐",
        short: "9 to 26 seater tempo traveller for family, group and corporate trips",
        about: "A tempo traveller is the most popular choice for group travel in India: spacious reclining seats, powerful air conditioning, generous luggage space and a professional driver who knows the route.",
        features: ["Push-back reclining seats", "Individual AC vents and reading lights", "Music system and charging points", "Large luggage space", "Verified, experienced drivers", "GPS-tracked vehicles"],
        bestFor: ["Family trips", "Corporate offsites", "Airport transfers", "Pilgrimage groups", "Wedding guest transport", "Sightseeing tours"],
        models: [
          { name: "12 Seater Tempo Traveller", seats: 12, perKm: 18, minKm: 250, driverAllowance: 500, nightHalt: 500, local8h: 4500, local12h: 6000 },
          { name: "17 Seater Tempo Traveller", seats: 17, perKm: 22, minKm: 250, driverAllowance: 600, nightHalt: 600, local8h: 5500, local12h: 7500 },
          { name: "26 Seater Tempo Traveller", seats: 26, perKm: 28, minKm: 300, driverAllowance: 700, nightHalt: 700, local8h: 7500, local12h: 9500 },
        ],
      },
      {
        slug: "bus", name: "Bus", icon: "🚌",
        short: "Mini bus and luxury coach hire for large groups, weddings and events",
        about: "Hire a mini bus or full-size coach when your group is large. Our coaches are sanitised, air-conditioned and come with push-back seats, so everyone arrives fresh.",
        features: ["32 to 55 seater options", "AC and non-AC coaches", "Pushback and semi-sleeper seats", "Under-seat and rear luggage space", "Professional driver and helper", "Single invoice for the whole group"],
        bestFor: ["Weddings and baraat", "School and college trips", "Corporate staff transport", "Religious yatras", "Event shuttle service", "Large family groups"],
        models: [
          { name: "32 Seater Mini Bus", seats: 32, perKm: 32, minKm: 300, driverAllowance: 800, nightHalt: 800, local8h: 9000, local12h: 11500 },
          { name: "45 Seater AC Bus", seats: 45, perKm: 38, minKm: 300, driverAllowance: 900, nightHalt: 900, local8h: 11500, local12h: 14500 },
          { name: "55 Seater Luxury Coach", seats: 55, perKm: 45, minKm: 300, driverAllowance: 1000, nightHalt: 1000, local8h: 14000, local12h: 18000 },
        ],
      },
      {
        slug: "urbania", name: "Force Urbania", icon: "🚌",
        short: "Premium 14 to 17 seater Urbania with luxury interiors",
        about: "The Force Urbania is a premium van for guests who want more comfort than a standard tempo traveller: a wider cabin, plush seats, better suspension and a quieter ride.",
        features: ["Luxury cabin and wide seats", "Superior suspension and low noise", "Dedicated AC with rear vents", "Ambient lighting and screens", "Ample boot space", "Chauffeur-driven service"],
        bestFor: ["VIP guest transfers", "Executive travel", "Destination weddings", "Premium family tours", "Hotel and resort pickups", "Film and event crews"],
        models: [
          { name: "14 Seater Urbania", seats: 14, perKm: 30, minKm: 250, driverAllowance: 700, nightHalt: 700, local8h: 7000, local12h: 9000 },
          { name: "17 Seater Urbania", seats: 17, perKm: 33, minKm: 250, driverAllowance: 700, nightHalt: 700, local8h: 7800, local12h: 9800 },
        ],
      },
      {
        slug: "car", name: "Car", icon: "🚗",
        short: "Sedan, SUV and MUV car rental with driver for local and outstation trips",
        about: "Book a clean, comfortable car with a driver for airport pickups, city use or a long outstation journey. Choose from economical sedans to spacious 7-seater SUVs.",
        features: ["Sedan, Ertiga and Innova options", "Sanitised, well-maintained cars", "Courteous, uniformed drivers", "One-way and round-trip bookings", "24x7 customer support", "Transparent per-km billing"],
        bestFor: ["Airport transfers", "Outstation round trips", "Business meetings", "Weekend getaways", "Local sightseeing", "One-way drops"],
        models: [
          { name: "Sedan (Swift Dzire or similar)", seats: 4, perKm: 11, minKm: 250, driverAllowance: 300, nightHalt: 300, local8h: 1800, local12h: 2600 },
          { name: "Ertiga (7 Seater)", seats: 7, perKm: 14, minKm: 250, driverAllowance: 400, nightHalt: 400, local8h: 2600, local12h: 3500 },
          { name: "Innova Crysta (7 Seater)", seats: 7, perKm: 17, minKm: 250, driverAllowance: 450, nightHalt: 450, local8h: 3200, local12h: 4300 },
        ],
      },
    ],
  },

  /* ------------------------- CITIES -------------------------- */
  cities: [
    { slug: "mumbai", name: "Mumbai", state: "Maharashtra", airport: "Chhatrapati Shivaji Maharaj International Airport (BOM)",
      areas: ["Andheri", "Bandra", "Borivali", "Ghatkopar", "Thane", "Navi Mumbai", "Powai", "Dadar"],
      routes: [{ to: "Pune", km: 150 }, { to: "Lonavala", km: 85 }, { to: "Alibaug", km: 100 }, { to: "Nashik", km: 170 }, { to: "Shirdi", km: 240 }, { to: "Mahabaleshwar", km: 260 }, { to: "Goa", km: 590 }] },
    { slug: "delhi", name: "Delhi", state: "Delhi NCR", airport: "Indira Gandhi International Airport (DEL)",
      areas: ["Connaught Place", "Dwarka", "Noida", "Gurugram", "Ghaziabad", "Faridabad", "Rohini", "Saket"],
      routes: [{ to: "Agra", km: 230 }, { to: "Jaipur", km: 280 }, { to: "Mathura-Vrindavan", km: 150 }, { to: "Haridwar", km: 220 }, { to: "Rishikesh", km: 245 }, { to: "Amritsar", km: 450 }, { to: "Manali", km: 540 }] },
    { slug: "bangalore", name: "Bangalore", state: "Karnataka", airport: "Kempegowda International Airport (BLR)",
      areas: ["Whitefield", "Electronic City", "Koramangala", "Indiranagar", "Hebbal", "Marathahalli", "Jayanagar", "Yelahanka"],
      routes: [{ to: "Mysore", km: 145 }, { to: "Coorg", km: 250 }, { to: "Ooty", km: 270 }, { to: "Chikmagalur", km: 245 }, { to: "Tirupati", km: 250 }, { to: "Pondicherry", km: 310 }, { to: "Hampi", km: 340 }] },
    { slug: "pune", name: "Pune", state: "Maharashtra", airport: "Pune International Airport (PNQ)",
      areas: ["Hinjewadi", "Kharadi", "Wakad", "Baner", "Hadapsar", "Viman Nagar", "Pimpri-Chinchwad", "Kothrud"],
      routes: [{ to: "Mumbai", km: 150 }, { to: "Lonavala", km: 65 }, { to: "Mahabaleshwar", km: 120 }, { to: "Shirdi", km: 185 }, { to: "Kolhapur", km: 230 }, { to: "Bhimashankar", km: 110 }, { to: "Goa", km: 450 }] },
    { slug: "hyderabad", name: "Hyderabad", state: "Telangana", airport: "Rajiv Gandhi International Airport (HYD)",
      areas: ["Hitech City", "Gachibowli", "Secunderabad", "Madhapur", "Banjara Hills", "Kukatpally", "Uppal", "Shamshabad"],
      routes: [{ to: "Warangal", km: 150 }, { to: "Srisailam", km: 215 }, { to: "Nagarjuna Sagar", km: 165 }, { to: "Bidar", km: 140 }, { to: "Hampi", km: 390 }, { to: "Tirupati", km: 560 }, { to: "Shirdi", km: 600 }] },
  ],

  /* ------------------ TOUR PACKAGE CATEGORIES ------------------ */
  tourCategories: [
    { slug: "hill-station-tours", name: "Hill Station Tours", icon: "🏔️", keywords: "hill station tour packages, mountain holiday packages, Himalayan tours",
      intro: "Cool weather, snow views and mountain roads: our hill station tour packages cover the best of the Himalayas and the Eastern hills." },
    { slug: "beach-island-tours", name: "Beach & Island Tours", icon: "🏖️", keywords: "beach holiday packages, island tour packages, coastal tours India",
      intro: "Sun, sand and calm backwaters. Pick a beach or island package with comfortable stays and private transfers." },
    { slug: "pilgrimage-tours", name: "Pilgrimage Tours", icon: "🛕", keywords: "pilgrimage tour packages, yatra packages, temple tours India",
      intro: "Well-planned yatra packages with easy darshan schedules, vegetarian meals on request and senior-friendly pacing." },
    { slug: "heritage-culture-tours", name: "Heritage & Culture Tours", icon: "🏰", keywords: "heritage tour packages, Rajasthan tour package, cultural tours India",
      intro: "Forts, palaces, temples and living traditions. Explore India's history with guided heritage tours." },
    { slug: "wildlife-nature-tours", name: "Wildlife & Nature Tours", icon: "🐅", keywords: "wildlife safari packages, national park tours, jungle safari India",
      intro: "Jeep safaris, forest stays and bird watching in India's best national parks and reserves." },
    { slug: "weekend-getaways", name: "Weekend Getaways", icon: "🌄", keywords: "weekend getaway packages, 2 days trip, short trips from Mumbai Pune Bangalore",
      intro: "Short breaks that fit a weekend: quick drives, relaxed stays and zero planning stress." },
  ],

  /* ---------------------- TOUR PACKAGES ---------------------- */
  // price = starting price per person in INR. Edit freely, add more objects.
  tourPackages: [
    { slug: "manali-shimla-tour-package", category: "hill-station-tours", title: "Manali Shimla Tour Package", destination: "Manali, Shimla", days: 6, nights: 5, price: 18999, startFrom: "Delhi", season: "March to June, October to February",
      highlights: ["Solang Valley activities", "Atal Tunnel and Sissu", "Mall Road and Kufri", "Hadimba Temple"],
      itinerary: [["Day 1", "Delhi to Shimla", "Overnight or early drive to Shimla, check in and evening walk on Mall Road."], ["Day 2", "Shimla and Kufri", "Local sightseeing, Kufri and Jakhu Temple, then drive to Manali."], ["Day 3", "Manali local", "Hadimba Temple, Vashisht hot springs and Old Manali cafes."], ["Day 4", "Solang and Atal Tunnel", "Adventure activities at Solang and a visit to Sissu via Atal Tunnel."], ["Day 5", "Leisure and shopping", "Free time, Tibetan monastery and local market."], ["Day 6", "Return to Delhi", "Morning checkout and drive back with scenic stops."]] },
    { slug: "kashmir-tour-package", category: "hill-station-tours", title: "Kashmir Tour Package", destination: "Srinagar, Gulmarg, Pahalgam", days: 6, nights: 5, price: 24999, startFrom: "Srinagar", season: "April to October, December to February for snow",
      highlights: ["Shikara ride on Dal Lake", "Gulmarg gondola", "Pahalgam valleys", "Mughal gardens"],
      itinerary: [["Day 1", "Arrive Srinagar", "Airport pickup, houseboat check-in and sunset shikara ride."], ["Day 2", "Srinagar sightseeing", "Mughal gardens, Shankaracharya Temple and old city market."], ["Day 3", "Gulmarg", "Day trip to Gulmarg with gondola ride and snow activities."], ["Day 4", "Pahalgam", "Drive to Pahalgam via Awantipora, Betaab Valley and Aru Valley."], ["Day 5", "Sonamarg", "Visit Sonamarg meadows and glacier viewpoints."], ["Day 6", "Departure", "Drop at Srinagar airport."]] },
    { slug: "darjeeling-gangtok-tour-package", category: "hill-station-tours", title: "Darjeeling Gangtok Tour Package", destination: "Darjeeling, Gangtok", days: 6, nights: 5, price: 21999, startFrom: "Bagdogra", season: "March to May, September to December",
      highlights: ["Tiger Hill sunrise", "Toy train ride", "Tsomgo Lake", "Monasteries of Sikkim"],
      itinerary: [["Day 1", "Bagdogra to Darjeeling", "Scenic drive and evening at Chowrasta."], ["Day 2", "Darjeeling sightseeing", "Tiger Hill sunrise, Batasia Loop, tea garden and zoo."], ["Day 3", "Darjeeling to Gangtok", "Drive through Teesta valley and evening at MG Marg."], ["Day 4", "Tsomgo Lake", "Excursion to Tsomgo Lake and Baba Mandir (permits arranged)."], ["Day 5", "Gangtok local", "Rumtek Monastery, ropeway and Namgyal Institute."], ["Day 6", "Departure", "Drop at Bagdogra airport or NJP station."]] },

    { slug: "goa-tour-package", category: "beach-island-tours", title: "Goa Tour Package", destination: "North Goa, South Goa", days: 4, nights: 3, price: 11999, startFrom: "Mumbai / Pune", season: "November to March",
      highlights: ["Baga and Calangute beaches", "Old Goa churches", "Dudhsagar excursion option", "Sunset cruise"],
      itinerary: [["Day 1", "Arrival and North Goa", "Check in, Baga, Calangute and Anjuna beaches."], ["Day 2", "Old Goa and Panjim", "Basilica of Bom Jesus, Se Cathedral, Fontainhas and river cruise."], ["Day 3", "South Goa", "Colva, Palolem and Cabo de Rama Fort."], ["Day 4", "Departure", "Breakfast and drop at airport or station."]] },
    { slug: "andaman-tour-package", category: "beach-island-tours", title: "Andaman Tour Package", destination: "Port Blair, Havelock, Neil Island", days: 6, nights: 5, price: 32999, startFrom: "Port Blair", season: "October to May",
      highlights: ["Radhanagar Beach", "Scuba and snorkelling", "Cellular Jail light show", "Neil Island coral reefs"],
      itinerary: [["Day 1", "Port Blair", "Arrival, Corbyn's Cove beach and Cellular Jail light and sound show."], ["Day 2", "Ross Island", "Ross and North Bay Island trip, water sports."], ["Day 3", "Havelock Island", "Ferry to Havelock and Radhanagar Beach sunset."], ["Day 4", "Elephant Beach", "Snorkelling and sea walk at Elephant Beach."], ["Day 5", "Neil Island", "Bharatpur and Laxmanpur beaches, natural bridge."], ["Day 6", "Departure", "Ferry to Port Blair and airport drop."]] },
    { slug: "kerala-backwater-tour-package", category: "beach-island-tours", title: "Kerala Backwater Tour Package", destination: "Munnar, Thekkady, Alleppey, Kovalam", days: 6, nights: 5, price: 19999, startFrom: "Kochi", season: "September to March",
      highlights: ["Houseboat stay", "Munnar tea gardens", "Periyar wildlife sanctuary", "Kovalam beach"],
      itinerary: [["Day 1", "Kochi to Munnar", "Waterfalls and spice plantation stops en route."], ["Day 2", "Munnar sightseeing", "Tea museum, Mattupetty Dam and Echo Point."], ["Day 3", "Thekkady", "Spice garden walk and boating at Periyar Lake."], ["Day 4", "Alleppey houseboat", "Cruise the backwaters with meals on board."], ["Day 5", "Kovalam", "Beach time and lighthouse sunset."], ["Day 6", "Departure", "Drop at Trivandrum airport."]] },

    { slug: "char-dham-yatra-package", category: "pilgrimage-tours", title: "Char Dham Yatra Package", destination: "Yamunotri, Gangotri, Kedarnath, Badrinath", days: 10, nights: 9, price: 38999, startFrom: "Haridwar", season: "May to June, September to October",
      highlights: ["All four dhams in one trip", "Helicopter option for Kedarnath", "Ganga Aarti at Haridwar", "Senior-friendly pacing"],
      itinerary: [["Day 1-2", "Haridwar to Barkot", "Ganga Aarti and drive towards Yamunotri base."], ["Day 3", "Yamunotri darshan", "Trek or pony ride, darshan and return to Barkot."], ["Day 4-5", "Gangotri", "Drive to Uttarkashi and Gangotri darshan."], ["Day 6-7", "Kedarnath", "Drive to Guptkashi and trek or helicopter to Kedarnath."], ["Day 8-9", "Badrinath", "Drive via Joshimath, Badrinath darshan and Mana village."], ["Day 10", "Return to Haridwar", "Drive back via Rishikesh."]] },
    { slug: "varanasi-ayodhya-prayagraj-tour-package", category: "pilgrimage-tours", title: "Varanasi Ayodhya Prayagraj Tour Package", destination: "Varanasi, Ayodhya, Prayagraj", days: 5, nights: 4, price: 14999, startFrom: "Varanasi", season: "October to March",
      highlights: ["Ganga Aarti at Dashashwamedh Ghat", "Kashi Vishwanath darshan", "Ram Mandir Ayodhya", "Triveni Sangam boat ride"],
      itinerary: [["Day 1", "Arrive Varanasi", "Evening Ganga Aarti at Dashashwamedh Ghat."], ["Day 2", "Varanasi temples", "Kashi Vishwanath, Sankat Mochan and Sarnath."], ["Day 3", "Varanasi to Ayodhya", "Ram Mandir, Hanuman Garhi and Saryu Ghat."], ["Day 4", "Prayagraj", "Triveni Sangam boat ride and Hanuman Mandir."], ["Day 5", "Departure", "Drop at Varanasi or Prayagraj."]] },
    { slug: "shirdi-nashik-trimbakeshwar-tour-package", category: "pilgrimage-tours", title: "Shirdi Nashik Trimbakeshwar Tour Package", destination: "Shirdi, Nashik, Trimbakeshwar", days: 3, nights: 2, price: 7999, startFrom: "Mumbai / Pune", season: "All year",
      highlights: ["Sai Baba darshan", "Trimbakeshwar Jyotirlinga", "Panchavati Nashik", "Easy VIP darshan assistance"],
      itinerary: [["Day 1", "Mumbai or Pune to Shirdi", "Check in and evening Aarti darshan."], ["Day 2", "Shirdi to Nashik", "Morning darshan, then Trimbakeshwar and Panchavati."], ["Day 3", "Return", "Pandavleni caves and drive back."]] },

    { slug: "rajasthan-tour-package", category: "heritage-culture-tours", title: "Rajasthan Tour Package", destination: "Jaipur, Jodhpur, Udaipur, Jaisalmer", days: 8, nights: 7, price: 27999, startFrom: "Jaipur", season: "October to March",
      highlights: ["Amber Fort", "Mehrangarh Fort", "City Palace Udaipur", "Camel safari in Jaisalmer"],
      itinerary: [["Day 1-2", "Jaipur", "Amber Fort, City Palace, Hawa Mahal and Jantar Mantar."], ["Day 3-4", "Jodhpur", "Mehrangarh Fort, Jaswant Thada and the blue city."], ["Day 5-6", "Jaisalmer", "Golden Fort, Patwon Ki Haveli and desert camp with camel safari."], ["Day 7", "Udaipur", "City Palace, Lake Pichola and sunset boat ride."], ["Day 8", "Departure", "Drop at Udaipur airport."]] },
    { slug: "golden-triangle-tour-package", category: "heritage-culture-tours", title: "Golden Triangle Tour Package", destination: "Delhi, Agra, Jaipur", days: 5, nights: 4, price: 15999, startFrom: "Delhi", season: "October to March",
      highlights: ["Taj Mahal at sunrise", "Red Fort and India Gate", "Amber Fort", "Fatehpur Sikri"],
      itinerary: [["Day 1", "Delhi sightseeing", "India Gate, Humayun's Tomb, Qutub Minar and Lotus Temple."], ["Day 2", "Delhi to Agra", "Agra Fort and Taj Mahal sunset view."], ["Day 3", "Agra to Jaipur", "Fatehpur Sikri on the way, evening at Chokhi Dhani."], ["Day 4", "Jaipur", "Amber Fort, City Palace and Hawa Mahal."], ["Day 5", "Return to Delhi", "Drive back and drop."]] },
    { slug: "mysore-hampi-tour-package", category: "heritage-culture-tours", title: "Mysore Hampi Tour Package", destination: "Mysore, Hampi, Badami", days: 6, nights: 5, price: 17999, startFrom: "Bangalore", season: "October to March",
      highlights: ["Mysore Palace", "Virupaksha Temple", "Vittala Temple stone chariot", "Badami cave temples"],
      itinerary: [["Day 1", "Bangalore to Mysore", "Srirangapatna on the way, Mysore Palace evening lights."], ["Day 2", "Mysore", "Chamundi Hill, Brindavan Gardens and local market."], ["Day 3", "Mysore to Hampi", "Overnight or day drive to Hampi."], ["Day 4", "Hampi", "Virupaksha Temple, Vittala Temple and Hampi bazaar."], ["Day 5", "Badami and Pattadakal", "Cave temples and Chalukyan temples."], ["Day 6", "Return", "Drive back to Bangalore."]] },

    { slug: "jim-corbett-tour-package", category: "wildlife-nature-tours", title: "Jim Corbett Tour Package", destination: "Jim Corbett National Park", days: 3, nights: 2, price: 9999, startFrom: "Delhi", season: "November to June",
      highlights: ["Jeep safari at Dhikala or Bijrani", "Corbett Falls", "Riverside resort stay", "Bird watching"],
      itinerary: [["Day 1", "Delhi to Corbett", "Drive, check in and evening nature walk."], ["Day 2", "Jungle safari", "Morning and afternoon jeep safaris, Garjia Devi Temple."], ["Day 3", "Return", "Corbett Falls and drive back to Delhi."]] },
    { slug: "ranthambore-tour-package", category: "wildlife-nature-tours", title: "Ranthambore Tour Package", destination: "Ranthambore National Park", days: 3, nights: 2, price: 11999, startFrom: "Jaipur", season: "October to June",
      highlights: ["Tiger safari", "Ranthambore Fort", "Padam Talao", "Heritage resort stay"],
      itinerary: [["Day 1", "Jaipur to Ranthambore", "Check in and relax by the pool."], ["Day 2", "Safaris and fort", "Early canter or gypsy safari and Ranthambore Fort visit."], ["Day 3", "Return", "Second safari option and drop at Jaipur or Sawai Madhopur."]] },
    { slug: "kaziranga-tour-package", category: "wildlife-nature-tours", title: "Kaziranga Tour Package", destination: "Kaziranga, Guwahati, Shillong", days: 5, nights: 4, price: 19999, startFrom: "Guwahati", season: "November to April",
      highlights: ["One-horned rhino safari", "Elephant safari at sunrise", "Kamakhya Temple", "Shillong Cherrapunji"],
      itinerary: [["Day 1", "Guwahati to Kaziranga", "Kamakhya Temple visit, then drive to Kaziranga."], ["Day 2", "Kaziranga safaris", "Elephant safari at dawn and jeep safari in the central range."], ["Day 3", "Kaziranga to Shillong", "Scenic drive through Meghalaya hills."], ["Day 4", "Cherrapunji", "Waterfalls, Nohkalikai and living root bridge viewpoint."], ["Day 5", "Departure", "Drop at Guwahati airport."]] },

    { slug: "lonavala-khandala-weekend-trip", category: "weekend-getaways", title: "Lonavala Khandala Weekend Trip", destination: "Lonavala, Khandala", days: 2, nights: 1, price: 3999, startFrom: "Mumbai / Pune", season: "June to February",
      highlights: ["Bhushi Dam", "Tiger Point", "Karla and Bhaja caves", "Famous chikki shopping"],
      itinerary: [["Day 1", "Drive and sightseeing", "Check in, Tiger Point, Lion's Point and sunset at Rajmachi view."], ["Day 2", "Caves and return", "Karla caves, Lohagad Fort option and return drive."]] },
    { slug: "mahabaleshwar-panchgani-weekend-trip", category: "weekend-getaways", title: "Mahabaleshwar Panchgani Weekend Trip", destination: "Mahabaleshwar, Panchgani", days: 2, nights: 1, price: 4499, startFrom: "Pune / Mumbai", season: "October to June",
      highlights: ["Strawberry farms", "Venna Lake boating", "Table Land Panchgani", "Arthur's Seat"],
      itinerary: [["Day 1", "Mahabaleshwar", "Venna Lake, Mapro Garden and Wilson Point sunset."], ["Day 2", "Panchgani and return", "Table Land, Parsi Point and drive back."]] },
    { slug: "coorg-weekend-trip", category: "weekend-getaways", title: "Coorg Weekend Trip", destination: "Madikeri, Coorg", days: 3, nights: 2, price: 6999, startFrom: "Bangalore", season: "September to May",
      highlights: ["Coffee plantation walk", "Abbey Falls", "Dubare Elephant Camp", "Raja's Seat sunset"],
      itinerary: [["Day 1", "Bangalore to Coorg", "Drive, plantation stay and Raja's Seat sunset."], ["Day 2", "Coorg sightseeing", "Abbey Falls, Dubare Elephant Camp and Namdroling Monastery."], ["Day 3", "Return", "Coffee shopping and return drive."]] },
  ],

  /* ---------------------- OCCASIONS ---------------------- */
  occasions: [
    { slug: "wedding-transport", name: "Wedding Transport", icon: "💍", text: "Guest shuttles, baraat buses, airport pickups and bridal cars. We schedule multiple vehicles so every guest arrives on time." },
    { slug: "corporate-travel", name: "Corporate Travel", icon: "🏢", text: "Employee transport, offsite trips, client airport pickups and conference shuttles with GST invoices." },
    { slug: "family-group-travel", name: "Family & Group Travel", icon: "👨‍👩‍👧‍👦", text: "Comfortable group vehicles for reunions, birthdays and holidays, with space for the whole family and luggage." },
    { slug: "pilgrimage-travel", name: "Pilgrimage Travel", icon: "🛕", text: "Reliable vehicles and drivers for yatra circuits with senior-friendly timing and planned darshan stops." },
    { slug: "event-transport", name: "Event Transport", icon: "🎤", text: "Shuttle service for conferences, concerts, sports events and exhibitions with fixed pickup schedules." },
    { slug: "outstation-travel", name: "Outstation Travel", icon: "🛣️", text: "One-way and round-trip outstation journeys with experienced highway drivers and transparent billing." },
  ],

  /* -------------------------- FAQ -------------------------- */
  faqs: [
    { q: "How do I book a vehicle or a tour package?", a: "Fill the enquiry form, call us or message us on WhatsApp. We share a quote within minutes and confirm your booking after a small advance payment." },
    { q: "Are tolls, parking and taxes included in the rental price?", a: "Unless stated otherwise, tolls, parking, inter-state taxes and GST are extra and charged as per actuals." },
    { q: "What is the minimum kilometre billing per day?", a: "Each vehicle has a minimum daily kilometre limit shown on its rate card. Extra kilometres are charged at the per-km rate." },
    { q: "Can I customise a tour package?", a: "Yes. You can change the hotels, duration, vehicle and sightseeing. Share your plan and we will build a custom quote." },
    { q: "What is your cancellation policy?", a: "Cancellations made well before the travel date receive a refund after a small processing fee. Exact charges depend on the service and are shared at the time of booking." },
    { q: "Do you provide drivers with local knowledge?", a: "All drivers are verified, experienced and familiar with popular highways and tourist routes." },
    { q: "Is there a night halt charge?", a: "A night halt allowance applies when the driver has to stay overnight outside the home city. The amount is listed on every rate card." },
    { q: "Do you offer airport transfers?", a: "Yes. We provide pickups and drops at all major airports and railway stations in our service cities." },
  ],
};
