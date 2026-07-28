import { supabase } from "../db/supabase.js";
import { slugify } from "../utils/slugify.js";
import { normalizeRecord } from "../utils/normalize.js";

export async function listBlogs(req, res) {
  let query = supabase.from("blogs").select("*").order("created_at", { ascending: false });

  if (req.query.published === "true") {
    query = query.eq("published", true);
  } else if (req.query.published === "false") {
    query = query.eq("published", false);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(error.message);
  }
  res.status(200).json(normalizeRecord(data || []));
}

export async function getBlog(req, res) {
  const { data, error } = await supabase
    .from("blogs")
    .select("*")
    .eq("id", req.params.id)
    .maybeSingle();

  if (error || !data) {
    const err = new Error("Blog not found");
    err.status = 404;
    throw err;
  }
  res.status(200).json(normalizeRecord(data));
}

export async function createBlog(req, res) {
  const title = req.body.title;
  let slug = req.body.slug;
  if (!slug && title) {
    slug = slugify(title);
  }

  const payload = {
    title,
    slug,
    content: req.body.content,
    excerpt: req.body.excerpt,
    author: req.body.author,
    tags: Array.isArray(req.body.tags) ? req.body.tags : [],
    published: req.body.published ?? false,
    cover_image_url: req.body.coverImageUrl || req.body.cover_image_url,
  };

  const { data, error } = await supabase
    .from("blogs")
    .insert(payload)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }
  res.status(201).json(normalizeRecord(data));
}

export async function updateBlog(req, res) {
  const payload = {};
  if (req.body.title !== undefined) payload.title = req.body.title;
  if (req.body.content !== undefined) payload.content = req.body.content;
  if (req.body.excerpt !== undefined) payload.excerpt = req.body.excerpt;
  if (req.body.author !== undefined) payload.author = req.body.author;
  if (req.body.tags !== undefined) payload.tags = Array.isArray(req.body.tags) ? req.body.tags : [];
  if (req.body.published !== undefined) payload.published = req.body.published;
  if (req.body.coverImageUrl !== undefined || req.body.cover_image_url !== undefined) {
    payload.cover_image_url = req.body.coverImageUrl ?? req.body.cover_image_url;
  }

  let slug = req.body.slug;
  if (slug === "") slug = undefined;
  if (!slug && req.body.title) {
    slug = slugify(req.body.title);
  }
  if (slug) payload.slug = slug;
  payload.updated_at = new Date().toISOString();

  const { data, error } = await supabase
    .from("blogs")
    .update(payload)
    .eq("id", req.params.id)
    .select()
    .maybeSingle();

  if (error || !data) {
    const err = new Error("Blog not found");
    err.status = 404;
    throw err;
  }
  res.status(200).json(normalizeRecord(data));
}

export async function deleteBlog(req, res) {
  const { data, error } = await supabase
    .from("blogs")
    .delete()
    .eq("id", req.params.id)
    .select()
    .maybeSingle();

  if (error || !data) {
    const err = new Error("Blog not found");
    err.status = 404;
    throw err;
  }
  res.status(204).send();
}
