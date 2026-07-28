import { supabase } from "../db/supabase.js";
import { normalizeRecord } from "../utils/normalize.js";

export async function listJobs(req, res) {
  let query = supabase.from("jobs").select("*").order("created_at", { ascending: false });

  if (req.query.open === "true") {
    query = query.eq("is_open", true);
  } else if (req.query.open === "false") {
    query = query.eq("is_open", false);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(error.message);
  }
  res.status(200).json(normalizeRecord(data || []));
}

export async function getJob(req, res) {
  const { data, error } = await supabase
    .from("jobs")
    .select("*")
    .eq("id", req.params.id)
    .maybeSingle();

  if (error || !data) {
    const err = new Error("Job not found");
    err.status = 404;
    throw err;
  }
  res.status(200).json(normalizeRecord(data));
}

export async function createJob(req, res) {
  const payload = {
    title: req.body.title,
    department: req.body.department,
    location: req.body.location,
    description: req.body.description,
    short_description: req.body.shortDescription || req.body.short_description,
    experience_required: req.body.experienceRequired || req.body.experience_required,
    requirements: Array.isArray(req.body.requirements) ? req.body.requirements : [],
    employment_type: req.body.employmentType || req.body.employment_type || "full-time",
    salary_range: req.body.salaryRange || req.body.salary_range,
    is_open: req.body.isOpen ?? req.body.is_open ?? true,
    apply_url: req.body.applyUrl || req.body.apply_url,
  };

  const { data, error } = await supabase
    .from("jobs")
    .insert(payload)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }
  res.status(201).json(normalizeRecord(data));
}

export async function updateJob(req, res) {
  const payload = {};
  if (req.body.title !== undefined) payload.title = req.body.title;
  if (req.body.department !== undefined) payload.department = req.body.department;
  if (req.body.location !== undefined) payload.location = req.body.location;
  if (req.body.description !== undefined) payload.description = req.body.description;
  if (req.body.shortDescription !== undefined || req.body.short_description !== undefined) {
    payload.short_description = req.body.shortDescription ?? req.body.short_description;
  }
  if (req.body.experienceRequired !== undefined || req.body.experience_required !== undefined) {
    payload.experience_required = req.body.experienceRequired ?? req.body.experience_required;
  }
  if (req.body.requirements !== undefined) payload.requirements = Array.isArray(req.body.requirements) ? req.body.requirements : [];
  if (req.body.employmentType !== undefined || req.body.employment_type !== undefined) {
    payload.employment_type = req.body.employmentType ?? req.body.employment_type;
  }
  if (req.body.salaryRange !== undefined || req.body.salary_range !== undefined) {
    payload.salary_range = req.body.salaryRange ?? req.body.salary_range;
  }
  if (req.body.isOpen !== undefined || req.body.is_open !== undefined) {
    payload.is_open = req.body.isOpen ?? req.body.is_open;
  }
  if (req.body.applyUrl !== undefined || req.body.apply_url !== undefined) {
    payload.apply_url = req.body.applyUrl ?? req.body.apply_url;
  }
  payload.updated_at = new Date().toISOString();

  const { data, error } = await supabase
    .from("jobs")
    .update(payload)
    .eq("id", req.params.id)
    .select()
    .maybeSingle();

  if (error || !data) {
    const err = new Error("Job not found");
    err.status = 404;
    throw err;
  }
  res.status(200).json(normalizeRecord(data));
}

export async function deleteJob(req, res) {
  const { data, error } = await supabase
    .from("jobs")
    .delete()
    .eq("id", req.params.id)
    .select()
    .maybeSingle();

  if (error || !data) {
    const err = new Error("Job not found");
    err.status = 404;
    throw err;
  }
  res.status(204).send();
}
