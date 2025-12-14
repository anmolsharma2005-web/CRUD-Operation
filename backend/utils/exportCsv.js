const Flat = require('../models/Flat');
const ExcelJS = require('exceljs');

exports.exportExcel = async (req, res) => {
  try {
    const flats = await Flat.find();

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Flats Data');

    // Define headers
    worksheet.columns = [
      { header: 'Flat No', key: 'flatNo', width: 15 },
      { header: 'Name', key: 'name', width: 20 },
      { header: 'Father Name', key: 'fatherName', width: 20 },
      { header: 'Email', key: 'email', width: 25 },
      { header: 'Contact', key: 'contact', width: 15 },
      { header: 'Aadhaar Card', key: 'adharcard', width: 20 },
      { header: 'Tower', key: 'tower', width: 10 },
      { header: 'Bank', key: 'bank', width: 20 },
      { header: 'Charge Date', key: 'date', width: 20 },
      { header: 'Maintenance', key: 'maintenance', width: 15 },
      { header: 'Electricity', key: 'electricity', width: 15 },
      { header: 'Paid', key: 'paid', width: 10 }
    ];

    // Add data rows
    flats.forEach(flat => {
      flat.monthlyCharges.forEach(charge => {
        worksheet.addRow({
          flatNo: flat.flatNo,
          name: flat.name,
          fatherName: flat.fatherName,
          email: flat.email,
          contact: flat.contact,
          adharcard: flat.adharcard,
          tower: flat.tower,
          bank: flat.bank,
          date: charge.date.toISOString().split('T')[0],
          maintenance: charge.maintenance,
          electricity: charge.electricity,
          paid: charge.paid ? 'Paid' : 'Pending'
        });
      });
    });

    // Prepare the response
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename=flats_data.xlsx'
    );

    // Write the Excel file to the response
    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
