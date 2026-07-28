import { supabase } from "../db/supabase.js";
import { normalizeRecord } from "../utils/normalize.js";

export async function listTestimonials(req, res) {
  let query = supabase.from("testimonials").select("*").order("created_at", { ascending: false });

  if (req.query.featured === "true") {
    query = query.eq("featured", true);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(error.message);
  }
  res.status(200).json(normalizeRecord(data || []));
}

export async function getTestimonial(req, res) {
  const { data, error } = await supabase
    .from("testimonials")
    .select("*")
    .eq("id", req.params.id)
    .maybeSingle();

  if (error || !data) {
    const err = new Error("Testimonial not found");
    err.status = 404;
    throw err;
  }
  res.status(200).json(normalizeRecord(data));
}

export async function createTestimonial(req, res) {
  const payload = {
    name: req.body.name,
    role: req.body.role,
    company: req.body.company,
    content: req.body.content,
    rating: req.body.rating,
    avatar_url: req.body.avatarUrl || req.body.avatar_url,
    featured: req.body.featured ?? false,
  };

  const { data, error } = await supabase
    .from("testimonials")
    .insert(payload)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }
  res.status(201).json(normalizeRecord(data));
}

export async function updateTestimonial(req, res) {
  const payload = {};
  if (req.body.name !== undefined) payload.name = req.body.name;
  if (req.body.role !== undefined) payload.role = req.body.role;
  if (req.body.company !== undefined) payload.company = req.body.company;
  if (req.body.content !== undefined) payload.content = req.body.content;
  if (req.body.rating !== undefined) payload.rating = req.body.rating;
  if (req.body.avatarUrl !== undefined || req.body.avatar_url !== undefined) {
    payload.avatar_url = req.body.avatarUrl ?? req.body.avatar_url;
  }
  if (req.body.featured !== undefined) payload.featured = req.body.featured;
  payload.updated_at = new Date().toISOString();

  const { data, error } = await supabase
    .from("testimonials")
    .update(payload)
    .eq("id", req.params.id)
    .select()
    .maybeSingle();

  if (error || !data) {
    const err = new Error("Testimonial not found");
    err.status = 404;
    throw err;
  }
  res.status(200).json(normalizeRecord(data));
}

export async function deleteTestimonial(req, res) {
  const { data, error } = await supabase
    .from("testimonials")
    .delete()
    .eq("id", req.params.id)
    .select()
    .maybeSingle();

  if (error || !data) {
    const err = new Error("Testimonial not found");
    err.status = 404;
    throw err;
  }
  res.status(204).send();
}
