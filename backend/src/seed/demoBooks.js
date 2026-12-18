const demoBooks = [
  {
    title: 'The Seven Moons of Maali Almeida',
    author: 'Shehan Karunatilaka',
    description:
      'Booker Prize-winning novel following war photographer Maali Almeida through the afterlife in 1990 Colombo as he tries to reveal hidden photographs within seven moons.',
    category: 'Fiction',
    formats: ['Hardcover', 'Paperback', 'E-Book'],
    availableCopies: 6,
    accentColor: '#1e3a5f',
  },
  {
    title: 'Gamperaliya',
    author: 'Martin Wickramasinghe',
    description:
      'Landmark Sri Lankan novel portraying the social transformation of a traditional southern village family in Koggala at the turn of the twentieth century.',
    category: 'Fiction',
    formats: ['Paperback', 'Hardcover'],
    availableCopies: 7,
    accentColor: '#7c2d12',
  },
  {
    title: 'Madol Doova',
    author: 'Martin Wickramasinghe',
    description:
      'Beloved coming-of-age adventure following Upali Giniwella and Jinna as they run away to build a self-reliant life on a small island in Koggala Lake.',
    category: 'Fiction',
    formats: ['Paperback', 'E-Book'],
    availableCopies: 8,
    accentColor: '#166534',
  },
  {
    title: 'Funny Boy',
    author: 'Shyam Selvadurai',
    description:
      'Set in Colombo during the years leading up to 1983, this acclaimed novel traces young Arjie navigating family expectations, identity, and rising ethnic tensions.',
    category: 'Fiction',
    formats: ['Paperback', 'E-Book'],
    availableCopies: 5,
    accentColor: '#9a3412',
  },
  {
    title: 'Chinaman',
    author: 'Shehan Karunatilaka',
    description:
      'A retired sports journalist embarks on a lively quest across Sri Lanka to uncover the mystery of Pradeep Mathew, an eccentric forgotten left-arm spin bowler.',
    category: 'Fiction',
    formats: ['Hardcover', 'Paperback', 'E-Book'],
    availableCopies: 4,
    accentColor: '#1d4ed8',
  },
  {
    title: 'Anil\'s Ghost',
    author: 'Michael Ondaatje',
    description:
      'Forensic anthropologist Anil Tissera returns to Sri Lanka during the civil conflict to investigate human rights violations alongside archaeologist Sarath Diyasena.',
    category: 'Fiction',
    formats: ['Hardcover', 'Paperback'],
    availableCopies: 0,
    accentColor: '#374151',
  },
  {
    title: 'Reef',
    author: 'Romesh Gunesekera',
    description:
      'Young Triton grows up as a cook in the Colombo household of marine biologist Mister Salgado while political unrest quietly reshapes the island around them.',
    category: 'Fiction',
    formats: ['Paperback', 'E-Book'],
    availableCopies: 5,
    accentColor: '#0e7490',
  },
  {
    title: 'Island of a Thousand Mirrors',
    author: 'Nayomi Munaweera',
    description:
      'Two Sri Lankan women on opposite sides of the island\'s civil war tell intertwined stories of love, loss, resilience, and the search for home.',
    category: 'Fiction',
    formats: ['Paperback', 'Hardcover'],
    availableCopies: 4,
    accentColor: '#6d28d9',
  },
  {
    title: 'Running in the Family',
    author: 'Michael Ondaatje',
    description:
      'A vivid literary memoir and family biography blending history, anecdotes, and poetry from the author\'s return journeys to colonial and modern Ceylon.',
    category: 'Non-Fiction',
    formats: ['Hardcover', 'Paperback'],
    availableCopies: 5,
    accentColor: '#92400e',
  },
  {
    title: 'A History of Sri Lanka',
    author: 'K. M. de Silva',
    description:
      'Authoritative historical overview covering Sri Lanka from ancient Anuradhapura and Polonnaruwa kingdoms through colonial rule to post-independence politics.',
    category: 'Non-Fiction',
    formats: ['Hardcover', 'Paperback', 'E-Book'],
    availableCopies: 6,
    accentColor: '#1e293b',
  },
  {
    title: 'Kumar Sangakkara: An Autobiography',
    author: 'Kumar Sangakkara',
    description:
      'Inspiring biography and sports memoir tracing Kumar Sangakkara\'s journey from Trinity College Kandy to becoming one of Sri Lanka\'s greatest cricket captains.',
    category: 'Non-Fiction',
    formats: ['Hardcover', 'Paperback'],
    availableCopies: 7,
    accentColor: '#0369a1',
  },
  {
    title: 'The Mahavamsa',
    author: 'Wilhelm Geiger',
    description:
      'Classical chronicle of Sri Lanka recording the ancient lineage of Sinhalese kings, Buddhist heritage, and architectural milestones across the island.',
    category: 'Non-Fiction',
    formats: ['Hardcover', 'E-Book'],
    availableCopies: 4,
    accentColor: '#854d0e',
  },
  {
    title: 'Mindfulness in Plain English',
    author: 'Bhante Henepola Gunaratana',
    description:
      'Renowned Sri Lankan Buddhist monk\'s practical self-help guide to Vipassana meditation, clarity of mind, and everyday calm.',
    category: 'Non-Fiction',
    formats: ['Paperback', 'E-Book'],
    availableCopies: 9,
    accentColor: '#0f766e',
  },
  {
    title: 'Colombo: A Living Heritage',
    author: 'Isometh Raheem',
    description:
      'Visual and historical exploration of Colombo\'s colonial architecture, Fort district, Pettah streets, and evolving urban culture.',
    category: 'Non-Fiction',
    formats: ['Hardcover'],
    availableCopies: 3,
    accentColor: '#4c1d95',
  },
  {
    title: 'Constitutional Law of Sri Lanka',
    author: 'Nihal Jayawickrama',
    description:
      'Comprehensive university law textbook examining Sri Lanka\'s constitutional framework, fundamental rights, parliamentary powers, and landmark Supreme Court decisions.',
    category: 'Academic',
    formats: ['Hardcover', 'Paperback'],
    availableCopies: 4,
    accentColor: '#1e3a8a',
  },
  {
    title: 'Sri Lankan Economy in Transition',
    author: 'W. D. Lakshman',
    description:
      'Academic economics textbook analyzing post-independence economic policy, trade liberalization, agriculture, and macroeconomic reform in Sri Lanka.',
    category: 'Academic',
    formats: ['Paperback', 'E-Book'],
    availableCopies: 5,
    accentColor: '#065f46',
  },
  {
    title: 'A/L Combined Mathematics Vol. 1',
    author: 'S. M. Silva',
    description:
      'Structured Sri Lankan G.C.E. Advanced Level textbook covering pure mathematics, calculus, vectors, and applied mechanics with worked exam problems.',
    category: 'Academic',
    formats: ['Paperback'],
    availableCopies: 8,
    accentColor: '#334155',
  },
  {
    title: 'Information Systems & Software Engineering',
    author: 'R. Perera & K. Wijesinghe',
    description:
      'Undergraduate computing textbook tailored for Sri Lankan university syllabi covering system analysis, database design, and agile web architecture.',
    category: 'Academic',
    formats: ['Paperback', 'E-Book'],
    availableCopies: 6,
    accentColor: '#0f172a',
  },
  {
    title: 'Flora and Fauna of Sinharaja',
    author: 'Sarath Kotagama',
    description:
      'Field biology reference detailing the endemic birds, amphibians, canopy trees, and rainforest ecology of Sri Lanka\'s UNESCO World Heritage reserve.',
    category: 'Academic',
    formats: ['Hardcover', 'E-Book'],
    availableCopies: 0,
    accentColor: '#14532d',
  },
  {
    title: 'Ravana: The Legend of Lanka',
    author: 'K. D. Senanayake',
    description:
      'Action-packed Sri Lankan mythological graphic novel reimagining the ancient kingdom of Lanka, aerial chariots, and the warrior king Ravana.',
    category: 'Comics',
    formats: ['Paperback', 'Hardcover'],
    availableCopies: 6,
    accentColor: '#991b1b',
  },
  {
    title: 'Tales of Andare',
    author: 'Sybil Wettasinghe',
    description:
      'Charming illustrated comic collection bringing to life the witty folk tales of Andare, the beloved royal court jester of ancient Kandyan kings.',
    category: 'Comics',
    formats: ['Paperback', 'E-Book'],
    availableCopies: 7,
    accentColor: '#b45309',
  },
  {
    title: 'Sigiriya: Fortress in the Sky',
    author: 'D. Wijeratne',
    description:
      'Historical graphic novel depicting King Kashyapa\'s dramatic rise, the engineering of the Lion Rock citadel, and the famous frescoes of Sigiriya.',
    category: 'Comics',
    formats: ['Hardcover', 'Paperback'],
    availableCopies: 4,
    accentColor: '#78350f',
  },
  {
    title: 'Colombo Noir Chronicles',
    author: 'N. Jayawardena',
    description:
      'Modern Sri Lankan detective comic anthology set across rain-soaked Pettah alleys, Galle Face twilight, and hidden coastal mysteries.',
    category: 'Comics',
    formats: ['Paperback', 'E-Book'],
    availableCopies: 5,
    accentColor: '#27272a',
  },
  {
    title: 'Mahadanamutta and His Pupils',
    author: 'T. Fernando',
    description:
      'Classic Sri Lankan humorous comic strips chronicling the hilariously misguided wisdom of Mahadanamutta and his five loyal followers.',
    category: 'Comics',
    formats: ['Paperback'],
    availableCopies: 6,
    accentColor: '#4338ca',
  },
];

module.exports = demoBooks;
