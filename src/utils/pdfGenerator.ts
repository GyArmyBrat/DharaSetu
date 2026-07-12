import { jsPDF } from 'jspdf';
import { LandRecord, LedgerBlock } from '../types';

export function generateLedgerPDF(property: LandRecord, blocks: LedgerBlock[]) {
  const doc = new jsPDF();
  
  // Outer Border Accent
  doc.setDrawColor(197, 160, 89); // Golden color #C5A059
  doc.setLineWidth(1);
  doc.rect(5, 5, 200, 287);
  
  // Thin inner border
  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.2);
  doc.rect(7, 7, 196, 283);

  // Government Header Accent Line
  doc.setFillColor(15, 15, 17);
  doc.rect(8, 8, 194, 32, 'F');

  // National Flag Colors Tricolor Strip at very top of header block
  doc.setFillColor(244, 125, 32); // Saffron
  doc.rect(8, 8, 194, 1.5, 'F');
  doc.setFillColor(255, 255, 255); // White
  doc.rect(8, 9.5, 194, 1.5, 'F');
  doc.setFillColor(19, 136, 8); // Green
  doc.rect(8, 11, 194, 1.5, 'F');

  // Header Title
  doc.setTextColor(255, 255, 255);
  doc.setFont("serif", "bold");
  doc.setFontSize(14);
  doc.text("DHARASETU LAND LEDGER CERTIFICATE", 105, 22, { align: 'center' });
  
  doc.setFont("monospace", "normal");
  doc.setFontSize(8);
  doc.setTextColor(197, 160, 89);
  doc.text("DECENTRALIZED CONSENSUS PLATFORM • MINISTRY OF REVENUE", 105, 27, { align: 'center' });
  
  doc.setFontSize(7);
  doc.setTextColor(150, 150, 150);
  doc.text("SECURE BLOCKCHAIN NODE ID: DS-MAINNET-UP-91", 105, 32, { align: 'center' });

  // Body content starts at Y = 48
  let currentY = 48;

  // Title: Property Summary
  doc.setTextColor(0, 0, 0);
  doc.setFont("serif", "bold");
  doc.setFontSize(12);
  doc.text("I. LAND PARCEL REGISTRY INFORMATION", 12, currentY);
  
  // Line separator
  doc.setDrawColor(197, 160, 89);
  doc.setLineWidth(0.5);
  doc.line(12, currentY + 2, 198, currentY + 2);
  currentY += 8;

  // Property Details Table
  doc.setFont("sans-serif", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(50, 50, 50);

  const leftX = 14;
  const colWidth = 85;

  const details = [
    ["Property ID (System Key):", property.id, "Khasra / Plot Number:", property.khasraNo],
    ["State / Region:", property.state, "District / Sub-Division:", property.district],
    ["Village Name:", property.village, "Total Land Area (Sq Mtr):", `${property.areaSqMtr} sqm`],
    ["Current Owner Name:", property.ownerName, "Owner Aadhaar Ref:", `XXXX-XXXX-${property.ownerAadhaar.slice(-4)}`],
    ["Ownership Registry Status:", property.status.toUpperCase(), "Last Audit Timestamp:", property.lastUpdated]
  ];

  details.forEach(([lbl1, val1, lbl2, val2]) => {
    // Left pair
    doc.setFont("sans-serif", "bold");
    doc.text(lbl1, leftX, currentY);
    doc.setFont("sans-serif", "normal");
    doc.text(val1, leftX + 45, currentY);

    // Right pair
    doc.setFont("sans-serif", "bold");
    doc.text(lbl2, leftX + colWidth + 5, currentY);
    doc.setFont("sans-serif", "normal");
    doc.text(val2, leftX + colWidth + 50, currentY);

    currentY += 6.5;
  });

  currentY += 4;

  // Title: Ledger History
  doc.setFont("serif", "bold");
  doc.setFontSize(12);
  doc.text("II. CRYPTOGRAPHIC TRANSFER LEDGER HISTORY (BLOCKCHAIN)", 12, currentY);
  
  doc.line(12, currentY + 2, 198, currentY + 2);
  currentY += 8;

  // Find blocks for this specific property
  const propertyBlocks = blocks.filter(b => b.propertyId === property.id);

  if (propertyBlocks.length === 0) {
    doc.setFont("sans-serif", "italic");
    doc.setFontSize(9.5);
    doc.setTextColor(120, 120, 120);
    doc.text("No secondary transfers recorded. This property is in its pristine genesis state.", 15, currentY);
    currentY += 10;
  } else {
    propertyBlocks.forEach((block, index) => {
      // Check if page needs overflow
      if (currentY > 240) {
        doc.addPage();
        // Redraw page border
        doc.setDrawColor(197, 160, 89);
        doc.setLineWidth(1);
        doc.rect(5, 5, 200, 287);
        doc.setDrawColor(200, 200, 200);
        doc.setLineWidth(0.2);
        doc.rect(7, 7, 196, 283);
        currentY = 20;
      }

      // Block container bg
      doc.setFillColor(248, 248, 248);
      doc.rect(12, currentY, 186, 32, 'F');
      doc.setDrawColor(220, 220, 220);
      doc.setLineWidth(0.3);
      doc.rect(12, currentY, 186, 32);

      // Gold badge for block index
      doc.setFillColor(197, 160, 89);
      doc.rect(12, currentY, 24, 6, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont("sans-serif", "bold");
      doc.setFontSize(8);
      doc.text(`BLOCK #${block.index}`, 24, currentY + 4, { align: 'center' });

      // Transaction ID / Date Right Aligned
      doc.setTextColor(100, 100, 100);
      doc.setFont("monospace", "normal");
      doc.setFontSize(8);
      doc.text(`TXN: ${block.transactionId}  |  ${block.timestamp}`, 194, currentY + 4, { align: 'right' });

      // Content inside Block
      doc.setTextColor(0, 0, 0);
      doc.setFont("sans-serif", "normal");
      doc.setFontSize(9);
      
      const detailsText = 
        `Transfer: From Seller: [${block.sellerName}] to Buyer: [${block.buyerName}] for a consideration value of [Rs. ${block.salePrice.toLocaleString('en-IN')}/-]. Stamp Duty paid: Rs. ${block.stampDuty.toLocaleString('en-IN')}/-.\n` +
        `Previous Block Hash: ${block.previousHash}\n` +
        `Current Block Hash: ${block.hash}`;

      // Draw left decorative line indicating blockchain continuity
      doc.setDrawColor(197, 160, 89);
      doc.setLineWidth(1.5);
      doc.line(16, currentY + 8, 16, currentY + 30);

      // Print multiline block text
      doc.setTextColor(50, 50, 50);
      doc.setFont("monospace", "normal");
      doc.setFontSize(7.5);
      doc.text(detailsText, 20, currentY + 11);

      currentY += 36;
    });
  }

  // Check if page needs overflow for section III
  if (currentY > 230) {
    doc.addPage();
    doc.setDrawColor(197, 160, 89);
    doc.setLineWidth(1);
    doc.rect(5, 5, 200, 287);
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.2);
    doc.rect(7, 7, 196, 283);
    currentY = 20;
  }

  // Title: Verification Certificate
  doc.setFont("serif", "bold");
  doc.setFontSize(12);
  doc.setTextColor(0, 0, 0);
  doc.text("III. COMPLIANCE & VERIFICATION METRICS", 12, currentY);
  doc.setDrawColor(197, 160, 89);
  doc.line(12, currentY + 2, 198, currentY + 2);
  currentY += 8;

  // Add Verification Seal box
  doc.setFillColor(252, 251, 248);
  doc.rect(12, currentY, 186, 30, 'F');
  doc.setDrawColor(197, 160, 89);
  doc.setLineWidth(0.5);
  doc.rect(12, currentY, 186, 30);

  // Seal content
  doc.setFont("serif", "bold");
  doc.setFontSize(11);
  doc.setTextColor(158, 124, 63);
  doc.text("DHARASETU BLOCKCHAIN CONSENSUS STAMP", 18, currentY + 8);

  doc.setFont("sans-serif", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(70, 70, 70);
  
  const statusSummary = property.status === 'DISPUTED' 
    ? "WARNING: Active civil court disputes are filed against this Khasra record. Transfer block active."
    : "This title chain is cryptographically sealed, immutable, and verified compliant with local revenue registration statutes.";

  doc.text(`Title State Code: ${property.status.toUpperCase()}`, 18, currentY + 14);
  doc.text(statusSummary, 18, currentY + 19);
  doc.text(`Blockchain Hash Reference: ${property.blockchainHash || 'GENESIS_HASH_PRISTINE'}`, 18, currentY + 24);

  // Save the PDF
  const filename = `DharaSetu_Ledger_Khasra_${property.khasraNo}.pdf`;
  doc.save(filename);
}
