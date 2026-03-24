const Job = require("../models/Job");

exports.getAllJobs = async (_req, res) => {
  try {
    let jobs = await Job.find().sort({ createdAt: -1 });

    // MVP convenience: seed a few jobs if the database is empty.
    if (jobs.length === 0) {
      await Job.insertMany([
        {
          title: "Software Engineer",
          description: "Build and maintain product features.",
          company: "Acme Inc.",
          location: "Bengaluru",
          skills: ["JavaScript", "Node.js", "MongoDB"],
          experience: "0-2 years",
          deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        },
        {
          title: "Frontend Developer",
          description: "Work on React UI and user experience.",
          company: "PixelWorks",
          location: "Remote",
          skills: ["React", "Redux", "CSS"],
          experience: "1-3 years",
          deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
        },
        {
          title: "Backend Developer",
          description: "Build APIs with Node/Express and MongoDB.",
          company: "DataForge",
          location: "Hyderabad",
          skills: ["Express", "MongoDB", "JWT"],
          experience: "2-4 years",
          deadline: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
        },
        {
          title: "Full Stack Developer",
          description: "Own features end-to-end across frontend and backend.",
          company: "StackLab",
          location: "Pune",
          skills: ["React", "Node.js", "REST"],
          experience: "2-5 years",
          deadline: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000),
        },
        {
          title: "QA Engineer",
          description: "Write and execute test plans; automate key flows.",
          company: "QualityFirst",
          location: "Chennai",
          skills: ["Testing", "API", "Automation"],
          experience: "0-2 years",
          deadline: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000),
        },
      ]);
      jobs = await Job.find().sort({ createdAt: -1 });
    }

    return res.json(jobs);
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to fetch jobs" });
  }
};

exports.createJob = async (req, res) => {
  try {
    const { title, description, company, location, skills, experience, deadline } = req.body;
    if (!title || !description || !company) {
      return res.status(400).json({ message: "Missing job fields" });
    }

    const job = await Job.create({
      title,
      description,
      company,
      location: location || "",
      skills: Array.isArray(skills)
        ? skills
        : typeof skills === "string"
          ? skills.split(",").map((s) => s.trim()).filter(Boolean)
          : [],
      experience: experience || "",
      deadline: deadline ? new Date(deadline) : null,
    });
    return res.status(201).json(job);
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to create job" });
  }
};

exports.updateJob = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, company, location, skills, experience, deadline, applicantsCount } = req.body;

    const job = await Job.findById(id);
    if (!job) return res.status(404).json({ message: "Job not found" });

    if (title !== undefined) job.title = title;
    if (description !== undefined) job.description = description;
    if (company !== undefined) job.company = company;
    if (location !== undefined) job.location = location;
    if (experience !== undefined) job.experience = experience;
    if (deadline !== undefined) job.deadline = deadline ? new Date(deadline) : null;
    if (skills !== undefined) {
      job.skills = Array.isArray(skills)
        ? skills
        : typeof skills === "string"
          ? skills.split(",").map((s) => s.trim()).filter(Boolean)
          : [];
    }
    // allow admin to set this explicitly if needed, but default flow uses $inc on apply
    if (applicantsCount !== undefined) job.applicantsCount = applicantsCount;

    await job.save();
    return res.json(job);
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to update job" });
  }
};

exports.deleteJob = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Job.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: "Job not found" });

    return res.json({ message: "Job deleted", job: deleted });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to delete job" });
  }
};

