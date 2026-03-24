const Application = require("../models/Application");
const Job = require("../models/Job");
const nodemailer = require("nodemailer");

function buildTransporter() {
  if (!process.env.EMAIL_HOST || !process.env.EMAIL_USER || !process.env.EMAIL_PASS) return null;
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT || 587),
    secure: String(process.env.EMAIL_SECURE || "false") === "true",
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });
}

exports.applyToJob = async (req, res) => {
  try {
    const { id: jobId } = req.params;
    const userId = req.user?.id;
    const coverLetter = req.body?.coverLetter || "";
    const resumePath = req.file ? `/uploads/${req.file.filename}` : "";

    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });

    const application = await Application.create({
      userId,
      jobId: job._id,
      resumePath,
      coverLetter,
      status: "Under Review",
    });

    await Job.updateOne({ _id: job._id }, { $inc: { applicantsCount: 1 } });

    return res.status(201).json(application);
  } catch (err) {
    if (err && err.code === 11000) {
      return res.status(409).json({ message: "Already applied for this job" });
    }
    return res.status(500).json({ message: err.message || "Failed to apply" });
  }
};

exports.getApplications = async (req, res) => {
  try {
    const userId = req.user?.id;
    const role = req.user?.role;

    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const filter = role === "admin" ? {} : { userId };

    const apps = await Application.find(filter)
      .populate("jobId")
      .populate("userId", "name email role");

    return res.json(apps);
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to fetch applications" });
  }
};

// New (extension): admin can change application status and email the applicant.
exports.updateApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowed = ["Under Review", "Shortlisted", "Rejected", "Accepted"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const app = await Application.findById(id).populate("jobId").populate("userId", "name email");
    if (!app) return res.status(404).json({ message: "Application not found" });

    app.status = status;
    await app.save();

    const transporter = buildTransporter();
    if (transporter && app.userId?.email) {
      const jobTitle = app.jobId?.title || "Job";
      await transporter.sendMail({
        from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
        to: app.userId.email,
        subject: `Application Status Update: ${jobTitle}`,
        text: `Hi ${app.userId.name || ""},\n\nYour application for "${jobTitle}" is now: ${status}.\n\nThanks,\nJob App`,
      });
    }

    return res.json(app);
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to update status" });
  }
};

