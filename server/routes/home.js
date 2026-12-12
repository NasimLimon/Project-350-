const express = require("express");
const { pool } = require("../config/db");
const { mapContentRow, mapAchievementRow } = require("../utils/mappers");

const router = express.Router();

function getTzOffset() {
  const raw = String(process.env.APP_TIMEZONE_OFFSET || "+06:00").trim();
  return /^[+-](?:[01]\d|2[0-3]):[0-5]\d$/.test(raw) ? raw : "+06:00";
}

function eventStartMs(e, tzOffset) {
  const time = e.time || "00:00";
  return new Date(`${e.date}T${time}:00${tzOffset}`).getTime();
}

function eventEndMs(e, tzOffset) {
  const start = eventStartMs(e, tzOffset);
  if (e.time) {
    return start + (parseFloat(e.duration) || 2) * 3600000;
  }
  return new Date(`${e.date}T23:59:59${tzOffset}`).getTime();
}

router.get("/", async (_req, res, next) => {
  try {
    const [notices] = await pool.query(
      `SELECT * FROM content_items
       WHERE type = 'Notice' AND status = 'Published'
       ORDER BY event_date DESC, id DESC
       LIMIT 1`
    );

    const [events] = await pool.query(
      `SELECT * FROM content_items
       WHERE type = 'Event' AND status = 'Published'
       ORDER BY event_date ASC, COALESCE(start_time, '00:00') ASC, id DESC`
    );

    const [[achStats]] = await pool.query("SELECT COUNT(*) AS count FROM achievements");
    const [termRows] = await pool.query("SELECT DISTINCT term FROM committee_members");
    const [[memberStats]] = await pool.query("SELECT COUNT(*) AS members FROM committee_members");
    const [[galStats]] = await pool.query("SELECT COUNT(*) AS photos FROM gallery_photos");
    const hasFirstTerm = termRows.some((r) => String(r.term || "").trim().toLowerCase() === "1st executive committee");
    const committeeTerms = termRows.length + (hasFirstTerm ? 0 : 1);
    const [recentAchRows] = await pool.query(
      `SELECT * FROM achievements
       ORDER BY (achieved_date = '') ASC, achieved_date DESC, id DESC
       LIMIT 3`
    );
    const [featuredPhotoRows] = await pool.query(
      `SELECT p.id, p.title, p.image_path, a.title AS album_title, a.slug AS album_slug
       FROM gallery_photos p
       LEFT JOIN gallery_albums a ON a.id = p.album_id
       WHERE p.is_featured = 1 OR p.album_id IS NULL
       ORDER BY p.is_featured DESC, COALESCE(a.sort_year, 0) DESC, p.id DESC
       LIMIT 4`
    );

    const now = Date.now();
    const tzOffset = getTzOffset();
    const mappedEvents = events.map(mapContentRow);
    const upcoming = mappedEvents
      .filter((e) => {
        const endMs = eventEndMs(e, tzOffset);
        return Number.isFinite(endMs) && now < endMs;
      })
      .sort((a, b) => eventStartMs(a, tzOffset) - eventStartMs(b, tzOffset));

    let featuredEvent = upcoming[0] || null;
    if (!featuredEvent && mappedEvents.length) {
      const [latestPast] = await pool.query(
        `SELECT * FROM content_items
         WHERE type = 'Event' AND status = 'Published'
         ORDER BY event_date DESC, COALESCE(start_time, '00:00') DESC, id DESC
         LIMIT 1`
      );
      featuredEvent = latestPast[0] ? mapContentRow(latestPast[0]) : null;
    }

    res.json({
      latestNotice: notices[0] ? mapContentRow(notices[0]) : null,
      featuredEvent,
      recentAchievements: recentAchRows.map(mapAchievementRow),
      featuredPhotos: featuredPhotoRows.map((p) => ({
        id: String(p.id),
        title: p.title,
        src: p.image_path,
        albumTitle: p.album_title || "Gallery",
        albumSlug: p.album_slug || ""
      })),
      stats: {
        founded: 2017,
        members: "1200+",
        achievementsCount: achStats.count,
        committeeTerms,
        committeeMembersCount: memberStats.members,
        galleryPhotosCount: galStats.photos
      }
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
