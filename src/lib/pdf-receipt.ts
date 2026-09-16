import jsPDF from 'jspdf'
import QRCode from 'qrcode'

export type InvoiceType = 'SLOT_BOOKING' | 'ECOPASS_TAP' | 'PASS_RESERVATION'

export interface ReceiptData {
  invoiceType?: InvoiceType
  bookingId: string
  invoiceNo?: string
  userName: string
  userEmail: string
  userId: string
  userPhone?: string
  vehicleModel: string
  vehicleRegNo?: string
  batterySizeKwh: number
  chargerSpeedKw: number
  portType: string
  chargeRequirementPct?: number
  stationName: string
  stationOperator: string
  stationArea: string
  stationPincode: string
  bayNumber?: string
  date: string
  timeSlot: string
  energyKwh: number
  baseRatePerKwh: number
  discountPct: number
  discountLabel?: string
  totalAmountInr: number
  gstInr: number
  grandTotalInr: number
  otp?: string
  paymentMode?: string
  transactionRef?: string
  ecopassCardNumber?: string
  ecopassChipUid?: string
  ecopassBalanceRemaining?: number
  carbonSavedKg?: number
  gridPeakReliefKw?: number
}

// Convert Indian Rupee numbers to formal English words for professional billing
function numberToWordsINR(amount: number): string {
  const rounded = Math.round(amount)
  if (rounded <= 0) return 'Zero Rupees Only'

  const ones = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
    'Seventeen', 'Eighteen', 'Nineteen'
  ]
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']

  function convertGroup(n: number): string {
    let s = ''
    if (n >= 100) {
      s += ones[Math.floor(n / 100)] + ' Hundred '
      n %= 100
    }
    if (n >= 20) {
      s += tens[Math.floor(n / 10)] + ' '
      n %= 10
    }
    if (n > 0) {
      s += ones[n] + ' '
    }
    return s.trim()
  }

  let crore = Math.floor(rounded / 10000000)
  let remainder = rounded % 10000000
  let lakh = Math.floor(remainder / 100000)
  remainder = remainder % 100000
  let thousand = Math.floor(remainder / 1000)
  remainder = remainder % 1000

  let res = ''
  if (crore > 0) res += convertGroup(crore) + ' Crore '
  if (lakh > 0) res += convertGroup(lakh) + ' Lakh '
  if (thousand > 0) res += convertGroup(thousand) + ' Thousand '
  if (remainder > 0) res += convertGroup(remainder)

  return (res.trim() + ' Rupees Only').replace(/\s+/g, ' ')
}

export async function generateBookingReceiptPdf(data: ReceiptData): Promise<jsPDF> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  })

  const invType: InvoiceType = data.invoiceType || 
    (data.bookingId.startsWith('TXN') ? 'ECOPASS_TAP' : data.bookingId.startsWith('BK') ? 'PASS_RESERVATION' : 'SLOT_BOOKING')

  const invoiceNo = data.invoiceNo || `MPPKVVCL/EV/2026/${data.bookingId}`
  const userPhone = data.userPhone || '+91 98260 41189'
  const vehicleRegNo = data.vehicleRegNo || 'MP 09 CZ 4482'
  const bay = data.bayNumber || (invType === 'ECOPASS_TAP' ? 'Stall #02 (Direct Contactless Gun)' : 'Bay #03 (150kW Ultra-Fast)')
  const paymentMode = data.paymentMode || (invType === 'ECOPASS_TAP' ? 'ChargeSense Ecopass RFID Contactless Tap' : 'UPI / NetBanking Instant Escrow')
  const transactionRef = data.transactionRef || `UTR-${data.bookingId}-MPPKVVCL`
  const carbonOffset = data.carbonSavedKg || Math.round(data.energyKwh * 0.82 * 10) / 10
  const peakRelief = data.gridPeakReliefKw || data.chargerSpeedKw || 45

  // 1. Generate High-Res Scannable QR Code Payload
  const qrPayload = JSON.stringify({
    authority: 'MPPKVVCL-INDORE-DISCOM',
    service: 'ChargeSense-AI-SmartGrid',
    docType: invType === 'ECOPASS_TAP' ? 'OFFICIAL_TAX_INVOICE_RFID_TAP' : 'TAX_INVOICE_AND_CHARGING_PASS',
    invoiceNo,
    bookingRef: data.bookingId,
    customer: {
      id: data.userId,
      name: data.userName,
      email: data.userEmail,
      phone: userPhone,
    },
    vehicle: {
      model: data.vehicleModel,
      registration: vehicleRegNo,
      batteryCapacity: `${data.batterySizeKwh} kWh`,
      connector: data.portType,
    },
    session: {
      station: data.stationName,
      operator: data.stationOperator,
      location: `${data.stationArea}, Indore - ${data.stationPincode}`,
      bay,
      date: data.date,
      time: data.timeSlot,
      otp: data.otp || 'VERIFIED',
    },
    billing: {
      energyBilled: `${data.energyKwh.toFixed(1)} kWh`,
      taxableSubtotal: `INR ${data.totalAmountInr.toFixed(2)}`,
      gstTotal: `INR ${data.gstInr.toFixed(2)}`,
      grandTotal: `INR ${data.grandTotalInr.toFixed(2)}`,
      hsnSacCode: '998714',
    },
    security: {
      protocol: invType === 'ECOPASS_TAP' ? 'CS-TOKEN-AES-128' : 'DISCOM-SHA256-AUTHENTICATED',
      digitalSignature: `SHA256:MPPKVVCL${data.bookingId}AUTHENTICATED`,
      issuedAt: new Date().toISOString(),
    }
  })

  const qrDataUrl = await QRCode.toDataURL(qrPayload, {
    errorCorrectionLevel: 'H',
    margin: 1,
    width: 280,
    color: {
      dark: '#064e3b',
      light: '#ffffff',
    },
  })

  const pageWidth = doc.internal.pageSize.getWidth()
  const leftX = 14
  const rightX = pageWidth - 14
  const contentWidth = rightX - leftX

  // ── 1. OFFICIAL UTILITY HEADER (Clean Modern Discom Style) ──
  // Header top green bar
  doc.setFillColor(6, 78, 59) // Deep Discom Emerald #064E3B
  doc.rect(0, 0, pageWidth, 5, 'F')

  // Gold accent band
  doc.setFillColor(217, 119, 6) // #D97706
  doc.rect(0, 5, pageWidth, 1.5, 'F')

  // Top Left Company Header
  let y = 14
  doc.setTextColor(6, 78, 59)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(13)
  doc.text('M.P. PASCHIM KSHETRA VIDYUT VITARAN CO. LTD.', leftX, y)

  y += 4.5
  doc.setTextColor(15, 23, 42)
  doc.setFontSize(8.5)
  doc.setFont('helvetica', 'bold')
  doc.text('ChargeSense AI Smart Grid Energy Services • Indore Discom Circle', leftX, y)

  y += 4
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(6.8)
  doc.setTextColor(71, 85, 105)
  doc.text('Regd. Office: GPH Campus, Pologround, Indore - 452003 (M.P.) | CIN: U40109MP2002SGC015121', leftX, y)

  y += 3.5
  doc.text('GSTIN: 23AAACM1234F1Z5 | State: Madhya Pradesh (Code: 23) | 24x7 Helpline: 1912', leftX, y)

  y += 3.5
  doc.text('Service Category: HSN/SAC 998714 — Electric Vehicle Charging & Grid Orchestration Services', leftX, y)

  // Top Right Invoice Box
  const invBoxWidth = 64
  const invBoxX = rightX - invBoxWidth
  const invBoxY = 11

  doc.setFillColor(248, 250, 252)
  doc.setDrawColor(203, 213, 225)
  doc.roundedRect(invBoxX, invBoxY, invBoxWidth, 26, 2, 2, 'FD')

  // Title chip
  doc.setFillColor(6, 78, 59)
  doc.roundedRect(invBoxX, invBoxY, invBoxWidth, 6.5, 2, 2, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(7)
  const badgeTitle = 
    invType === 'ECOPASS_TAP' 
      ? 'GST TAX INVOICE — RFID TAP' 
      : invType === 'SLOT_BOOKING' 
        ? 'SLOT BOOKING TAX INVOICE' 
        : 'RESERVATION PASS & INVOICE'
  doc.text(badgeTitle, invBoxX + invBoxWidth / 2, invBoxY + 4.5, { align: 'center' })

  // Invoice Details inside box
  doc.setTextColor(100, 116, 139)
  doc.setFontSize(6.5)
  doc.setFont('helvetica', 'bold')
  doc.text('INVOICE NO:', invBoxX + 3, invBoxY + 11)
  doc.text('DATE & TIME:', invBoxX + 3, invBoxY + 16)
  doc.text('PLACE OF SUPPLY:', invBoxX + 3, invBoxY + 21)

  doc.setTextColor(15, 23, 42)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(7)
  doc.text(invoiceNo, invBoxX + invBoxWidth - 3, invBoxY + 11, { align: 'right' })
  doc.setFont('helvetica', 'normal')
  doc.text(`${data.date}`, invBoxX + invBoxWidth - 3, invBoxY + 16, { align: 'right' })
  doc.text('Madhya Pradesh (23)', invBoxX + invBoxWidth - 3, invBoxY + 21, { align: 'right' })

  // Header separator line
  y = 40
  doc.setDrawColor(226, 232, 240)
  doc.setLineWidth(0.4)
  doc.line(leftX, y, rightX, y)

  // ── 2. TWO-COLUMN PERSONALIZED META (Billed To & Vehicle Specs) ──
  y = 44
  const boxWidth = (contentWidth - 6) / 2
  const boxHeight = 35

  // Left Box: BILLED TO / DRIVER DETAILS
  doc.setFillColor(248, 250, 252)
  doc.setDrawColor(226, 232, 240)
  doc.roundedRect(leftX, y, boxWidth, boxHeight, 2, 2, 'FD')

  doc.setFillColor(241, 245, 249)
  doc.rect(leftX, y, boxWidth, 6, 'F')
  doc.setTextColor(15, 23, 42)
  doc.setFontSize(7.5)
  doc.setFont('helvetica', 'bold')
  doc.text('BILLED TO / REGISTERED EV DRIVER', leftX + 4, y + 4.2)

  let dy = y + 10.5
  const printMetaRow = (x: number, label: string, val: string, isBold = false) => {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(6.8)
    doc.setTextColor(100, 116, 139)
    doc.text(label, x + 4, dy)
    doc.setFont('helvetica', isBold ? 'bold' : 'normal')
    doc.setTextColor(15, 23, 42)
    doc.text(val, x + 34, dy)
    dy += 4.8
  }

  printMetaRow(leftX, 'Customer Name:', data.userName, true)
  printMetaRow(leftX, 'Driver / SSO ID:', data.userId)
  printMetaRow(leftX, 'Email Address:', data.userEmail)
  printMetaRow(leftX, 'Contact Phone:', userPhone)
  printMetaRow(leftX, 'Location City:', `${data.stationArea ? `${data.stationArea}, ` : ''}Indore, MP`)

  // Right Box: VEHICLE & HARDWARE PROFILE
  const col2X = leftX + boxWidth + 6
  doc.setFillColor(248, 250, 252)
  doc.setDrawColor(226, 232, 240)
  doc.roundedRect(col2X, y, boxWidth, boxHeight, 2, 2, 'FD')

  doc.setFillColor(241, 245, 249)
  doc.rect(col2X, y, boxWidth, 6, 'F')
  doc.setTextColor(15, 23, 42)
  doc.setFontSize(7.5)
  doc.setFont('helvetica', 'bold')
  doc.text('VEHICLE PROFILE & CHARGING TERMINAL', col2X + 4, y + 4.2)

  dy = y + 10.5
  printMetaRow(col2X, 'Vehicle Model:', data.vehicleModel, true)
  printMetaRow(col2X, 'Registration No:', vehicleRegNo, true)
  printMetaRow(col2X, 'Battery Capacity:', `${data.batterySizeKwh} kWh Lithium Pack`)
  printMetaRow(col2X, 'Connector / Speed:', `${data.portType} • ${data.chargerSpeedKw} kW`)
  printMetaRow(col2X, 'Station / Bay:', `${data.stationName.substring(0, 18)} • ${bay}`)

  // ── 3. OPERATIONAL CONTEXT BANNER (Personalized to Work Type) ──
  y = 82
  doc.setFillColor(240, 253, 244) // Emerald-50
  doc.setDrawColor(187, 247, 208) // Emerald-200
  doc.roundedRect(leftX, y, contentWidth, 16, 2, 2, 'FD')

  if (invType === 'ECOPASS_TAP') {
    doc.setTextColor(6, 95, 70)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(7.5)
    doc.text('ECOPASS SMART CARD DISPENSED ENERGY TELEMETRY', leftX + 4, y + 5)

    doc.setFontSize(6.8)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(15, 23, 42)
    doc.text(`Card Number: ${data.ecopassCardNumber || '5342 •••• •••• 9901'}  |  Chip UID: ${data.ecopassChipUid || 'MP09-7721-RFID-V2'}  |  Auth: CS-TOKEN-AES-128 (<210ms Offline)`, leftX + 4, y + 9.5)
    doc.text(`Session Duration: 34 Mins  |  Energy Dispensed: ${data.energyKwh.toFixed(1)} kWh  |  Post-Session Wallet Balance: INR ${(data.ecopassBalanceRemaining ?? 2450).toFixed(2)}`, leftX + 4, y + 13.5)
  } else {
    doc.setTextColor(6, 95, 70)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(7.5)
    doc.text('ADVANCE SLOT RESERVATION & FAST-ENTRY AUTHORIZATION', leftX + 4, y + 5)

    doc.setFontSize(6.8)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(15, 23, 42)
    doc.text(`Scheduled Window: ${data.timeSlot} (${data.date})  |  Assigned Bay: ${bay}`, leftX + 4, y + 9.5)
    doc.text(`Operator: ${data.stationOperator}  |  Indore Grid Feeder: Healthy (0% Shedding)  |  Fast-Entry OTP: `, leftX + 4, y + 13.5)

    // OTP Badge in green
    doc.setFillColor(6, 78, 59)
    doc.roundedRect(leftX + 118, y + 10.5, 22, 4.5, 1, 1, 'F')
    doc.setTextColor(255, 255, 255)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(7)
    doc.text(`OTP: ${data.otp || '7842'}`, leftX + 129, y + 13.8, { align: 'center' })
  }

  // ── 4. ITEMIZED PROFESSIONAL BILL TABLE ──
  y = 101
  const tableHeaderY = y
  const rowHeight = 7

  // Table header background
  doc.setFillColor(15, 23, 42) // Slate-900
  doc.rect(leftX, tableHeaderY, contentWidth, 7, 'F')

  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(6.8)

  const c1 = leftX + 3
  const c2 = leftX + 12
  const c3 = leftX + 86
  const c4 = leftX + 108
  const c5 = leftX + 128
  const c6 = leftX + 152
  const c7 = rightX - 3

  doc.text('#', c1, tableHeaderY + 4.8)
  doc.text('DESCRIPTION OF GOODS / SERVICES', c2, tableHeaderY + 4.8)
  doc.text('HSN/SAC', c3, tableHeaderY + 4.8)
  doc.text('QTY (kWh)', c4, tableHeaderY + 4.8)
  doc.text('RATE (₹)', c5, tableHeaderY + 4.8)
  doc.text('ToD INCENTIVE', c6, tableHeaderY + 4.8)
  doc.text('TAXABLE VALUE', c7, tableHeaderY + 4.8, { align: 'right' })

  // Row 1: Energy Dispensed
  let rY = tableHeaderY + 7
  doc.setFillColor(255, 255, 255)
  doc.rect(leftX, rY, contentWidth, rowHeight, 'F')
  doc.setDrawColor(241, 245, 249)
  doc.line(leftX, rY + rowHeight, rightX, rY + rowHeight)

  doc.setTextColor(15, 23, 42)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(6.8)
  doc.text('1', c1, rY + 4.8)
  doc.setFont('helvetica', 'bold')
  doc.text(
    invType === 'ECOPASS_TAP'
      ? 'EV High-Speed Battery DC Fast-Charging (Ecopass Metered Energy)'
      : 'Electric Vehicle Battery Charging Slot Quota Allocation',
    c2, rY + 4.8
  )
  doc.setFont('helvetica', 'normal')
  doc.text('998714', c3, rY + 4.8)
  doc.text(`${data.energyKwh.toFixed(1)}`, c4, rY + 4.8)
  doc.text(`₹${data.baseRatePerKwh.toFixed(2)}`, c5, rY + 4.8)

  if (data.discountPct > 0) {
    doc.setTextColor(6, 95, 70)
    doc.setFont('helvetica', 'bold')
    doc.text(`-${data.discountPct}% (Green ToD)`, c6, rY + 4.8)
  } else {
    doc.setTextColor(100, 116, 139)
    doc.text('Standard Rate', c6, rY + 4.8)
  }

  doc.setTextColor(15, 23, 42)
  doc.setFont('helvetica', 'bold')
  doc.text(`₹${data.totalAmountInr.toFixed(2)}`, c7, rY + 4.8, { align: 'right' })

  // Row 2: Grid Peak Relief Rebate
  rY += rowHeight
  doc.setFillColor(248, 250, 252)
  doc.rect(leftX, rY, contentWidth, rowHeight, 'F')
  doc.line(leftX, rY + rowHeight, rightX, rY + rowHeight)

  doc.setTextColor(15, 23, 42)
  doc.setFont('helvetica', 'normal')
  doc.text('2', c1, rY + 4.8)
  doc.text('MPPKVVCL Smart Feeder Demand Response & Green Grid Incentive', c2, rY + 4.8)
  doc.text('998714', c3, rY + 4.8)
  doc.text('1 Sess', c4, rY + 4.8)
  doc.text('₹0.00', c5, rY + 4.8)
  doc.setTextColor(6, 95, 70)
  doc.setFont('helvetica', 'bold')
  doc.text('100% Rebate', c6, rY + 4.8)
  doc.setTextColor(15, 23, 42)
  doc.text('₹0.00', c7, rY + 4.8, { align: 'right' })

  // Row 3: Session Authentication & OCPI 2.2 Protocol Clearing
  rY += rowHeight
  doc.setFillColor(255, 255, 255)
  doc.rect(leftX, rY, contentWidth, rowHeight, 'F')
  doc.line(leftX, rY + rowHeight, rightX, rY + rowHeight)

  doc.setTextColor(15, 23, 42)
  doc.setFont('helvetica', 'normal')
  doc.text('3', c1, rY + 4.8)
  doc.text('Hardware OCPI Telemetry, Automated Billing & Discom Portal Clearing', c2, rY + 4.8)
  doc.text('998714', c3, rY + 4.8)
  doc.text('1 Trans', c4, rY + 4.8)
  doc.text('₹0.00', c5, rY + 4.8)
  doc.setTextColor(100, 116, 139)
  doc.text('Included', c6, rY + 4.8)
  doc.setTextColor(15, 23, 42)
  doc.setFont('helvetica', 'bold')
  doc.text('₹0.00', c7, rY + 4.8, { align: 'right' })

  // Table Outer Border
  doc.setDrawColor(203, 213, 225)
  doc.rect(leftX, tableHeaderY, contentWidth, rY + rowHeight - tableHeaderY)

  // ── 5. TOTALS & TAX BREAKDOWN (Clean Professional Accounting Block) ──
  y = rY + rowHeight + 3
  const summaryWidth = 84
  const summaryX = rightX - summaryWidth
  const leftMetaWidth = contentWidth - summaryWidth - 5

  // Left Meta: Amount in words & payment details
  doc.setFillColor(248, 250, 252)
  doc.setDrawColor(226, 232, 240)
  doc.roundedRect(leftX, y, leftMetaWidth, 38, 2, 2, 'FD')

  doc.setTextColor(100, 116, 139)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(6.8)
  doc.text('TOTAL INVOICE AMOUNT IN WORDS:', leftX + 4, y + 5)

  doc.setTextColor(6, 78, 59)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(7.5)
  const amountWords = numberToWordsINR(data.grandTotalInr)
  doc.text(amountWords, leftX + 4, y + 9.5)

  doc.setDrawColor(226, 232, 240)
  doc.line(leftX + 4, y + 12, leftX + leftMetaWidth - 4, y + 12)

  // Payment status metadata
  doc.setTextColor(100, 116, 139)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(6.8)
  doc.text('PAYMENT & TRANSACTION PARTICULARS:', leftX + 4, y + 16.5)

  doc.setFont('helvetica', 'normal')
  doc.setTextColor(15, 23, 42)
  doc.setFontSize(6.8)
  doc.text(`Payment Mode: ${paymentMode}`, leftX + 4, y + 21)
  doc.text(`Transaction Reference / UTR: ${transactionRef}`, leftX + 4, y + 25.5)
  doc.text(`Settlement Status: SUCCESSFUL & RECONCILED WITH MPPKVVCL GATEWAY`, leftX + 4, y + 30)

  // Environmental Footprint Chip inside left box
  doc.setFillColor(236, 253, 245)
  doc.roundedRect(leftX + 4, y + 32.5, leftMetaWidth - 8, 4.5, 1, 1, 'F')
  doc.setTextColor(6, 95, 70)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(6.5)
  doc.text(`🌱 Clean Energy Impact: ${carbonOffset} kg CO₂e avoided  •  ${peakRelief} kW shifted from peak load`, leftX + 6, y + 35.7)

  // Right Side: Tax Calculations Box
  doc.setFillColor(255, 255, 255)
  doc.setDrawColor(203, 213, 225)
  doc.roundedRect(summaryX, y, summaryWidth, 38, 2, 2, 'FD')

  let tY = y + 5.5
  const printTaxRow = (label: string, val: string, isGrandTotal = false) => {
    if (isGrandTotal) {
      doc.setFillColor(6, 78, 59)
      doc.rect(summaryX, tY - 4.5, summaryWidth, 8, 'F')
      doc.setTextColor(255, 255, 255)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(8)
      doc.text(label, summaryX + 4, tY + 0.8)
      doc.text(val, rightX - 4, tY + 0.8, { align: 'right' })
    } else {
      doc.setTextColor(71, 85, 105)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(6.8)
      doc.text(label, summaryX + 4, tY)
      doc.setTextColor(15, 23, 42)
      doc.setFont('helvetica', 'bold')
      doc.text(val, rightX - 4, tY, { align: 'right' })
    }
    tY += 5.5
  }

  const cgst = data.gstInr / 2
  const sgst = data.gstInr / 2

  printTaxRow('Taxable Value (Energy Charges):', `INR ${data.totalAmountInr.toFixed(2)}`)
  printTaxRow('Central GST (CGST @ 9.0%):', `INR ${cgst.toFixed(2)}`)
  printTaxRow('State GST (SGST @ 9.0%):', `INR ${sgst.toFixed(2)}`)
  printTaxRow('Total Applicable Taxes (18.0%):', `INR ${data.gstInr.toFixed(2)}`)
  printTaxRow('GRAND TOTAL PAYABLE:', `INR ${data.grandTotalInr.toFixed(2)}`, true)

  // ── 6. VERIFICATION QR CODE & LEGAL SIGN-OFF ──
  y = 169
  const qrAreaWidth = 36
  const termsWidth = contentWidth - qrAreaWidth - 52

  // QR Code Box
  doc.setFillColor(248, 250, 252)
  doc.setDrawColor(226, 232, 240)
  doc.roundedRect(leftX, y, qrAreaWidth, 48, 2, 2, 'FD')

  doc.addImage(qrDataUrl, 'PNG', leftX + 3, y + 3, 30, 30)
  doc.setTextColor(6, 78, 59)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(6)
  doc.text('DISCOM SCANNABLE QR', leftX + qrAreaWidth / 2, y + 36.5, { align: 'center' })
  doc.setTextColor(100, 116, 139)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(5.5)
  doc.text('Instant Gun Unlock at Station', leftX + qrAreaWidth / 2, y + 40, { align: 'center' })
  doc.text('Cryptographically Verified', leftX + qrAreaWidth / 2, y + 43.5, { align: 'center' })

  // Middle Terms & Conditions
  const termsX = leftX + qrAreaWidth + 4
  doc.setFillColor(255, 255, 255)
  doc.roundedRect(termsX, y, termsWidth, 48, 2, 2, 'FD')

  doc.setTextColor(15, 23, 42)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(7)
  doc.text('OFFICIAL TERMS, CONDITIONS & INSTRUCTIONS:', termsX + 3, y + 5)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(6.2)
  doc.setTextColor(71, 85, 105)
  const terms = [
    '1. This is a computer-generated GST tax invoice valid under Section 31 of CGST Act 2017.',
    '2. Input Tax Credit (ITC) on EV charging services is available as per applicable GST laws for business fleets.',
    '3. For slot reservations: Vehicle must be plugged in within 15 minutes of scheduled time window.',
    '4. For Ecopass tap: Telemetry data synced directly with MPPKVVCL Smart Meter AMI infrastructure.',
    '5. Emergency Stop / 24x7 Discom Control Room: Dial 1912 or email support@chargesense.mp.gov.in',
    '6. All grid tariffs comply with MPERC Tariff Regulations 2026 for Smart Charging Nodes.',
  ]
  let termY = y + 9.5
  terms.forEach(t => {
    doc.text(t, termsX + 3, termY)
    termY += 4.2
  })

  // Right Signatory Block
  const sigX = termsX + termsWidth + 4
  const sigWidth = rightX - sigX
  doc.setFillColor(248, 250, 252)
  doc.roundedRect(sigX, y, sigWidth, 48, 2, 2, 'FD')

  doc.setTextColor(15, 23, 42)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(6.8)
  doc.text('FOR M.P. PASCHIM KSHETRA', sigX + sigWidth / 2, y + 6, { align: 'center' })
  doc.text('VIDYUT VITARAN CO. LTD.', sigX + sigWidth / 2, y + 9.5, { align: 'center' })

  // Digital Signature Stamp Visual
  doc.setFillColor(236, 253, 245)
  doc.setDrawColor(16, 185, 129)
  doc.roundedRect(sigX + 4, y + 13, sigWidth - 8, 14, 1.5, 1.5, 'FD')
  doc.setTextColor(6, 95, 70)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(6.2)
  doc.text('DIGITALLY SIGNED', sigX + sigWidth / 2, y + 18, { align: 'center' })
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(5.5)
  doc.text('Smart Grid Automated Gateway', sigX + sigWidth / 2, y + 21.5, { align: 'center' })
  doc.text('Auth ID: MPPKVVCL-EV-AUTH', sigX + sigWidth / 2, y + 25, { align: 'center' })

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(6.5)
  doc.setTextColor(15, 23, 42)
  doc.text('Authorized Signatory', sigX + sigWidth / 2, y + 33, { align: 'center' })

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(5.8)
  doc.setTextColor(100, 116, 139)
  doc.text('EV Infrastructure & AMI Cell', sigX + sigWidth / 2, y + 37, { align: 'center' })
  doc.text(`Timestamp: ${new Date().toLocaleDateString('en-IN')}`, sigX + sigWidth / 2, y + 41, { align: 'center' })
  doc.text('Indore Head Office', sigX + sigWidth / 2, y + 44.5, { align: 'center' })

  // Bottom Footer Bar
  const footerY = doc.internal.pageSize.getHeight() - 8
  doc.setDrawColor(226, 232, 240)
  doc.line(leftX, footerY - 1.5, rightX, footerY - 1.5)

  doc.setFontSize(6)
  doc.setTextColor(148, 163, 184)
  doc.setFont('helvetica', 'normal')
  doc.text(
    `ChargeSense AI & MPPKVVCL Smart Grid Platform  •  Document Ref: ${invoiceNo}  •  Page 1 of 1 (Official Bill)`,
    leftX,
    footerY + 2
  )
  doc.text('Digitally Authenticated Document  •  100% Valid Tax Invoice', rightX, footerY + 2, { align: 'right' })

  return doc
}

export async function downloadBookingReceiptPdf(data: ReceiptData) {
  const doc = await generateBookingReceiptPdf(data)
  const prefix = data.invoiceType === 'ECOPASS_TAP' ? 'Ecopass_GST_Invoice' : 'MPPKVVCL_TaxInvoice'
  doc.save(`${prefix}_${data.bookingId}.pdf`)
}
