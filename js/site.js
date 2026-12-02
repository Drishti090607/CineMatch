    /* ===== MOVIE SITE (runs after login). Wrapped in a function so it never clashes with the login script. ===== */
    (function () {
      /* ---------- 1. MOVIE DATA (one shared list for all pages; ratings are approximate sample data) ---------- */
      const mv = (id, title, year, genres, lang, rating, dur, age, dir, cast, desc) =>
        ({ id, title, year, genres: genres.split("/"), lang, rating, dur, age, dir, cast, desc });
      const M = [
        mv("inception", "Inception", 2010, "Sci-Fi/Action/Thriller", "English", 8.8, 148, "PG-13", "Christopher Nolan", "Leonardo DiCaprio, Joseph Gordon-Levitt, Elliot Page, Tom Hardy", "A skilled thief who steals secrets from dreams is offered a chance to plant an idea instead."),
        mv("interstellar", "Interstellar", 2014, "Sci-Fi/Drama", "English", 8.7, 169, "PG-13", "Christopher Nolan", "Matthew McConaughey, Anne Hathaway, Jessica Chastain", "Explorers travel through a wormhole in search of a new home for humanity."),
        mv("dark-knight", "The Dark Knight", 2008, "Action/Thriller/Drama", "English", 9.0, 152, "PG-13", "Christopher Nolan", "Christian Bale, Heath Ledger, Aaron Eckhart", "Batman faces the Joker, a criminal mastermind who pushes Gotham into chaos."),
        mv("godfather", "The Godfather", 1972, "Drama/Thriller", "English", 9.2, 175, "R", "Francis Ford Coppola", "Marlon Brando, Al Pacino, James Caan", "The aging head of a crime dynasty hands control to his reluctant youngest son."),
        mv("drishyam", "Drishyam", 2015, "Thriller/Drama/Mystery", "Hindi", 8.2, 163, "UA", "Nishikant Kamat", "Ajay Devgn, Tabu, Shriya Saran", "An ordinary family man builds a clever alibi to protect his family after a crime."),
        mv("wednesday", "A Wednesday!", 2008, "Thriller/Drama", "Hindi", 8.1, 104, "UA", "Neeraj Pandey", "Naseeruddin Shah, Anupam Kher", "One ordinary day, an unseen caller forces Mumbai police into a tense race against time."),
        mv("andhadhun", "Andhadhun", 2018, "Thriller/Mystery/Comedy", "Hindi", 8.2, 139, "UA", "Sriram Raghavan", "Ayushmann Khurrana, Tabu, Radhika Apte", "A pianist pretending to be blind witnesses a murder and is pulled into a web of lies."),
        mv("kahaani", "Kahaani", 2012, "Thriller/Mystery", "Hindi", 8.1, 122, "UA", "Sujoy Ghosh", "Vidya Balan, Parambrata Chatterjee", "A pregnant woman searches Kolkata for her missing husband."),
        mv("shutter-island", "Shutter Island", 2010, "Thriller/Mystery", "English", 8.2, 138, "R", "Martin Scorsese", "Leonardo DiCaprio, Mark Ruffalo, Ben Kingsley", "A US Marshal investigates a patient's disappearance from a remote psychiatric hospital."),
        mv("prestige", "The Prestige", 2006, "Drama/Mystery/Thriller", "English", 8.5, 130, "PG-13", "Christopher Nolan", "Christian Bale, Hugh Jackman, Scarlett Johansson", "Two rival magicians destroy each other in pursuit of the perfect illusion."),
        mv("forrest-gump", "Forrest Gump", 1994, "Drama/Romance", "English", 8.8, 142, "PG-13", "Robert Zemeckis", "Tom Hanks, Robin Wright", "A kind-hearted man drifts through decades of American history, one remarkable moment at a time."),
        mv("joker", "Joker", 2019, "Drama/Thriller", "English", 8.4, 122, "R", "Todd Phillips", "Joaquin Phoenix, Robert De Niro", "A struggling comedian slowly turns into Gotham's most infamous criminal."),
        mv("pulp-fiction", "Pulp Fiction", 1994, "Thriller/Comedy", "English", 8.9, 154, "R", "Quentin Tarantino", "John Travolta, Samuel L. Jackson, Uma Thurman", "Intertwined crime stories unfold across Los Angeles."),
        mv("gladiator", "Gladiator", 2000, "Action/Drama", "English", 8.5, 155, "R", "Ridley Scott", "Russell Crowe, Joaquin Phoenix", "A betrayed Roman general returns as a gladiator to take revenge on the emperor."),
        mv("parasite", "Parasite", 2019, "Thriller/Drama/Comedy", "Korean", 8.5, 132, "R", "Bong Joon-ho", "Song Kang-ho, Choi Woo-shik", "A poor family schemes its way into the lives of a wealthy household."),
        mv("train-to-busan", "Train to Busan", 2016, "Horror/Action/Thriller", "Korean", 7.6, 118, "R", "Yeon Sang-ho", "Gong Yoo, Ma Dong-seok", "Passengers fight to survive a zombie outbreak on a speeding train."),
        mv("3-idiots", "3 Idiots", 2009, "Comedy/Drama", "Hindi", 8.4, 170, "UA", "Rajkumar Hirani", "Aamir Khan, R. Madhavan, Sharman Joshi", "Three friends challenge a rigid education system and each other."),
        mv("ddlj", "Dilwale Dulhania Le Jayenge", 1995, "Romance/Drama", "Hindi", 8.0, 189, "U", "Aditya Chopra", "Shah Rukh Khan, Kajol", "Two young Indians fall in love on a Europe trip, then must win over a strict father."),
        mv("tumbbad", "Tumbbad", 2018, "Horror/Fantasy", "Hindi", 8.2, 104, "UA", "Rahi Anil Barve", "Sohum Shah", "A greedy man chases a cursed god's hidden gold across generations."),
        mv("vikram", "Vikram", 2022, "Action/Thriller", "Tamil", 8.3, 174, "UA", "Lokesh Kanagaraj", "Kamal Haasan, Vijay Sethupathi, Fahadh Faasil", "A special agent hunts the masked killers behind a string of murders."),
        mv("rrr", "RRR", 2022, "Action/Drama", "Telugu", 7.8, 187, "UA", "S. S. Rajamouli", "N. T. Rama Rao Jr., Ram Charan", "Two revolutionaries form a bond while fighting colonial rule in 1920s India."),
        mv("baahubali", "Baahubali: The Beginning", 2015, "Fantasy/Action/Drama", "Telugu", 8.0, 159, "UA", "S. S. Rajamouli", "Prabhas, Rana Daggubati", "A young man discovers his royal lineage and a kingdom torn by betrayal."),
        mv("queen", "Queen", 2013, "Comedy/Drama", "Hindi", 8.1, 146, "UA", "Vikas Bahl", "Kangana Ranaut, Rajkummar Rao, Lisa Haydon", "A shy woman whose wedding is cancelled takes her honeymoon trip alone and discovers herself."),
        mv("jab-we-met", "Jab We Met", 2007, "Romance/Comedy", "Hindi", 7.9, 138, "U", "Imtiaz Ali", "Shahid Kapoor, Kareena Kapoor", "A heartbroken businessman meets a talkative girl on a train and his life changes."),
        mv("kuch-kuch-hota-hai", "Kuch Kuch Hota Hai", 1998, "Romance/Comedy/Drama", "Hindi", 7.5, 185, "U", "Karan Johar", "Shah Rukh Khan, Kajol, Rani Mukerji", "Years after losing his wife, a man's daughter tries to reunite him with his college best friend."),
        mv("barfi", "Barfi!", 2012, "Romance/Comedy/Drama", "Hindi", 8.1, 151, "UA", "Anurag Basu", "Ranbir Kapoor, Priyanka Chopra, Ileana D'Cruz", "A charming deaf-mute man and the women in his life, told across two timelines."),
        mv("dil-chahta-hai", "Dil Chahta Hai", 2001, "Comedy/Drama/Romance", "Hindi", 8.1, 183, "UA", "Farhan Akhtar", "Aamir Khan, Saif Ali Khan, Akshaye Khanna", "Three close friends drift apart and find their way back as they grow up."),
        mv("bhool-bhulaiyaa", "Bhool Bhulaiyaa", 2007, "Horror/Comedy/Mystery", "Hindi", 7.3, 159, "UA", "Priyadarshan", "Akshay Kumar, Vidya Balan, Shiney Ahuja", "A couple moves into an ancestral mansion said to be haunted, and a psychiatrist investigates."),
        mv("badla", "Badla", 2019, "Thriller/Mystery", "Hindi", 7.8, 118, "UA", "Sujoy Ghosh", "Amitabh Bachchan, Taapsee Pannu", "A businesswoman accused of murder is defended by a veteran lawyer who questions her story."),
        mv("hera-pheri", "Hera Pheri", 2000, "Comedy", "Hindi", 8.2, 156, "U", "Priyadarshan", "Akshay Kumar, Suniel Shetty, Paresh Rawal", "Three broke men stumble into a kidnapping scheme that goes hilariously wrong."),
        mv("sholay", "Sholay", 1975, "Action/Drama", "Hindi", 8.1, 204, "UA", "Ramesh Sippy", "Dharmendra, Amitabh Bachchan, Hema Malini", "Two outlaws are hired to capture a feared dacoit in a classic buddy adventure."),
        mv("oldboy", "Oldboy", 2003, "Thriller/Mystery/Action", "Korean", 8.3, 120, "R", "Park Chan-wook", "Choi Min-sik, Yoo Ji-tae", "A man imprisoned for 15 years without explanation is suddenly released and hunts for answers."),
        mv("memories-of-murder", "Memories of Murder", 2003, "Thriller/Mystery/Drama", "Korean", 8.1, 132, "R", "Bong Joon-ho", "Song Kang-ho, Kim Sang-kyung", "Two detectives chase a serial killer in a 1980s Korean village."),
        mv("se7en", "Se7en", 1995, "Thriller/Mystery", "English", 8.6, 127, "R", "David Fincher", "Brad Pitt, Morgan Freeman", "Two detectives hunt a killer whose crimes follow the seven deadly sins."),
        mv("silence-of-the-lambs", "The Silence of the Lambs", 1991, "Thriller/Horror", "English", 8.6, 118, "R", "Jonathan Demme", "Jodie Foster, Anthony Hopkins", "An FBI trainee seeks help from an imprisoned cannibal to catch another killer."),
        mv("notebook", "The Notebook", 2004, "Romance/Drama", "English", 7.8, 123, "PG-13", "Nick Cassavetes", "Ryan Gosling, Rachel McAdams", "A man reads a love story to a woman with dementia, and it is their own."),
        mv("titanic", "Titanic", 1997, "Romance/Drama", "English", 7.9, 194, "PG-13", "James Cameron", "Leonardo DiCaprio, Kate Winslet", "Two young passengers from different worlds fall in love aboard the doomed ship."),
        mv("la-la-land", "La La Land", 2016, "Romance/Drama/Comedy", "English", 8.0, 128, "PG-13", "Damien Chazelle", "Ryan Gosling, Emma Stone", "A jazz pianist and an aspiring actress chase their dreams and fall in love in Los Angeles."),
        mv("get-out", "Get Out", 2017, "Horror/Thriller/Mystery", "English", 7.8, 104, "R", "Jordan Peele", "Daniel Kaluuya, Allison Williams", "A young man visits his girlfriend's family and discovers a disturbing secret."),
        mv("conjuring", "The Conjuring", 2013, "Horror/Mystery", "English", 7.5, 112, "R", "James Wan", "Vera Farmiga, Patrick Wilson", "Paranormal investigators help a family terrorized by a dark presence in their farmhouse."),
        mv("the-others", "The Others", 2001, "Horror/Mystery", "English", 7.6, 101, "PG-13", "Alejandro Amenábar", "Nicole Kidman, Fionnula Flanagan", "A mother protecting her light-sensitive children believes their old house is haunted."),
        mv("babadook", "The Babadook", 2014, "Horror/Drama", "English", 6.8, 94, "R", "Jennifer Kent", "Essie Davis, Noah Wiseman", "A grieving mother and her son are haunted by a sinister storybook creature."),
        mv("hereditary", "Hereditary", 2018, "Horror/Mystery/Drama", "English", 7.3, 127, "R", "Ari Aster", "Toni Collette, Alex Wolff", "After their grandmother dies, a family begins to uncover terrifying secrets."),
        mv("casablanca", "Casablanca", 1942, "Romance/Drama", "English", 8.5, 102, "PG", "Michael Curtiz", "Humphrey Bogart, Ingrid Bergman", "A nightclub owner in wartime Morocco must choose between love and doing the right thing."),
        mv("avengers-endgame", "Avengers: Endgame", 2019, "Action/Sci-Fi/Drama", "English", 8.4, 181, "PG-13", "Anthony and Joe Russo", "Robert Downey Jr., Chris Evans, Mark Ruffalo", "The surviving heroes make a final attempt to undo a universe-altering loss."),
        mv("raatsasan", "Raatsasan", 2018, "Thriller/Mystery/Horror", "Tamil", 8.3, 170, "UA", "Ram Kumar", "Vishnu Vishal, Amala Paul", "An aspiring filmmaker turned cop tracks a serial killer targeting schoolgirls."),
        mv("soorarai-pottru", "Soorarai Pottru", 2020, "Drama", "Tamil", 8.7, 153, "UA", "Sudha Kongara", "Suriya, Aparna Balamurali", "A man from a small village sets out to launch a low-cost airline."),
        mv("eega", "Eega", 2012, "Fantasy/Comedy/Action", "Telugu", 7.7, 134, "UA", "S. S. Rajamouli", "Nani, Samantha, Sudeepa", "A murdered man is reborn as a housefly and takes revenge on his killer."),
      ];
      const get = (id) => M.find((m) => m.id === id);
      const pick = (ids) => ids.map(get);
      const TRENDING = ["inception", "dark-knight", "interstellar", "joker", "parasite", "rrr", "vikram"];
      const POPULAR = ["godfather", "pulp-fiction", "forrest-gump", "gladiator", "shutter-island", "3-idiots"];
      const GEMS = ["tumbbad", "andhadhun", "wednesday", "kahaani", "train-to-busan", "prestige", "memories-of-murder", "badla", "raatsasan", "the-others"];
      const era = (y) => (y < 1990 ? "Classics" : y < 2000 ? "90s" : y < 2010 ? "2000s" : y < 2020 ? "2010s" : "Recent");
      const durBucket = (d) => (!d ? "" : d < 90 ? "Under 90 minutes" : d <= 120 ? "90–120 minutes" : "More than 120 minutes");
      const hm = (d) => (d ? Math.floor(d / 60) + "h " + String(d % 60).padStart(2, "0") + "m" : "—");

      /* ---------- ICONS (inline SVG, drawn with currentColor) ---------- */
      const ic = (p) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
      const ICON = {
        search: ic('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>'),
        flame: ic('<path d="M12 3c1 3 5 5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-9z"/>'),
        heart: ic('<path d="M12 21s-8-5-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 10c0 6-8 11-8 11z"/>'),
        gem: ic('<path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M9 3l3 6 3-6M12 21L9 9M12 21l3-12"/>'),
        trophy: ic('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0zM17 5h3v2a3 3 0 01-3 3M7 5H4v2a3 3 0 003 3"/>'),
        sparkle: ic('<path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/>'),
        chat: ic('<path d="M21 12a8 8 0 01-11.6 7.1L3 20l1-4.6A8 8 0 1121 12z"/>'),
        play: ic('<path d="M8 5l11 7-11 7z"/>'),
        mark: ic('<path d="M6 3h12v18l-6-4-6 4z"/>'),
        clap: ic('<rect x="3" y="10" width="18" height="11" rx="2"/><path d="M3 10l16-5 1 3L4 13M8 6.5l2 3M13 5l2 3"/>'),
      };

      /* Hero artwork: sleek shaded popcorn bucket + interactive surprise movie pick + clapperboard + film reel */
      function heroArt() {
        let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
        let corn = "";
        [[168, 8, 298, 462], [148, 7, 304, 456], [126, 6, 314, 446], [104, 5, 328, 432], [84, 3, 348, 412]].forEach(([y, n, x0, x1]) => {
          for (let i = 0; i < n; i++) {
            const x = x0 + ((x1 - x0) * i) / Math.max(1, n - 1) + (rnd() - 0.5) * 10;
            const cy = y + (rnd() - 0.5) * 8;
            const s = 0.8 + rnd() * 0.35;
            const rot = Math.round((rnd() - 0.5) * 40);
            corn += `<g transform="translate(${x.toFixed(1)},${cy.toFixed(1)}) rotate(${rot}) scale(${s.toFixed(2)})">
              <circle cx="-6" cy="2" r="9" fill="url(#cm-corn-g)" stroke="#b87e1e" stroke-width="0.9"/>
              <circle cx="6" cy="3" r="8.5" fill="url(#cm-corn-g)" stroke="#b87e1e" stroke-width="0.9"/>
              <circle cx="0" cy="-5" r="10" fill="url(#cm-corn-g)" stroke="#c78c24" stroke-width="0.9"/>
              <circle cx="-2" cy="-7" r="3.5" fill="#fffdf2" opacity=".75"/>
            </g>`;
          }
        });
        let stripes = "";
        for (let i = 0; i < 7; i++) {
          const t0 = 288 + i * (184 / 7), t1 = 288 + (i + 1) * (184 / 7), b0 = 312 + i * (136 / 7), b1 = 312 + (i + 1) * (136 / 7);
          stripes += `<polygon points="${t0},170 ${t1},170 ${b1},340 ${b0},340" fill="${i % 2 ? "#1e1633" : "url(#cm-velvet)"}"/>`;
        }
        let clap = "";
        for (let i = 0; i < 6; i++) clap += `<polygon points="${150 + i * 25},196 ${166 + i * 25},196 ${156 + i * 25},222 ${140 + i * 25},222" fill="${i % 2 ? "#0d0a14" : "#d8cff0"}"/>`;
        let holes = "";
        for (let i = 0; i < 5; i++) { const a = (i * 72 - 90) * Math.PI / 180; holes += `<circle cx="${(505 + 21 * Math.cos(a)).toFixed(1)}" cy="${(82 + 21 * Math.sin(a)).toFixed(1)}" r="8.5" fill="#0b0818" stroke="#3d285c" stroke-width="1"/>`; }
        const bokeh = [[430, 40, 9], [250, 70, 6], [540, 190, 8], [200, 150, 5], [470, 300, 7], [120, 90, 7], [330, 20, 4]]
          .map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 2 ? "#E83E91" : "#b57bff"}" opacity=".55" filter="url(#cm-bk)"/>`).join("");
        return `<svg class="s-art" viewBox="0 0 560 360" preserveAspectRatio="xMaxYMid meet" aria-hidden="true">
      <defs>
        <filter id="cm-bk"><feGaussianBlur stdDeviation="3"/></filter>
        <filter id="cm-drop" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#05030b" flood-opacity=".7"/></filter>
        <clipPath id="cm-bucket"><polygon points="288,170 472,170 448,340 312,340"/></clipPath>
        <radialGradient id="cm-corn-g" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#fff9e2"/><stop offset="55%" stop-color="#ffd978"/><stop offset="100%" stop-color="#d4952b"/></radialGradient>
        <radialGradient id="cm-aura" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#E83E91" stop-opacity=".35"/><stop offset="60%" stop-color="#8B35E8" stop-opacity=".16"/><stop offset="100%" stop-color="#8B35E8" stop-opacity="0"/></radialGradient>
        <linearGradient id="cm-velvet" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#a8265c"/><stop offset="100%" stop-color="#581235"/></linearGradient>
        <linearGradient id="cm-gold-rim" x1="0" x2="1"><stop offset="0%" stop-color="#9e7224"/><stop offset="35%" stop-color="#ffe08a"/><stop offset="65%" stop-color="#d9ac4c"/><stop offset="100%" stop-color="#7d5616"/></linearGradient>
        <linearGradient id="cm-shade" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".35" stop-color="#fff" stop-opacity=".1"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></linearGradient>
      </defs>
      ${bokeh}
      <ellipse cx="380" cy="210" rx="145" ry="135" fill="url(#cm-aura)"/>
      <path d="M0 348C120 316 230 352 330 332S480 334 560 300" stroke="#1d1530" stroke-width="30" fill="none" stroke-linecap="round"/>
      <path d="M0 348C120 316 230 352 330 332S480 334 560 300" stroke="#cfc4ee" stroke-width="22" fill="none" stroke-dasharray="7 11" opacity=".65"/>
      <g class="cm-hit cm-clap-grp" id="cm-clap-hit" transform="rotate(-14 225 262)">
        <title>Click to snap clapperboard</title>
        <rect x="150" y="222" width="150" height="100" rx="6" fill="#17131f" stroke="#4a3f66" stroke-width="2"/>
        <rect x="150" y="196" width="150" height="26" rx="4" fill="#0d0a14" stroke="#4a3f66" stroke-width="2"/>${clap}
        <g fill="#cfc8e6" font-family="Arial,sans-serif" font-size="9" font-weight="700"><text x="160" y="244">SCENE</text><text x="160" y="268">TAKE</text><text x="160" y="292">ROLL</text></g>
        <g stroke="#4a3f66" stroke-width="1.5"><path d="M205 247h86M205 271h86M205 295h86"/></g>
      </g>
      <g class="cm-hit cm-bucket-grp" id="cm-bucket-hit" filter="url(#cm-drop)">
        <title>Click for a surprise movie pick!</title>
        <ellipse cx="380" cy="342" rx="74" ry="9" fill="#05030b" opacity=".6"/>
        ${corn}
        <g id="cm-pop-fx"></g>
        <g clip-path="url(#cm-bucket)">${stripes}<rect x="280" y="170" width="200" height="170" fill="url(#cm-shade)"/></g>
        <path d="M288 170 L312 340 Q380 350 448 340 L472 170" fill="none" stroke="rgba(255,216,120,.28)" stroke-width="1.5"/>
        <ellipse cx="380" cy="170" rx="92" ry="12" fill="#23193b" stroke="url(#cm-gold-rim)" stroke-width="3"/>
        <ellipse cx="380" cy="170" rx="84" ry="8" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="1"/>
        <circle cx="380" cy="248" r="24" fill="#120c22" stroke="url(#cm-gold-rim)" stroke-width="2" opacity=".95"/>
        <path d="M380 233l4.2 8.5 9.4 1.4-6.8 6.6 1.6 9.3-8.4-4.4-8.4 4.4 1.6-9.3-6.8-6.6 9.4-1.4z" fill="url(#cm-gold-rim)"/>
        <text x="380" y="294" text-anchor="middle" fill="#ffe7a3" font-family="Inter,sans-serif" font-size="8.5" font-weight="700" letter-spacing="1.4" opacity=".9">TAP FOR A PICK</text>
      </g>
      <g class="cm-hit cm-reel-grp" id="cm-reel-hit">
        <title>Click to spin film reel</title>
        <circle cx="505" cy="82" r="40" fill="#1a1427" stroke="#E83E91" stroke-width="4"/>${holes}<circle cx="505" cy="82" r="6" fill="#E83E91"/>
      </g>
    </svg>`;
      }

      /* ---------- 2. WATCHLIST (synced with /api/watchlist; localStorage fallback) ---------- */
      const apiFetch = (url, opts = {}) =>
        window.CeneAuth ? window.CeneAuth.authFetch(url, opts) : fetch(url, { credentials: "same-origin", ...opts });
      let W = {};
      try { W = JSON.parse(localStorage.getItem("cm_watchlist") || "{}"); } catch (e) { }
      const saveW = () => { try { localStorage.setItem("cm_watchlist", JSON.stringify(W)); } catch (e) { } };
      const compactMovie = (m) => m ? ({
        id: m.id, tmdb: m.tmdb, fromTMDB: !!m.fromTMDB, title: m.title, year: m.year,
        genres: m.genres, lang: m.lang, langs: m.langs, rating: m.rating, dur: m.dur,
        age: m.age, dir: m.dir, cast: m.cast, desc: m.desc, pp: m.pp, bp: m.bp,
        poster: m.poster, backdrop: m.backdrop
      }) : null;
      async function loadWatchlist() {
        try {
          const res = await apiFetch("/api/watchlist");
          if (!res.ok) return;
          const data = await res.json();
          const items = data.items || {};
          W = {};
          for (const [id, entry] of Object.entries(items)) {
            W[id] = entry.status;
            if (entry.movie && !get(id)) M.push(entry.movie);
          }
          saveW();
        } catch (e) { }
      }
      function setWatchStatus(id, status) {
        if (status) W[id] = status; else delete W[id];
        saveW();
        const url = "/api/watchlist/" + encodeURIComponent(id);
        if (status) {
          apiFetch(url, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status, movie: compactMovie(get(id)) }),
          }).catch(() => { });
        } else {
          apiFetch(url, { method: "DELETE" }).catch(() => { });
        }
      }

      /* ---------- TMDB: real posters and backdrops (via secure backend proxy /api/tmdb) ---------- */
      const TMDB_IMG = "https://image.tmdb.org/t/p/";
      const serverTmdb = { configured: false, source: "none", canDiscover: false };
      const tmdb = { key: "", cache: {}, state: "off" };            // state: off | loading | ready | error
      try { tmdb.key = localStorage.getItem("cm_tmdb_key") || ""; tmdb.cache = JSON.parse(localStorage.getItem("cm_tmdb_cache") || "{}"); } catch (e) { }
      async function checkServerTmdb() {
        try {
          const res = await apiFetch("/api/tmdb/status", { cache: "no-store" });
          if (!res.ok) return;
          const data = await res.json();
          serverTmdb.configured = !!data.configured;
          serverTmdb.source = data.source || "none";
          serverTmdb.canDiscover = !!data.canDiscover;
        } catch (e) { }
      }
      const saveTmdb = () => { try { localStorage.setItem("cm_tmdb_cache", JSON.stringify(tmdb.cache)); } catch (e) { } };
      const isOmdb = (k) => serverTmdb.configured ? serverTmdb.source === "omdb" : k.length <= 12;
      function applyCache() {                                       // copy cached image paths (and OMDb ratings) onto the movie list
        M.forEach((m) => {
          const c = tmdb.cache[m.id]; if (!c) return;
          m.poster = c.p ? (c.p.startsWith("http") ? c.p : TMDB_IMG + "w500" + c.p) : null;
          m.backdrop = c.b ? TMDB_IMG + "w1280" + c.b : null;
          if (c.r) { m.base = m.base || m.rating; m.rating = c.r; }   // real IMDb rating from OMDb
        });
      }
      async function loadTMDB() {
        const useServer = serverTmdb.configured;
        if (!useServer && !tmdb.key) return;
        const todo = M.filter((m) => !m.fromTMDB && !(m.id in tmdb.cache));
        if (!todo.length) { tmdb.state = "ready"; applyCache(); return; }
        tmdb.state = "loading";
        const omdb = isOmdb(tmdb.key);
        let rejected = false, limited = false, netFail = 0;
        for (let i = 0; i < todo.length && !rejected && !limited; i += 6) {      // 6 requests at a time
          const batch = todo.slice(i, i + 6);
          let batchFail = 0;
          await Promise.all(batch.map(async (m) => {
            try {
              let url, opts;
              if (useServer) {
                opts = { credentials: "same-origin" };
                url = omdb
                  ? `/api/tmdb/omdb?t=${encodeURIComponent(m.title.replace(/[!?]+$/, ""))}&y=${m.year}`
                  : `/api/tmdb/search/movie?query=${encodeURIComponent(m.title)}&year=${m.year}`;
              } else if (omdb) {
                url = `https://www.omdbapi.com/?t=${encodeURIComponent(m.title.replace(/[!?]+$/, ""))}&y=${m.year}&apikey=${encodeURIComponent(tmdb.key)}`;
              } else {   // short TMDB key goes in the URL; the long "Read Access Token" goes in a header
                const isToken = tmdb.key.length > 40;
                url = `https://api.themoviedb.org/3/search/movie?${isToken ? "" : "api_key=" + encodeURIComponent(tmdb.key) + "&"}query=${encodeURIComponent(m.title)}&year=${m.year}`;
                opts = isToken ? { headers: { Authorization: "Bearer " + tmdb.key } } : undefined;
              }
              const res = useServer ? await apiFetch(url) : await fetch(url, opts);
              if (res.status === 401) {                              // wrong key, or (OMDb) daily limit reached
                const body = omdb ? await res.json().catch(() => ({})) : {};
                if (/limit/i.test(body.Error || "")) limited = true; else rejected = true;
                return;
              }
              if (!res.ok) { netFail++; batchFail++; return; }
              const data = await res.json();
              if (omdb) {
                const rating = parseFloat(data.imdbRating);
                tmdb.cache[m.id] = { p: data.Poster && data.Poster !== "N/A" ? data.Poster : null, b: null, r: isNaN(rating) ? null : rating };
              } else {
                const hit = (data.results || [])[0];
                tmdb.cache[m.id] = { p: hit && hit.poster_path, b: hit && hit.backdrop_path };
              }
            } catch (e) { netFail++; batchFail++; /* network problem: this movie keeps its placeholder and is retried next time */ }
          }));
          if (i === 0 && batchFail === batch.length) {
            netFail = todo.length;
            break;
          }
        }
        if (rejected) {
          if (!useServer) { tmdb.key = ""; try { localStorage.removeItem("cm_tmdb_key"); } catch (e) { } }
          tmdb.cache = {}; tmdb.state = "error";
        }
        else tmdb.state = limited ? "limit" : netFail === todo.length ? "network" : "ready";
        saveTmdb(); applyCache();
        if (!/^dq-/.test(document.activeElement.id || "")) render(true);   // don't interrupt typing in Discover search
      }
      function connectTMDB(key) {
        tmdb.key = key; tmdb.cache = {};
        try { localStorage.setItem("cm_tmdb_key", key); } catch (e) { }
        loadTMDB(); render(true);
      }
      function disconnectTMDB() {
        tmdb.key = ""; tmdb.cache = {}; tmdb.state = "off";
        try { localStorage.removeItem("cm_tmdb_key"); localStorage.removeItem("cm_tmdb_cache"); } catch (e) { }
        M.forEach((m) => { m.poster = null; m.backdrop = null; if (m.base) m.rating = m.base; });
        render(true);
      }
      const tmdbFooter = () => {
        const useServer = serverTmdb.configured;
        const src = isOmdb(tmdb.key) ? "OMDb" : "TMDB";
        const msg = {
          loading: `Loading posters from ${src}…`,
          network: `Couldn’t reach ${src}. Check your internet, or try a VPN or DNS 1.1.1.1 (some networks block it).`,
          limit: "Daily request limit reached (free OMDb key: 1,000 per day). Try again tomorrow.",
          error: useServer ? `Server ${src} API key was rejected. Check your .env file.` : ""
        }[tmdb.state] || `Posters connected to ${src}${useServer ? " (server)" : ""} ✓`;
        const connected = `<span>${msg}</span> ${tmdb.state === "network" || (useServer && tmdb.state === "error") ? '<button class="s-link" data-tmdb-retry>Retry</button> ' : ""}${useServer ? "" : '<button class="s-link" data-tmdb-off>Disconnect</button>'}`;
        const form = `<form id="tmdb-form"><input id="tmdb-key" type="password" placeholder="Paste your TMDB or OMDb API key to load real posters" autocomplete="off" aria-label="API key"><button class="s-btn sm">Connect</button></form>${tmdb.state === "error" ? '<p class="s-err">That key was rejected. Check it and try again. (TMDB’s long “Read Access Token” also works.)</p>' : ""}`;
        const credit = (!useServer && !tmdb.key) ? "Optional: connect a free TMDB or OMDb key for real posters."
          : isOmdb(tmdb.key) ? "Posters and IMDb ratings from OMDb (omdbapi.com), licensed CC BY-NC 4.0."
            : "This product uses the TMDB API but is not endorsed or certified by TMDB.";
        const privacy = useServer ? "Your API key stays safely on the server." : "Your key stays in this browser only.";
        return `<div class="s-tmdb">${(useServer || tmdb.key) ? connected : form}<p class="s-note">${credit} ${privacy}</p></div>`;
      };

      /* ---------- 3. SMALL HELPERS ---------- */
      const site = document.getElementById("site");
      const $s = (sel) => site.querySelector(sel);
      const hue = (s) => [...s].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 360;
      const BM = '<svg viewBox="0 0 24 24"><path d="M6 3h12v18l-6-4-6 4z"/></svg>';
      const poster = (m) => {
        const h = hue(m.id);
        const bg = `radial-gradient(circle at 72% 22%,rgba(255,255,255,.2),transparent 55%),linear-gradient(165deg,hsl(${h} 48% 32%),hsl(${(h + 50) % 360} 58% 9%))`;
        return `<div class="s-poster" style="background:${bg}">${m.poster ? `<img src="${m.poster}" alt="${m.title} poster">` : `<em>${m.title.replace(/^(The|A) /, "")[0]}</em>`}<u>${m.genres[0]}</u><b>${m.title}</b><small>${m.year}</small></div>`;
      };
      const card = (m) => `<div class="s-card"><a href="#movie-${m.id}">${poster(m)}<h3>${m.title}</h3><div class="s-meta"><span>${m.year} · ${m.genres[0]}</span><span class="s-star">★ ${m.rating.toFixed(1)}</span></div></a><button class="s-bm ${W[m.id] ? "on" : ""}" data-bm="${m.id}" aria-label="Toggle watchlist">${BM}</button></div>`;
      const row = (title, icon, list, link) => `<section class="s-sec"><div class="s-sechd"><h2>${icon} ${title}</h2><div class="r"><a href="${link}">View All ›</a><button class="s-arrow" data-scroll="-1" aria-label="Scroll left">‹</button><button class="s-arrow" data-scroll="1" aria-label="Scroll right">›</button></div></div><div class="s-row">${list.map(card).join("")}</div></section>`;

      /* ---------- 4. PAGES ---------- */
      const FEATS = [["sparkle", "Personalized", "Recommendations", "#match", ""], ["chat", "AI Chatbot", "CineBuddy", "#cinebuddy", "pu"], ["play", "Movie Details", "Trailers &amp; More", "#discover", "pu"], ["mark", "Your Watchlist", "Save Your Favourites", "#watchlist", ""]];
      const home = () => `<div class="s-wrap">
    <section class="s-hero">${heroArt()}
      <div class="s-bucket-pick" id="cm-bucket-pick" aria-live="polite"></div>
      <div class="s-copy"><h1>Find Your Next<br><span class="s-grad">Favourite Movie.</span></h1>
        <p>Movies for every mood. Stories for every soul.</p>
        <form class="s-search" id="hero-search"><input id="hero-q" placeholder="Search movies, actors, genres..." aria-label="Search movies"><button aria-label="Search">${ICON.search}</button></form>
        <div class="s-btns"><a class="s-btn pink" href="#match">Find Your Match</a><a class="s-btn ghost" href="#discover">Explore Movies</a></div></div></section>
    <section class="s-feats">${FEATS.map(([i, t, s, h, c]) => `<a class="s-feat" href="${h}"><i class="${c}">${ICON[i]}</i><span><b>${t}</b><small>${s}</small></span></a>`).join("")}</section>
    ${row("Trending This Week", ICON.flame, MovieData.row("trending", TRENDING), "#discover-pop")}
    ${row("Popular This Week", ICON.heart, MovieData.row("popular", POPULAR), "#discover-pop")}
    ${row("Hidden Gems", ICON.gem, MovieData.row("gems", GEMS), "#discover")}
    ${row("Top Rated Movies", ICON.trophy, MovieData.row("top", null), "#discover-rating")}</div>`;

      // Discover: search + filters + sorting + page numbers (works with thousands of movies)
      let dq = { q: "", g: "", l: "", e: "", r: "", s: "pop", page: 1 };
      const GENRES = ["Action", "Adventure", "Animation", "Comedy", "Crime", "Drama", "Family", "Fantasy", "History", "Horror", "Music", "Mystery", "Romance", "Sci-Fi", "Thriller", "War", "Western"];
      const LANGS = ["Hindi", "English", "Korean", "Tamil", "Telugu"];
      const ERAS = ["Classics", "90s", "2000s", "2010s", "Recent"];
      const PER_PAGE = 24;
      const pager = (cur, total) => {
        if (total < 2) return "";
        let out = "", prev = 0;
        for (let p = 1; p <= total; p++) {
          if (p !== 1 && p !== total && Math.abs(p - cur) > 2) continue;
          if (p - prev > 1) out += '<span class="s-dots2">…</span>';
          out += `<button class="s-pg ${p === cur ? "on" : ""}" data-page="${p}">${p}</button>`;
          prev = p;
        }
        return `<div class="s-pager"><button class="s-pg" data-page="${cur - 1}" ${cur === 1 ? "disabled" : ""} aria-label="Previous page">‹</button>${out}<button class="s-pg" data-page="${cur + 1}" ${cur === total ? "disabled" : ""} aria-label="Next page">›</button></div>`;
      };
      const discoverList = () => {
        const sig = [dq.q, dq.g, dq.l, dq.e, dq.r, dq.s].join("|");       // a filter changed? go back to page 1
        if (sig !== dq.sig) { dq.sig = sig; dq.page = 1; }
        const q = (dq.q || "").toLowerCase();
        const L = M.filter((m) => (!q || (m.title + " " + (m.cast || "") + " " + m.genres.join(" ")).toLowerCase().includes(q))
          && (!dq.g || m.genres.includes(dq.g)) && (!dq.l || inLang(m, dq.l)) && (!dq.e || era(m.year) === dq.e) && (!dq.r || m.rating >= +dq.r));
        if (dq.s === "rating") L.sort((a, b) => b.rating - a.rating);
        else if (dq.s === "year") L.sort((a, b) => b.year - a.year);
        else L.sort((a, b) => (b.popularity || 40) - (a.popularity || 40));
        const pages = Math.max(1, Math.ceil(L.length / PER_PAGE));
        dq.page = Math.min(Math.max(dq.page || 1, 1), pages);
        const from = (dq.page - 1) * PER_PAGE, show = L.slice(from, from + PER_PAGE);
        return `<p class="s-count">${L.length ? `Showing ${from + 1}–${from + show.length} of ${L.length} movies` : "No movies"}</p>` +
          (L.length ? `<div class="s-grid">${show.map(card).join("")}</div>${pager(dq.page, pages)}` : `<div class="s-empty"><h3>No movies match</h3><p>Try clearing a filter.</p></div>`);
      };
      const opts = (arr, v, all) => `<option value="">${all}</option>` + arr.map((x) => `<option ${x === v ? "selected" : ""}>${x}</option>`).join("");
      const discover = () => `<div class="s-wrap s-page"><h1>Explore the World of Cinema</h1><p class="sub">Find stories worth remembering.</p>
    <div class="s-filters"><div class="s-search"><input id="dq-q" placeholder="Search movies, actors, genres..." value="${dq.q || ""}" aria-label="Search"></div>
      <select class="s-select" id="dq-g" aria-label="Genre">${opts(GENRES, dq.g, "All genres")}</select>
      <select class="s-select" id="dq-l" aria-label="Language">${opts(LANGS, dq.l, "All languages")}</select>
      <select class="s-select" id="dq-e" aria-label="Era">${opts(ERAS, dq.e, "Any era")}</select>
      <select class="s-select" id="dq-r" aria-label="Rating"><option value="">Any rating</option>${[5, 6, 7, 8].map((n) => `<option value="${n}" ${String(dq.r) === String(n) ? "selected" : ""}>${n}+ rating</option>`).join("")}</select>
      <select class="s-select" id="dq-s" aria-label="Sort"><option value="pop">Sort: Popularity</option><option value="rating" ${dq.s === "rating" ? "selected" : ""}>Sort: Rating</option><option value="year" ${dq.s === "year" ? "selected" : ""}>Sort: Release year</option></select>
      <button class="s-clear" data-clear-filters>Clear all</button></div>
    <div id="dres">${discoverList()}</div></div>`;
      // Era / rating dropdowns, page numbers and "Clear all" (the other filters are handled by your existing code)
      const paintDiscover = () => { const el = $s("#dres"); if (el) el.innerHTML = discoverList(); };
      site.addEventListener("change", (e) => { const k = { "dq-e": "e", "dq-r": "r" }[e.target.id]; if (k) { dq[k] = e.target.value; paintDiscover(); } });
      site.addEventListener("click", (e) => {
        const t = e.target.closest("button"); if (!t) return;
        if (t.dataset.page) { dq.page = +t.dataset.page; paintDiscover(); const f = $s(".s-filters"); if (f) f.scrollIntoView({ behavior: "smooth" }); }
        if (t.hasAttribute("data-clear-filters")) { dq = { q: "", g: "", l: "", e: "", r: "", s: "pop", page: 1 }; render(true); }
      });

      const movie = (id) => {
        const m = get(id);
        if (!m) return `<div class="s-wrap s-soon"><h1>Movie not found</h1><p>It may have been removed.</p><a class="s-btn" href="#discover">Browse movies</a></div>`;
        const sim = M.filter((x) => x.id !== m.id).map((x) => ({ x, n: x.genres.filter((g) => m.genres.includes(g)).length + (x.lang === m.lang ? 1 : 0) })).sort((a, b) => b.n - a.n || b.x.rating - a.x.rating).slice(0, 7).map((o) => o.x);
        return `${m.backdrop ? `<div class="s-bd" style="background-image:linear-gradient(180deg,rgba(8,7,17,.45),#080711),url(${m.backdrop})"></div>` : ""}<div class="s-wrap"><div class="s-det">${poster(m)}<div><h1 style="font-size:2.2rem">${m.title}</h1>
      <div class="s-tags"><span class="s-tag">${m.year}</span><span class="s-tag">${hm(m.dur)}</span><span class="s-tag">${m.age}</span><span class="s-tag"><span class="s-star">★</span> ${m.rating.toFixed(1)}/10</span>${MovieData.langTags(m)}${m.genres.map((g) => `<span class="s-tag">${g}</span>`).join("")}</div>
      <p style="color:#d8d3e6;max-width:60ch">${m.desc}</p><div class="s-info"><p><b>Director</b> ${m.dir}</p><p><b>Cast</b> ${m.cast}</p></div>
      <div class="s-btns"><button class="s-btn" data-wl="${m.id}">${W[m.id] ? "Remove from Watchlist" : "Add to Watchlist"}</button><a class="s-btn ghost" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(m.title + " " + m.year + " official trailer")}">▶ Watch Trailer</a></div></div></div>
      ${row("Movies You Might Also Like", ICON.play, sim, "#discover")}</div>`;
      };

      const watchlist = () => {
        const tab = watchTab;
        const L = Object.keys(W).filter((id) => W[id] === tab && get(id)).map(get);
        const body = L.length
          ? `<div class="s-grid">${L.map((m) => `<div>${card(m)}<div class="s-actions"><button data-move="${m.id}">${tab === "want" ? "Mark as Watched" : "Move back"}</button><button data-remove="${m.id}">Remove</button></div></div>`).join("")}</div>`
          : `<div class="s-empty"><h3>Your next favourite movie is waiting to be discovered.</h3><a class="s-btn" href="#discover">Explore Movies</a></div>`;
        return `<div class="s-wrap s-page"><h1>Your Personal Movie Collection</h1><p class="sub">All the stories you want to experience, in one place.</p>
      <div class="s-tabs"><button class="s-tab ${tab === "want" ? "on" : ""}" data-tab="want">Want to Watch</button><button class="s-tab ${tab === "watched" ? "on" : ""}" data-tab="watched">Watched</button></div>${body}</div>`;
      };
      let watchTab = "want";

      // Find Your Match: 5 questions -> 5 recommendations
      const STEPS = [
        { k: "mood", q: "How are you feeling today?", o: [["💖", "Romantic"], ["👻", "Scary"], ["😄", "Funny"], ["😢", "Emotional"], ["🔍", "Suspenseful"], ["🚀", "Adventurous"]] },
        { k: "genre", q: "Pick a genre", o: ["Action", "Romance", "Thriller", "Horror", "Comedy", "Fantasy", "Drama", "Mystery"].map((x) => ["🎬", x]) },
        { k: "era", q: "Which era?", o: ["Classics", "90s", "2000s", "2010s", "Recent"].map((x) => ["📽️", x]) },
        { k: "lang", q: "Which language?", o: LANGS.map((x) => ["🗣️", x]) },
        { k: "dur", q: "How long can you sit?", o: ["Under 90 minutes", "90–120 minutes", "More than 120 minutes"].map((x) => ["⏱️", x]) },
      ];
      const MOOD_GENRES = { Romantic: ["Romance", "Drama"], Scary: ["Horror", "Thriller"], Funny: ["Comedy"], Emotional: ["Drama", "Romance"], Suspenseful: ["Thriller", "Mystery"], Adventurous: ["Action", "Fantasy", "Sci-Fi"] };
      let mm = { i: 0, a: {}, res: null };
      const recommend = () => M.map((m) => {
        const a = mm.a, why = []; let s = m.rating / 10;
        if (a.mood && m.genres.some((g) => MOOD_GENRES[a.mood].includes(g))) { s += 3; why.push("it fits your " + a.mood.toLowerCase() + " mood"); }
        if (a.genre && m.genres.includes(a.genre)) { s += 3; why.push("it’s a " + a.genre.toLowerCase() + " pick"); }
        if (inLang(m, a.lang)) { s += 3; why.push("it’s in " + m.lang); }
        if (a.era === era(m.year)) { s += 2; why.push("it’s from the " + a.era.replace("Classics", "classic") + " era"); }
        if (a.dur === durBucket(m.dur)) { s += 2; why.push("it runs " + m.dur + " min"); }
        return { m, s, why };
      }).sort((x, y) => y.s - x.s).slice(0, 5);
      const match = () => {
        if (mm.res) return `<div class="s-wrap s-page"><h1>Your Top Matches</h1><p class="sub">Five movies picked from your answers.</p>` + mm.res.map(({ m, why }) => `<div class="s-rec"><a href="#movie-${m.id}">${poster(m)}</a><div><h3 style="font-size:1.2rem">${m.title} <span class="s-star">★ ${m.rating.toFixed(1)}</span></h3><div class="s-tags">${m.genres.map((g) => `<span class="s-tag">${g}</span>`).join("")}<span class="s-tag">${m.year}</span></div><p style="color:#d8d3e6;margin:0">${m.desc}</p><p class="s-why">Why this match: ${why.length ? why.join(", ") : "it’s one of the highest rated picks"}.</p><div class="s-btns" style="margin:0"><a class="s-btn sm" href="#movie-${m.id}">View Details</a><button class="s-btn sm ghost" data-wl="${m.id}">${W[m.id] ? "Remove from Watchlist" : "Add to Watchlist"}</button></div></div></div>`).join("") + `<button class="s-btn ghost" data-restart>Start Over</button></div>`;
        const st = STEPS[mm.i], last = mm.i === STEPS.length - 1;
        return `<div class="s-wrap s-page"><h1>Let’s Find Your <span class="s-grad">Perfect Movie Match.</span></h1><p class="sub">Tell us what you’re feeling. We’ll find the story.</p>
      <div class="s-box"><div class="s-steps">${STEPS.map((_, i) => `<i class="${i <= mm.i ? "done" : ""}"></i>`).join("")}</div><small style="color:var(--muted)">Step ${mm.i + 1} of ${STEPS.length}</small><h2>${st.q}</h2>
      <div class="s-opts">${st.o.map(([e, l]) => `<button class="s-opt ${mm.a[st.k] === l ? "on" : ""}" data-opt="${l}"><span>${e}</span>${l}</button>`).join("")}</div>
      <div class="s-nav2"><button class="s-btn ghost" data-back ${mm.i ? "" : "disabled style='opacity:.4;cursor:default'"}>Back</button><button class="s-btn" data-next>${last ? "Find My Perfect Match" : "Continue"}</button></div></div></div>`;
      };
      const soon = (t) => `<div class="s-wrap s-soon"><h1>${t}</h1><p>This page is coming in the next phase.</p><a class="s-btn" href="#home">Back to Home</a></div>`;

      /* ---------- CINEBUDDY (chatbot page) ----------
         Self-contained: its helper names live inside this block, so nothing clashes with the rest of your app.
         It needs these (already in your app): M, get, GEMS, hm, era, durBucket, poster, W, $s, site, render.
         cineReply() is the "brain". Today it matches keywords against the movie list.
         To use Gemini later, replace the body of cineReply() with a call to your backend and keep the same return shape: { text, ids }. */
      const CineBuddy = (() => {
        const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
        const norm = (s) => s.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
        const GENRE_WORDS = { horror: "Horror", scary: "Horror", romantic: "Romance", romance: "Romance", "love story": "Romance", comedy: "Comedy", funny: "Comedy", thriller: "Thriller", suspense: "Thriller", mystery: "Mystery", action: "Action", "sci fi": "Sci-Fi", "science fiction": "Sci-Fi", fantasy: "Fantasy", drama: "Drama", emotional: "Drama", adventure: "Action" };
        const LANG_WORDS = { bollywood: "Hindi", hindi: "Hindi", english: "English", hollywood: "English", korean: "Korean", tamil: "Tamil", kollywood: "Tamil", telugu: "Telugu", tollywood: "Telugu" };
        const has = (t, word) => new RegExp("\\b" + word + "\\b").test(t);
        const eraFromText = (t) => /\b(90s|1990s|nineties)\b/.test(t) ? "90s" : has(t, "2000s") ? "2000s" : has(t, "2010s") ? "2010s" : /\b(classic|classics|old)\b/.test(t) ? "Classics" : /\b(recent|latest|new|2020s)\b/.test(t) ? "Recent" : "";
        function findMovie(t) {                                   // is a movie title mentioned in the message?
          return M.find((m) => {
            const full = norm(m.title), bare = full.replace(/^(the|a) /, "");
            return [full, m.id.replace(/-/g, " "), bare.length > 5 && bare !== "others" ? bare : full].some((a) => a && has(t, a));
          });
        }
        const similarTo = (m) => M.filter((x) => x.id !== m.id).map((x) => ({ x, s: x.genres.filter((g) => m.genres.includes(g)).length * 3 + (x.lang === m.lang ? 2 : 0) + (Math.abs(x.year - m.year) < 8 ? 1 : 0) + x.rating / 20 })).sort((a, b) => b.s - a.s).slice(0, 4).map((o) => o.x.id);

        async function cineReply(text) {
          const t = norm(text);
          const named = findMovie(t);
          if (/^(hi|hello|hey|hii|yo)\b/.test(t) && !named) return { text: "Hey! 🍿 Tell me a mood, a genre, a language or a movie you loved, and I’ll find your next watch.", ids: [] };
          if (/\b(thanks|thank you)\b/.test(t)) return { text: "Happy to help! Want another pick?", ids: [] };
          if (named && /\b(similar|like|same as|such as|more)\b/.test(t)) return { text: `If you liked ${named.title}, these should hit the same spot:`, ids: similarTo(named) };
          if (named) return { text: `${named.title} (${named.year}) was directed by ${named.dir} and stars ${named.cast}. ${named.desc} It runs ${hm(named.dur)} and is rated ${named.rating.toFixed(1)}/10.`, ids: [named.id] };
          if (/\bjump ?scares?\b/.test(t) && /\b(horror|scary)\b/.test(t))
            return { text: "These horror picks lean more on atmosphere and dread than sudden jump scares. Everyone’s tolerance is different, so skim a few reviews before you press play.", ids: ["the-others", "tumbbad", "shutter-island", "babadook"] };

          const genres = [...new Set(Object.keys(GENRE_WORDS).filter((w) => has(t, w)).map((w) => GENRE_WORDS[w]))];
          const lang = Object.keys(LANG_WORDS).filter((w) => has(t, w)).map((w) => LANG_WORDS[w])[0] || "";
          const eraWant = eraFromText(t);
          const dur = /\b(short|quick|under 90)\b/.test(t) ? "Under 90 minutes" : /\b(long|epic)\b/.test(t) ? "More than 120 minutes" : "";

          if (/\b(underrated|hidden gems?|lesser known)\b/.test(t)) {
            let ids = GEMS.filter((id) => { const m = get(id); return (!genres.length || genres.some((g) => m.genres.includes(g))) && (!lang || inLang(m, lang)); });
            if (!ids.length) ids = GEMS;
            return { text: "Here are some underrated picks that deserve more attention:", ids: ids.slice(0, 4) };
          }
          if (!genres.length && !lang && !eraWant && !dur) {
            if (/\b(tonight|something|anything|surprise|watch)\b/.test(t)) {
              const top = [...M].sort((a, b) => b.rating - a.rating).slice(0, 12).sort(() => Math.random() - 0.5).slice(0, 3);
              return { text: "Here are three well-loved picks for tonight:", ids: top.map((m) => m.id) };
            }
            return { text: "I’m not sure what you’re after yet. Try a mood, a genre, a language, an era, or a movie you love. For example: “funny Hindi movies” or “movies like Inception”.", ids: [] };
          }
          const max = genres.length * 3 + (lang ? 4 : 0) + (eraWant ? 2 : 0) + (dur ? 2 : 0);
          const ranked = M.map((m) => {
            let s = genres.filter((g) => m.genres.includes(g)).length * 3 + (lang && inLang(m, lang) ? 4 : 0) + (eraWant && era(m.year) === eraWant ? 2 : 0) + (dur && durBucket(m.dur) === dur ? 2 : 0);   // language counts most
            return { m, s, rank: s + m.rating / 20 };
          }).filter((x) => x.s > 0).sort((a, b) => b.rank - a.rank).slice(0, 4);
          const exact = ranked.filter((x) => x.s === max).length;
          const label = `${dur ? (dur.startsWith("Under") ? "short " : "long ") : ""}${lang ? lang + " " : ""}${genres.join(" / ").toLowerCase()} movies${eraWant ? " from the " + eraWant.replace("Classics", "classic era") : ""}`.replace("  ", " ");
          const note = exact === ranked.length ? "" : exact ? ` I found ${exact} exact match${exact > 1 ? "es" : ""} in my collection, plus the closest alternatives.` : " I don’t have an exact match yet, so these are the closest.";
          return { text: `Here are ${ranked.length} picks for ${label}.${note}`, ids: ranked.map((x) => x.m.id) };
        }

        const BUDDY_CHIPS = ["Recommend a horror movie without jump scares", "Suggest romantic Bollywood movies from the 90s", "Movies similar to Drishyam", "Suggest underrated thriller movies"];
        const QUICK = [["Movie Recommendations", "Suggest something interesting to watch tonight"], ["Horror Movies", "Suggest a horror movie"], ["Romantic Movies", "Recommend romantic movies"], ["Underrated Movies", "Recommend underrated movies"]];
        let chats = [];
        try { chats = JSON.parse(localStorage.getItem("cm_chats") || "[]"); } catch (e) { }
        if (!chats.length) chats = [{ id: null, title: "", msgs: [] }];
        let cur = chats.length - 1;
        const saveChats = () => { try { localStorage.setItem("cm_chats", JSON.stringify(chats.slice(-15))); } catch (e) { } };
        const compactCatalog = () => M.slice(0, 350).map((m) => ({
          id: m.id, title: m.title, year: m.year, genres: m.genres, lang: m.lang,
          langs: m.langs, rating: m.rating, dur: m.dur, dir: m.dir, cast: m.cast, desc: m.desc
        }));
        async function loadChats() {
          try {
            const res = await apiFetch("/api/chats");
            if (!res.ok) return;
            const data = await res.json();
            if (Array.isArray(data.chats) && data.chats.length) {
              chats = data.chats.slice().reverse();
              cur = chats.length - 1;
              saveChats();
            }
          } catch (e) { }
        }
        async function createServerChat() {
          try {
            const res = await apiFetch("/api/chats", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ title: "", msgs: [] }),
            });
            if (!res.ok) return null;
            const data = await res.json();
            return data.chat || null;
          } catch (e) { return null; }
        }

        const mini = (m) => `<div class="s-mini"><a href="#movie-${m.id}">${poster(m)}</a><b>${m.title}</b><small>${m.year} · ★ ${m.rating.toFixed(1)}</small><button class="s-btn sm" data-wl="${m.id}">${W[m.id] ? "Remove from Watchlist" : "Add to Watchlist"}</button></div>`;
        const msgHtml = (m) => m.role === "user"
          ? `<div class="s-msg u"><p>${esc(m.text)}</p></div>`
          : `<div class="s-msg b"><i>🍿</i><div><p>${esc(m.text)}</p>${m.ids && m.ids.length ? `<div class="s-minis">${m.ids.map((id) => get(id)).filter(Boolean).map(mini).join("")}</div>` : ""}</div></div>`;
        const recents = () => chats.map((c, i) => ({ c, i })).filter((x) => x.c.title).reverse().slice(0, 8)
          .map(({ c, i }) => `<button class="s-recent ${i === cur ? "on" : ""}" data-chat-open="${i}">${esc(c.title)}</button>`).join("") || '<small style="color:var(--muted)">No conversations yet</small>';
        const chatBody = (typing) => !chats[cur].msgs.length && !typing
          ? `<div class="s-welcome"><h2>Hey Movie Lover! 🍿</h2><p>I’m CineBuddy. Tell me what you love watching, and I’ll find your next favourite movie.</p><div class="s-chips">${BUDDY_CHIPS.map((q) => `<button class="s-chip" data-ask="${esc(q)}">${q}</button>`).join("")}</div></div>`
          : `<div class="s-log">${chats[cur].msgs.map(msgHtml).join("")}${typing ? '<div class="s-msg b"><i>🍿</i><div><p class="s-dots"><span></span><span></span><span></span></p></div></div>' : ""}</div>`;
        function paintChat(typing) {                              // update only the chat area, so typing in the box is never interrupted
          const body = $s("#chat-body"); if (!body) return;
          body.innerHTML = chatBody(typing); $s("#chat-recents").innerHTML = recents(); body.scrollTop = body.scrollHeight;
        }
        async function ask(text) {
          text = text.trim(); if (!text) return;
          const chat = chats[cur];
          if (!chat.id) {
            const created = await createServerChat();
            if (created) chat.id = created.id;
          }
          chat.msgs.push({ role: "user", text }); if (!chat.title) chat.title = text.slice(0, 34);
          saveChats(); paintChat(true);
          let reply = null;
          try {
            const res = await apiFetch("/api/cinebuddy/reply", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ message: text, chatId: chat.id, catalog: compactCatalog() }),
            });
            if (res.ok) reply = await res.json();
          } catch (e) { }
          if (!reply) {
            reply = await cineReply(text);
            await new Promise((r) => setTimeout(r, 450));
          }
          chat.msgs.push({ role: "bot", text: reply.text, ids: reply.ids }); saveChats(); paintChat(false);
        }
        const cinebuddy = () => `<div class="s-wrap"><div class="s-chat">
    <aside class="s-cside"><button class="s-btn" data-chat-new>+ New Chat</button><h4>Recent Conversations</h4><div id="chat-recents">${recents()}</div><h4>Quick Picks</h4>
      ${QUICK.map(([l, q]) => `<button class="s-recent" data-ask="${esc(q)}">${l}</button>`).join("")}<button class="s-recent clear" data-chat-clear>Clear Chat</button></aside>
    <section class="s-cmain"><div id="chat-body" class="s-cbody">${chatBody(false)}</div>
      <form id="chat-form" class="s-cform"><input id="chat-in" placeholder="Ask me anything about movies..." autocomplete="off" aria-label="Message CineBuddy"><button class="s-send" aria-label="Send"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/></svg></button></form></section></div></div>`;

        // Buttons and the message form inside the CineBuddy page
        site.addEventListener("click", (e) => {
          const t = e.target.closest("button"); if (!t) return;
          const d = t.dataset;
          if (d.ask) ask(d.ask);
          if (t.hasAttribute("data-chat-new")) { if (chats[cur].msgs.length) { chats.push({ id: null, title: "", msgs: [] }); cur = chats.length - 1; saveChats(); } render(true); }
          if (d.chatOpen) { cur = +d.chatOpen; render(true); }
          if (t.hasAttribute("data-chat-clear")) {
            const oldId = chats[cur].id;
            chats[cur] = { id: null, title: "", msgs: [] };
            saveChats();
            if (oldId) apiFetch("/api/chats/" + oldId, { method: "DELETE" }).catch(() => { });
            render(true);
          }
        });
        site.addEventListener("submit", (e) => {
          if (e.target.id !== "chat-form") return;
          e.preventDefault();
          const input = $s("#chat-in"); const q = input.value; input.value = ""; ask(q);
        });

        return { page: cinebuddy, loadChats };
      })();

      /* ---------- MOVIE DATASET (live from TMDB) ----------
         Loads thousands of real movies, with posters, into your movie list (M) while the page is open.
         What it does, in order:
           1. Shows movies saved from last time instantly (browser storage), so the site is never empty.
           2. Refreshes the Home rows (trending, popular, top rated, hidden gems) every time you open the site.
           3. Once a day, downloads a big pool: for each language below, the most popular and the best rated movies.
           4. In the background, adds runtime, director, cast, age rating and "also available in" languages to each movie.
         Needs (already in your app): M, get, era, render, $s, site, and a TMDB key (a short OMDb key cannot list movies).
         Change the numbers in CONFIG to load fewer or more movies. */
      const inLang = (m, l) => m.lang === l || (m.langs || []).includes(l);   // true if the movie is in that language (original OR dubbed)

      const MovieData = (() => {
        const CONFIG = {
          languages: { hi: "Hindi", ko: "Korean", ta: "Tamil", te: "Telugu", en: "English" },   // the languages on your site
          popularPages: 8,      // 8 pages x 20 movies = 160 most popular movies per language
          topPages: 4,          // 4 pages x 20 movies = 80 best rated movies per language
          minVotes: 150,        // ignore movies with fewer votes (removes junk)
          refreshHours: 24,     // re-download the big pool once a day
          needOverviewForDub: true,   // count "available in Hindi" only if TMDB has a translated description in Hindi
        };
        const L = CONFIG.languages;
        const IMG = "https://image.tmdb.org/t/p/";
        const GENRE = { 28: "Action", 12: "Adventure", 16: "Animation", 35: "Comedy", 80: "Crime", 99: "Documentary", 18: "Drama", 10751: "Family", 14: "Fantasy", 36: "History", 27: "Horror", 10402: "Music", 9648: "Mystery", 10749: "Romance", 878: "Sci-Fi", 10770: "TV Movie", 53: "Thriller", 10752: "War", 37: "Western" };
        const CACHE_KEY = "cm_movies_v1";
        const DATA_KEY = "cm_tmdb_data_key";            // used only when your main key is a short OMDb key
        const sameTitle = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
        const shortKey = (k) => k.length <= 12;          // OMDb keys are short; TMDB keys are 32+ characters
        let cache = { ts: 0, movies: [], lists: {} };
        let running = false, pill = null;
        const known = new Set(M.map((m) => m.id));
        const handMade = new Set(M.map((m) => sameTitle(m.title) + m.year));   // movies you already have by hand: don't add them twice

        /* ----- the key ----- */
        function dataKey() {
          if (serverTmdb.configured && serverTmdb.canDiscover) return "server";
          const main = typeof tmdb !== "undefined" ? tmdb.key : "";
          if (main && !shortKey(main)) return main;
          try { return localStorage.getItem(DATA_KEY) || ""; } catch (e) { return ""; }
        }

        /* ----- storage (compact, so thousands of movies fit in the browser) ----- */
        const pack = (m) => ({ i: m.tmdb, t: m.title, y: m.year, g: m.genres, l: m.lang, L: m.langs, r: m.rating, v: m.votes, p: Math.round(m.popularity), d: m.dur, a: m.age, dr: m.dir, c: m.cast, o: m.desc, pp: m.pp, bp: m.bp, e: m.e ? 1 : 0 });
        const unpack = (o) => ({
          id: "t" + o.i, tmdb: o.i, fromTMDB: true, title: o.t, year: o.y, genres: o.g, lang: o.l, langs: o.L, rating: o.r, votes: o.v, popularity: o.p, dur: o.d, age: o.a, dir: o.dr, cast: o.c, desc: o.o, pp: o.pp, bp: o.bp,
          poster: o.pp ? IMG + "w500" + o.pp : null, backdrop: o.bp ? IMG + "w1280" + o.bp : null, e: !!o.e
        });
        function save() {
          try { cache.movies = M.filter((m) => m.fromTMDB).map(pack); localStorage.setItem(CACHE_KEY, JSON.stringify(cache)); } catch (e) { /* storage full: it still works, just reloads next time */ }
        }
        function restore() {                                      // runs once, right now, before the first page is drawn
          try {
            const c = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
            if (!c) return;
            cache = c;
            c.movies.forEach((o) => { const m = unpack(o); if (!known.has(m.id)) { known.add(m.id); M.push(m); } });
          } catch (e) { /* ignore a damaged cache */ }
        }
        restore();

        /* ----- talking to TMDB (via backend proxy when configured) ----- */
        async function api(path, params = {}) {
          const key = dataKey();
          const useServer = key === "server";
          const token = !useServer && key.length > 40;         // short key goes in the address, the long token in a header
          const qs = new URLSearchParams({ include_adult: "false", ...params, ...(useServer || token ? {} : { api_key: key }) });
          const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 20000);   // give up after 20 seconds
          try {
            const url = useServer ? `/api/tmdb${path}?${qs}` : `https://api.themoviedb.org/3${path}?${qs}`;
            const res = useServer
              ? await apiFetch(url, { signal: ctl.signal })
              : await fetch(url, {
                  signal: ctl.signal,
                  ...(token ? { headers: { Authorization: "Bearer " + key } } : {}),
                });
            if (res.status === 401) throw new Error("rejected");
            if (!res.ok) {
              const errBody = await res.json().catch(() => ({}));
              throw new Error(errBody.error || ("TMDB answered with error " + res.status));
            }
            return await res.json();
          } catch (e) {
            if (e.name === "AbortError") throw new Error("no answer after 20 seconds");
            throw e;
          } finally { clearTimeout(timer); }
        }
        async function pool(items, size, worker) {                // run `size` requests at the same time
          let i = 0;
          await Promise.all(Array.from({ length: size }, async () => { while (i < items.length) await worker(items[i++]); }));
        }

        /* ----- turning a TMDB result into one of your movies ----- */
        function addResult(res) {                                 // returns the movie id, or null if the movie is unusable
          const id = "t" + res.id;
          if (known.has(id)) return id;
          if (!res.poster_path || !res.overview || !res.release_date || !res.vote_average) return null;
          const year = +res.release_date.slice(0, 4);
          if (handMade.has(sameTitle(res.title) + year)) return null;
          const lang = L[res.original_language] || (res.original_language || "").toUpperCase();
          const genres = (res.genre_ids || []).map((g) => GENRE[g]).filter(Boolean);
          const m = unpack({
            i: res.id, t: res.title, y: year, g: genres.length ? genres : ["Other"], l: lang, L: [lang], r: Math.round(res.vote_average * 10) / 10, v: res.vote_count, p: res.popularity,
            d: null, a: "NR", dr: "", c: "", o: res.overview.length > 320 ? res.overview.slice(0, 317) + "…" : res.overview, pp: res.poster_path, bp: res.backdrop_path || "", e: 0
          });
          known.add(id); M.push(m);
          return id;
        }
        const ingest = (results) => results.map(addResult).filter(Boolean);

        /* ----- 1) the Home rows (refreshed every visit) ----- */
        async function loadHomeLists() {
          const defs = { trending: ["/trending/movie/week", 2], popular: ["/movie/popular", 2], top: ["/movie/top_rated", 3] };
          for (const [name, [path, pages]] of Object.entries(defs)) {
            let ids = [];
            for (let p = 1; p <= pages; p++) ids = ids.concat(ingest((await api(path, { page: p })).results));
            cache.lists[name] = ids.slice(0, 16);
          }
          let gems = [];                                           // well rated but not huge: good "hidden gems" in the four non-English languages
          for (const code of Object.keys(L).filter((c) => c !== "en"))
            gems = gems.concat(ingest((await api("/discover/movie", { with_original_language: code, sort_by: "vote_average.desc", "vote_average.gte": 7.2, "vote_count.gte": 200, "vote_count.lte": 3000 })).results).slice(0, 4));
          cache.lists.gems = gems;
        }

        /* ----- 2) the big pool (once a day) ----- */
        async function loadPool() {
          const jobs = [];
          Object.keys(L).forEach((code) => {
            for (let p = 1; p <= CONFIG.popularPages; p++) jobs.push({ with_original_language: code, sort_by: "popularity.desc", "vote_count.gte": CONFIG.minVotes, page: p });
            for (let p = 1; p <= CONFIG.topPages; p++) jobs.push({ with_original_language: code, sort_by: "vote_average.desc", "vote_count.gte": 300, page: p });
          });
          let failed = 0;
          await pool(jobs, 5, async (params) => {
            try { ingest((await api("/discover/movie", params)).results); }
            catch (e) { if (e.message === "rejected") throw e; failed++; }
            say(`Loading movies… ${M.length} so far`);
          });
          if (failed === jobs.length) throw new Error("every request failed");
          cache.ts = Date.now(); save(); refreshViews();
        }

        /* ----- 3) details + "also available in" languages (background) ----- */
        async function enrich(m) {
          if (m.e || m.busy) return;
          m.busy = true;
          try {
            const d = await api("/movie/" + m.tmdb, { append_to_response: "credits,translations,release_dates" });
            const crew = (d.credits && d.credits.crew) || [], cast = (d.credits && d.credits.cast) || [];
            m.dur = d.runtime || null;
            m.dir = crew.filter((c) => c.job === "Director").slice(0, 2).map((c) => c.name).join(", ");
            m.cast = cast.slice(0, 4).map((c) => c.name).join(", ");
            const cert = (country) => {
              const r = ((d.release_dates || {}).results || []).find((x) => x.iso_3166_1 === country);
              const e = r && r.release_dates.find((x) => x.certification);
              return e ? e.certification : "";
            };
            m.age = cert("IN") || cert("US") || "NR";
            const gs = (d.genres || []).map((g) => GENRE[g.id]).filter(Boolean);
            if (gs.length) m.genres = gs;
            // Languages: the original one, any language spoken in the film, and any non-English language TMDB has a translation for.
            // TMDB does not store "dubbed audio", so a translation is the closest signal. English is only counted when spoken in the film,
            // because TMDB has English text for almost every foreign film.
            const langs = new Set([m.lang]);
            (d.spoken_languages || []).forEach((s) => { if (L[s.iso_639_1]) langs.add(L[s.iso_639_1]); });
            ((d.translations || {}).translations || []).forEach((t) => {
              if (t.iso_639_1 !== "en" && L[t.iso_639_1] && (!CONFIG.needOverviewForDub || (t.data && t.data.overview))) langs.add(L[t.iso_639_1]);
            });
            m.langs = [...langs];
            m.e = true;
          } finally { m.busy = false; }
        }
        async function enrichAll() {
          const todo = M.filter((m) => m.fromTMDB && !m.e).sort((a, b) => b.popularity - a.popularity);
          let done = 0, failed = 0;
          await pool(todo, 5, async (m) => {
            try { await enrich(m); } catch (e) { if (e.message === "rejected") throw e; failed++; }
            done++;
            if (done % 10 === 0) say(`Adding details and languages… ${done} / ${todo.length}`);
            if (done % 60 === 0) { save(); refreshViews(); }
          });
          save(); refreshViews();
        }

        /* ----- keep the screen up to date while data arrives ----- */
        let timer;
        function refreshViews() {
          clearTimeout(timer);
          timer = setTimeout(() => {
            const h = location.hash || "#home";
            if (h === "#home") { if (document.activeElement.id !== "hero-q") render(true); }
            else if (h.startsWith("#discover")) { const el = $s("#dres"); if (el && typeof discoverList === "function") el.innerHTML = discoverList(); }
            else if (h.startsWith("#movie-")) { const el = $s(".s-det"); if (el) render(true); }
          }, 700);
        }
        addEventListener("hashchange", () => {                    // opening a movie? load its details right away
          const [r, id] = (location.hash || "").slice(1).split(/-(.+)/);
          const m = r === "movie" && get(id);
          if (m && m.fromTMDB && !m.e && dataKey()) enrich(m).then(() => { if (location.hash === "#movie-" + id) render(true); }).catch(() => { });
        });

        /* ----- the little status box (bottom left) ----- */
        function say(html) {
          if (!pill) { pill = document.createElement("div"); pill.id = "md-status"; document.body.appendChild(pill); }
          pill.style.display = html ? "block" : "none";
          pill.innerHTML = html || "";
        }
        const needKey = () => say(`${(serverTmdb.configured && !serverTmdb.canDiscover) || (typeof tmdb !== "undefined" && tmdb.key && shortKey(tmdb.key)) ? "Your OMDb key can’t list movies." : "To load thousands of movies,"} paste a <b>TMDB</b> API key here:<input id="md-key" type="password" placeholder="TMDB API key" autocomplete="off"><button data-md-save>Save</button>`);
        document.addEventListener("click", (e) => {
          const t = e.target.closest("button"); if (!t) return;
          if (t.hasAttribute("data-md-save")) { const k = (document.getElementById("md-key") || {}).value; if (k && k.trim()) { try { localStorage.setItem(DATA_KEY, k.trim()); } catch (x) { } start(); } }
          if (t.hasAttribute("data-md-retry")) start();
          if (t.hasAttribute("data-md-reset")) { try { localStorage.removeItem(DATA_KEY); } catch (x) { } needKey(); }
        });
        site.addEventListener("submit", (e) => { if (e.target.id === "tmdb-form") setTimeout(start, 400); });   // you just connected a key in the footer

        /* ----- go! ----- */
        async function start() {
          if (running) return;
          if (!dataKey()) return needKey();
          running = true;
          try {
            say("Loading movies…");
            await loadHomeLists(); refreshViews();
            const fresh = cache.ts && Date.now() - cache.ts < CONFIG.refreshHours * 3600e3 && M.filter((m) => m.fromTMDB).length > 300;
            if (!fresh) await loadPool();
            await enrichAll();
            say("");
          } catch (e) {
            console.error("CeneMatch dataset:", e);
            const why = String(e.message || e).replace(/[<>&]/g, "");
            say(e.message === "rejected"
              ? (dataKey() === "server" ? 'TMDB rejected the server API key in .env.' : 'TMDB rejected that key. <button data-md-reset>Change key</button>')
              : `Couldn’t load movies from TMDB.<br><small style="color:#AAA5B8">Reason: ${why}. If this keeps happening, your internet provider may block TMDB: try a VPN or DNS 1.1.1.1.</small><br><button data-md-retry>Retry</button>`);
          } finally { running = false; }
        }

        /* ----- small helpers the pages use ----- */
        function row(name, fallbackIds) {                         // a Home row: fresh TMDB list if we have it, otherwise your hand-made list
          const ids = cache.lists[name];
          const live = ids && ids.length >= 6 ? ids.map((id) => get(id)).filter(Boolean) : null;
          return live && live.length >= 6 ? live : fallbackIds ? fallbackIds.map((id) => get(id)).filter(Boolean) : [...M].sort((a, b) => b.rating - a.rating).slice(0, 8);
        }
        function langTags(m) {                                    // language tags on the movie page: original + "Also in ..."
          const extra = (m.langs || []).filter((x) => x !== m.lang);
          return `<span class="s-tag">${m.lang}</span>` + (extra.length ? `<span class="s-tag dub" title="Also spoken or available (dubbed/translated) in these languages">Also in ${extra.join(", ")}</span>` : "");
        }
        return { start, row, langTags };
      })();

      /* ---------- PROFILE & WEBSITE PREFERENCES ---------- */
      const THEMES = {
        violet: ["Violet Pulse", "#8B35E8", "#E83E91"],
        gold: ["Royal Gold", "#D9AC4C", "#F59E0B"],
        ocean: ["Ocean Neon", "#0EA5E9", "#6366F1"],
        crimson: ["Cinema Crimson", "#E11D48", "#FB7185"],
      };
      const escHtml = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
      let profStatus = { profile: "", pass: "", prefs: "" };
      function prefsKey() {
        const u = session();
        return "cm_prefs_" + ((u && (u.id || u.email)) || "guest");
      }
      function loadPrefs() {
        let p = { theme: "violet", mode: "dark", compact: false, bio: "", favGenre: "", favLang: "" };
        try { p = { ...p, ...JSON.parse(localStorage.getItem(prefsKey()) || "{}") }; } catch (e) { }
        const meta = (session() && session().meta) || {};
        if (meta.bio !== undefined && !p.bio) p.bio = meta.bio;
        if (meta.favGenre && !p.favGenre) p.favGenre = meta.favGenre;
        if (meta.favLang && !p.favLang) p.favLang = meta.favLang;
        if (meta.theme && THEMES[meta.theme]) p.theme = meta.theme;
        if (meta.mode === "light" || meta.mode === "dark") p.mode = meta.mode;
        return p;
      }
      function savePrefs(next) {
        const merged = { ...loadPrefs(), ...next };
        try { localStorage.setItem(prefsKey(), JSON.stringify(merged)); } catch (e) { }
        applyPrefs(merged);
        return merged;
      }
      function applyPrefs(prefs) {
        const p = prefs || loadPrefs();
        const th = THEMES[p.theme] || THEMES.violet;
        site.style.setProperty("--purple", th[1]);
        site.style.setProperty("--pink", th[2]);
        site.classList.toggle("compact", !!p.compact);
        const isLight = p.mode === "light";
        site.classList.toggle("light", isLight);
        document.body.classList.toggle("light-mode", isLight);
      }
      const profile = () => {
        const u = session() || {};
        const name = u.name || "Movie Lover";
        const email = u.email || "Not provided";
        const p = loadPrefs();
        const wantCount = Object.values(W).filter((v) => v === "want").length;
        const watchedCount = Object.values(W).filter((v) => v === "watched").length;
        const msgBox = (k) => profStatus[k] ? `<p class="s-prof-msg ${profStatus[k].ok ? "ok" : "err"}">${escHtml(profStatus[k].text)}</p>` : "";
        return `<div class="s-wrap s-page">
      <div class="s-box s-prof-hd">
        <div class="s-prof-user">
          <div class="s-prof-pic">${escHtml(name[0].toUpperCase())}</div>
          <div class="s-prof-meta">
            <h1>${escHtml(name)}</h1>
            <p>${escHtml(email)}</p>
            ${p.bio ? `<p style="color:#d8d3e6;margin:4px 0 10px">${escHtml(p.bio)}</p>` : ""}
            <div class="s-prof-stats">
              <span class="s-tag">${wantCount} Want to Watch</span>
              <span class="s-tag">${watchedCount} Watched</span>
              ${p.favGenre ? `<span class="s-tag">Loves ${escHtml(p.favGenre)}</span>` : ""}
              ${p.favLang ? `<span class="s-tag">${escHtml(p.favLang)}</span>` : ""}
            </div>
          </div>
        </div>
        <div class="s-btns" style="margin:0">
          <a class="s-btn ghost sm" href="#watchlist">My Watchlist</a>
          <button class="s-btn sm" data-logout>Sign out</button>
        </div>
      </div>

      <div class="s-prof-grid">
        <form class="s-box s-prof-card" id="profile-form">
          <h2>Edit Profile</h2>
          <p class="sub">Update your name and movie preferences.</p>
          <div class="s-field"><label for="prof-name">Display Name</label><input class="s-input" id="prof-name" value="${escHtml(name)}" required minlength="2" maxlength="80"></div>
          <div class="s-field"><label for="prof-email">Email</label><input class="s-input" id="prof-email" value="${escHtml(email)}" disabled style="opacity:.7"></div>
          <div class="s-field"><label for="prof-bio">Bio / Mood Tagline</label><input class="s-input" id="prof-bio" value="${escHtml(p.bio)}" placeholder="e.g. Thriller &amp; sci-fi fan" maxlength="120"></div>
          <div class="s-field"><label for="prof-genre">Favorite Genre</label><select class="s-select" id="prof-genre">${opts(GENRES, p.favGenre, "Any genre")}</select></div>
          <div class="s-field"><label for="prof-lang">Preferred Language</label><select class="s-select" id="prof-lang">${opts(LANGS, p.favLang, "Any language")}</select></div>
          <button class="s-btn sm" type="submit">Save Profile</button>
          ${msgBox("profile")}
        </form>

        <form class="s-box s-prof-card" id="profile-pass-form">
          <h2>Change Password</h2>
          <p class="sub">Set or update your account password.</p>
          <div class="s-field"><label for="prof-pass1">New Password</label><input class="s-input" id="prof-pass1" type="password" placeholder="8+ characters with letters &amp; a number" autocomplete="new-password"></div>
          <div class="s-field"><label for="prof-pass2">Confirm New Password</label><input class="s-input" id="prof-pass2" type="password" placeholder="Repeat new password" autocomplete="new-password"></div>
          <button class="s-btn sm" type="submit">Update Password</button>
          ${msgBox("pass")}
        </form>

        <form class="s-box s-prof-card" id="profile-prefs-form">
          <h2>Customize Website</h2>
          <p class="sub">Pick your theme mode, colors, and card layout.</p>
          <label style="display:block;font-size:.82rem;color:var(--muted);font-weight:600;margin-bottom:8px">Appearance Mode</label>
          <div class="s-mode-btns">
            <button type="button" class="s-swatch ${p.mode !== "light" ? "on" : ""}" data-mode="dark">🌙 Dark Mode</button>
            <button type="button" class="s-swatch ${p.mode === "light" ? "on" : ""}" data-mode="light">☀️ Light Mode</button>
          </div>
          <label style="display:block;font-size:.82rem;color:var(--muted);font-weight:600;margin-bottom:8px">Accent Theme</label>
          <div class="s-swatches">
            ${Object.entries(THEMES).map(([k, [label, c1, c2]]) => `<button type="button" class="s-swatch ${p.theme === k ? "on" : ""}" data-theme="${k}"><i style="background:linear-gradient(135deg,${c1},${c2})"></i>${label}</button>`).join("")}
          </div>
          <label class="s-toggle"><input type="checkbox" id="prof-compact" ${p.compact ? "checked" : ""}> Compact movie cards grid</label>
          <div class="s-btns" style="margin:0">
            <button class="s-btn sm" type="submit">Save Appearance</button>
            <button class="s-btn ghost sm" type="button" data-prof-reset>Reset Default</button>
          </div>
          ${msgBox("prefs")}
        </form>
      </div>
    </div>`;
      };

      /* ---------- 5. ROUTER + SHELL ---------- */
      const NAV = [["home", "Home"], ["discover", "Discover"], ["match", "Find Your Match"], ["watchlist", "Watchlist"], ["cinebuddy", "CineBuddy"]];
      function session() {
        if (window.__currentUser) return window.__currentUser;
        try { return JSON.parse(localStorage.getItem("cm_session") || "null"); } catch (e) { return null; }
      }
      function render(keepScroll) {
        const [r, id] = (location.hash || "#home").slice(1).split(/-(.+)/);
        if (r === "discover" && id) {
          dq = { q: "", g: "", l: "", e: "", r: "", s: id, page: 1 };   // "View All" links: clear filters and pick the sort order
          history.replaceState(null, "", "#discover");
        }
        const active = r === "movie" ? "discover" : r;
        const name = (session() || {}).name || "U";
        const page = { home, discover, match, watchlist, profile }[r] ? { home, discover, match, watchlist, profile }[r]() : r === "movie" ? movie(id) : r === "cinebuddy" ? CineBuddy.page() : soon("Page not found");
        site.innerHTML = `<header class="s-nav"><div class="s-wrap"><a class="s-logo" href="#home">${ICON.clap} CeneMatch</a>
      <nav class="s-links" id="s-links">${NAV.map(([k, l]) => `<a href="#${k}" class="${k === active ? "on" : ""}">${l}</a>`).join("")}</nav>
      <a href="#discover" aria-label="Search" style="color:var(--muted)">${ICON.search}</a><button class="s-avatar" data-go-profile title="Profile (${escHtml(name)})" aria-label="Profile">${escHtml(name[0].toUpperCase())}</button><button class="s-burger" data-burger aria-label="Menu">☰</button></div></header>
      ${page}<footer class="s-foot"><b style="color:#fff">CeneMatch</b><br>Every Movie Has a Match. · Discovery only: we don’t host or distribute movies.${tmdbFooter()}</footer>`;
        if (!keepScroll) window.scrollTo(0, 0);
      }

      /* ---------- 6. EVENTS (one listener per type, using data-... attributes) ---------- */
      site.addEventListener("click", async (e) => {
        const bucketHit = e.target.closest("#cm-bucket-hit");
        if (bucketHit) {
          bucketHit.classList.remove("is-pop"); bucketHit.getBoundingClientRect(); bucketHit.classList.add("is-pop");
          const fx = $s("#cm-pop-fx");
          if (fx) {
            let puffs = "";
            for (let i = 0; i < 10; i++) {
              const x = 325 + Math.random() * 110;
              const dx = ((Math.random() - 0.5) * 140).toFixed(0) + "px";
              const dy = (-55 - Math.random() * 85).toFixed(0) + "px";
              const dr = Math.round((Math.random() - 0.5) * 260) + "deg";
              puffs += `<circle class="cm-kernel" cx="${x.toFixed(0)}" cy="162" r="${(5 + Math.random() * 4).toFixed(1)}" fill="url(#cm-corn-g)" style="--dx:${dx};--dy:${dy};--dr:${dr}"/>`;
            }
            fx.innerHTML = puffs;
          }
          const pool = M.filter((m) => m.rating >= 7.8);
          const pickList = pool.length ? pool : M;
          const m = pickList[Math.floor(Math.random() * pickList.length)];
          const box = $s("#cm-bucket-pick");
          if (box && m) {
            box.innerHTML = `${m.poster ? `<img src="${m.poster}" alt="${escHtml(m.title)}">` : `<div class="s-pick-ph">${escHtml(m.title[0])}</div>`}
              <div class="s-bucket-pick-info"><small>Bucket Surprise Pick 🍿</small><b><a href="#movie-${m.id}">${escHtml(m.title)}</a></b><span>${m.year} · ${escHtml(m.genres[0])} · ★ ${m.rating.toFixed(1)}</span></div>
              <a class="s-btn sm" href="#movie-${m.id}">View</a>
              <button class="s-bucket-pick-x" type="button" data-pick-close aria-label="Close">✕</button>`;
            box.classList.add("is-open");
          }
          return;
        }
        const reelHit = e.target.closest("#cm-reel-hit");
        if (reelHit) { reelHit.classList.remove("is-spin"); reelHit.getBoundingClientRect(); reelHit.classList.add("is-spin"); return; }
        const clapHit = e.target.closest("#cm-clap-hit");
        if (clapHit) { clapHit.classList.remove("is-snap"); clapHit.getBoundingClientRect(); clapHit.classList.add("is-snap"); return; }
        const t = e.target.closest("button,a"); if (!t) return;
        const d = t.dataset;
        if (t.hasAttribute("data-pick-close")) { const box = $s("#cm-bucket-pick"); if (box) box.classList.remove("is-open"); return; }
        if (d.bm || d.wl) {                                   // add / remove watchlist
          const id = d.bm || d.wl;
          setWatchStatus(id, W[id] ? null : "want");
          if (d.bm && $s(".s-tabs")) return render();
          if (d.bm) t.classList.toggle("on", !!W[id]); else t.textContent = W[id] ? "Remove from Watchlist" : "Add to Watchlist";
          site.querySelectorAll(`[data-bm="${id}"]`).forEach((b) => b.classList.toggle("on", !!W[id]));
        }
        if (d.scroll) t.closest("section").querySelector(".s-row").scrollBy({ left: d.scroll * 480, behavior: "smooth" });
        if (d.tab) { watchTab = d.tab; render(); }
        if (d.move) { setWatchStatus(d.move, W[d.move] === "want" ? "watched" : "want"); render(); }
        if (d.remove) { setWatchStatus(d.remove, null); render(); }
        if (d.opt) { const k = STEPS[mm.i].k; mm.a[k] = mm.a[k] === d.opt ? undefined : d.opt; render(); }
        if (t.hasAttribute("data-back") && mm.i > 0) { mm.i--; render(); }
        if (t.hasAttribute("data-next")) { if (mm.i < STEPS.length - 1) mm.i++; else mm.res = recommend(); render(); }
        if (t.hasAttribute("data-restart")) { mm = { i: 0, a: {}, res: null }; render(); }
        if (t.hasAttribute("data-burger")) $s("#s-links").classList.toggle("open");
        if (t.tagName === "A" && t.closest("#s-links")) $s("#s-links").classList.remove("open");
        if (t.hasAttribute("data-tmdb-retry")) { loadTMDB(); MovieData.start(); render(true); }
        if (t.hasAttribute("data-tmdb-off")) disconnectTMDB();
        if (t.hasAttribute("data-go-profile")) { profStatus = { profile: "", pass: "", prefs: "" }; location.hash = "#profile"; }
        if (d.mode) {
          savePrefs({ mode: d.mode });
          const u = session(); if (u) { u.meta = { ...(u.meta || {}), mode: d.mode }; window.__currentUser = u; try { localStorage.setItem("cm_session", JSON.stringify(u)); } catch (x) { } }
          profStatus.prefs = { ok: true, text: (d.mode === "light" ? "Light" : "Dark") + " mode enabled ✓" };
          render(true);
        }
        if (d.theme) {
          savePrefs({ theme: d.theme });
          const u = session(); if (u) { u.meta = { ...(u.meta || {}), theme: d.theme }; window.__currentUser = u; try { localStorage.setItem("cm_session", JSON.stringify(u)); } catch (x) { } }
          profStatus.prefs = { ok: true, text: "Theme updated ✓" };
          render(true);
        }
        if (t.hasAttribute("data-prof-reset")) {
          savePrefs({ theme: "violet", mode: "dark", compact: false });
          const u = session(); if (u) { u.meta = { ...(u.meta || {}), theme: "violet", mode: "dark" }; window.__currentUser = u; try { localStorage.setItem("cm_session", JSON.stringify(u)); } catch (x) { } }
          if (window.CeneAuth && window.CeneAuth.getMode() === "supabase" && window.CeneAuth.getClient()) {
            window.CeneAuth.getClient().auth.updateUser({ data: { theme: "violet", mode: "dark" } }).catch(() => { });
          }
          profStatus.prefs = { ok: true, text: "Reset to default theme ✓" };
          render(true);
        }
        if (t.hasAttribute("data-logout")) {
          if (window.CeneAuth) await window.CeneAuth.logout();
          else {
            try { await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" }); } catch (x) { }
            window.__currentUser = null;
            try { localStorage.removeItem("cm_session"); } catch (x) { }
          }
          location.hash = ""; location.reload();
        }
      });
      site.addEventListener("submit", async (e) => {
        if (e.target.id === "tmdb-form") { e.preventDefault(); const k = $s("#tmdb-key").value.trim(); if (k) connectTMDB(k); return; }
        if (e.target.id === "hero-search") { e.preventDefault(); dq.q = $s("#hero-q").value.trim(); location.hash = "#discover"; return; }
        if (e.target.id === "profile-form") {
          e.preventDefault();
          const newName = $s("#prof-name").value.trim();
          const bio = $s("#prof-bio").value.trim();
          const favGenre = $s("#prof-genre").value;
          const favLang = $s("#prof-lang").value;
          if (newName.length < 2) { profStatus.profile = { ok: false, text: "Name must be at least 2 characters." }; return render(true); }
          if (window.CeneAuth && window.CeneAuth.getMode() === "supabase" && window.CeneAuth.getClient()) {
            const { error } = await window.CeneAuth.getClient().auth.updateUser({ data: { name: newName, bio, favGenre, favLang } });
            if (error) { profStatus.profile = { ok: false, text: error.message }; return render(true); }
          }
          const u = session() || {};
          u.name = newName;
          u.meta = { ...(u.meta || {}), bio, favGenre, favLang };
          window.__currentUser = u;
          try { localStorage.setItem("cm_session", JSON.stringify(u)); } catch (x) { }
          savePrefs({ bio, favGenre, favLang });
          profStatus.profile = { ok: true, text: "Profile updated ✓" };
          return render(true);
        }
        if (e.target.id === "profile-pass-form") {
          e.preventDefault();
          const p1 = $s("#prof-pass1").value;
          const p2 = $s("#prof-pass2").value;
          if (p1.length < 8 || !/\d/.test(p1) || !/[A-Za-z]/.test(p1)) {
            profStatus.pass = { ok: false, text: "Use 8+ characters with letters and a number." }; return render(true);
          }
          if (p1 !== p2) {
            profStatus.pass = { ok: false, text: "Passwords do not match." }; return render(true);
          }
          if (window.CeneAuth && window.CeneAuth.getMode() === "supabase" && window.CeneAuth.getClient()) {
            const { error } = await window.CeneAuth.getClient().auth.updateUser({ password: p1 });
            if (error) { profStatus.pass = { ok: false, text: error.message }; return render(true); }
            profStatus.pass = { ok: true, text: "Password updated ✓" };
            return render(true);
          }
          profStatus.pass = { ok: false, text: "Password updates require Supabase Auth." };
          return render(true);
        }
        if (e.target.id === "profile-prefs-form") {
          e.preventDefault();
          const compact = $s("#prof-compact").checked;
          const p = savePrefs({ compact });
          if (window.CeneAuth && window.CeneAuth.getMode() === "supabase" && window.CeneAuth.getClient()) {
            window.CeneAuth.getClient().auth.updateUser({ data: { theme: p.theme, mode: p.mode } }).catch(() => { });
          }
          profStatus.prefs = { ok: true, text: "Appearance saved ✓" };
          return render(true);
        }
      });
      const refresh = () => { const el = $s("#dres"); if (el) el.innerHTML = discoverList(); };
      site.addEventListener("input", (e) => { if (e.target.id === "dq-q") { dq.q = e.target.value; refresh(); } });
      site.addEventListener("change", (e) => { const k = { "dq-g": "g", "dq-l": "l", "dq-s": "s" }[e.target.id]; if (k) { dq[k] = e.target.value; refresh(); } });
      addEventListener("hashchange", () => { if (document.body.classList.contains("in-site")) render(); });

      /* ---------- 7. START: the login page calls enterSite() after a successful login ---------- */
      let entered = false;
      window.enterSite = async function (user) {
        if (entered) return;
        entered = true;
        if (user) {
          window.__currentUser = user;
          try { localStorage.setItem("cm_session", JSON.stringify(user)); } catch (e) { }
        }
        document.body.classList.add("in-site");
        applyPrefs();
        const curRoute = (location.hash || "").slice(1).split(/-(.+)/)[0];
        if (!location.hash || (!["home", "discover", "match", "watchlist", "cinebuddy", "profile", "movie"].includes(curRoute))) {
          location.hash = "#home";
        }
        applyCache();
        render();
        await Promise.all([checkServerTmdb(), loadWatchlist(), CineBuddy.loadChats()]);
        applyCache();
        loadTMDB();
        render(true);
        MovieData.start();                              // show cached posters now, fetch missing ones
      };

      (async function bootstrapSession() {
        try {
          if (window.CeneAuth) {
            await window.CeneAuth.init();
            if (window.CeneAuth.isRecoveryMode()) return;
            const user = await window.CeneAuth.getSessionUser();
            if (user) return window.enterSite(user);
          } else {
            const res = await fetch("/api/auth/me", { credentials: "same-origin", cache: "no-store" });
            if (res.ok) {
              const data = await res.json();
              if (data.user) return window.enterSite(data.user);
            }
          }
        } catch (e) { }
        window.__currentUser = null;
        try { localStorage.removeItem("cm_session"); } catch (e) { }
      })();
    })();

