import ExcelJS from 'exceljs';

export const exportToExcel = async (res, data, filename) => {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Reporte');

  sheet.columns = [
    { header: 'Cajero', key: 'cashier', width: 25 },
    { header: 'Ventas', key: 'total_sales', width: 15 },
    { header: 'Total', key: 'total_amount', width: 15 }
  ];

  data.forEach(row => sheet.addRow(row));

  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  );
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${filename}.xlsx"`
  );

  await workbook.xlsx.write(res);
  res.end();
};
