// Single source of truth for Kota Swaad's 19-shop catalog, unified pricing,
// delivery fees, and server-side order total calculation.
// Shared by server/index.js (authoritative pricing) and src/KotaSwaad.jsx (UI).

const RAW_SHOPS = [
  {
    id: "jai-ambe",
    name: "Jai Ambe Namkeen & Kachori",
    rating: 4.3, reviews: "2.9K", price: "₹1–200", category: "Snack bar",
    location: "Mahaveer Nagar III Cir", quote: "Famous place for namkeen and kachori — location, eat and enjoy.",
    tags: ["Delivery"],
    photo: "/shops/jai-ambe.jpg",
    products: [
      { name: "Pyaz Kachori", unit: "1 pc", price: 40 },
      { name: "Mawa Kachori", unit: "1 pc", price: 65 },
      { name: "Dal Kachori", unit: "1 pc", price: 35 },
      { name: "Samosa", unit: "1 pc", price: 25 },
      { name: "Bikaneri Bhujia", unit: "250g", price: 150 },
      { name: "Mix Namkeen", unit: "250g", price: 135 },
      { name: "Boondi Namkeen", unit: "250g", price: 115 },
      { name: "Khatta Meetha", unit: "250g", price: 110 },
      { name: "Lahsun Sev", unit: "250g", price: 150 },
      { name: "Kaju Mixture", unit: "250g", price: 190 },
      { name: "Khaman Dhokla", unit: "250g", price: 170 },
      { name: "Disco Moong Papad", unit: "1 pc", price: 170 },
      { name: "Fiki Papdi", unit: "250g", price: 150 },
      { name: "Nylon Sev", unit: "250g", price: 150 },
      { name: "Laung Sev", unit: "250g", price: 170 },
      { name: "Bikaneri Sev", unit: "250g", price: 170 },
      { name: "Charki Papdi", unit: "250g", price: 170 },
      { name: "Gathiya", unit: "250g", price: 150 },
      { name: "Mota Sev", unit: "250g", price: 170 },
      { name: "Sev Boondi", unit: "250g", price: 170 },
      { name: "Pudina Sev", unit: "250g", price: 170 },
      { name: "Ratlami Sev", unit: "250g", price: 170 },
      { name: "Aloo Bhujiya", unit: "250g", price: 170 },
      { name: "Cornflakes Mixture", unit: "250g", price: 170 },
      { name: "Navratan Mixture", unit: "250g", price: 190 },
      { name: "Baarik Mixture", unit: "250g", price: 170 },
      { name: "Kaju Cornflakes", unit: "250g", price: 190 },
      { name: "Ambe Mixture", unit: "250g", price: 170 },
      { name: "Hing Mixture", unit: "250g", price: 190 },
      { name: "Khaata Meetha", unit: "250g", price: 170 },
      { name: "Golden Mixture", unit: "250g", price: 170 },
      { name: "Soya Stick", unit: "250g", price: 150 },
      { name: "Bhakarwadi", unit: "250g", price: 135 },
      { name: "Kota Kachori (Pack of 1)", unit: "1 pc", price: 35 },
      { name: "Dry Mini Samosa", unit: "200g", price: 180 },
      { name: "Dry Mini Kachori", unit: "200g", price: 180 },
      { name: "Samosa (Pack)", unit: "250g pack", price: 170 },
      { name: "Kota Kachori (250g Pack)", unit: "250g pack", price: 170 },
      { name: "Ambe Best Sellers Pack of 3", unit: "3 x 250g", price: 505 },
      { name: "Khatta Meetha Pudina", unit: "250g", price: 170 },
      { name: "Falahari Spicy Mixture", unit: "250g", price: 170 },
      { name: "Sabudana Falhari", unit: "250g", price: 170 },
      { name: "Falhari Laacha", unit: "250g", price: 170 },
      { name: "Dal Moth", unit: "250g", price: 170 },
      { name: "Masala Nukti", unit: "250g", price: 150 },
      { name: "Pudina Dal", unit: "250g", price: 170 },
      { name: "Chana Dal", unit: "250g", price: 170 },
      { name: "Masala Peanuts Tasty", unit: "250g", price: 170 },
      { name: "Masala Peanuts", unit: "250g", price: 170 },
      { name: "Moong Mogar", unit: "250g", price: 170 },
      { name: "Chana Masala", unit: "250g", price: 170 },
      { name: "Plain Boondi", unit: "250g", price: 150 },
      { name: "Falhari Salted Peanuts", unit: "250g", price: 170 },
      { name: "Chana Jor Garam", unit: "250g", price: 170 },
      { name: "Ajwain Mathri", unit: "250g", price: 150 },
      { name: "Methi Mathri", unit: "250g", price: 170 },
      { name: "Masala Kaju", unit: "250g", price: 170 },
      { name: "Namak Para", unit: "250g", price: 170 },
    ],
  },
  {
    id: "bhilwara",
    name: "Bhilwara Kachori & Namkin Bhandar",
    rating: 4.3, reviews: "524", price: "₹1–200", category: "Breakfast",
    location: "Kota, Rajasthan", quote: "Very delicious kachori and samosa — must try.",
    tags: [],
    products: [
      { name: "Dal Kachori", unit: "1 pc", price: 35 },
      { name: "Khasta Kachori", unit: "1 pc", price: 40 },
      { name: "Samosa", unit: "1 pc", price: 25 },
      { name: "Mirchi Vada", unit: "1 pc", price: 25 },
      { name: "Aloo Bhujia", unit: "250g", price: 130 },
      { name: "Moong Dal Namkeen", unit: "250g", price: 145 },
      { name: "Poha", unit: "1 plate", price: 50 },
      { name: "Kachori Chaat", unit: "1 plate", price: 80 },
      { name: "Laung Ke Sev", unit: "250g", price: 170 },
      { name: "Barik Sev (Lite Spices)", unit: "250g", price: 150 },
      { name: "Podina Ke Sev", unit: "250g", price: 170 },
      { name: "Aalu Ke Sev", unit: "250g", price: 170 },
      { name: "Delhi Mixture 1 (Spice Corn Flakes)", unit: "250g", price: 170 },
      { name: "Delhi Mixture 2 (Sweet & Sour Corn Flakes)", unit: "250g", price: 170 },
      { name: "Dal Moth", unit: "250g", price: 170 },
      { name: "Hing Dal", unit: "250g", price: 170 },
      { name: "Peanuts", unit: "250g", price: 170 },
      { name: "Coated Peanuts", unit: "250g", price: 170 },
      { name: "Kadak Sev", unit: "250g", price: 170 },
      { name: "Papari (With Rich Spices)", unit: "250g", price: 170 },
      { name: "Kota Mixture", unit: "250g", price: 170 },
      { name: "Papari (Lite Salted)", unit: "250g", price: 150 },
      { name: "Lahsun Ke Sev", unit: "250g", price: 150 },
      { name: "Aalu Papari", unit: "250g", price: 170 },
      { name: "Mathari (Lite Salted)", unit: "250g", price: 150 },
      { name: "Masala Kaju", unit: "250g", price: 170 },
      { name: "Dry Kachori", unit: "200g", price: 180 },
      { name: "Dry Samosa", unit: "200g", price: 180 },
      { name: "Falhari Mixture (Spices)", unit: "250g", price: 170 },
      { name: "Falhari Mixture (Sweet And Sour)", unit: "250g", price: 170 },
      { name: "Bhakhawadi", unit: "250g", price: 135 },
    ],
  },
  {
    id: "ratan-kachori",
    name: "Ratan Kachori Sweets and Namkeen",
    rating: 4.0, reviews: "206", price: "₹1–200", category: "Fast Food",
    location: "Opposite Indian Oil petrol pump", quote: "Kerbside pickup available.",
    tags: ["Kerbside pickup"],
    products: [
      { name: "Pyaz Kachori", unit: "1 pc", price: 40 },
      { name: "Mawa Kachori", unit: "1 pc", price: 65 },
      { name: "Samosa", unit: "1 pc", price: 25 },
      { name: "Ratlami Sev", unit: "250g", price: 135 },
      { name: "Chana Jor", unit: "250g", price: 110 },
    ],
  },
  {
    id: "jain-namkeen",
    name: "Jain Namkeen Bhandar",
    rating: 4.2, reviews: "111", category: "Sweet shop",
    location: "4RWR+Q3X, Kota", quote: "Neighbourhood favourite for pure-veg namkeen.",
    tags: ["Delivery"],
    products: [
      { name: "Dal Moth", unit: "250g", price: 130 },
      { name: "Mathri", unit: "250g", price: 115 },
      { name: "Navratan Mixture", unit: "250g", price: 145 },
      { name: "Sev", unit: "250g", price: 105 },
    ],
  },
  {
    id: "jodhpur-namkeen",
    name: "Jodhpur Namkeen",
    rating: 4.2, reviews: "1.5K", price: "₹1–200", category: "Fast Food",
    location: "Kotri Rd", quote: "Best original kachori shop in Kota, truly tasty.",
    tags: [],
    products: [
      { name: "Mawa Kachori", unit: "1 pc", price: 80 },
      { name: "Pyaz Kachori", unit: "1 pc", price: 40 },
      { name: "Moong Dal Kachori", unit: "1 pc", price: 50 },
      { name: "Namkeen Mixture", unit: "250g", price: 135 },
      { name: "Sev", unit: "250g", price: 110 },
      { name: "Aloo Bhujia", unit: "250g", price: 130 },
      { name: "Boondi Namkeen", unit: "250g", price: 115 },
      { name: "Badam Maida Kaju", unit: "250g", price: 195, desc: "Crisp, cashew-shaped maida bites with a light savoury seasoning." },
      { name: "Bakharvadi", unit: "250g", price: 195, desc: "Crisp rolled snack with a sweet, tangy and spiced filling of tamarind, sesame and coconut." },
      { name: "Chakli", unit: "250g", price: 195, desc: "Crunchy spiral snack made with rice and gram flour, seasoned with savoury spices." },
      { name: "Kadke", unit: "250g", price: 195, desc: "Thin, crisp salted crackers with a clean savoury crunch." },
      { name: "Laung Sev", unit: "250g", price: 170, desc: "Crisp gram-flour sev seasoned with warm laung notes for a distinctive savoury bite." },
      { name: "Mathri Combo", unit: "3 x 250g", price: 300, desc: "An assorted pack of crisp mathri varieties, ideal for sharing or tea time." },
      { name: "Mathri Gol", unit: "250g", price: 170, desc: "Round, flaky mathri with a crisp texture and mild savoury seasoning." },
      { name: "Namak Para", unit: "250g", price: 170, desc: "Crisp, salted flour bites with a light savoury flavour; a timeless tea-time snack." },
      { name: "Namkeen Boondi", unit: "250g", price: 155, desc: "Tiny, crisp gram-flour pearls lightly seasoned with savoury spices." },
      { name: "Ratlami Sev", unit: "250g", price: 170, desc: "Bold, crunchy Ratlami-style sev with a robust, spicy masala." },
      { name: "Salted Wafers", unit: "250g", price: 195, desc: "Thin, crisp potato wafers finished with just the right touch of salt." },
      { name: "Sev Combo", unit: "3 x 250g", price: 300, desc: "An assorted pack of crunchy sev varieties with different savoury spice profiles." },
      { name: "Falhari Sabudana", unit: "250g", price: 105, desc: "A light, crunchy sabudana-based falhari mix with a mild savoury seasoning." },
      { name: "Sada Khaman Dhokla", unit: "250g", price: 90, desc: "Soft, fluffy steamed khaman made from gram flour and finished with a light savoury tempering." },
    ],
  },
  {
    id: "ratlami",
    name: "Ratlami Namkeens",
    rating: 4.3, reviews: "700", price: "₹1–200", category: "Fast Food",
    location: "Jhalawar Road", quote: "Fresh batches of kachori and samosas every time.",
    tags: ["Delivery"],
    products: [
      { name: "Ratlami Sev", unit: "250g", price: 145 },
      { name: "Pyaz Kachori", unit: "1 pc", price: 40 },
      { name: "Mawa Kachori", unit: "1 pc", price: 70 },
      { name: "Samosa", unit: "1 pc", price: 25 },
      { name: "Mixture", unit: "250g", price: 135 },
      { name: "Aloo Bhujia", unit: "250g", price: 130 },
      { name: "Dal Moth", unit: "250g", price: 130 },
    ],
  },
  {
    id: "suwalal-ji",
    name: "Suwalal Ji Ki Kachori",
    rating: 4.0, reviews: "1.4K", price: "₹1–200", category: "Fast Food",
    location: "4RXR+X6R, C-1, DAV School Rd", quote: "All types of namkeen available here.",
    tags: [],
    products: [
      { name: "Mawa Kachori", unit: "1 pc", price: 65 },
      { name: "Pyaz Kachori", unit: "1 pc", price: 40 },
      { name: "Dal Kachori", unit: "1 pc", price: 35 },
      { name: "Aloo Bhujia", unit: "250g", price: 130 },
      { name: "Namkeen Assortment", unit: "500g", price: 255 },
      { name: "Moong Dal Namkeen", unit: "250g", price: 145 },
      { name: "Boondi Namkeen", unit: "250g", price: 115 },
    ],
  },
  {
    id: "kamal-namkeen",
    name: "Kamal Namkeen Gumanpura",
    rating: 4.5, reviews: "94", category: "Food manufacturer",
    location: "9-10, Gumanpura Rd", quote: "Bulk & retail packs, made fresh daily.",
    tags: ["Kerbside pickup"],
    products: [
      { name: "Bikaneri Bhujia", unit: "500g", price: 275 },
      { name: "Moong Dal", unit: "500g", price: 255 },
      { name: "Aloo Bhujia", unit: "500g", price: 235 },
      { name: "Ratlami Sev", unit: "500g", price: 260 },
      { name: "Navratan Mixture", unit: "500g", price: 280 },
      { name: "Mix Namkeen", unit: "1kg", price: 475 },
      { name: "Gift Hamper (5 items)", unit: "1 box", price: 1100 },
    ],
  },
  {
    id: "jai-jinendra",
    name: "Jai Jinendra Sweets And Namkeen",
    rating: 4.0, reviews: "1.7K", category: "Indian sweets shop",
    location: "Aerodrome Circle, Jhalawar Road", quote: "One-stop for sweets, namkeen and snacks.",
    tags: ["In-store", "Delivery"],
    products: [
      { name: "Namkeen Mixture", unit: "250g", price: 130 },
      { name: "Pyaz Kachori", unit: "1 pc", price: 40 },
      { name: "Sandwich Dhokla", unit: "4 pc", price: 105 },
      { name: "Hara Chana", unit: "250g", price: 120 },
      { name: "Falahaari Kappa Waffers (Kali Mirch)", unit: "250g", price: 80, desc: "Falahaari (fasting-friendly)." },
      { name: "Pudina Dal", unit: "250g", price: 110 },
      { name: "Methi Mathri", unit: "250g", price: 120 },
      { name: "Namak Para", unit: "250g", price: 120 },
      { name: "Mogar Dal", unit: "250g", price: 120 },
      { name: "Dry Khichdi", unit: "250g", price: 130, desc: "Falahaari (fasting-friendly)." },
      { name: "Aloo Chivda", unit: "250g", price: 145, desc: "Falahaari (fasting-friendly)." },
      { name: "Banana Waffers", unit: "250g", price: 80, desc: "Falahaari (fasting-friendly)." },
      { name: "Fiki Papdi", unit: "250g", price: 110 },
      { name: "Maida Lovely", unit: "250g", price: 120 },
      { name: "Alu Wafers", unit: "200g", price: 55 },
      { name: "Punjabi Mixture", unit: "250g", price: 110 },
      { name: "Kota Mixture", unit: "250g", price: 110, desc: "Spicy, yet finger-licking kota mixture — perfect for those who love spicy snack items!" },
      { name: "Dilli Mixture", unit: "250g", price: 185 },
      { name: "Chatora Wafers", unit: "70g", price: 55, desc: "Falahaari (fasting-friendly)." },
      { name: "Rajasthani Mixture", unit: "250g", price: 110 },
      { name: "Palak Katlas", unit: "250g", price: 110 },
      { name: "Laung Sev", unit: "250g", price: 110 },
      { name: "Kaju Mixture", unit: "250g", price: 185 },
      { name: "Madrasi Mixture", unit: "250g", price: 110 },
      { name: "Charka Falahaari", unit: "250g", price: 145, desc: "Falahaari (fasting-friendly)." },
      { name: "Methi Katlas", unit: "250g", price: 110 },
      { name: "Falahaari Kappa Waffers (Masala)", unit: "250g", price: 80, desc: "Falahaari (fasting-friendly)." },
      { name: "Charki Nukti", unit: "250g", price: 110 },
      { name: "Shakkar Santha", unit: "250g", price: 120 },
      { name: "Chatpata Mixture", unit: "250g", price: 110 },
      { name: "Lehsun Sev", unit: "250g", price: 110 },
      { name: "Special Dry Fruit Mixture", unit: "250g", price: 390 },
      { name: "Gujrati Mixture", unit: "250g", price: 105 },
      { name: "Sab Kuch Mix", unit: "250g", price: 110 },
      { name: "Falahaari Kappa Waffers (Podina)", unit: "250g", price: 80, desc: "Falahaari (fasting-friendly)." },
      { name: "Rajgira Sev", unit: "250g", price: 145 },
      { name: "Khattha Meetha Mixture", unit: "250g", price: 110 },
      { name: "Falahari Dana", unit: "250g", price: 130, desc: "Falahaari (fasting-friendly)." },
      { name: "Sankhe", unit: "250g", price: 120 },
      { name: "Mini Samosa", unit: "250g", price: 120 },
      { name: "Dhoodh Sev", unit: "250g", price: 110 },
      { name: "Mini Kachori", unit: "250g", price: 120 },
      { name: "Bhakar Wadi", unit: "250g", price: 130 },
      { name: "Triple Laung Sev", unit: "250g", price: 130 },
      { name: "Aloo Bhujiya", unit: "250g", price: 120 },
      { name: "Ujjaini Sev", unit: "250g", price: 110 },
      { name: "Barik Sev", unit: "250g", price: 110 },
      { name: "Mini Karela", unit: "250g", price: 120 },
      { name: "Gol Mathri", unit: "250g", price: 120 },
      { name: "Falahaari Mathri", unit: "400g", price: 235, desc: "Falahaari (fasting-friendly)." },
      { name: "Zero No. Sev", unit: "250g", price: 110 },
      { name: "Heeng Mogar", unit: "250g", price: 155 },
      { name: "Rajgira Sabudana Mix", unit: "250g", price: 145, desc: "Falahaari (fasting-friendly)." },
      { name: "Sabudana Falahari", unit: "250g", price: 130, desc: "Falahaari (fasting-friendly)." },
      { name: "Aloo Palak Bhujia", unit: "250g", price: 120 },
      { name: "Ratlami Sev", unit: "250g", price: 110 },
      { name: "Tasty", unit: "250g", price: 110 },
      { name: "Hara Moong", unit: "250g", price: 110 },
      { name: "Cornflakes Mixture", unit: "250g", price: 90 },
      { name: "Rajgira Bhujiya", unit: "250g", price: 145 },
      { name: "Special Falahaari Mixture", unit: "250g", price: 235, desc: "Falahaari (fasting-friendly)." },
      { name: "Chana Masala Dal", unit: "250g", price: 110 },
      { name: "Moong Mixture", unit: "250g", price: 110 },
      { name: "Dal Moth", unit: "250g", price: 105 },
      { name: "Kadak Sev", unit: "250g", price: 110 },
      { name: "Aloo Podina Bhujia", unit: "250g", price: 120 },
      { name: "Khasta Mathri", unit: "400g", price: 165 },
      { name: "Rassi Bal", unit: "250g", price: 130 },
      { name: "Kali Mirch Para", unit: "250g", price: 120 },
      { name: "Aloo Stick", unit: "250g", price: 120, desc: "Falahaari (fasting-friendly)." },
      { name: "Chapta Chana", unit: "250g", price: 110 },
      { name: "Charki Papdi", unit: "250g", price: 110 },
      { name: "Lal Chana", unit: "250g", price: 130 },
      { name: "Maida Kaju", unit: "250g", price: 120 },
      { name: "Paudina Sev", unit: "250g", price: 110 },
      { name: "Badam Laccha", unit: "250g", price: 235, desc: "Falahaari (fasting-friendly)." },
      { name: "Fiki Nukti", unit: "250g", price: 110 },
      { name: "Mini Bhakar Wadi", unit: "250g", price: 70 },
      { name: "Shakkar Para", unit: "250g", price: 120 },
      { name: "Aloo Pineapple Bhujia", unit: "250g", price: 120 },
      { name: "Kaju Fry", unit: "100g", price: 220, desc: "Falahaari (fasting-friendly)." },
      { name: "Kela Wafers", unit: "250g", price: 80 },
    ],
  },
  {
    id: "suwalal-store",
    name: "Suwalal Kachori Samosa Store",
    rating: 4.2, reviews: "1K", price: "₹1–200", category: "Breakfast",
    location: "5VC2+FQ9, Kota", quote: "Menu highlight: namkeen.",
    tags: [],
    products: [
      { name: "Pyaz Kachori", unit: "1 pc", price: 40 },
      { name: "Samosa", unit: "1 pc", price: 25 },
      { name: "Aloo Tikki", unit: "1 pc", price: 35 },
      { name: "Namkeen", unit: "250g", price: 115 },
      { name: "Sev", unit: "250g", price: 105 },
      { name: "Mathri", unit: "250g", price: 110 },
    ],
  },
  {
    id: "shantinath",
    name: "Shantinath Namkeens",
    rating: 5.0, reviews: "10", category: "Indian sweets shop",
    location: "3 P, 61, Santoshi Nagar Circle", quote: "Namkeen quality is superb and rate is best.",
    tags: [],
    products: [
      { name: "Dal Moth", unit: "250g", price: 115 },
      { name: "Mathri", unit: "250g", price: 110 },
      { name: "Moong Dal Namkeen", unit: "250g", price: 135 },
      { name: "Falahari Mixture", unit: "250g", price: 150 },
      { name: "Boondi Namkeen", unit: "250g", price: 110 },
    ],
  },
  {
    id: "arihant",
    name: "Arihant Namkeens",
    rating: 4.3, reviews: "73", category: "Grocery store",
    location: "Kota, Rajasthan", quote: "Everyday namkeen, grocery-store prices.",
    tags: ["Delivery"],
    products: [
      { name: "Sev", unit: "250g", price: 105 },
      { name: "Chana Jor", unit: "250g", price: 110 },
      { name: "Aloo Bhujia", unit: "250g", price: 115 },
      { name: "Moong Dal", unit: "250g", price: 130 },
      { name: "Mix Namkeen", unit: "500g", price: 220 },
    ],
  },
  {
    id: "nakoda",
    name: "Nakoda Sweets And Namkeen",
    rating: 4.6, reviews: "19", category: "Sweet shop",
    location: "Subhash Nagar circle", quote: "Kachori and sweets are too tasty and fresh.",
    tags: [],
    products: [
      { name: "Mawa Kachori", unit: "1 pc", price: 80 },
      { name: "Pyaz Kachori", unit: "1 pc", price: 40 },
      { name: "Namkeen Mixture", unit: "250g", price: 130 },
    ],
  },
  {
    id: "ratan-sweets",
    name: "Ratan Sweets Namkeen and Bakery",
    rating: 4.1, reviews: "3K", category: "Sweet shop",
    location: "Circle, near Saraswati hotel", quote: "Try their Kota kachori and namkeens.",
    tags: ["Delivery"],
    products: [
      { name: "Kota Kachori", unit: "1 pc", price: 40 },
      { name: "Mawa Kachori", unit: "1 pc", price: 70 },
      { name: "Namkeen Mix", unit: "250g", price: 135 },
    ],
  },
  {
    id: "siddharth",
    name: "Siddharth Sweets & Namkeen",
    rating: 3.5, reviews: "136", price: "₹1–200", category: "Fast Food",
    location: "23-24 Old, near Allen Safalya Road", quote: "Drive-through and no-contact delivery.",
    tags: ["Drive-through", "No-contact delivery"],
    products: [
      { name: "Pyaz Kachori", unit: "1 pc", price: 35 },
      { name: "Samosa", unit: "1 pc", price: 25 },
      { name: "Sev", unit: "250g", price: 105 },
      { name: "Boondi Namkeen", unit: "250g", price: 110 },
    ],
  },
  {
    id: "jain-kachori",
    name: "Jain Kachori",
    rating: 4.6, reviews: "16", category: "Brunch",
    location: "4RWR+R3C, Omshanti Rd", quote: "Takeaway favourite, purely vegetarian.",
    tags: ["Takeaway"],
    products: [
      { name: "Dal Kachori", unit: "1 pc", price: 35 },
      { name: "Pyaz Kachori", unit: "1 pc", price: 40 },
      { name: "Mirchi Vada", unit: "1 pc", price: 25 },
      { name: "Aloo Tikki", unit: "1 pc", price: 35 },
      { name: "Chai", unit: "1 cup", price: 20 },
    ],
  },
  {
    id: "krishna-namkeens",
    name: "Krishna Namkeens",
    rating: 4.5, reviews: "65", price: "₹1–200", category: "Fast Food",
    location: "5R8M+4P4, Tulsi Market", quote: "They make very delicious kachori.",
    tags: [],
    products: [
      { name: "Pyaz Kachori", unit: "1 pc", price: 40 },
      { name: "Mawa Kachori", unit: "1 pc", price: 65 },
      { name: "Namkeen", unit: "250g", price: 130 },
      { name: "Sev", unit: "250g", price: 105 },
      { name: "Mixture", unit: "250g", price: 115 },
    ],
  },
  {
    id: "shree-kota",
    name: "Shree Kota Namkeen Sweet Center",
    rating: 3.5, reviews: "11", category: "Indian sweets shop",
    location: "Shop No. 25, Rajiv Plaza, Vigyan Nagar", quote: "Local sweet counter with delivery.",
    tags: ["Delivery"],
    products: [
      { name: "Namkeen Mix", unit: "250g", price: 115 },
      { name: "Sev", unit: "250g", price: 105 },
    ],
  },
  {
    id: "dev-kadhi",
    name: "Dev Kadhi Kachori",
    rating: 4.4, reviews: "28", price: "₹1–200", category: "Restaurant",
    location: "Kota, Rajasthan", quote: "Cash only, vegetarian options, kids' menu.",
    tags: ["Cash only", "Vegetarian"],
    products: [
      { name: "Kadhi Kachori Thali", unit: "1 plate", price: 105 },
      { name: "Pyaz Kachori", unit: "1 pc", price: 40 },
      { name: "Dal Kachori", unit: "1 pc", price: 35 },
      { name: "Kids' Mini Thali", unit: "1 plate", price: 85 },
      { name: "Chaas", unit: "1 glass", price: 35 },
    ],
  },
];

const COMMON_NAMKEEN = [
  { name: "Mix Namkeen", unit: "250g", price: 135 },
  { name: "Boondi Namkeen", unit: "250g", price: 115 },
  { name: "Bikaneri Bhujia", unit: "250g", price: 150 },
  { name: "Aloo Bhujiya", unit: "250g", price: 170 },
  { name: "Moong Dal Namkeen", unit: "250g", price: 145 },
  { name: "Dal Moth", unit: "250g", price: 170 },
  { name: "Khatta Meetha", unit: "250g", price: 110 },
  { name: "Ratlami Sev", unit: "250g", price: 170 },
  { name: "Laung Sev", unit: "250g", price: 170 },
  { name: "Nylon Sev", unit: "250g", price: 150 },
  { name: "Pudina Sev", unit: "250g", price: 170 },
  { name: "Lahsun Sev", unit: "250g", price: 150 },
  { name: "Mota Sev", unit: "250g", price: 170 },
  { name: "Gathiya", unit: "250g", price: 150 },
  { name: "Fiki Papdi", unit: "250g", price: 150 },
  { name: "Charki Papdi", unit: "250g", price: 170 },
  { name: "Masala Peanuts", unit: "250g", price: 170 },
  { name: "Chana Dal", unit: "250g", price: 170 },
  { name: "Pudina Dal", unit: "250g", price: 170 },
  { name: "Ajwain Mathri", unit: "250g", price: 150 },
  { name: "Methi Mathri", unit: "250g", price: 170 },
  { name: "Namak Para", unit: "250g", price: 170 },
  { name: "Bhakarwadi", unit: "250g", price: 135 },
  { name: "Chana Jor Garam", unit: "250g", price: 170 },
  { name: "Cornflakes Mixture", unit: "250g", price: 170 },
  { name: "Navratan Mixture", unit: "250g", price: 190 },
  { name: "Kaju Mixture", unit: "250g", price: 190 },
  { name: "Dry Mini Kachori", unit: "200g", price: 180 },
  { name: "Dry Mini Samosa", unit: "200g", price: 180 },
];

const NAMKEEN_ALIASES = {
  "bikaneri bhujia": ["bhujia"],
  "aloo bhujiya": ["aloo bhujia", "alu bhujiya", "aloo bhujiya"],
  "moong dal namkeen": ["moong dal", "mogar dal", "moong mogar"],
  "laung sev": ["laung ke sev"],
  "lahsun sev": ["lehsun sev"],
  "pudina sev": ["paudina sev", "podina ke sev"],
  "nylon sev": ["barik sev", "barik sev (lite spices)"],
  "mota sev": ["kadak sev", "bikaneri sev"],
  "charki papdi": ["papari (with rich spices)", "aalu papari"],
  "fiki papdi": ["papari (lite salted)", "fiki nukti"],
  "masala peanuts": ["peanuts", "masala peanuts tasty", "coated peanuts"],
  "ajwain mathri": ["mathri", "mathari (lite salted)", "gol mathri"],
  "methi mathri": ["mathri", "methi katlas"],
  "cornflakes mixture": ["namkeen mixture", "mixture", "delhi mixture 1 (spice corn flakes)", "chatpata mixture", "mix namkeen", "namkeen mix", "namkeen"],
  "navratan mixture": ["namkeen mixture", "mixture", "chatpata mixture", "rajasthani mixture", "punjabi mixture", "namkeen mix", "namkeen"],
  "kaju mixture": ["namkeen mixture", "mixture", "kaju cornflakes"],
  "dal moth": ["dal moth", "hing dal"],
  "chana dal": ["chana masala", "chana masala dal"],
  "pudina dal": ["pudina dal"],
  "namak para": ["namak para", "shakkar para"],
  "bhakarwadi": ["bhakar wadi", "bakharvadi", "mini bhakar wadi"],
  "chana jor garam": ["chana jor", "chapta chana"],
  "dry mini kachori": ["dry kachori", "mini kachori"],
  "dry mini samosa": ["dry samosa", "mini samosa"],
  "khatta meetha": ["khaata meetha", "khattha meetha mixture", "delhi mixture 2 (sweet & sour corn flakes)"],
};

const STAPLE_NAMES = new Set(COMMON_NAMKEEN.map((p) => p.name.toLowerCase().trim()));

function canonicalKey(name) {
  const n = String(name || "").toLowerCase().trim();
  if (STAPLE_NAMES.has(n)) return n;
  for (const [key, aliases] of Object.entries(NAMKEEN_ALIASES)) {
    if (key === n || aliases.includes(n)) return key;
  }
  return null;
}

const MIXTURE_PRICE_OVERRIDES = {
  "namkeen mixture": 135,
  "mixture": 135,
  "namkeen mix": 135,
  "namkeen": 135,
  "chatpata mixture": 135,
};

const FRESH_ITEMS = [
  { name: "Pyaz Kachori", unit: "1 pc", price: 40 },
  { name: "Mawa Kachori", unit: "1 pc", price: 65 },
  { name: "Dal Kachori", unit: "1 pc", price: 35 },
  { name: "Khasta Kachori", unit: "1 pc", price: 40 },
  { name: "Samosa", unit: "1 pc", price: 25 },
  { name: "Mirchi Vada", unit: "1 pc", price: 25 },
  { name: "Aloo Tikki", unit: "1 pc", price: 35 },
  { name: "Kota Kachori", unit: "1 pc", price: 35 },
];

const UNIFIED_PRICE = new Map();
COMMON_NAMKEEN.forEach((p) => UNIFIED_PRICE.set(canonicalKey(p.name), { price: p.price, unit: p.unit }));
FRESH_ITEMS.forEach((p) => UNIFIED_PRICE.set(p.name.toLowerCase(), { price: p.price, unit: p.unit }));

function unifyPrices(shops) {
  return shops.map((shop) => {
    if (shop.id === "jai-ambe") return shop;
    return {
      ...shop,
      products: (shop.products || []).map((p) => {
        const n = String(p.name || "").toLowerCase().trim();
        const key = canonicalKey(n) || (UNIFIED_PRICE.has(n) ? n : null);
        const entry = key && UNIFIED_PRICE.get(key);
        if (!entry || entry.unit !== p.unit) return p;
        const target = MIXTURE_PRICE_OVERRIDES[n] != null ? MIXTURE_PRICE_OVERRIDES[n] : entry.price;
        return target !== p.price ? { ...p, price: target } : p;
      }),
    };
  });
}

function withCommonNamkeen(shops) {
  return shops.map((shop) => {
    if (["jai-ambe", "bhilwara", "ratan-kachori"].includes(shop.id)) return shop;
    const existingKeys = new Set((shop.products || []).map((p) => canonicalKey(p.name)).filter(Boolean));
    const missing = COMMON_NAMKEEN.filter((p) => {
      const key = canonicalKey(p.name);
      return !key || !existingKeys.has(key);
    });
    return { ...shop, products: [...(shop.products || []), ...missing] };
  });
}

export const SHOPS = unifyPrices(withCommonNamkeen(RAW_SHOPS));

export const SHOP_METADATA = {
  "jai-ambe": { photo: "/shops/jai-ambe.jpg", badge: "🥟 Kachori & Sev Legend", type: "kachori", neighborhood: "Mahaveer Nagar III" },
  "bhilwara": { photo: "/slides/1.jpg", badge: "🥟 Hing Dal Kachori Since 1985", type: "kachori", neighborhood: "Nayapura" },
  "ratan-kachori": { photo: "/slides/1.jpg", badge: "🥟 Kadhi Kachori Specialist", type: "kachori", neighborhood: "Station Road" },
  "jain-namkeen": { photo: "/slides/2.jpg", badge: "🥨 Spicy Ratlami & Lahsun Sev", type: "namkeen", neighborhood: "Gumanpura" },
  "jodhpur-namkeen": { photo: "/slides/2.jpg", badge: "🥨 Marwari Dalmoth & Bhujia", type: "namkeen", neighborhood: "Rampura Bazaar" },
  "ratlami": { photo: "/slides/2.jpg", badge: "🥨 Secret Clove Laung Sev", type: "namkeen", neighborhood: "Bajaj Khana" },
  "suwalal-ji": { photo: "/slides/1.jpg", badge: "⭐ Kota's #1 Most Famous Kachori", type: "kachori", neighborhood: "Rampura" },
  "kamal-namkeen": { photo: "/slides/2.jpg", badge: "🥨 Gumanpura Evening Crunch", type: "namkeen", neighborhood: "Gumanpura" },
  "jai-jinendra": { photo: "/slides/3.jpg", badge: "🍯 100% Desi Ghee Mawa Kachori", type: "sweets", neighborhood: "Chawani" },
  "suwalal-store": { photo: "/slides/1.jpg", badge: "🥟 Golden Samosa & Kachori", type: "kachori", neighborhood: "Shastri Market" },
  "shantinath": { photo: "/slides/2.jpg", badge: "🥨 Royal Khatta Meetha Mixture", type: "namkeen", neighborhood: "Gumanpura" },
  "arihant": { photo: "/slides/2.jpg", badge: "🥨 Golden Fiki Papdi & Mathri", type: "namkeen", neighborhood: "DCM Road" },
  "nakoda": { photo: "/slides/3.jpg", badge: "🍯 Royal Kaju Katli & Peda", type: "sweets", neighborhood: "Vigyan Nagar" },
  "ratan-sweets": { photo: "/slides/3.jpg", badge: "🍯 Traditional Ghewar & Malpua", type: "sweets", neighborhood: "Bhimganj Mandi" },
  "siddharth": { photo: "/slides/3.jpg", badge: "🍯 Gulab Jamun & Dal Moth", type: "sweets", neighborhood: "Talwandi" },
  "jain-kachori": { photo: "/slides/1.jpg", badge: "🥟 Morning Breakfast Hotspot", type: "kachori", neighborhood: "Dadabari" },
  "krishna-namkeens": { photo: "/slides/2.jpg", badge: "🥨 Crunchy Falahari Mixture", type: "namkeen", neighborhood: "Keshavpura" },
  "shree-kota": { photo: "/slides/3.jpg", badge: "🍯 Rasgulla & Mawa Peda", type: "sweets", neighborhood: "Station Road" },
  "dev-kadhi": { photo: "/slides/1.jpg", badge: "🥟 Signature Kadhi Kachori Thali", type: "kachori", neighborhood: "Mahaveer Nagar I" },
};

export const ENRICHED_SHOPS = SHOPS.map((s) => {
  const meta = SHOP_METADATA[s.id] || {};
  return {
    ...s,
    photo: s.photo || meta.photo || "/slides/1.jpg",
    badge: meta.badge || "Heritage Snack Counter",
    type: meta.type || "namkeen",
    neighborhood: meta.neighborhood || s.location,
  };
});

// Pricing constants used authoritatively on the server
export const DELIVERY_FEES = {
  standard: 129,
  express: 249,
};
export const COD_LIMIT = 500;
export const COD_ADVANCE_RATE = 0.3;
export const FIRST_ORDER_DISCOUNT_RATE = 0.1;
export const MAX_ITEM_QTY = 50;

// Fast server lookup: `${shopId}::${productName.toLowerCase().trim()}` -> { shopId, shopName, name, unit, price }
const PRODUCT_INDEX = new Map();
for (const shop of SHOPS) {
  for (const product of shop.products || []) {
    PRODUCT_INDEX.set(`${shop.id}::${String(product.name).toLowerCase().trim()}`, {
      shopId: shop.id,
      shopName: shop.name,
      name: product.name,
      unit: product.unit,
      price: product.price,
    });
  }
}

export function lookupCatalogItem(shopId, name) {
  const key = `${String(shopId || "").trim()}::${String(name || "").toLowerCase().trim()}`;
  return PRODUCT_INDEX.get(key) || null;
}

/**
 * Validate cart items against the server catalog and compute authoritative totals.
 * Never trusts client-sent price, shopName, subtotal, discount, deliveryFee, or total.
 */
export function calculateOrderTotals(rawItems, nationalSpeed, isFirstOrder) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new Error("Your cart is empty.");
  }
  if (rawItems.length > 100) {
    throw new Error("Too many line items in a single order.");
  }

  const normalizedItems = [];
  let subtotal = 0;

  for (const raw of rawItems) {
    const qty = Math.floor(Number(raw?.qty));
    if (!Number.isFinite(qty) || qty < 1 || qty > MAX_ITEM_QTY) {
      throw new Error(`Invalid quantity for "${raw?.name || "item"}". Must be between 1 and ${MAX_ITEM_QTY}.`);
    }
    const catalogItem = lookupCatalogItem(raw?.shopId, raw?.name);
    if (!catalogItem) {
      throw new Error(`Unknown product "${raw?.name || ""}" from shop "${raw?.shopId || ""}". Please refresh the menu and try again.`);
    }
    subtotal += catalogItem.price * qty;
    normalizedItems.push({
      shopId: catalogItem.shopId,
      shopName: catalogItem.shopName,
      name: catalogItem.name,
      unit: catalogItem.unit,
      price: catalogItem.price,
      qty,
    });
  }

  const speed = nationalSpeed === "express" ? "express" : "standard";
  const deliveryFee = DELIVERY_FEES[speed];
  const discount = isFirstOrder && subtotal > 0 ? Math.round(subtotal * FIRST_ORDER_DISCOUNT_RATE) : 0;
  const total = Math.max(0, subtotal - discount + deliveryFee);

  return {
    items: normalizedItems,
    subtotal,
    discount,
    deliveryFee,
    total,
    nationalSpeed: speed,
  };
}
