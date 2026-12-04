const path = require("path");
const bcrypt = require("bcryptjs");
const achievementSeedData = require("./achievements-seed-data");
const committeeSeedData = require("./committee-seed-data");
require("dotenv").config({ path: path.join(__dirname, "../../.env") });

const { pool } = require("../config/db");
const { initDatabase } = require("./init");

const nums = (dir, name, n) =>
  Array.from({ length: n }, (_, i) => `images/gallery/${dir}/${name}-${i + 1}.jpg`);

const GALLERY_ALBUMS_SEED = [
  {
    slug: "sports-2026",
    title: "Sports Week 2025–26",
    year_label: "2025–26",
    sort_year: 2026,
    tagline: "Where code meets competition.",
    description:
      "The Intra SWE Sports Week kicked off with the banner going up and a short opening session, running from 26 January to 1 February 2026. Over the week the SWE family filled the IICT rooms with indoor games: heated UNO rounds with cards fanned out and poker faces on, colorful Ludo boards, a carrom table with a teacher joining the fun, and tense chess matches with a crowd watching every move. A player-introduction session put the participants on the big screen, and the whole room cheered each match on. Outdoor events such as cricket, badminton and football rounded off the week.",
    venue: "IICT, SUST",
    photos: nums("sports-2026", "sports", 27)
  },
  {
    slug: "sports-prize",
    title: "Intra SWE Sports Week 2026 – Prize Giving Ceremony",
    year_label: "2026",
    sort_year: 2026,
    tagline: "Celebrating the champions.",
    description:
      "A table full of shining trophies, medals and crests set the stage as the Intra SWE Sports Week 2026 came to a close with its Prize Giving Ceremony. Champions and runners-up from cricket, football, badminton, table tennis and the indoor and e-sports events — Dart, Call Bridge, UNO, Ludo, Pen Fight, eFootball and Mini Militia — were called up one by one, received their medals and trophies from the guests, and posed proudly for the camera. The society also honored its Best Organizers, and the classroom filled with applause for every winner and everyone who made the week possible.",
    venue: "IICT, SUST",
    photos: nums("sports-prize-2026", "prize", 46)
  },
  {
    slug: "freshers-2025-26",
    title: "SUST Freshers’ Orientation 2025–26",
    year_label: "2025–26",
    sort_year: 2026,
    tagline: "Welcome to the SWE Family!",
    description:
      "Red and black balloons and the “Welcome to SWE Family” banner greeted the newest members at IICT, SUST. Guests and senior members sat on stage and shared advice on learning, teamwork and growing with the society, while the 6th Executive Committee was introduced on the big screen. Freshers sat with gift bags and flowers, took a written quiz segment, and the program closed with the society presenting gifts to the guests.",
    venue: "IICT, SUST",
    photos: nums("freshers-2025-26", "fresher", 30)
  },
  {
    slug: "intra-swe-football-2025",
    title: "Intra SWE Football Tournament 2025",
    year_label: "2025",
    sort_year: 2025,
    tagline: "Presented by Shah Cement — rain, mud and a lot of heart.",
    description:
      "The Intra SWE Football Tournament 2025, presented by Shah Cement, brought the whole SWE family onto the field. Teams lined up in red Shah Cement jerseys and black SWE jerseys behind the big sponsor banner and player cut-outs, then took on a rain-soaked, muddy ground with bare feet and big smiles. Between the team photos and the kick-offs, it was a day of friendly rivalry, teamwork and cheering that proved SWE members are just as passionate on the pitch as they are in the lab.",
    venue: "SUST Campus Ground",
    photos: nums("intra-swe-football-2025", "football", 7)
  },
  {
    slug: "freshers-2024-25",
    title: "Freshers Orientation 2024–25",
    year_label: "2024–25",
    sort_year: 2025,
    tagline: "A new batch, a bigger SWE family.",
    description:
      "Green and white balloons, fresh flowers and a gift bag at every seat — the new session’s freshers were welcomed to the SWE family in style at IICT, SUST. Faculty guests, an industry guest and senior members shared advice on campus life, learning and building a career in software engineering, while the current members stood together to introduce themselves to the newcomers. The program also included a written quiz segment, and closed with crests and souvenirs presented to the guests and to the participants, leaving the freshers with smiles and new connections.",
    venue: "Gallery 1, IICT, SUST",
    photos: nums("freshers-2024-25", "fresher", 23)
  },
  {
    slug: "sports-week-2024",
    title: "SWE Sports Week 2024 – Prize Giving Ceremony",
    year_label: "2024",
    sort_year: 2024,
    tagline: "A week of games, a night of champions.",
    description:
      "SWE Sports Week 2024, powered by Technext, ran from 9 to 15 December with indoor games like Dart, Chess, Ludo, FIFA, Carrom, Table Tennis, Call Bridge, Mini Militia and Treasure Hunt, plus outdoor sports. The closing ceremony brought everyone back to the IICT hall under the Sports Week banner: organizers took the microphone, tables were lined with trophies, and a tray of rainbow-ribbon medals waited for the winners. Champions and runners-up were called up one by one, received their medals and trophies from the guests, and posed proudly while the hall cheered and clapped.",
    venue: "IICT, SUST",
    photos: nums("sports-week-2024", "sports", 25)
  },
  {
    slug: "freshers-2023-24",
    title: "Freshers Orientation 2023–24",
    year_label: "2023–24",
    sort_year: 2024,
    tagline: "Welcome to the SWE Family!",
    description:
      "A warm, colorful welcome for the newest members of the SWE family. Under the “Welcome to SWE Family” banner, the classroom filled with excited freshers, senior members and respected guests. Speakers from the society and the institute shared the society’s journey, introduced its activities and encouraged the newcomers to learn, collaborate and grow together. The program also featured heartfelt speeches, a fun segment hosted from the stage, and souvenirs presented to the honored guests, closing with smiles all around.",
    venue: "IICT, SUST",
    photos: nums("orientation-2023-24", "fresher", 11)
  },
  {
    slug: "sports-week-2023",
    title: "IICT Sports Week 2023",
    year_label: "2023",
    sort_year: 2023,
    tagline: "ShellBeeHaken presents a week of games and glory.",
    description:
      "Presented by ShellBeeHaken and organized by SWE Society, IICT Sports Week 2023 ran from 22 September to 4 October with indoor games like Dart, Chess, FIFA, Carrom, Ludo, Pen Fight, UNO and Table Tennis, plus outdoor Football and Cricket. The closing ceremony filled the hall: a guest speaker addressed the packed room beside a long table of golden trophies, plaques and Best Organizer awards, winners received their trophies on stage, and the organizing team posed with the championship cup. ShellBeeHaken also handed over custom team jerseys, each printed with the SWE Society and sponsor logos.",
    venue: "IICT, SUST",
    photos: nums("sports-week-2023", "sports", 16)
  },
  {
    slug: "national-day",
    title: "National Day Programs",
    year_label: "",
    sort_year: 2023,
    tagline: "Remembering, together.",
    description:
      "On national days, the SWE family walks together across the SUST campus to pay its respects. Carrying hand-made wreaths marked “Shraddhanjali” and bearing the Software Society name, members, faculty guests and juniors walked barefoot in quiet procession to the Shaheed Minar and the campus memorial mural, laid their flowers and stood in silence. These photos gather the society’s wreath-laying programs, including National Mourning Day 2023, International Mother Language Day on 21 February, and other national days in December.",
    venue: "SUST Campus",
    photos: nums("national-day", "national", 18)
  },
  {
    slug: "freshers-2022-23",
    title: "Freshers Orientation 2022–23",
    year_label: "2022–23",
    sort_year: 2023,
    tagline: "Hand-made with love, for the newest SWE family members.",
    description:
      "Blue and white balloons, hand-crafted paper flowers and a colorful Bengali lettering wall greeted the freshers of the 2022–23 session as they walked into the “Welcome to SWE Family” orientation. Faculty guests and senior members addressed the packed hall, freshers took the microphone to ask their own questions, and the whole room joined in with phones held high during a fun interactive moment. The program also included a written quiz segment, and ended with new friendships and plenty of smiles.",
    venue: "IICT, SUST",
    photos: nums("freshers-2022-23", "fresher", 14)
  },
  {
    slug: "orientation-22",
    title: "Orientation Program – 22nd Batch",
    year_label: "",
    sort_year: 0,
    tagline: "",
    description: "",
    venue: "IICT, SUST",
    photos: []
  },
  {
    slug: "orientation-20",
    title: "Orientation Program – 20th Batch",
    year_label: "",
    sort_year: 0,
    tagline: "Welcome, Batch 20!",
    description:
      "Red and black balloons, a “Welcome to SWE Family” wall and fresh tuberose flowers on every desk greeted the 20th batch at their orientation. Dressed in their best panjabis and shirts, the freshers filled the hall as senior members took the microphone beneath the SWE Society banner to introduce the society, share advice and answer questions. The program closed with wrapped gifts presented to the newcomers, leaving everyone with smiles and a new family to belong to.",
    venue: "IICT, SUST",
    photos: nums("orientation-20", "orientation", 12)
  },
  {
    slug: "intra-sust-cricket",
    title: "Intra SUST Cricket Tournament",
    year_label: "",
    sort_year: 0,
    tagline: "Bat, ball and the SWE spirit.",
    description:
      "Out on the SUST ground, the SWE cricket team took the field in bright blue SWE jerseys for the Intra SUST cricket tournament. Between the matches there were team portraits, loud cheers and victory signs from players and supporters alike, with plenty of friends from the society gathering at the boundary to celebrate together. Sport has always been a big part of the SWE family, and this tournament showed the same teamwork and energy we bring to everything else.",
    venue: "SUST Campus",
    photos: nums("intra-sust-cricket", "cricket", 5)
  },
  {
    slug: "seminar",
    title: "Seminar with the Founder of Brain Station 23",
    year_label: "",
    sort_year: 0,
    tagline: "Learning straight from the industry.",
    description:
      "A packed classroom, curious faces and plenty of laughter — Software Society brought the founder of Brain Station 23 to IICT, SUST to speak with students. He shared real industry experience, offered career guidance and took questions from the audience. The session ended with the society presenting him a souvenir as a token of gratitude.",
    venue: "IICT, SUST",
    photos: nums("seminar", "seminar", 5)
  }
];

function offsetDay(days) {
  const d = new Date(Date.now() + days * 864e5);
  return d.toISOString().slice(0, 10);
}

async function seedDatabase() {
  await initDatabase();

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // 1. Seed default admin user
    const adminUser = process.env.ADMIN_USERNAME || "admin";
    const adminPass = process.env.ADMIN_PASSWORD || "admin123";
    const adminName = process.env.ADMIN_NAME || "Society Admin";
    const passwordHash = await bcrypt.hash(adminPass, 10);

    await conn.query(
      `INSERT INTO admins (username, password_hash, full_name, role)
       VALUES (?, ?, ?, 'Super Admin')
       ON DUPLICATE KEY UPDATE full_name = VALUES(full_name)`,
      [adminUser, passwordHash, adminName]
    );

    // 2. Seed initial Notices, Events, Jobs (only if table is empty)
    const [[{ contentCount }]] = await conn.query("SELECT COUNT(*) AS contentCount FROM content_items");
    if (contentCount === 0) {
      const contentSeed = [
        ["Event", "Weekly Competitive Programming Contest", "Open to all SUST students. Five ICPC-style algorithmic problems followed by an editorial session.", offsetDay(3), "09:00", 4, "IICT Lab 1", null, "", "Published"],
        ["Event", "Full-Stack Web Development Workshop", "Hands-on session covering Node.js, Express, REST APIs, and MySQL database integration.", offsetDay(10), "14:30", 3, "IICT Seminar Hall", null, "", "Published"],
        ["Event", "SUST SWE Tech Storm 2026", "Annual flagship hackathon and software engineering showcase organized by Software Society, SUST.", offsetDay(-14), "09:00", 8, "IICT Building, SUST", null, "", "Published"],
        ["Notice", "Registration Open for Spring Programming Camp", "Interested students from all batches can register through the society office or executive committee before the deadline.", offsetDay(-1), null, null, null, null, "", "Published"],
        ["Notice", "IICT Lab Practice Schedule Update", "Weekly problem-solving practice sessions are scheduled every Sunday and Tuesday from 4:00 PM at IICT Lab 2.", offsetDay(-12), null, null, null, null, "", "Published"],
        ["Job", "Junior Software Engineer (Full-Stack)", "Entry-level engineering role for fresh graduates experienced in JavaScript, Node.js, and SQL databases.", offsetDay(-2), null, null, null, "Brain Station 23", "https://brainstation-23.com/career", "Published"],
        ["Job", "Backend Engineering Intern", "6-month paid internship opportunity for 3rd and 4th year SWE students.", offsetDay(-5), null, null, null, "Technext Limited", "https://technext.it", "Published"]
      ];
      await conn.query(
        `INSERT INTO content_items
         (type, title, description, event_date, start_time, duration_hours, venue, company, external_link, status)
         VALUES ?`,
        [contentSeed]
      );
    }

    // 3. Seed initial achievements only on first setup; later changes belong to MySQL.
    const [[{ achievementCount }]] = await conn.query("SELECT COUNT(*) AS achievementCount FROM achievements");
    if (achievementCount === 0) {
      for (const a of achievementSeedData) {
        await conn.query(
          `INSERT INTO achievements
           (external_key, name, title, description, achieved_date, venue, rank_label, teams_count, tags_json, photo_path)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            a.id,
            a.name || "",
            a.title || "",
            a.desc || "",
            a.date || "",
            a.venue || "",
            a.rank || "",
            a.teams || "",
            JSON.stringify(a.tags || []),
            a.photo || ""
          ]
        );
      }
    }

    // 4. Seed initial committee records only on first setup; later changes belong to MySQL.
    const [[{ memberCount }]] = await conn.query("SELECT COUNT(*) AS memberCount FROM committee_members");
    if (memberCount === 0) {
      for (let idx = 0; idx < committeeSeedData.length; idx++) {
        const m = committeeSeedData[idx];
        await conn.query(
          `INSERT INTO committee_members
           (external_key, term, name, role, note, email, photo_path, sort_order)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            m.id,
            m.term || "6th Executive Committee",
            m.name || "",
            m.role || "Executive Member",
            m.note || "",
            m.email || "",
            m.photo || "",
            idx + 1
          ]
        );
      }
    }

    // 5. Seed Gallery Albums & Photos (if empty)
    const [[{ albumCount }]] = await conn.query("SELECT COUNT(*) AS albumCount FROM gallery_albums");
    if (albumCount === 0) {
      for (const alb of GALLERY_ALBUMS_SEED) {
        const [res] = await conn.query(
          `INSERT INTO gallery_albums (slug, title, year_label, sort_year, tagline, description, venue)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [alb.slug, alb.title, alb.year_label, alb.sort_year, alb.tagline, alb.description, alb.venue]
        );
        const albumId = res.insertId;
        if (alb.photos.length) {
          const photoRows = alb.photos.map((p, idx) => [
            albumId,
            `${alb.title} #${idx + 1}`,
            "Event album",
            alb.year_label || "",
            p,
            idx === 0 && alb.photos.length > 4 ? 1 : 0,
            idx + 1
          ]);
          await conn.query(
            `INSERT INTO gallery_photos (album_id, title, category, batch, image_path, is_featured, sort_order)
             VALUES ?`,
            [photoRows]
          );
        }
      }
    }

    await conn.commit();
    console.log("Database seed completed successfully.");
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

if (require.main === module) {
  seedDatabase()
    .then(() => pool.end())
    .then(() => process.exit(0))
    .catch(async (err) => {
      console.error("Failed to seed database:", err);
      await pool.end().catch(() => {});
      process.exit(1);
    });
}

module.exports = { seedDatabase };
