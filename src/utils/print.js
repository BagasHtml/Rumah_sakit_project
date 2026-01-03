// Print utilities for patient card and invoice

export const printPatientCard = (patient) => {
  const printWindow = window.open('', '_blank');
  const content = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Kartu Pasien - ${patient.medical_record_number}</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          padding: 20px;
          max-width: 400px;
          margin: 0 auto;
        }
        .card {
          border: 2px solid #4A90E2;
          border-radius: 10px;
          padding: 20px;
          background: white;
        }
        .header {
          text-align: center;
          border-bottom: 2px solid #4A90E2;
          padding-bottom: 10px;
          margin-bottom: 20px;
        }
        .header h1 {
          margin: 0;
          color: #4A90E2;
          font-size: 24px;
        }
        .patient-info {
          margin-bottom: 15px;
        }
        .patient-info label {
          font-weight: bold;
          color: #666;
          display: block;
          margin-bottom: 5px;
        }
        .patient-info span {
          color: #333;
        }
        .photo {
          text-align: center;
          margin: 20px 0;
        }
        .photo img {
          width: 120px;
          height: 120px;
          border-radius: 50%;
          border: 3px solid #4A90E2;
          object-fit: cover;
        }
        .mrn {
          text-align: center;
          font-size: 18px;
          font-weight: bold;
          color: #4A90E2;
          margin-top: 20px;
          padding-top: 20px;
          border-top: 2px solid #4A90E2;
        }
        @media print {
          body { margin: 0; }
          .no-print { display: none; }
        }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="header">
          <h1>🏥 KARTU PASIEN</h1>
        </div>
        ${patient.photo_path ? `
          <div class="photo">
            <img src="http://localhost:5000${patient.photo_path}" alt="Foto Pasien" />
          </div>
        ` : ''}
        <div class="patient-info">
          <label>Nama Lengkap:</label>
          <span>${patient.name}</span>
        </div>
        <div class="patient-info">
          <label>No. Rekam Medis:</label>
          <span>${patient.medical_record_number}</span>
        </div>
        ${patient.nik ? `
          <div class="patient-info">
            <label>NIK:</label>
            <span>${patient.nik}</span>
          </div>
        ` : ''}
        ${patient.date_of_birth ? `
          <div class="patient-info">
            <label>Tanggal Lahir:</label>
            <span>${new Date(patient.date_of_birth).toLocaleDateString('id-ID')}</span>
          </div>
        ` : ''}
        ${patient.gender ? `
          <div class="patient-info">
            <label>Jenis Kelamin:</label>
            <span>${patient.gender}</span>
          </div>
        ` : ''}
        ${patient.blood_type ? `
          <div class="patient-info">
            <label>Golongan Darah:</label>
            <span>${patient.blood_type}</span>
          </div>
        ` : ''}
        ${patient.allergies ? `
          <div class="patient-info">
            <label>Alergi:</label>
            <span>${patient.allergies}</span>
          </div>
        ` : ''}
        <div class="mrn">
          ${patient.medical_record_number}
        </div>
      </div>
      <div class="no-print" style="text-align: center; margin-top: 20px;">
        <button onclick="window.print()" style="padding: 10px 20px; background: #4A90E2; color: white; border: none; border-radius: 5px; cursor: pointer;">
          Print
        </button>
      </div>
    </body>
    </html>
  `;
  printWindow.document.write(content);
  printWindow.document.close();
};

export const printInvoice = (visit) => {
  const printWindow = window.open('', '_blank');
  const content = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Invoice - ${visit.medical_record_number}</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          padding: 20px;
          max-width: 600px;
          margin: 0 auto;
        }
        .invoice {
          border: 1px solid #ddd;
          padding: 30px;
          background: white;
        }
        .header {
          text-align: center;
          border-bottom: 2px solid #4A90E2;
          padding-bottom: 20px;
          margin-bottom: 30px;
        }
        .header h1 {
          margin: 0;
          color: #4A90E2;
          font-size: 28px;
        }
        .info-section {
          margin-bottom: 20px;
        }
        .info-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 10px;
        }
        .info-label {
          font-weight: bold;
          color: #666;
        }
        .info-value {
          color: #333;
        }
        .table {
          width: 100%;
          border-collapse: collapse;
          margin: 20px 0;
        }
        .table th, .table td {
          padding: 12px;
          text-align: left;
          border-bottom: 1px solid #ddd;
        }
        .table th {
          background-color: #f8f9fa;
          font-weight: bold;
        }
        .total {
          text-align: right;
          margin-top: 20px;
          font-size: 20px;
          font-weight: bold;
          color: #4A90E2;
        }
        @media print {
          body { margin: 0; }
          .no-print { display: none; }
        }
      </style>
    </head>
    <body>
      <div class="invoice">
        <div class="header">
          <h1>🏥 INVOICE</h1>
          <p>Rumah Sakit</p>
        </div>
        
        <div class="info-section">
          <div class="info-row">
            <span class="info-label">No. Invoice:</span>
            <span class="info-value">INV-${visit.id}-${new Date().getFullYear()}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Tanggal:</span>
            <span class="info-value">${new Date(visit.check_out_time || visit.check_in_time).toLocaleDateString('id-ID')}</span>
          </div>
          <div class="info-row">
            <span class="info-label">No. RM:</span>
            <span class="info-value">${visit.medical_record_number}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Nama Pasien:</span>
            <span class="info-value">${visit.patient_name}</span>
          </div>
          ${visit.doctor_name ? `
            <div class="info-row">
              <span class="info-label">Dokter:</span>
              <span class="info-value">${visit.doctor_name}</span>
            </div>
          ` : ''}
          ${visit.department_name ? `
            <div class="info-row">
              <span class="info-label">Poli:</span>
              <span class="info-value">${visit.department_name}</span>
            </div>
          ` : ''}
        </div>

        <table class="table">
          <thead>
            <tr>
              <th>Deskripsi</th>
              <th style="text-align: right;">Jumlah</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Konsultasi & Perawatan</td>
              <td style="text-align: right;">${new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(visit.billing_amount || 0)}</td>
            </tr>
          </tbody>
        </table>

        <div class="total">
          Total: ${new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(visit.billing_amount || 0)}
        </div>

        <div style="margin-top: 40px; text-align: center; color: #666; font-size: 12px;">
          <p>Terima kasih atas kunjungan Anda</p>
          <p>Semoga lekas sembuh</p>
        </div>
      </div>
      <div class="no-print" style="text-align: center; margin-top: 20px;">
        <button onclick="window.print()" style="padding: 10px 20px; background: #4A90E2; color: white; border: none; border-radius: 5px; cursor: pointer;">
          Print
        </button>
      </div>
    </body>
    </html>
  `;
  printWindow.document.write(content);
  printWindow.document.close();
};
