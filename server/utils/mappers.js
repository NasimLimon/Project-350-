function parseTags(raw) {
  if (Array.isArray(raw)) {
    return raw.map((t) => String(t).trim()).filter(Boolean);
  }
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map((t) => String(t).trim()).filter(Boolean);
      }
    } catch {
      return raw.split(",").map((t) => t.trim()).filter(Boolean);
    }
  }
  return [];
}

function mapContentRow(r) {
  return {
    id: String(r.id),
    type: r.type,
    title: r.title,
    desc: r.description || "",
    date: r.event_date,
    time: r.start_time || "",
    duration: r.duration_hours != null ? String(Number(r.duration_hours)) : "",
    venue: r.venue || "",
    company: r.company || "",
    link: r.external_link || "",
    img: r.image_path || "",
    status: r.status,
    ...(r.created_at !== undefined ? { created_at: r.created_at } : {})
  };
}

function mapAchievementRow(a) {
  return {
    id: String(a.id),
    name: a.name,
    title: a.title,
    desc: a.description || "",
    date: a.achieved_date || "",
    venue: a.venue || "",
    rank: a.rank_label || "",
    teams: a.teams_count || "",
    tags: parseTags(a.tags_json),
    photo: a.photo_path || ""
  };
}

module.exports = {
  parseTags,
  mapContentRow,
  mapAchievementRow
};
