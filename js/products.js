/* ==========================================================================
   PRODUCTS DATA & SHARED CATALOG UTILITIES (js/products.js)
   30 realistic products across 8 categories + reusable card/rating renderers
   ========================================================================== */

(function () {
  "use strict";

  const CATEGORIES = [
    { name: "Electronics", image: "assets/images/cat-electronics.svg", tagline: "Audio, monitors & smart tech" },
    { name: "Mobiles", image: "assets/images/cat-mobiles.svg", tagline: "5G flagships & accessories" },
    { name: "Fashion", image: "assets/images/cat-fashion.svg", tagline: "Apparel, footwear & eyewear" },
    { name: "Home & Kitchen", image: "assets/images/cat-home.svg", tagline: "Appliances & daily essentials" },
    { name: "Books", image: "assets/images/cat-books.svg", tagline: "Bestsellers & tech classics" },
    { name: "Beauty", image: "assets/images/cat-beauty.svg", tagline: "Skincare & haircare favorites" },
    { name: "Sports", image: "assets/images/cat-sports.svg", tagline: "Fitness gear & wearables" },
    { name: "Gaming", image: "assets/images/cat-gaming.svg", tagline: "Consoles & pro peripherals" }
  ];

  const PRODUCTS = [
    {
      id: 1,
      name: "Sony WH-1000XM5 Wireless Noise Cancelling Headphones",
      brand: "Sony",
      category: "Electronics",
      price: 328.00,
      originalPrice: 399.99,
      rating: 4.8,
      reviewsCount: 14820,
      popularity: 99,
      image: "assets/images/prod-01.svg",
      badge: "Best Seller",
      prime: true,
      deliveryDays: 1,
      stock: 24,
      variants: ["Midnight Black", "Silver", "Smoky Pink"],
      description: "Industry-leading noise cancellation powered by two processors and eight microphones. Crystal-clear hands-free calling and up to 30 hours of battery life with quick charging.",
      bullets: [
        "Auto NC Optimizer automatically optimizes noise cancellation based on wearing conditions",
        "Magnificent 30mm precision-engineered driver unit for rich, detailed sound",
        "Multipoint Bluetooth 5.2 connection lets you switch between two devices seamlessly",
        "Ultra-comfortable soft fit leather earpads for all-day listening"
      ],
      specs: { "Connectivity": "Bluetooth 5.2, 3.5mm Jack", "Battery Life": "30 Hours (ANC On)", "Weight": "250 g", "Warranty": "1 Year Manufacturer" }
    },
    {
      id: 2,
      name: "Apple Watch Series 10 GPS 46mm Smartwatch",
      brand: "Apple",
      category: "Electronics",
      price: 399.00,
      originalPrice: 429.00,
      rating: 4.9,
      reviewsCount: 9340,
      popularity: 97,
      image: "assets/images/prod-02.svg",
      badge: "Amazon's Choice",
      prime: true,
      deliveryDays: 1,
      stock: 18,
      variants: ["Jet Black 46mm", "Rose Gold 42mm", "Silver Aluminum"],
      description: "Thinner, lighter, and featuring the biggest, most advanced wide-angle OLED display ever on Apple Watch with advanced health insights and fast charging.",
      bullets: [
        "Wide-angle Always-On Retina OLED display up to 2,000 nits brightness",
        "ECG app, Sleep Apnea notifications, and Cycle Tracking insights",
        "Water resistant to 50m with depth gauge and water temperature sensor",
        "Charges to 80% in approximately 30 minutes"
      ],
      specs: { "Display": "46mm LTPO3 OLED", "Water Resistance": "50m Swimproof", "Chip": "S10 SiP", "Battery": "Up to 18 Hours" }
    },
    {
      id: 3,
      name: "Samsung 32-Inch M8 4K UHD Smart Monitor with USB-C",
      brand: "Samsung",
      category: "Electronics",
      price: 499.99,
      originalPrice: 699.99,
      rating: 4.6,
      reviewsCount: 3120,
      popularity: 86,
      image: "assets/images/prod-03.svg",
      badge: "Limited Deal",
      prime: true,
      deliveryDays: 2,
      stock: 11,
      variants: ["Warm White", "Daylight Blue"],
      description: "Do it all without a PC. Stream 4K HDR content, connect laptops with a single 65W USB-C cable, and enjoy crisp color accuracy in an ultra-slim design.",
      bullets: [
        "3840 x 2160 4K UHD resolution with HDR10+ and 99% sRGB coverage",
        "Built-in Smart TV apps & Gaming Hub for cloud streaming",
        "Height-adjustable stand with tilt ergonomics and SlimFit magnetic webcam",
        "65W USB-C power delivery + Micro HDMI + dual USB-A hub"
      ],
      specs: { "Panel": "32\" VA 4K UHD", "Refresh Rate": "60 Hz", "Ports": "USB-C (65W), HDMI", "Speakers": "Integrated Stereo" }
    },
    {
      id: 4,
      name: "Bose SoundLink Flex Waterproof Portable Bluetooth Speaker",
      brand: "Bose",
      category: "Electronics",
      price: 119.00,
      originalPrice: 149.00,
      rating: 4.7,
      reviewsCount: 18450,
      popularity: 92,
      image: "assets/images/prod-04.svg",
      badge: "Amazon's Choice",
      prime: true,
      deliveryDays: 1,
      stock: 42,
      variants: ["Alpine Sage", "Black", "Chilled Lilac"],
      description: "Engineered with PositionIQ technology that automatically detects orientation to optimize sound. Built IP67 waterproof and dustproof for outdoor adventures.",
      bullets: [
        "Crisp, balanced audio with surprisingly deep bass for its compact size",
        "IP67 waterproof & dustproof — it even floats in water",
        "Powder-coated steel grille and silicone exterior resist drops and UV",
        "Up to 12 hours of playtime per USB-C charge"
      ],
      specs: { "Protection": "IP67 Waterproof", "Battery": "12 Hours", "Range": "30 ft Bluetooth", "Weight": "580 g" }
    },
    {
      id: 5,
      name: "Anker 65W GaNPrime 3-Port Compact Fast Wall Charger",
      brand: "Anker",
      category: "Electronics",
      price: 39.99,
      originalPrice: 59.99,
      rating: 4.8,
      reviewsCount: 11200,
      popularity: 94,
      image: "assets/images/prod-05.svg",
      badge: "Best Seller",
      prime: true,
      deliveryDays: 1,
      stock: 85,
      variants: ["Matte Black", "Phantom Silver"],
      description: "Power up to 3 devices simultaneously with GaN II technology. Compact foldable plug charges a MacBook Air, iPhone, and earbuds at once.",
      bullets: [
        "Dual USB-C + 1 USB-A ports with intelligent PowerIQ 4.0 distribution",
        "ActiveShield 2.0 monitors temperature over 3 million times a day",
        "35% smaller than standard 65W laptop bricks with foldable prongs"
      ],
      specs: { "Max Output": "65W", "Ports": "2x USB-C, 1x USB-A", "Technology": "GaN II", "Weight": "132 g" }
    },
    {
      id: 6,
      name: "Apple AirPods Pro (2nd Gen) Wireless Earbuds with USB-C",
      brand: "Apple",
      category: "Electronics",
      price: 189.99,
      originalPrice: 249.00,
      rating: 4.8,
      reviewsCount: 42100,
      popularity: 100,
      image: "assets/images/prod-06.svg",
      badge: "Best Seller",
      prime: true,
      deliveryDays: 1,
      stock: 36,
      variants: ["White (USB-C MagSafe)"],
      description: "Rebuilt around the H2 chip for 2x stronger Active Noise Cancellation, Adaptive Transparency, Personalized Spatial Audio, and Precision Finding.",
      bullets: [
        "Up to 2x more Active Noise Cancellation than previous generation",
        "Adaptive Audio dynamically blends Transparency and ANC",
        "Dust, sweat, and water resistant (IP54) earbuds and MagSafe Case",
        "Up to 6 hours listening time (30 hours total with case)"
      ],
      specs: { "Chip": "Apple H2", "Charging": "USB-C / MagSafe / Qi", "Resistance": "IP54", "Battery": "30h Total" }
    },
    {
      id: 7,
      name: "Apple iPhone 16 Pro (256GB) - Natural Titanium",
      brand: "Apple",
      category: "Mobiles",
      price: 1099.00,
      originalPrice: 1199.00,
      rating: 4.9,
      reviewsCount: 6840,
      popularity: 98,
      image: "assets/images/prod-07.svg",
      badge: "Top Rated",
      prime: true,
      deliveryDays: 1,
      stock: 14,
      variants: ["256GB Natural Titanium", "256GB Desert Titanium", "512GB Black Titanium"],
      description: "Forged in Grade 5 titanium with the groundbreaking A18 Pro chip, Camera Control, 4K 120 fps Dolby Vision video, and all-day battery life.",
      bullets: [
        "6.3-inch Super Retina XDR ProMotion display with ultra-thin borders",
        "48MP Fusion camera + 48MP Ultra Wide + 5x Telephoto pro system",
        "Dedicated tactile Camera Control for instant exposure and zoom adjustments",
        "Unlocked for all major 5G carriers worldwide"
      ],
      specs: { "Display": "6.3\" OLED 120Hz", "Processor": "A18 Pro", "Storage": "256 GB", "SIM": "Dual eSIM" }
    },
    {
      id: 8,
      name: "Samsung Galaxy S25 Ultra 5G (512GB) with Built-in S Pen",
      brand: "Samsung",
      category: "Mobiles",
      price: 1149.99,
      originalPrice: 1299.99,
      rating: 4.7,
      reviewsCount: 4190,
      popularity: 93,
      image: "assets/images/prod-08.svg",
      badge: "Limited Deal",
      prime: true,
      deliveryDays: 1,
      stock: 19,
      variants: ["Titanium Silverblue", "Titanium Black"],
      description: "Ultimate smartphone productivity with Galaxy AI, a razor-sharp 200MP quad camera array, anti-reflective Gorilla Armor 2 glass, and integrated S Pen.",
      bullets: [
        "6.9-inch QHD+ Dynamic AMOLED 2X display with 2,600 nits peak brightness",
        "200MP main sensor with ProVisual Engine for extraordinary night shots",
        "Snapdragon 8 Elite for Galaxy delivers desktop-class mobile gaming",
        "5,000mAh battery with 45W Super Fast Charging"
      ],
      specs: { "Display": "6.9\" QHD+ 120Hz", "RAM / Storage": "12GB / 512GB", "Camera": "200MP Quad", "Battery": "5,000 mAh" }
    },
    {
      id: 9,
      name: "OnePlus 13 5G Unlocked Smartphone (16GB RAM, 256GB)",
      brand: "OnePlus",
      category: "Mobiles",
      price: 799.00,
      originalPrice: 899.00,
      rating: 4.6,
      reviewsCount: 2450,
      popularity: 85,
      image: "assets/images/prod-09.svg",
      badge: "Amazon's Choice",
      prime: true,
      deliveryDays: 2,
      stock: 22,
      variants: ["Midnight Ocean", "Arctic Dawn"],
      description: "Blazing-fast OxygenOS performance paired with a 6,000mAh silicon-carbon battery, 100W SUPERVOOC charging, and Hasselblad triple 50MP cameras.",
      bullets: [
        "100W wired fast charging fills 0 to 100% in under 36 minutes",
        "Hasselblad 5th-Gen triple 50MP camera system with 3x optical zoom",
        "IP68 & IP69 rated water and dust resistance with Aqua Touch 2.0"
      ],
      specs: { "Display": "6.82\" 2K 120Hz", "Memory": "16GB LPDDR5X", "Battery": "6,000 mAh", "Charging": "100W Wired / 50W Wireless" }
    },
    {
      id: 10,
      name: "Google Pixel 9 Pro 5G (128GB) - Hazel",
      brand: "Google",
      category: "Mobiles",
      price: 849.00,
      originalPrice: 999.00,
      rating: 4.7,
      reviewsCount: 3880,
      popularity: 88,
      image: "assets/images/prod-10.svg",
      badge: "Limited Deal",
      prime: true,
      deliveryDays: 2,
      stock: 16,
      variants: ["Hazel", "Obsidian", "Porcelain"],
      description: "The pro-level Pixel powered by Google Tensor G4 and Gemini AI. Capture breathtaking portraits, 8K video boost, and receive 7 years of OS & security updates.",
      bullets: [
        "Triple rear camera with 50MP main, 48MP ultrawide, and 48MP 5x telephoto",
        "Super Actua 6.3-inch LTPO OLED display up to 3,000 nits",
        "7 years of Pixel Drops, OS upgrades, and security updates included"
      ],
      specs: { "Chip": "Google Tensor G4", "RAM": "16 GB", "Storage": "128 GB", "Updates": "7 Years" }
    },
    {
      id: 11,
      name: "Levi's Men's 511 Slim Fit Stretch Denim Jeans",
      brand: "Levi's",
      category: "Fashion",
      price: 44.99,
      originalPrice: 69.50,
      rating: 4.5,
      reviewsCount: 22300,
      popularity: 91,
      image: "assets/images/prod-11.svg",
      badge: "Best Seller",
      prime: true,
      deliveryDays: 2,
      stock: 60,
      variants: ["30x32 Indigo", "32x32 Indigo", "34x32 Dark Wash"],
      description: "A modern slim silhouette with room to move. Woven with Levi's Flex stretch technology for maximum comfort from morning commute to weekend outing.",
      bullets: [
        "Sits below waist, slim from hip to ankle",
        "99% Cotton, 1% Elastane durable stretch denim",
        "Classic 5-pocket styling with zip fly and iconic arcuate stitching"
      ],
      specs: { "Fit": "Slim Fit", "Material": "99% Cotton / 1% Elastane", "Care": "Machine Wash Cold", "Origin": "Imported" }
    },
    {
      id: 12,
      name: "Nike Air Zoom Pegasus 41 Road Running Shoes",
      brand: "Nike",
      category: "Fashion",
      price: 114.95,
      originalPrice: 140.00,
      rating: 4.7,
      reviewsCount: 5410,
      popularity: 90,
      image: "assets/images/prod-12.svg",
      badge: "Amazon's Choice",
      prime: true,
      deliveryDays: 1,
      stock: 34,
      variants: ["US 9 Crimson", "US 10 Crimson", "US 11 Black/White"],
      description: "Responsive cushioning in the Pegasus provides an energized ride for everyday road running with dual Air Zoom units and ReactX foam midsole.",
      bullets: [
        "ReactX foam midsole is 13% more responsive than previous React foam",
        "Engineered breathable mesh upper reduces weight and boosts airflow",
        "Waffle-inspired rubber outsole delivers reliable traction and flexibility"
      ],
      specs: { "Cushioning": "ReactX + Dual Air Zoom", "Drop": "10 mm", "Weight": "297 g (Men's 10)", "Surface": "Road" }
    },
    {
      id: 13,
      name: "Ray-Ban Classic Aviator Polarized Sunglasses (58mm)",
      brand: "Ray-Ban",
      category: "Fashion",
      price: 158.00,
      originalPrice: 213.00,
      rating: 4.8,
      reviewsCount: 8920,
      popularity: 87,
      image: "assets/images/prod-13.svg",
      badge: "Limited Deal",
      prime: true,
      deliveryDays: 2,
      stock: 27,
      variants: ["Gold / G-15 Green", "Matte Black / Grey"],
      description: "Timeless teardrop aviator frames crafted from lightweight metal with 100% UV-blocking polarized crystal lenses that eliminate glare.",
      bullets: [
        "100% UV400 protection with glare-eliminating polarized glass lenses",
        "Adjustable silicone nose pads for a custom pressure-free fit",
        "Includes genuine leather Ray-Ban protective case and cleaning cloth"
      ],
      specs: { "Lens Width": "58 mm", "Frame": "Metal Alloy", "Polarized": "Yes", "UV Protection": "100% UV400" }
    },
    {
      id: 14,
      name: "Tommy Hilfiger Men's Classic Fit Pique Cotton Polo",
      brand: "Tommy Hilfiger",
      category: "Fashion",
      price: 34.50,
      originalPrice: 54.50,
      rating: 4.4,
      reviewsCount: 6780,
      popularity: 79,
      image: "assets/images/prod-14.svg",
      badge: "",
      prime: true,
      deliveryDays: 2,
      stock: 48,
      variants: ["Medium Navy", "Large Navy", "XL Charcoal"],
      description: "Breathable 100% combed cotton pique polo shirt finished with a ribbed collar, two-button placket, and subtle embroidered chest crest.",
      bullets: [
        "100% breathable combed cotton pique knit",
        "Classic relaxed cut through chest and waist",
        "Pre-washed for softness and reduced shrinkage"
      ],
      specs: { "Fabric": "100% Cotton Pique", "Fit": "Classic Fit", "Neck": "Ribbed Polo Collar", "Care": "Machine Wash" }
    },
    {
      id: 15,
      name: "Ninja DualZone 8-Quart 2-Basket Digital Air Fryer",
      brand: "Ninja",
      category: "Home & Kitchen",
      price: 139.99,
      originalPrice: 199.99,
      rating: 4.8,
      reviewsCount: 31400,
      popularity: 96,
      image: "assets/images/prod-15.svg",
      badge: "Best Seller",
      prime: true,
      deliveryDays: 1,
      stock: 30,
      variants: ["8-Quart Black/Stainless"],
      description: "Cook 2 foods, 2 ways, and finish both at the exact same time with Smart Finish. Six versatile programs include Air Fry, Air Broil, Roast, Bake, Reheat, and Dehydrate.",
      bullets: [
        "Dual independent 4-quart baskets eliminate back-to-back cooking",
        "Smart Finish syncs cook times so main and side finish together",
        "Wide temperature range from 105°F to 400°F with dishwasher-safe crisper plates"
      ],
      specs: { "Capacity": "8 Quarts (2x 4Qt)", "Power": "1690 Watts", "Programs": "6-in-1", "Dimensions": "13.9 x 15.6 x 12.4 in" }
    },
    {
      id: 16,
      name: "Instant Pot Duo 7-in-1 Electric Pressure Cooker (6 Quart)",
      brand: "Instant Pot",
      category: "Home & Kitchen",
      price: 79.95,
      originalPrice: 119.99,
      rating: 4.7,
      reviewsCount: 54900,
      popularity: 95,
      image: "assets/images/prod-16.svg",
      badge: "Amazon's Choice",
      prime: true,
      deliveryDays: 1,
      stock: 44,
      variants: ["6-Quart Stainless", "8-Quart Stainless"],
      description: "America's favorite multi-cooker combines pressure cooker, slow cooker, rice cooker, steamer, sauté pan, yogurt maker, and warmer in one stainless steel pot.",
      bullets: [
        "Cooks meals up to 70% faster than traditional methods",
        "13 customizable one-touch Smart Programs for ribs, soups, rice & more",
        "Tri-ply bottom stainless steel inner pot is dishwasher safe"
      ],
      specs: { "Capacity": "6 Quarts", "Functions": "7-in-1", "Safety Features": "10+ Proven Safeguards", "Power": "1000W" }
    },
    {
      id: 17,
      name: "Dyson V12 Detect Slim Cordless Laser Stick Vacuum",
      brand: "Dyson",
      category: "Home & Kitchen",
      price: 549.99,
      originalPrice: 649.99,
      rating: 4.6,
      reviewsCount: 4120,
      popularity: 84,
      image: "assets/images/prod-17.svg",
      badge: "Top Rated",
      prime: true,
      deliveryDays: 2,
      stock: 9,
      variants: ["Yellow / Iron"],
      description: "Lightweight cordless suction with an illuminated Fluffy Optic cleaner head that reveals invisible dust on hard floors and an LCD screen showing particle count.",
      bullets: [
        "150 Air Watts of fade-free suction power in a 5.2 lb body",
        "Piezo sensor continuously sizes and counts dust particles",
        "Up to 60 minutes run time with click-in rechargeable battery"
      ],
      specs: { "Run Time": "Up to 60 min", "Weight": "5.2 lbs", "Filtration": "Whole-machine HEPA", "Bin Volume": "0.35 L" }
    },
    {
      id: 18,
      name: "Nespresso Vertuo Pop+ Espresso & Coffee Maker by Breville",
      brand: "Nespresso",
      category: "Home & Kitchen",
      price: 99.00,
      originalPrice: 129.00,
      rating: 4.5,
      reviewsCount: 7340,
      popularity: 83,
      image: "assets/images/prod-18.svg",
      badge: "",
      prime: true,
      deliveryDays: 2,
      stock: 25,
      variants: ["Candy Apple Red", "Matte Black"],
      description: "Compact single-serve espresso and coffee machine brewing 5 cup sizes from rich espresso to 12oz cold-brew style coffee at the touch of one button.",
      bullets: [
        "Centrifusion extraction reads barcode on each capsule for optimal brew",
        "30-second rapid heat-up with automatic energy-saving shutoff",
        "Includes complimentary starter set of Nespresso Vertuo capsules"
      ],
      specs: { "Water Tank": "25.4 oz Removable", "Cup Sizes": "5 Sizes (1.35–12 oz)", "Heat Up": "30 Seconds", "Weight": "7.9 lbs" }
    },
    {
      id: 19,
      name: "Atomic Habits by James Clear (Hardcover Edition)",
      brand: "Penguin Random House",
      category: "Books",
      price: 16.49,
      originalPrice: 27.00,
      rating: 4.9,
      reviewsCount: 128400,
      popularity: 99,
      image: "assets/images/prod-19.svg",
      badge: "Best Seller",
      prime: true,
      deliveryDays: 1,
      stock: 150,
      variants: ["Hardcover", "Paperback"],
      description: "An easy and proven way to build good habits and break bad ones. Over 20 million copies sold worldwide — learn how tiny 1% daily improvements compound into remarkable results.",
      bullets: [
        "#1 New York Times Bestseller translated into 50+ languages",
        "Actionable Four Laws of Behavior Change framework",
        "Practical templates for habit stacking and environment design"
      ],
      specs: { "Pages": "320 Pages", "Format": "Hardcover", "Publisher": "Avery", "Language": "English" }
    },
    {
      id: 20,
      name: "Designing Data-Intensive Applications by Martin Kleppmann",
      brand: "O'Reilly Media",
      category: "Books",
      price: 42.50,
      originalPrice: 59.99,
      rating: 4.9,
      reviewsCount: 6150,
      popularity: 89,
      image: "assets/images/prod-20.svg",
      badge: "Top Rated",
      prime: true,
      deliveryDays: 2,
      stock: 38,
      variants: ["Paperback"],
      description: "The definitive guide to reliable, scalable, and maintainable distributed systems — essential reading for software engineers and system architects.",
      bullets: [
        "Deep dive into replication, partitioning, transactions, and consensus",
        "Compares relational, document, and graph data models clearly",
        "Covers batch and stream processing architectures in production"
      ],
      specs: { "Pages": "616 Pages", "Format": "Paperback", "Publisher": "O'Reilly Media", "ISBN": "978-1449373320" }
    },
    {
      id: 21,
      name: "Clean Code: A Handbook of Agile Software Craftsmanship",
      brand: "Pearson",
      category: "Books",
      price: 36.99,
      originalPrice: 49.99,
      rating: 4.7,
      reviewsCount: 9420,
      popularity: 82,
      image: "assets/images/prod-21.svg",
      badge: "",
      prime: true,
      deliveryDays: 2,
      stock: 52,
      variants: ["Paperback"],
      description: "Robert C. Martin presents foundational principles, patterns, and real-world refactoring case studies that transform messy code into clean, maintainable software.",
      bullets: [
        "Learn how to tell good code from bad code and write readable functions",
        "Practical guidance on unit testing, error handling, and concurrency",
        "Includes step-by-step refactoring walkthroughs"
      ],
      specs: { "Pages": "464 Pages", "Author": "Robert C. Martin", "Publisher": "Pearson", "Language": "English" }
    },
    {
      id: 22,
      name: "The Psychology of Money by Morgan Housel",
      brand: "Harriman House",
      category: "Books",
      price: 14.99,
      originalPrice: 22.99,
      rating: 4.8,
      reviewsCount: 64200,
      popularity: 93,
      image: "assets/images/prod-22.svg",
      badge: "Amazon's Choice",
      prime: true,
      deliveryDays: 1,
      stock: 95,
      variants: ["Paperback", "Hardcover"],
      description: "Timeless lessons on wealth, greed, and happiness. Nineteen short stories exploring the strange ways people think about money and how to make smarter financial choices.",
      bullets: [
        "International bestseller with over 5 million copies in print",
        "Explains compounding, margin of safety, and behavioral finance simply",
        "Concise, engaging chapters ideal for daily reading"
      ],
      specs: { "Pages": "256 Pages", "Format": "Paperback", "Publisher": "Harriman House", "Language": "English" }
    },
    {
      id: 23,
      name: "CeraVe Hydrating Facial Cleanser with Hyaluronic Acid (16 fl oz)",
      brand: "CeraVe",
      category: "Beauty",
      price: 15.97,
      originalPrice: 19.99,
      rating: 4.8,
      reviewsCount: 91300,
      popularity: 97,
      image: "assets/images/prod-23.svg",
      badge: "Best Seller",
      prime: true,
      deliveryDays: 1,
      stock: 110,
      variants: ["16 fl oz Pump", "12 fl oz"],
      description: "Developed with dermatologists, this gentle non-foaming cleanser removes dirt and makeup while restoring the skin's protective barrier with 3 essential ceramides.",
      bullets: [
        "Formulated with Ceramides 1, 3, 6-II and Hyaluronic Acid",
        "MVE Delivery Technology releases moisturizing ingredients for 24 hours",
        "Fragrance-free, paraben-free, non-comedogenic, and NEA accepted"
      ],
      specs: { "Size": "16 fl oz (473 ml)", "Skin Type": "Normal to Dry", "Fragrance": "Fragrance-Free", "Key Active": "Ceramides + HA" }
    },
    {
      id: 24,
      name: "La Roche-Posay Anthelios Melt-In Milk Sunscreen SPF 60",
      brand: "La Roche-Posay",
      category: "Beauty",
      price: 26.99,
      originalPrice: 35.99,
      rating: 4.7,
      reviewsCount: 19800,
      popularity: 88,
      image: "assets/images/prod-24.svg",
      badge: "Amazon's Choice",
      prime: true,
      deliveryDays: 1,
      stock: 64,
      variants: ["5 fl oz Face & Body"],
      description: "Broad-spectrum SPF 60 protection with Cell-Ox Shield antioxidant technology. Fast-absorbing velvety texture leaves zero white cast on face or body.",
      bullets: [
        "Water resistant for up to 80 minutes",
        "Oxybenzone-free and octinoxate-free lightweight formula",
        "Dermatologist tested for sensitive skin"
      ],
      specs: { "SPF": "SPF 60 Broad Spectrum", "Volume": "5.0 fl oz", "Finish": "Velvety Matte", "Water Resistant": "80 Minutes" }
    },
    {
      id: 25,
      name: "Dyson Supersonic Hair Dryer with Intelligent Heat Control",
      brand: "Dyson",
      category: "Beauty",
      price: 379.99,
      originalPrice: 429.99,
      rating: 4.8,
      reviewsCount: 12450,
      popularity: 91,
      image: "assets/images/prod-25.svg",
      badge: "Limited Deal",
      prime: true,
      deliveryDays: 2,
      stock: 15,
      variants: ["Fuchsia / Iron", "Prussian Blue / Copper"],
      description: "Engineered to protect hair from extreme heat damage while delivering ultra-fast drying and precision styling with 5 magnetic attachments.",
      bullets: [
        "Air Multiplier technology produces high-velocity controlled airflow",
        "Measures air temperature 40 times per second to prevent heat damage",
        "Includes Flyaway, Diffuser, Styling Concentrator & Gentle Air attachments"
      ],
      specs: { "Power": "1600 Watts", "Speed Settings": "3 Precision Speeds", "Heat Settings": "4 + Cold Shot", "Cord Length": "9 ft" }
    },
    {
      id: 26,
      name: "Garmin Forerunner 265 AMOLED GPS Running Smartwatch",
      brand: "Garmin",
      category: "Sports",
      price: 399.99,
      originalPrice: 449.99,
      rating: 4.8,
      reviewsCount: 3640,
      popularity: 89,
      image: "assets/images/prod-26.svg",
      badge: "Top Rated",
      prime: true,
      deliveryDays: 1,
      stock: 21,
      variants: ["46mm Black/Aqua", "42mm Whitestone"],
      description: "Train brilliantly with a vibrant AMOLED touchscreen, multi-band GNSS accuracy, Training Readiness score, and up to 13 days of battery life.",
      bullets: [
        "Morning Report summarizes sleep, recovery, HRV status & workout suggestions",
        "Dual-frequency multi-band GPS for pinpoint pace and distance tracking",
        "Built-in music storage for Spotify, Amazon Music & Deezer offline playback"
      ],
      specs: { "Display": "1.3\" AMOLED", "Battery": "13 Days Smartwatch", "Water Rating": "5 ATM", "Weight": "47 g" }
    },
    {
      id: 27,
      name: "Bowflex SelectTech 552 Adjustable Dumbbells (Pair, 5–52.5 lbs)",
      brand: "Bowflex",
      category: "Sports",
      price: 349.00,
      originalPrice: 429.00,
      rating: 4.8,
      reviewsCount: 24700,
      popularity: 94,
      image: "assets/images/prod-27.svg",
      badge: "Best Seller",
      prime: true,
      deliveryDays: 3,
      stock: 12,
      variants: ["Pair (5–52.5 lbs)"],
      description: "Replaces 15 sets of weights in the footprint of a single pair. Turn the smooth selection dial to adjust from 5 to 52.5 lbs in 2.5 lb increments.",
      bullets: [
        "15 weight settings per dumbbell from 5 to 52.5 lbs",
        "Quiet molded plates won't clang or scratch home floors",
        "Includes heavy-duty storage trays for effortless pick-up"
      ],
      specs: { "Weight Range": "5–52.5 lbs each", "Increments": "2.5 lbs (up to 25)", "Included": "Pair + 2 Trays", "Warranty": "2 Years" }
    },
    {
      id: 28,
      name: "Manduka PRO Yoga Mat 6mm High-Density Cushion (71-Inch)",
      brand: "Manduka",
      category: "Sports",
      price: 118.00,
      originalPrice: 138.00,
      rating: 4.7,
      reviewsCount: 5120,
      popularity: 80,
      image: "assets/images/prod-28.svg",
      badge: "",
      prime: true,
      deliveryDays: 2,
      stock: 33,
      variants: ["71\" Deep Purple", "71\" Charcoal"],
      description: "Ultra-dense 6mm cushioning provides unmatched joint protection and stability on any surface, backed by a lifetime guarantee.",
      bullets: [
        "Closed-cell hygienic surface blocks moisture and sweat absorption",
        "Dot-pattern bottom grips hardwood, tile, or carpet without slipping",
        "OEKO-TEX certified emission-free manufacturing in Germany"
      ],
      specs: { "Thickness": "6 mm", "Dimensions": "71\" x 26\"", "Weight": "7.5 lbs", "Material": "High-Density PVC" }
    },
    {
      id: 29,
      name: "PlayStation 5 Slim Console (1TB SSD, Disc Edition)",
      brand: "Sony",
      category: "Gaming",
      price: 449.99,
      originalPrice: 499.99,
      rating: 4.9,
      reviewsCount: 28900,
      popularity: 99,
      image: "assets/images/prod-29.svg",
      badge: "Best Seller",
      prime: true,
      deliveryDays: 1,
      stock: 17,
      variants: ["1TB Disc Edition", "1TB Digital Edition"],
      description: "Experience lightning-fast loading with an ultra-high-speed 1TB SSD, ray-traced 4K gaming up to 120fps, Tempest 3D AudioTech, and the DualSense wireless controller.",
      bullets: [
        "30% smaller slim chassis with 1TB internal NVMe SSD storage",
        "DualSense controller haptic feedback and adaptive triggers included",
        "Supports 4K Blu-ray discs and backward compatibility with PS4 library"
      ],
      specs: { "Storage": "1 TB Custom SSD", "Output": "Up to 4K 120Hz / 8K", "Drive": "Ultra HD Blu-ray", "Controller": "1x DualSense" }
    },
    {
      id: 30,
      name: "Razer BlackWidow V4 Pro Mechanical Gaming Keyboard (RGB)",
      brand: "Razer",
      category: "Gaming",
      price: 179.99,
      originalPrice: 229.99,
      rating: 4.6,
      reviewsCount: 3740,
      popularity: 86,
      image: "assets/images/prod-30.svg",
      badge: "Limited Deal",
      prime: true,
      deliveryDays: 1,
      stock: 29,
      variants: ["Green Clicky Switch", "Yellow Linear Switch"],
      description: "Full-featured mechanical battle station keyboard with Razer Command Dial, 8 dedicated macro keys, per-key Chroma RGB underglow, and plush magnetic wrist rest.",
      bullets: [
        "Doubleshot ABS keycaps and 5052 aluminum alloy top plate",
        "Programmable Command Dial + dedicated media roller for instant control",
        "8000Hz HyperPolling wired response for zero-latency competitive play"
      ],
      specs: { "Switches": "Razer Mechanical Gen-3", "Polling Rate": "8000 Hz", "Lighting": "Per-Key Razer Chroma RGB", "Connectivity": "Detachable USB-C" }
    }
  ];

  // =========================================================================
  // UTILITY HELPERS
  // =========================================================================

  function formatPrice(value) {
    const num = Number(value) || 0;
    return "$" + num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function getDiscountPercent(product) {
    if (!product || !product.originalPrice || product.originalPrice <= product.price) return 0;
    return Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
  }

  function getProductById(id) {
    const numId = Number(id);
    return PRODUCTS.find((p) => p.id === numId) || null;
  }

  function renderStars(rating) {
    const full = Math.floor(rating);
    const half = rating - full >= 0.35 ? 1 : 0;
    const empty = 5 - full - half;
    return "★".repeat(full) + (half ? "☆" : "") + "☆".repeat(empty);
  }

  function getDeliveryDateText(days) {
    const isPrime = localStorage.getItem("amz_prime") === "true";
    const effectiveDays = isPrime ? Math.max(1, days - 1) : days;
    const d = new Date();
    d.setDate(d.getDate() + effectiveDays);
    const formatted = d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
    return effectiveDays <= 1 ? `Tomorrow, ${formatted}` : formatted;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderProductCard(product) {
    const discount = getDiscountPercent(product);
    const isWishlisted = window.Store.wishlist ? window.Store.wishlist.has(product.id) : false;
    const detailUrl = `product-details.html?id=${product.id}`;

    let badgeHtml = "";
    if (product.badge === "Best Seller") {
      badgeHtml = `<span class="badge-bestseller">Best Seller</span>`;
    } else if (product.badge === "Amazon's Choice") {
      badgeHtml = `<span class="badge-choice">Amazon's <span>Choice</span></span>`;
    } else if (product.badge === "Limited Deal" || discount >= 20) {
      badgeHtml = `<span class="badge-deal">${discount > 0 ? discount + "% off" : "Limited Deal"}</span>`;
    } else if (product.badge) {
      badgeHtml = `<span class="badge-choice">${escapeHtml(product.badge)}</span>`;
    }

    return `
      <article class="product-card" data-product-id="${product.id}">
        <div class="product-card-top-bar">
          ${badgeHtml}
          <button
            type="button"
            class="wishlist-icon-btn ${isWishlisted ? "active" : ""}"
            data-wishlist-toggle="${product.id}"
            aria-label="${isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}"
            aria-pressed="${isWishlisted ? "true" : "false"}"
            title="${isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="${isWishlisted ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
          </button>
        </div>

        <a href="${detailUrl}" class="product-img-link">
          <img src="${product.image}" alt="${escapeHtml(product.name)}" loading="lazy" />
        </a>

        <div class="product-brand">${escapeHtml(product.brand)}</div>
        <a href="${detailUrl}" class="product-title" title="${escapeHtml(product.name)}">${escapeHtml(product.name)}</a>

        <div class="rating-row">
          <span class="stars" aria-label="${product.rating} out of 5 stars">${renderStars(product.rating)}</span>
          <span class="rating-score">${product.rating.toFixed(1)}</span>
          <span class="review-count">(${product.reviewsCount.toLocaleString()})</span>
        </div>

        <div class="price-row">
          <span class="price-current">${formatPrice(product.price)}</span>
          ${product.originalPrice > product.price ? `<span class="price-original">${formatPrice(product.originalPrice)}</span>` : ""}
          ${discount > 0 ? `<span class="price-discount">(${discount}% off)</span>` : ""}
        </div>

        <div class="delivery-info">
          ${product.prime ? `<span class="prime-badge"><span class="prime-check">&#10003;</span>prime</span> ` : ""}
          FREE delivery <strong>${getDeliveryDateText(product.deliveryDays)}</strong>
        </div>

        <div class="product-card-actions">
          <button type="button" class="btn btn-primary btn-sm btn-block" data-add-to-cart="${product.id}">
            Add to Cart
          </button>
        </div>
      </article>
    `;
  }

  window.Store = window.Store || {};
  Object.assign(window.Store, {
    CATEGORIES,
    PRODUCTS,
    formatPrice,
    getDiscountPercent,
    getProductById,
    renderStars,
    getDeliveryDateText,
    escapeHtml,
    renderProductCard
  });
})();
