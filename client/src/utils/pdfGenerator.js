import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export const generatePrescriptionPDF = (rx) => {
    const doc = new jsPDF();
    const primaryColor = [14, 165, 233]; // #0ea5e9
    const textColor = [15, 23, 42]; // #0f172a
    const mutedColor = [100, 116, 139]; // #64748b

    // Header - MediBook Logo
    doc.setFontSize(26);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setFont('helvetica', 'bold');
    doc.text('MediBook', 14, 20);

    doc.setFontSize(10);
    doc.setTextColor(mutedColor[0], mutedColor[1], mutedColor[2]);
    doc.setFont('helvetica', 'normal');
    doc.text('Smart Digital Healthcare Platform', 14, 27);

    // Right Side Header - Appointment Info
    doc.setFontSize(9);
    doc.text(`Prescription ID: RX-${rx._id?.slice(-8).toUpperCase()}`, 196, 15, { align: 'right' });
    doc.text(`Date: ${rx.appointmentId?.date || new Date().toLocaleDateString()}`, 196, 20, { align: 'right' });
    doc.text(`Time: ${rx.appointmentId?.time || ''}`, 196, 25, { align: 'right' });

    doc.setDrawColor(226, 232, 240);
    doc.line(14, 32, 196, 32);

    // Doctor & Patient Info Section
    doc.setFontSize(11);
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.setFont('helvetica', 'bold');
    doc.text('DOCTOR', 14, 42);
    doc.text('PATIENT', 105, 42);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const doctorName = rx.doctorId?.userId?.name || 'Unknown Doctor';
    const doctorSpec = rx.doctorId?.specialization || 'General Physician';
    const hospital = rx.doctorId?.hospitalName || 'MediBook Network';

    doc.text(`Dr. ${doctorName}`, 14, 48);
    doc.setFontSize(9);
    doc.setTextColor(mutedColor[0], mutedColor[1], mutedColor[2]);
    doc.text(doctorSpec, 14, 53);
    doc.text(hospital, 14, 58);

    doc.setFontSize(10);
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.text(rx.patientId?.name || 'Valued Patient', 105, 48);
    doc.setFontSize(9);
    doc.setTextColor(mutedColor[0], mutedColor[1], mutedColor[2]);
    doc.text(`Email: ${rx.patientId?.email || 'N/A'}`, 105, 53);
    doc.text(`Phone: ${rx.patientId?.phone || 'N/A'}`, 105, 58);

    doc.setDrawColor(226, 232, 240);
    doc.line(14, 65, 196, 65);

    // Diagnosis
    doc.setFontSize(11);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setFont('helvetica', 'bold');
    doc.text('DIAGNOSIS', 14, 75);

    doc.setFontSize(11);
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.setFont('helvetica', 'normal');
    doc.text(rx.diagnosis || 'General Consultation', 14, 82);

    // Rx Symbol
    doc.setFontSize(28);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setFont('times', 'italic');
    doc.text('Rx', 14, 100);

    // Medicines Table
    if (rx.medicines?.length) {
        autoTable(doc, {
            startY: 105,
            head: [['Medicine', 'Dosage', 'Duration', 'Instructions']],
            body: rx.medicines.map(m => [m.name, m.dosage, m.duration, m.instructions || '—']),
            headStyles: { fillColor: primaryColor, textColor: [255, 255, 255], fontStyle: 'bold' },
            styles: { fontSize: 10, cellPadding: 5 },
            alternateRowStyles: { fillColor: [248, 250, 252] },
            margin: { left: 14, right: 14 },
        });
    }

    const finalY = doc.lastAutoTable?.finalY || 120;

    // Notes
    if (rx.notes) {
        doc.setFontSize(11);
        doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        doc.setFont('helvetica', 'bold');
        doc.text('ADVICE / NOTES', 14, finalY + 15);

        doc.setFontSize(10);
        doc.setTextColor(textColor[0], textColor[1], textColor[2]);
        doc.setFont('helvetica', 'normal');
        const splitNotes = doc.splitTextToSize(rx.notes, 180);
        doc.text(splitNotes, 14, finalY + 22);
    }

    // Follow-up
    if (rx.followUpDate) {
        const followUpY = finalY + (rx.notes ? 35 : 15);
        doc.setFontSize(10);
        doc.setTextColor(245, 158, 11); // Amber-500
        doc.setFont('helvetica', 'bold');
        doc.text(`Follow-up Date: ${rx.followUpDate}`, 14, followUpY);
    }

    // Footer - Digital Signature Placeholder
    const footerY = 270;
    doc.setDrawColor(226, 232, 240);
    doc.line(140, footerY - 5, 196, footerY - 5);
    doc.setFontSize(9);
    doc.setTextColor(mutedColor[0], mutedColor[1], mutedColor[2]);
    doc.text('Digitally Signed by Doctor', 168, footerY, { align: 'center' });
    doc.text(`Authorized by MediBook on ${new Date().toLocaleDateString()}`, 105, 285, { align: 'center' });

    // Save
    doc.save(`Prescription_${rx.patientId?.name?.replace(/\s+/g, '_')}_${new Date().getTime()}.pdf`);
};
