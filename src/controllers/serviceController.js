import { supabase } from "../db/supabase.js";
import { slugify } from "../utils/slugify.js";
import { normalizeRecord } from "../utils/normalize.js";

export async function listServices(req, res) {
  let query = supabase
    .from("services")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (req.query.active === "true") {
    query = query.eq("is_active", true);
  } else if (req.query.active === "false") {
    query = query.eq("is_active", false);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(error.message);
  }
  res.status(200).json(normalizeRecord(data || []));
}

export async function getService(req, res) {
  const { data, error } = await supabase
    .from("services")
    .select("*")
    .eq("id", req.params.id)
    .maybeSingle();

  if (error || !data) {
    const err = new Error("Service not found");
    err.status = 404;
    throw err;
  }
  res.status(200).json(normalizeRecord(data));
}

export async function createService(req, res) {
  const title = req.body.title;
  let slug = req.body.slug;
  if (!slug && title) {
    slug = slugify(title);
  }

  const payload = {
    title,
    slug,
    description: req.body.description,
    summary: req.body.summary,
    icon: req.body.icon,
    sort_order: req.body.sortOrder ?? req.body.sort_order ?? 0,
    is_active: req.body.isActive ?? req.body.is_active ?? true,
  };

  const { data, error } = await supabase
    .from("services")
    .insert(payload)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }
  res.status(201).json(normalizeRecord(data));
}

export async function updateService(req, res) {
  const payload = {};
  if (req.body.title !== undefined) payload.title = req.body.title;
  if (req.body.description !== undefined) payload.description = req.body.description;
  if (req.body.summary !== undefined) payload.summary = req.body.summary;
  if (req.body.icon !== undefined) payload.icon = req.body.icon;
  if (req.body.sortOrder !== undefined || req.body.sort_order !== undefined) {
    payload.sort_order = req.body.sortOrder ?? req.body.sort_order;
  }
  if (req.body.isActive !== undefined || req.body.is_active !== undefined) {
    payload.is_active = req.body.isActive ?? req.body.is_active;
  }

  let slug = req.body.slug;
  if (slug === "") slug = undefined;
  if (!slug && req.body.title) {
    slug = slugify(req.body.title);
  }
  if (slug) payload.slug = slug;
  payload.updated_at = new Date().toISOString();

  const { data, error } = await supabase
    .from("services")
    .update(payload)
    .eq("id", req.params.id)
    .select()
    .maybeSingle();

  if (error || !data) {
    const err = new Error("Service not found");
    err.status = 404;
    throw err;
  }
  res.status(200).json(normalizeRecord(data));
}

export async function deleteService(req, res) {
  const { data, error } = await supabase
    .from("services")
    .delete()
    .eq("id", req.params.id)
    .select()
    .maybeSingle();

  if (error || !data) {
    const err = new Error("Service not found");
    err.status = 404;
    throw err;
  }
  res.status(204).send();
}
