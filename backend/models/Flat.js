const mongoose = require('mongoose');

const chargeSchema = new mongoose.Schema({
  date: { type: Date, default: Date.now },
  maintenance: { type: Number, required: true },
  electricity: { type: Number, required: true },
  paid: { type: Boolean, default: false }
});

const flatSchema = new mongoose.Schema({
  flatNo: { type: String, required: true, unique: true },
  name: String,
  fatherName: String,
  email: String,
  contact: String,
  adharcard: String,
  tower: String,
  bank: String,
  monthlyCharges: [chargeSchema]
}, { timestamps: true });

module.exports = mongoose.model('Flat', flatSchema);
