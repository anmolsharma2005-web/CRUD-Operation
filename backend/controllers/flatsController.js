const Flat = require('../models/Flat');

// Create Flat
exports.createFlat = async (req, res) => {
  try {
    const flat = new Flat(req.body);
    await flat.save();
    res.status(201).json(flat);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Add Monthly Charge
exports.addCharge = async (req, res) => {
  const { flatNo } = req.params;
  const { maintenance, electricity, paid, date } = req.body;

  try {
    const flat = await Flat.findOne({ flatNo });
    if (!flat) return res.status(404).json({ error: 'Flat not found' });

    const chargeDate = new Date(date || Date.now());
    const exists = flat.monthlyCharges.find(c =>
      new Date(c.date).getMonth() === chargeDate.getMonth() &&
      new Date(c.date).getFullYear() === chargeDate.getFullYear()
    );

    if (exists) return res.status(400).json({ error: 'Charge for this month already exists' });

    flat.monthlyCharges.push({
  date: chargeDate,
  maintenance,
  electricity,
  paid
});


    await flat.save();
    res.status(200).json({ message: "Monthly charge added successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update Charge Status
exports.updateCharge = async (req, res) => {
  const { flatNo, date } = req.params;
  const { paid } = req.body;

  try {
    const flat = await Flat.findOne({ flatNo });
    if (!flat) return res.status(404).json({ error: 'Flat not found' });

    const chargeDate = new Date(date);
    const charge = flat.monthlyCharges.find(c =>
      new Date(c.date).getMonth() === chargeDate.getMonth() &&
      new Date(c.date).getFullYear() === chargeDate.getFullYear()
    );

    if (!charge) return res.status(404).json({ error: 'Charge not found for given date' });

    charge.paid = paid;
    await flat.save();

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get Flat History By Year
exports.getFlatHistory = async (req, res) => {
  const { flatNo, year } = req.params;

  try {
    const flat = await Flat.findOne({ flatNo });
    if (!flat) return res.status(404).json({ error: 'Flat not found' });

    const history = flat.monthlyCharges.filter(charge =>
      new Date(charge.date).getFullYear().toString() === year
    );
    res.json({ flatNo, year, history });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Dashboard Summary
exports.getDashboardSummary = async (req, res) => {
  try {
    const flats = await Flat.find();
    const result = { paid: 0, pending: 0, total: 0 };

    flats.forEach(flat => {
      flat.monthlyCharges.forEach(charge => {
        result.total++;
        charge.paid ? result.paid++ : result.pending++;
      });
    });

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// All Flats with Latest Status
exports.getAllFlatsWithStatus = async (req, res) => {
  try {
    const flats = await Flat.find();

    const result = flats.map(flat => {
      const latest = flat.monthlyCharges[flat.monthlyCharges.length - 1];
      return {
        flatNo: flat.flatNo,
        name: flat.name,
        tower: flat.tower,
        adharcard: flat.adharcard,
        bank: flat.bank,
        date: latest?.date || null,
        maintenance: latest?.maintenance || 0,
        electricity: latest?.electricity || 0,
        paid: latest?.paid || false
      };
    });

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get Flat by Flat Number
exports.getFlatByNo = async (req, res) => {
  const { flatNo } = req.params;

  try {
    const flat = await Flat.findOne({ flatNo });
    if (!flat) return res.status(404).json({ error: 'Flat not found' });

    res.json(flat);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Delete Flat
exports.deleteFlat = async (req, res) => {
  try {
    const result = await Flat.findOneAndDelete({ flatNo: req.params.flatNo });
    if (!result) {
      return res.status(404).json({ message: 'Flat not found' });
    }
    res.json({ message: 'Flat deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};
// Delete a specific monthly charge by date
exports.deleteCharge = async (req, res) => {
  const { flatNo, date } = req.params;

  try {
    const flat = await Flat.findOne({ flatNo });
    if (!flat) return res.status(404).json({ error: 'Flat not found' });

    const chargeDate = new Date(date);
    const initialLength = flat.monthlyCharges.length;

    flat.monthlyCharges = flat.monthlyCharges.filter(c =>
      !(new Date(c.date).getMonth() === chargeDate.getMonth() &&
        new Date(c.date).getFullYear() === chargeDate.getFullYear())
    );

    if (flat.monthlyCharges.length === initialLength) {
      return res.status(404).json({ error: 'Charge not found for the given month' });
    }

    await flat.save();
    res.json({ message: 'Charge deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
