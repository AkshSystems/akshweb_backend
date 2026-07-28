import { supabase } from "../db/supabase.js";
import { normalizeRecord } from "../utils/normalize.js";

export async function createApplication(req, res) {
  const { jobId, name, email, phone, resumeUrl, coverLetter } = req.body;

  // Verify job exists
  const { data: job } = await supabase
    .from("jobs")
    .select("id, is_open")
    .eq("id", jobId)
    .maybeSingle();

  if (!job) {
    const err = new Error("Job position not found");
    err.status = 404;
    throw err;
  }
  if (!job.is_open) {
    const err = new Error("This job position is no longer accepting applications");
    err.status = 400;
    throw err;
  }

  const payload = {
    job_id: jobId,
    name,
    email,
    phone,
    resume_url: resumeUrl || req.body.resume_url,
    cover_letter: coverLetter || req.body.cover_letter,
  };

  const { data, error } = await supabase
    .from("applications")
    .insert(payload)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }
  res.status(201).json(normalizeRecord(data));
}

export async function listApplications(req, res) {
  const limit = Math.min(Number.parseInt(String(req.query.limit), 10) || 50, 100);
  const skip = Math.max(Number.parseInt(String(req.query.skip), 10) || 0, 0);

  const { data, count, error } = await supabase
    .from("applications")
    .select("*, jobs(id, title, department, location)", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(skip, skip + limit - 1);

  if (error) {
    throw new Error(error.message);
  }

  const formattedItems = (data || []).map((item) => {
    const norm = normalizeRecord(item);
    if (item.jobs) {
      norm.jobId = normalizeRecord(item.jobs);
    } else {
      norm.jobId = item.job_id;
    }
    return norm;
  });

  res.status(200).json({
    data: formattedItems,
    total: count || 0,
    limit,
    skip,
  });
}

export async function deleteApplication(req, res) {
  const { data, error } = await supabase
    .from("applications")
    .delete()
    .eq("id", req.params.id)
    .select()
    .maybeSingle();

  if (error || !data) {
    const err = new Error("Application not found");
    err.status = 404;
    throw err;
  }
  res.status(204).send();
}
