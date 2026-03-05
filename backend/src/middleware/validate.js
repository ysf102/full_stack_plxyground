const validateContent = (req, res, next) => {
  const { title, media_url, content_type } = req.body;
  const allowed = ['article', 'video_embed', 'image_story'];

  if (!title || title.trim().length === 0) {
    return res.status(400).json({ error: 'Title is required' });
  }
  if (title.length > 300) {
    return res.status(400).json({ error: 'Title must be under 300 characters' });
  }
  if (!media_url || media_url.trim().length === 0) {
    return res.status(400).json({ error: 'media_url is required' });
  }
  // Basic URL validation
  try { new URL(media_url); } catch {
    return res.status(400).json({ error: 'media_url must be a valid URL' });
  }
  if (!content_type || !allowed.includes(content_type)) {
    return res.status(400).json({ error: `content_type must be one of: ${allowed.join(', ')}` });
  }
  next();
};

const validatePagination = (maxLimit = 100) => (req, res, next) => {
  let limit = parseInt(req.query.limit) || 20;
  let page = parseInt(req.query.page) || 1;
  if (limit < 1) limit = 1;
  if (limit > maxLimit) limit = maxLimit;
  if (page < 1) page = 1;
  req.pagination = { limit, page, offset: (page - 1) * limit };
  next();
};

module.exports = { validateContent, validatePagination };
