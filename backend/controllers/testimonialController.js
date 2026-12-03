const Testimonial = require("../models/Testimonial");

exports.getTestimonials = async (req, res) => {
  try {
    const testimonials = await Testimonial.find().sort("-createdAt");
    res.json(testimonials);
  } catch (err) { res.status(500).json({ message: "Server Error" }); }
};

exports.createTestimonial = async (req, res) => {
  try {
    const { name, role, content, image } = req.body;
    if (!name || !role || !content) return res.status(400).json({ message: "Name, role and review are required" });
    const t = await Testimonial.create({ name: String(name).trim(), role: String(role).trim(), content: String(content).trim(), image: image ? String(image).trim() : "" });
    res.status(201).json(t);
  } catch (err) { res.status(500).json({ message: "Server Error" }); }
};

exports.deleteTestimonial = async (req, res) => {
  try {
    const t = await Testimonial.findByIdAndDelete(req.params.id);
    if (!t) return res.status(404).json({ message: "Not found" });
    res.json({ message: "Deleted" });
  } catch (err) { res.status(500).json({ message: "Server Error" }); }
};
