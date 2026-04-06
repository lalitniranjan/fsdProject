const express = require("express");
const router = express.Router();
const upload = require("../middleware/upload");
const LostFound = require("../models/LostFound");

// POST with image
router.post("/lostfound", upload.single("image"), async (req, res) => {
  try {
    const newItem = new LostFound({
  title: req.body.title,
  description: req.body.description,
  type: req.body.type,
  location: req.body.location,
  contact: req.body.contact,
  image: req.file ? req.file.path : "",
  userEmail: req.body.userEmail   // 🔥 ADD THIS
});

    await newItem.save();
    res.json({ message: "Item added successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// GET all lost & found items
router.get("/", async (req, res) => {
  try {
    const items = await LostFound.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT to toggle status (active <-> resolved)
router.put("/:id", async (req, res) => {
  try {
    const { userEmail } = req.body;
    const item = await LostFound.findById(req.params.id);
    if (!item) return res.status(404).json({ error: "Item not found" });
    if (item.userEmail !== userEmail) return res.status(403).json({ error: "Unauthorized" });
    
    item.status = item.status === "active" ? "resolved" : "active";
    await item.save();
    res.json({ message: "Status updated", status: item.status });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    await LostFound.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


module.exports = router;