function slugify(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Generates a slug from `title` that is unique in `Model`, appending -2, -3, ...
// on collision. Pass `excludeId` when regenerating a slug for an existing document.
async function generateUniqueSlug(Model, title, excludeId) {
  const base = slugify(title) || 'item';
  let slug = base;
  let counter = 2;

  // eslint-disable-next-line no-constant-condition
  while (true) {
    const query = { slug };
    if (excludeId) query._id = { $ne: excludeId };
    const existing = await Model.findOne(query).select('_id').lean();
    if (!existing) return slug;
    slug = `${base}-${counter++}`;
  }
}

module.exports = { slugify, generateUniqueSlug };
